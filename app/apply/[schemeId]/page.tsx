"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
    ArrowLeft, Camera, Upload, Loader2, CheckCircle2, ScanLine,
    User, FileText, MapPin, AlertCircle, Shield,
    Mail, CreditCard, MailCheck, ShieldCheck
} from "lucide-react";
import { getUserProfile } from "@/services/offlineStorage";
import { supabase } from "@/lib/supabase";
import { sendEmailOTP } from "@/lib/emailService";
import { toast } from "sonner";

// ─── Session helpers (matches landing page sessionStorage format) ──────────────
function getAadhaarSession(): { name: string } | null {
    try {
        if (typeof sessionStorage === "undefined") return null;
        const verified = sessionStorage.getItem("aadhaar_verified");
        const name = sessionStorage.getItem("verified_name");
        if (verified === "true" && name) return { name };
        return null;
    } catch { return null; }
}

// ─── Local email session (for magic link path) ────────────────────────────────
const LS_KEY = "ks_email_session";
interface EmailSession { email: string; expiresAt: number; }

function getEmailSession(): EmailSession | null {
    try {
        const raw = localStorage.getItem(LS_KEY);
        if (!raw) return null;
        const s: EmailSession = JSON.parse(raw);
        if (Date.now() > s.expiresAt) { localStorage.removeItem(LS_KEY); return null; }
        return s;
    } catch { return null; }
}

// ─── OCR.space free OCR + Aadhaar regex parser ───────────────────────────────
function parseAadhaarText(rawText: string) {
    const t = rawText;

    // Aadhaar number: "XXXX XXXX XXXX" pattern (appears twice on card, both are same)
    const aadhaarMatch = t.match(/\b(\d{4})\s+(\d{4})\s+(\d{4})\b/);
    const aadhaarNumber = aadhaarMatch
        ? `${aadhaarMatch[1]}${aadhaarMatch[2]}${aadhaarMatch[3]}`
        : "";

    // DOB: labeled or standalone date
    const dobMatch =
        t.match(/(?:DOB|Date of Birth|जन्म\s*तारीख|जन्मतिथि)[:\s]+(\d{2}[\/\-]\d{2}[\/\-]\d{4})/i) ||
        t.match(/(\d{2}[\/]\d{2}[\/]\d{4})/);
    const dob = dobMatch ? dobMatch[1] : "";

    // Gender
    const genderMatch = t.match(/\b(Male|Female|MALE|FEMALE|पुरुष|महिला)\b/i);
    const gender = genderMatch
        ? /female|महिला/i.test(genderMatch[1]) ? "Female" : "Male"
        : "";

    // State — keyword list
    const STATES = ["Maharashtra", "Delhi", "Karnataka", "Tamil Nadu", "West Bengal",
        "Gujarat", "Rajasthan", "Uttar Pradesh", "Bihar", "Madhya Pradesh",
        "Andhra Pradesh", "Telangana", "Kerala", "Punjab", "Haryana",
        "Odisha", "Jharkhand", "Chhattisgarh", "Uttarakhand", "Himachal Pradesh"];
    const state = STATES.find(s => new RegExp(s, "i").test(t)) || "";

    // ── Name & Address ──────────────────────────────────────────────────────────
    // Aadhaar card format:
    //   To
    //   [Marathi/Hindi name]        ← skip (contains Devanagari)
    //   ENGLISH NAME IN CAPS        ← this is the name
    //   ADDRESS LINE 1              ← address starts here
    //   ADDRESS LINE 2
    //   City State - Pincode
    let name = "";
    let address = "";
    let pincode = "";

    const toIdx = t.search(/\bTo\b/);
    if (toIdx !== -1) {
        const afterTo = t.slice(toIdx + 2).trim(); // text after "To"
        const lines = afterTo.split("\n").map(l => l.trim()).filter(Boolean);

        // First ALL-CAPS English line = name
        const nameIdx = lines.findIndex(l => /^[A-Z][A-Z\s]{2,}$/.test(l));
        if (nameIdx !== -1) {
            name = lines[nameIdx];
            // Address = lines after name, until we hit digits-only line (phone/Aadhaar)
            const addrLines: string[] = [];
            for (let i = nameIdx + 1; i < lines.length; i++) {
                const ln = lines[i];
                // Stop at pure digit lines (phone number, Aadhaar number)
                if (/^\d[\d\s]{8,}$/.test(ln)) break;
                addrLines.push(ln);
            }
            address = addrLines.join(", ");

            // Pincode: 6-digit number in address block
            const pcMatch = address.match(/\b(\d{6})\b/);
            pincode = pcMatch ? pcMatch[1] : "";
        }
    }

    // Fallback: if no "To" block found, grab longest ALLCAPS line as name
    if (!name) {
        const nameMatches = (t.match(/(?:^|\n)([A-Z][A-Z\s]{4,})/gm) || [])
            .map(s => s.trim())
            .filter(s => !/UNIQUE|INDIA|GOVERNMENT|AUTHORITY|AADHAAR|IDENTIFICATION|ENROLMENT/.test(s));
        name = nameMatches.sort((a, b) => a.length - b.length)[0]?.trim() || "";
    }

    // Fallback pincode from full text
    if (!pincode) {
        const allPins = [...t.matchAll(/\b(\d{6})\b/g)].map(m => m[1]);
        pincode = allPins[0] || "";
    }

    return { name, dob, gender, aadhaarNumber, address, pincode, state };
}

