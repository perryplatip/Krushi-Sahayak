"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { sendEmailOTP } from "@/lib/emailService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { ShieldCheck, Mail, Loader2, ArrowLeft } from "lucide-react";

type Step = "enter-aadhaar" | "enter-otp" | "success";

export default function AadhaarVerifyPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const redirectTo = searchParams.get("redirect") || "/schemes";

    const [step, setStep] = useState<Step>("enter-aadhaar");
    const [aadhaar, setAadhaar] = useState("");
    const [otp, setOtp] = useState("");
    const [generatedOTP, setGeneratedOTP] = useState("");
    const [maskedEmail, setMaskedEmail] = useState("");
    const [userName, setUserName] = useState("");
    const [loading, setLoading] = useState(false);

    const formatAadhaar = (val: string) =>
        val.replace(/\D/g, "").slice(0, 12).replace(/(\d{4})(?=\d)/g, "$1 ");

    const handleSendOTP = async () => {
        const rawAadhaar = aadhaar.replace(/\s/g, "");
        if (rawAadhaar.length !== 12) {
            toast.error("Please enter a valid 12-digit Aadhaar number.");
            return;
        }
        setLoading(true);
        try {
            // 1. Check our mock registry
            const { data, error } = await supabase
                .from("aadhaar_registry")
                .select("full_name, linked_email, linked_mobile")
                .eq("aadhaar_number", rawAadhaar)
                .single();

            if (error || !data) {
                toast.error("Aadhaar number not found in our records.");
                setLoading(false);
                return;
            }

            if (!data.linked_email) {
                toast.error("No linked email found for this Aadhaar.");
                setLoading(false);
                return;
            }

            // 2. Generate OTP
            const newOTP = Math.floor(100000 + Math.random() * 900000).toString();
            setGeneratedOTP(newOTP);
            setUserName(data.full_name);

            // 3. Mask email for display (e.g., ni****.p***@example.com)
            const [localPart, domain] = data.linked_email.split("@");
            const masked = localPart.slice(0, 2) + "****@" + domain;
            setMaskedEmail(masked);

            // 4. Send OTP via EmailJS
            const result = await sendEmailOTP(data.linked_email, newOTP, data.full_name);

            if (!result.success) {
                toast.error("Failed to send OTP. Please try again.");
                setLoading(false);
                return;
            }

            toast.success(`OTP sent to ${masked}`);
            setStep("enter-otp");
        } catch (err) {
            console.error(err);
            toast.error("Something went wrong. Please try again.");
        }
        setLoading(false);
    };

    const handleVerifyOTP = () => {
        if (otp.trim() === generatedOTP) {
            toast.success(`Welcome, ${userName}! Verified ✅`);
            setStep("success");
            // Store verification status in sessionStorage
            sessionStorage.setItem("aadhaar_verified", "true");
            sessionStorage.setItem("verified_name", userName);
            setTimeout(() => router.push(redirectTo), 1500);
        } else {
            toast.error("Incorrect OTP. Please try again.");
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">

                {/* Header */}
                <div className="text-center mb-8">
                    <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <ShieldCheck className="h-8 w-8 text-green-700" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900">Aadhaar Verification</h1>
                    <p className="text-gray-500 mt-2 text-sm">
                        {step === "enter-aadhaar"
                            ? "Enter your Aadhaar number to verify your identity"
                            : `OTP sent to ${maskedEmail}`}
                    </p>
                </div>

                {/* Step 1: Enter Aadhaar */}
                {step === "enter-aadhaar" && (
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Aadhaar Number
                            </label>
                            <Input
                                value={aadhaar}
                                onChange={(e) => setAadhaar(formatAadhaar(e.target.value))}
                                placeholder="XXXX XXXX XXXX"
                                className="text-center text-xl tracking-widest font-mono h-12"
                                maxLength={14}
                            />
                            <p className="text-xs text-gray-400 mt-1 text-center">
                                12-digit number on your Aadhaar card
                            </p>
                        </div>
                        <Button
                            onClick={handleSendOTP}
                            disabled={loading || aadhaar.replace(/\s/g, "").length !== 12}
                            className="w-full bg-green-700 hover:bg-green-800 text-white h-12 font-semibold"
                        >
                            {loading ? (
                                <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Checking...</>
                            ) : (
                                <><Mail className="mr-2 h-4 w-4" /> Send OTP to Email</>
                            )}
                        </Button>
                        <button
                            onClick={() => router.back()}
                            className="w-full text-sm text-gray-500 hover:text-gray-700 flex items-center justify-center gap-1 mt-2"
                        >
                            <ArrowLeft className="h-4 w-4" /> Go Back
                        </button>
                    </div>
                )}

                {/* Step 2: Enter OTP */}
                {step === "enter-otp" && (
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Enter OTP
                            </label>
                            <Input
                                value={otp}
                                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                                placeholder="6-digit OTP"
                                className="text-center text-2xl tracking-widest font-mono h-12"
                                maxLength={6}
                            />
                            <p className="text-xs text-gray-400 mt-1 text-center">
                                Check your email: {maskedEmail}
                            </p>
                        </div>
                        <Button
                            onClick={handleVerifyOTP}
                            disabled={otp.length !== 6}
                            className="w-full bg-green-700 hover:bg-green-800 text-white h-12 font-semibold"
                        >
                            <ShieldCheck className="mr-2 h-4 w-4" /> Verify OTP
                        </Button>
                        <button
                            onClick={() => { setStep("enter-aadhaar"); setOtp(""); }}
                            className="w-full text-sm text-gray-500 hover:text-gray-700 flex items-center justify-center gap-1"
                        >
                            <ArrowLeft className="h-4 w-4" /> Change Aadhaar Number
                        </button>
                        <button
                            onClick={handleSendOTP}
                            className="w-full text-sm text-green-600 hover:text-green-800 text-center"
                        >
                            Resend OTP
                        </button>
                    </div>
                )}

                {/* Step 3: Success */}
                {step === "success" && (
                    <div className="text-center space-y-4">
                        <div className="text-6xl">✅</div>
                        <h2 className="text-xl font-bold text-green-700">Identity Verified!</h2>
                        <p className="text-gray-500">Redirecting you now...</p>
                    </div>
                )}

                {/* Info Footer */}
                <div className="mt-6 pt-4 border-t border-gray-100">
                    <p className="text-xs text-gray-400 text-center">
                        🔒 Your Aadhaar details are protected and used only for verification.
                    </p>
                </div>
            </div>
        </div>
    );
}