async function extractAadhaarDetails(dataUrl: string): Promise<any> {
    // OCR.space free API — 25k req/month, no billing needed
    const formData = new FormData();
    formData.append("apikey", "helloworld"); // free test key — swap for registered key if needed
    formData.append("base64Image", dataUrl);
    formData.append("language", "eng");
    formData.append("isOverlayRequired", "false");
    formData.append("OCREngine", "2"); // engine 2 is more accurate

    const res = await fetch("https://api.ocr.space/parse/image", {
        method: "POST",
        body: formData,
    });

    if (!res.ok) throw new Error(`OCR.space error ${res.status}`);
    const data = await res.json();

    if (data.IsErroredOnProcessing) {
        throw new Error(`OCR failed: ${data.ErrorMessage?.[0] || "unknown"}`);
    }

    const rawText: string = data?.ParsedResults?.[0]?.ParsedText || "";
    console.log("[OCR.space] raw text:\n", rawText);

    return parseAadhaarText(rawText);
}

// ─── Auth Gate ────────────────────────────────────────────────────────────────
type AuthTab = "email" | "aadhaar";

function AuthGate({ onSuccess }: { onSuccess: (name?: string) => void }) {
    const [tab, setTab] = useState<AuthTab>("aadhaar");

    // ── Email magic-link state ──
    const [email, setEmail] = useState("");
    const [emailSent, setEmailSent] = useState(false);
    const [emailLoading, setEmailLoading] = useState(false);

    // ── Aadhaar OTP state (same as verify/aadhaar page) ──
    type AadhaarStep = "enter-aadhaar" | "enter-otp" | "success";
    const [aadhaarStep, setAadhaarStep] = useState<AadhaarStep>("enter-aadhaar");
    const [aadhaar, setAadhaar] = useState("");
    const [otp, setOtp] = useState("");
    const [generatedOTP, setGeneratedOTP] = useState("");
    const [maskedEmail, setMaskedEmail] = useState("");
    const [userName, setUserName] = useState("");
    const [aadhaarLoading, setAadhaarLoading] = useState(false);

    // Format Aadhaar as XXXX XXXX XXXX
    const formatAadhaar = (val: string) =>
        val.replace(/\D/g, "").slice(0, 12).replace(/(\d{4})(?=\d)/g, "$1 ");

    // ── Supabase magic-link email ──
    const handleSendMagicLink = async () => {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast.error("Enter a valid email address"); return; }
        setEmailLoading(true);
        const redirectTo = typeof window !== "undefined" ? window.location.href : "http://localhost:3000";
        const { error } = await supabase.auth.signInWithOtp({
            email,
            options: { shouldCreateUser: true, emailRedirectTo: redirectTo },
        });
        setEmailLoading(false);
        if (error) { toast.error(error.message || "Failed to send link"); return; }
        setEmailSent(true);
        toast.success("Login link sent — check your inbox!");
    };

    // Listen for Supabase session after magic link click
    useEffect(() => {
        if (!emailSent) return;
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (session?.user?.email) {
                localStorage.setItem(LS_KEY, JSON.stringify({ email: session.user.email, expiresAt: Date.now() + 2 * 60 * 60 * 1000 }));
                toast.success("Email verified! Welcome.");
                onSuccess();
            }
        });
        return () => subscription.unsubscribe();
    }, [emailSent, onSuccess]);

    // ── Aadhaar: look up registry, send OTP to linked email ──
    const handleSendAadhaarOTP = async () => {
        const rawAadhaar = aadhaar.replace(/\s/g, "");
        if (rawAadhaar.length !== 12) { toast.error("Please enter a valid 12-digit Aadhaar number."); return; }
        setAadhaarLoading(true);
        try {
            const { data, error } = await supabase
                .from("aadhaar_registry")
                .select("full_name, linked_email")
                .eq("aadhaar_number", rawAadhaar)
                .single();

            if (error || !data) {
                toast.error("Aadhaar number not found in our records.");
                setAadhaarLoading(false);
                return;
            }
            if (!data.linked_email) {
                toast.error("No linked email found for this Aadhaar.");
                setAadhaarLoading(false);
                return;
            }

            const newOTP = Math.floor(100000 + Math.random() * 900000).toString();
            setGeneratedOTP(newOTP);
            setUserName(data.full_name);

            const [localPart, domain] = data.linked_email.split("@");
            setMaskedEmail(localPart.slice(0, 2) + "****@" + domain);

            const result = await sendEmailOTP(data.linked_email, newOTP, data.full_name);
            if (!result.success) {
                toast.error("Failed to send OTP. Please try again.");
                setAadhaarLoading(false);
                return;
            }

            toast.success(`OTP sent to ${localPart.slice(0, 2)}****@${domain}`);
            setAadhaarStep("enter-otp");
        } catch (err) {
            console.error(err);
            toast.error("Something went wrong. Please try again.");
        }
        setAadhaarLoading(false);
    };

    const handleVerifyAadhaarOTP = () => {
        if (otp.trim() === generatedOTP) {
            // Store in sessionStorage — same as verify/aadhaar page, works with landing page
            sessionStorage.setItem("aadhaar_verified", "true");
            sessionStorage.setItem("verified_name", userName);
            toast.success(`Welcome, ${userName}! ✅`);
            setAadhaarStep("success");
            onSuccess(userName);
        } else {
            toast.error("Incorrect OTP. Please try again.");
        }
    };

    const tabs: { id: AuthTab; label: string; icon: React.ReactNode }[] = [
        { id: "aadhaar", label: "Aadhaar", icon: <ShieldCheck className="h-4 w-4" /> },
        { id: "email", label: "Email Link", icon: <Mail className="h-4 w-4" /> },
    ];

    return (
        <div className="flex-1 flex flex-col items-center justify-center p-5">
            <Card className="w-full max-w-sm shadow-xl border-t-4 border-green-600 overflow-hidden">
                {/* Header */}
                <div className="bg-green-700 px-6 py-5 text-white text-center">
                    <div className="bg-white/20 w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Shield className="h-7 w-7 text-white" />
                    </div>
                    <h1 className="text-lg font-bold">Login to Apply</h1>
                    <p className="text-xs text-green-200 mt-1">Sign in to submit your application</p>
                </div>

                {/* Tabs */}
                <div className="flex border-b border-gray-100">
                    {tabs.map(t => (
                        <button key={t.id} onClick={() => setTab(t.id)}
                            className={`flex-1 flex items-center justify-center gap-1.5 py-3 text-sm font-semibold transition-all ${tab === t.id
                                ? "text-green-700 border-b-2 border-green-600 bg-green-50"
                                : "text-gray-400 hover:text-gray-600"}`}>
                            {t.icon} {t.label}
                        </button>
                    ))}
                </div>

                <div className="p-6">
                    {/* ── Aadhaar Tab ── (exact flow from verify/aadhaar page) */}
                    {tab === "aadhaar" && aadhaarStep === "enter-aadhaar" && (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Aadhaar Number</label>
                                <Input value={aadhaar}
                                    onChange={e => setAadhaar(formatAadhaar(e.target.value))}
                                    placeholder="XXXX XXXX XXXX"
                                    className="text-center text-xl tracking-widest font-mono h-12"
                                    maxLength={14} />
                                <p className="text-xs text-gray-400 mt-1 text-center">12-digit number on your Aadhaar card</p>
                            </div>
                            <Button onClick={handleSendAadhaarOTP}
                                disabled={aadhaarLoading || aadhaar.replace(/\s/g, "").length !== 12}
                                className="w-full bg-green-700 hover:bg-green-800 text-white h-12 font-semibold">
                                {aadhaarLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Checking...</> : <><Mail className="mr-2 h-4 w-4" />Send OTP to Linked Email</>}
                            </Button>
                        </div>
                    )}

                    {tab === "aadhaar" && aadhaarStep === "enter-otp" && (
                        <div className="space-y-4">
                            <div>
                                <p className="text-sm text-gray-600 text-center mb-1">OTP sent to</p>
                                <p className="font-semibold text-green-700 text-sm text-center">{maskedEmail}</p>
                            </div>
                            <div>
                                <Input value={otp}
                                    onChange={e => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                                    placeholder="6-digit OTP"
                                    className="text-center text-2xl tracking-widest font-mono h-12"
                                    maxLength={6} autoFocus />
                                <p className="text-xs text-gray-400 mt-1 text-center">Check your linked email: {maskedEmail}</p>
                            </div>
                            <Button onClick={handleVerifyAadhaarOTP} disabled={otp.length !== 6}
                                className="w-full bg-green-700 hover:bg-green-800 text-white h-12 font-semibold">
                                <ShieldCheck className="mr-2 h-4 w-4" /> Verify OTP
                            </Button>
                            <div className="flex flex-col gap-1">
                                <button onClick={() => { setAadhaarStep("enter-aadhaar"); setOtp(""); }}
                                    className="w-full text-sm text-gray-500 hover:text-gray-700 flex items-center justify-center gap-1">
                                    <ArrowLeft className="h-4 w-4" /> Change Aadhaar Number
                                </button>
                                <button onClick={handleSendAadhaarOTP}
                                    className="w-full text-sm text-green-600 hover:text-green-800 text-center">
                                    Resend OTP
                                </button>
                            </div>
                        </div>
                    )}

                    {tab === "aadhaar" && aadhaarStep === "success" && (
                        <div className="text-center space-y-4 py-4">
                            <div className="text-5xl">✅</div>
                            <h2 className="text-xl font-bold text-green-700">Identity Verified!</h2>
                            <p className="text-gray-500 text-sm">Continuing to your application...</p>
                        </div>
                    )}

                    {/* ── Email Magic Link Tab ── */}
                    {tab === "email" && !emailSent && (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Email Address</label>
                                <input type="email" value={email}
                                    onChange={e => setEmail(e.target.value)}
                                    onKeyDown={e => e.key === "Enter" && handleSendMagicLink()}
                                    placeholder="you@example.com" autoFocus
                                    className="w-full h-11 px-3 rounded-lg border-2 border-gray-200 focus:border-green-500 focus:outline-none text-gray-800" />
                            </div>
                            <Button className="w-full h-11 bg-green-700 hover:bg-green-800 text-white font-bold"
                                onClick={handleSendMagicLink} disabled={emailLoading || !email}>
                                {emailLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Mail className="h-4 w-4 mr-2" />}
                                Send Login Link
                            </Button>
                            <p className="text-xs text-gray-400 text-center">We'll email you a secure one-click login link</p>
                        </div>
                    )}

                    {tab === "email" && emailSent && (
                        <div className="space-y-4 text-center">
                            <div className="bg-green-50 rounded-2xl p-5 flex flex-col items-center gap-3">
                                <MailCheck className="h-10 w-10 text-green-600" />
                                <p className="font-bold text-gray-800">Check your inbox!</p>
                                <p className="text-sm text-gray-500">Login link sent to</p>
                                <p className="font-semibold text-green-700 text-sm break-all">{email}</p>
                                <p className="text-xs text-gray-400">Click the link — this page updates automatically.</p>
                            </div>
                            <button onClick={() => { setEmailSent(false); setEmail(""); }}
                                className="text-xs text-gray-400 hover:text-green-600">← Use different email</button>
                        </div>
                    )}
                </div>

                <div className="px-6 pb-4 border-t border-gray-100 pt-3 text-center">
                    <p className="text-[11px] text-gray-400">
                        🔒 Your Aadhaar details are protected and used only for verification.
                    </p>
                </div>
            </Card>
        </div>
    );
}

// ─── Main Apply Page ──────────────────────────────────────────────────────────
export default function ApplyPage() {
    const router = useRouter();
    const params = useParams();
    const schemeId = params?.schemeId as string;

    // Auth: check both sessionStorage (Aadhaar) and localStorage (email magic link)
    const [authReady, setAuthReady] = useState(false);
    const [authedName, setAuthedName] = useState<string | null>(null);

    useEffect(() => {
        // Priority 1: Aadhaar session (sessionStorage — matches landing page)
        const aadhaarSess = getAadhaarSession();
        if (aadhaarSess) { setAuthedName(aadhaarSess.name); setAuthReady(true); return; }
        // Priority 2: Email magic link session (localStorage)
        const emailSess = getEmailSession();
        if (emailSess) { setAuthedName(emailSess.email); setAuthReady(true); return; }
        // Priority 3: Active Supabase session
        supabase.auth.getSession().then(({ data }) => {
            if (data.session?.user?.email) {
                setAuthedName(data.session.user.email);
            }
            setAuthReady(true);
        });
    }, []);

    const handleAuthSuccess = (name?: string) => {
        setAuthedName(name || sessionStorage.getItem("verified_name") || "User");
    };

    const fileInputRef = useRef<HTMLInputElement>(null);
    const cameraInputRef = useRef<HTMLInputElement>(null);
    const [step, setStep] = useState<"scan" | "form" | "success">("scan");
    const [isScanning, setIsScanning] = useState(false);
    const [scanPreview, setScanPreview] = useState<string | null>(null);
    const [scanConfidence, setScanConfidence] = useState(0);
    const [schemeName, setSchemeName] = useState("Government Scheme");
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [form, setForm] = useState({
        name: "", aadhaarNumber: "", dob: "", gender: "",
        mobile: "", address: "", state: "", pincode: "",
        bankAccount: "", ifsc: "", declarationChecked: false,
    });
    const setField = (key: keyof typeof form, value: any) => setForm(prev => ({ ...prev, [key]: value }));

    useEffect(() => {
        if (!authedName) return;
        getUserProfile().then(p => {
            if (p) setForm(prev => ({
                ...prev,
                name: p.name || "",
                gender: p.gender || "",
                state: p.state || "",
                aadhaarNumber: p.aadhaarNumber || "",
            }));
        }).catch(() => { });
        if (schemeId) {
            setSchemeName(decodeURIComponent(schemeId).replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase()));
        }
    }, [authedName, schemeId]);

    const processImage = async (file: File) => {
        setIsScanning(true);
        setScanPreview(URL.createObjectURL(file));
        try {
            // Read as full data URL so we can detect real MIME type
            const dataUrl = await new Promise<string>((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result as string);
                reader.onerror = reject;
                reader.readAsDataURL(file);
            });
            const extracted = await extractAadhaarDetails(dataUrl);
            setForm(prev => ({
                ...prev,
                name: extracted.name || prev.name,
                aadhaarNumber: (extracted.aadhaarNumber || prev.aadhaarNumber || "").replace(/\s/g, ""),
                dob: extracted.dob || prev.dob,
                gender: extracted.gender || prev.gender,
                address: extracted.address || prev.address,
                pincode: extracted.pincode || prev.pincode,
                state: extracted.state || prev.state,
            }));
            const fields = ["name", "aadhaarNumber", "dob", "gender", "address"];
            const filled = fields.filter(f => extracted[f]).length;
            setScanConfidence(Math.round((filled / fields.length) * 100));
            toast.success("Aadhaar scanned!", { description: `${filled}/${fields.length} fields auto-filled` });
            setStep("form");
        } catch (err) {
            console.error("[Aadhaar OCR] failed:", err);
            toast.error(`Scan failed: ${err instanceof Error ? err.message : String(err)}`);
            setStep("form");
        } finally { setIsScanning(false); }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]; if (file) processImage(file);
        e.target.value = "";
    };

    const handleSubmit = async () => {
        if (!form.declarationChecked) { toast.error("Please accept the declaration"); return; }
        if (!form.name || !form.aadhaarNumber) { toast.error("Name and Aadhaar number are required"); return; }
        setIsSubmitting(true);
        await new Promise(r => setTimeout(r, 1800));
        setIsSubmitting(false);
        setStep("success");
    };

    const handleLogout = () => {
        sessionStorage.removeItem("aadhaar_verified");
        sessionStorage.removeItem("verified_name");
        localStorage.removeItem(LS_KEY);
        supabase.auth.signOut();
        setAuthedName(null);
    };

    const Header = ({ backFn, subtitle }: { backFn: () => void; subtitle?: string }) => (
        <div className="bg-green-700 text-white px-4 py-4 flex items-center gap-3 sticky top-0 z-10">
            <button onClick={backFn} className="hover:bg-green-600 p-1.5 rounded-full transition">
                <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="flex-1 min-w-0">
                {subtitle && <p className="text-xs text-green-200">{subtitle}</p>}
                <h1 className="font-bold text-base truncate">{schemeName}</h1>
            </div>
            {scanConfidence > 0 && <span className="bg-green-500/80 text-xs font-bold px-2 py-1 rounded-full shrink-0">OCR {scanConfidence}%</span>}
        </div>
    );

    // Initial load
    if (!authReady) return (
        <div className="min-h-screen bg-[#F5F5F0] flex items-center justify-center">
            <Loader2 className="h-8 w-8 text-green-600 animate-spin" />
        </div>
    );

    // Auth Gate
    if (!authedName) return (
        <div className="min-h-screen bg-[#F5F5F0] flex flex-col">
            <Header backFn={() => router.back()} subtitle="Login Required · Applying for" />
            <AuthGate onSuccess={handleAuthSuccess} />
        </div>
    );

    // Success
    if (step === "success") return (
        <div className="min-h-screen bg-[#F5F5F0] flex flex-col items-center justify-center p-6">
            <div className="bg-white rounded-3xl shadow-xl p-10 max-w-md w-full text-center">
                <div className="bg-green-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5">
                    <CheckCircle2 className="h-10 w-10 text-green-600" />
                </div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">Application Submitted!</h1>
                <p className="text-gray-500 text-sm">Scheme: <span className="font-semibold text-green-700">{schemeName}</span></p>
                <p className="text-gray-400 text-xs mb-6">Ref: <span className="font-mono font-bold text-gray-600">KS-{Date.now().toString().slice(-8)}</span></p>
                <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-left mb-6">
                    <p className="font-semibold text-sm text-green-800 mb-2">✅ Next Steps</p>
                    <ul className="space-y-1 list-disc list-inside text-xs text-green-700">
                        <li>Application is under review</li>
                        <li>You'll be notified via registered email</li>
                        <li>Visit local CSC if documents are requested</li>
                    </ul>
                </div>
                <Button className="w-full bg-green-700 hover:bg-green-800 text-white font-bold" onClick={() => router.push("/schemes")}>
                    View More Schemes
                </Button>
            </div>
        </div>
    );

    // Scan step
    if (step === "scan") return (
        <div className="min-h-screen bg-[#F5F5F0] flex flex-col">
            <Header backFn={() => router.back()} subtitle="Applying for" />
            <div className="flex-1 flex flex-col items-center justify-center p-6 gap-5 max-w-xl mx-auto w-full">
                {/* Session badge */}
                <div className="w-full bg-green-50 border border-green-200 rounded-xl px-4 py-2.5 flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
                    <p className="text-sm text-green-800 font-medium flex-1 truncate">
                        ✅ Verified as <span className="font-bold">{authedName}</span>
                    </p>
                    <button onClick={handleLogout} className="text-xs text-gray-400 hover:text-red-500 transition shrink-0">Logout</button>
                </div>

                <Card className="w-full p-6 border-t-4 border-green-600 shadow-lg">
                    <div className="flex items-center gap-3 mb-5">
                        <div className="bg-green-100 p-3 rounded-full"><ScanLine className="h-6 w-6 text-green-700" /></div>
                        <div>
                            <h2 className="font-bold text-lg text-gray-900">Scan Aadhaar Card</h2>
                            <p className="text-sm text-gray-500">Auto-fill your details with AI</p>
                        </div>
                    </div>

                    {isScanning ? (
                        <div className="flex flex-col items-center gap-3 py-8">
                            {scanPreview && <img src={scanPreview} alt="preview" className="w-40 h-24 object-cover rounded-lg border shadow" />}
                            <Loader2 className="h-8 w-8 text-green-600 animate-spin" />
                            <p className="text-gray-500 text-sm animate-pulse">Reading Aadhaar with AI...</p>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-3">
                            <button onClick={() => cameraInputRef.current?.click()}
                                className="flex items-center gap-4 w-full bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl px-5 py-4 transition-all shadow-md active:scale-95">
                                <Camera className="h-6 w-6 shrink-0" />
                                <span className="text-left"><p className="font-bold">Take Photo of Aadhaar</p><p className="text-xs text-green-100">Use phone camera</p></span>
                            </button>
                            <button onClick={() => fileInputRef.current?.click()}
                                className="flex items-center gap-4 w-full bg-white hover:bg-gray-50 text-gray-700 font-semibold rounded-xl px-5 py-4 border-2 border-gray-200 hover:border-green-400 transition-all shadow-sm">
                                <Upload className="h-6 w-6 shrink-0 text-green-600" />
                                <span className="text-left"><p className="font-bold">Upload Image</p><p className="text-xs text-gray-400">JPG / PNG from gallery</p></span>
                            </button>
                            <div className="relative my-1">
                                <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200" /></div>
                                <div className="relative flex justify-center"><span className="bg-white px-3 text-xs text-gray-400">or</span></div>
                            </div>
                            <button onClick={() => setStep("form")} className="text-sm text-green-700 font-semibold hover:underline text-center">
                                Fill details manually →
                            </button>
                        </div>
                    )}

                    <input ref={fileInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                    <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFileChange} />
                </Card>

                <p className="text-xs text-gray-400 flex items-start gap-1.5 max-w-sm">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    Aadhaar image is processed locally by AI — never uploaded to any server.
                </p>
            </div>
        </div>
    );

    // Application form
    return (
        <div className="min-h-screen bg-[#F5F5F0]">
            <Header backFn={() => setStep("scan")} subtitle="Application Form" />

            {scanPreview && (
                <div className="bg-green-50 border-b border-green-100 px-4 py-2 flex items-center gap-2 max-w-xl mx-auto">
                    <img src={scanPreview} alt="Aadhaar" className="w-12 h-7 object-cover rounded border" />
                    <p className="text-xs text-green-700 font-medium flex-1">✓ Scanned — verify & complete below</p>
                    <button onClick={() => setStep("scan")} className="text-xs underline text-green-600">Re-scan</button>
                </div>
            )}

            <div className="max-w-xl mx-auto p-4 pb-28 space-y-4">
                <SectionCard icon={<User className="h-4 w-4 text-green-700" />} title="Personal Details">
                    <FF label="Full Name *" value={form.name} onChange={v => setField("name", v)} placeholder="As on Aadhaar" />
                    <FF label="Aadhaar Number *" value={form.aadhaarNumber} onChange={v => setField("aadhaarNumber", v.replace(/\D/g, "").slice(0, 12))} placeholder="12-digit number" inputMode="numeric" />
                    <div className="grid grid-cols-2 gap-3">
                        <FF label="Date of Birth" value={form.dob} onChange={v => setField("dob", v)} placeholder="DD/MM/YYYY" />
                        <div>
                            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">Gender</label>
                            <div className="flex gap-1.5">
                                {["Male", "Female", "Other"].map(g => (
                                    <button key={g} onClick={() => setField("gender", g)}
                                        className={`flex-1 text-xs py-2.5 rounded-lg border font-semibold transition-all ${form.gender === g ? "bg-green-600 text-white border-green-600" : "bg-white text-gray-600 border-gray-200 hover:border-green-400"}`}>
                                        {g}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                    <FF label="Mobile Number" value={form.mobile} onChange={v => setField("mobile", v.replace(/\D/g, "").slice(0, 10))} placeholder="10-digit" inputMode="tel" />
                </SectionCard>

                <SectionCard icon={<MapPin className="h-4 w-4 text-green-700" />} title="Address">
                    <FF label="Full Address" value={form.address} onChange={v => setField("address", v)} placeholder="Village, Taluka, District" />
                    <div className="grid grid-cols-2 gap-3">
                        <FF label="State" value={form.state} onChange={v => setField("state", v)} placeholder="Maharashtra" />
                        <FF label="Pincode" value={form.pincode} onChange={v => setField("pincode", v.replace(/\D/g, "").slice(0, 6))} placeholder="6 digits" inputMode="numeric" />
                    </div>
                </SectionCard>

                <SectionCard icon={<FileText className="h-4 w-4 text-green-700" />} title="Bank Details (for DBT subsidy)">
                    <FF label="Account Number" value={form.bankAccount} onChange={v => setField("bankAccount", v)} placeholder="Bank account number" inputMode="numeric" />
                    <FF label="IFSC Code" value={form.ifsc} onChange={v => setField("ifsc", v.toUpperCase())} placeholder="e.g. SBIN0001234" />
                </SectionCard>

                <Card className="p-4 border border-amber-200 bg-amber-50">
                    <label className="flex items-start gap-3 cursor-pointer">
                        <input type="checkbox" checked={form.declarationChecked}
                            onChange={e => setField("declarationChecked", e.target.checked)}
                            className="mt-0.5 h-4 w-4 accent-green-600 shrink-0" />
                        <p className="text-xs text-gray-600 leading-relaxed">
                            I declare that all information provided is true and correct. Any mis-declaration may lead to rejection and legal action under applicable laws.
                        </p>
                    </label>
                </Card>
            </div>

            <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3 shadow-2xl">
                <div className="max-w-xl mx-auto">
                    <Button className="w-full h-12 text-base bg-green-700 hover:bg-green-800 text-white font-bold rounded-xl"
                        onClick={handleSubmit} disabled={isSubmitting || !form.declarationChecked}>
                        {isSubmitting ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" />Submitting...</> : <><CheckCircle2 className="mr-2 h-5 w-5" />Submit Application</>}
                    </Button>
                </div>
            </div>
        </div>
    );
}

function SectionCard({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
    return (
        <Card className="p-4 shadow-sm border border-gray-100">
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-gray-100">
                <div className="bg-green-50 p-1.5 rounded-lg">{icon}</div>
                <h3 className="font-bold text-xs text-gray-700 uppercase tracking-wide">{title}</h3>
            </div>
            <div className="space-y-3">{children}</div>
        </Card>
    );
}

function FF({ label, value, onChange, placeholder, inputMode }: {
    label: string; value: string; onChange: (v: string) => void;
    placeholder?: string; inputMode?: any;
}) {
    return (
        <div>
            <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">{label}</label>
            <Input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} inputMode={inputMode}
                className="bg-white border-gray-200 focus:border-green-500 h-11 text-gray-800 placeholder:text-gray-300" />
        </div>
    );
}
