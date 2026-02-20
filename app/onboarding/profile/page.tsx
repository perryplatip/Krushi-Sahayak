"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Mic, CheckCircle2, MapPin, ChevronRight, Loader2 } from "lucide-react";
import { saveUserProfile } from "@/services/offlineStorage";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

const STEPS = [
    {
        id: "location",
        question: "Where is your farm located?",
        hint: "District, Village",
        icon: MapPin
    },
    {
        id: "land_crops",
        question: "How much land do you own, and what do you grow?",
        hint: "Acres, Crops",
        icon: CheckCircle2
    },
    {
        id: "income",
        question: "What is your annual family income?",
        hint: "Amount in Rupees",
        icon: CheckCircle2
    },
    {
        id: "caste",
        question: "Which social category do you belong to?",
        hint: "General, OBC, SC, ST",
        icon: CheckCircle2
    },
    {
        id: "gender",
        question: "What is your gender?",
        hint: "Tap to select",
        icon: CheckCircle2
    },
    {
        id: "age",
        question: "How old are you?",
        hint: "Your age in years",
        icon: CheckCircle2
    }
];

export default function ProfileWizard() {
    const router = useRouter();
    const { user } = useAuth();
    const [currentStep, setCurrentStep] = useState(0);
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState("");
    const [isProcessing, setIsProcessing] = useState(false);

    // Use ref to keep track of recognition instance
    const recognitionRef = useRef<any>(null);

    // Separate interim display text from final committed transcript
    const [interimText, setInterimText] = useState("");

    // Form State
    const [formData, setFormData] = useState({
        name: "",
        aadhaar: "",
        language: "en",
        district: "",
        village: "",
        state: "",
        landSize: "",
        crops: [] as string[],
        income: "",
        caste: "",
        gender: "",
        age: ""
    });

    // Derived Progress
    const progress = ((currentStep + 1) / STEPS.length) * 100;

    // Check for OCR Mock Data & Language Pref
    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const storedLang = localStorage.getItem("app_language") || "en";

        // Initialize form with language immediately
        setFormData(prev => ({
            ...prev,
            language: storedLang
        }));

        if (params.get('ocr') === 'true') {
            setFormData(prev => ({
                ...prev,
                name: params.get('name') || "Authenticated Farmer",
                aadhaar: params.get('aadhaar') || "",
                district: params.get('district') || "Nashik",
                village: params.get('village') || "Lasalgaon",
                caste: "General"
            }));
        }
    }, []);

    // Manual Input State
    const [isManualMode, setIsManualMode] = useState(false);
    const [manualInput, setManualInput] = useState("");

    // Real Voice Interaction
    const toggleListening = () => {
        if (isListening) {
            stopListening();
            return;
        }
        startListening();
    };

    const startListening = () => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

        if (!SpeechRecognition) {
            alert("Voice recognition is not supported in this browser. Please try Chrome.");
            return;
        }

        const recognition = new SpeechRecognition();
        recognitionRef.current = recognition;

        // map 'hi', 'mr' etc to locale codes
        const localeMap: Record<string, string> = {
            'en': 'en-IN',
            'hi': 'hi-IN',
            'mr': 'mr-IN',
            'gu': 'gu-IN',
            'bn': 'bn-IN',
            'ta': 'ta-IN',
            'te': 'te-IN',
            'kn': 'kn-IN',
            'ml': 'ml-IN',
            'pa': 'pa-IN',
            'or': 'or-IN', // Odia often not fully supported, fallback might happen
            'ur': 'ur-IN'
        };

        const langCode = localeMap[formData.language] || 'en-IN';
        console.log("Starting recognition for language:", langCode);

        recognition.lang = langCode;
        recognition.interimResults = true;
        recognition.continuous = false; // Stop after one sentence for simplicity in this wizard

        setIsListening(true);
        setTranscript(""); // Clear previous

        recognition.onstart = () => {
            console.log("Voice recognition started");
        };

        recognition.onresult = (event: any) => {
            let interim = "";
            let finalTranscript = "";
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const text = event.results[i][0].transcript;
                if (event.results[i].isFinal) {
                    finalTranscript += text;
                } else {
                    interim += text;
                }
            }
            // Show interim text live for feedback
            setInterimText(interim);
            // Only commit final results to transcript for processing
            if (finalTranscript) {
                setTranscript(prev => prev + finalTranscript);
                setInterimText("");
            }
        };

        recognition.onerror = (event: any) => {
            // Ignore common/expected errors to avoid console noise
            if (event.error === 'no-speech') {
                console.log("Voice: No speech detected (User silent)");
                setIsListening(false);
                return;
            }

            console.error("Speech recognition error", event.error);
            setIsListening(false);

            if (event.error === 'network') {
                toast.error("Network Error: Please check internet connection.");
            } else if (event.error === 'not-allowed') {
                toast.error("Microphone access denied. Please allow it.");
            } else {
                toast.error(`Voice Error: ${event.error}. Please try again.`);
            }
        };

        recognition.onend = () => {
            console.log("Voice recognition ended");
            setIsListening(false);
            setInterimText(""); // Clear any leftover interim
            // We'll rely on the useEffect below to process the final transcript
        };

        recognition.start();
    };

    const stopListening = () => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
            setIsListening(false);
        }
    };

    // Auto-process when silence falls (listening stops) and we have text
    useEffect(() => {
        if (!isListening && transcript && !isManualMode) {
            console.log("Processing finished transcript:", transcript);
            processAnswer(currentStep, transcript);
        }
    }, [isListening, transcript, currentStep, isManualMode]);


    const processAnswer = (step: number, overrideInput?: string) => {
        setIsProcessing(true);

        const rawText = overrideInput || transcript || manualInput;
        if (!rawText) {
            setIsProcessing(false);
            return;
        }

        // Helper to remove common "stop phrases" and clean input
        const cleanInput = (text: string) => {
            let cleaned = text.toLowerCase();
            const stopPhrases = [
                "i live in", "i am from", "my village is", "my farm is in", "my farm is at", "located in", "located at",
                "i own", "i have", "my land is", "i grow", "we grow", "my income is", "earning is", "annual income",
                "i belong to", "my caste is", "category is"
            ];
            stopPhrases.forEach(phrase => {
                cleaned = cleaned.replace(phrase, "");
            });
            // Remove punctuation/extra spaces
            return cleaned.replace(/[.]/g, "").trim();
        };

        // Helper to capitalize words
        const toTitleCase = (str: string) => {
            return str.replace(/\b\w/g, char => char.toUpperCase());
        };

        setTimeout(() => {
            const cleanedText = cleanInput(rawText);
            const lowerText = rawText.toLowerCase(); // Keep original for context checks if needed

            // 1. Location (Step 0)
            if (step === 0) {
                let district = "Nashik"; // Default fallback
                let village = "Lasalgaon";

                // Strategy 1: Split by comma (Highest confidence)
                if (cleanedText.includes(",")) {
                    const parts = cleanedText.split(",");
                    village = toTitleCase(parts[0].trim());
                    district = toTitleCase(parts[1].trim());
                }
                // Strategy 2: "Village district" pattern (simple space split if 2 words)
                else {
                    const parts = cleanedText.split(/\s+/);
                    if (parts.length >= 2) {
                        // Assuming last word is district, everything else is village
                        district = toTitleCase(parts.pop() || "");
                        village = toTitleCase(parts.join(" "));
                    } else if (parts.length === 1) {
                        village = toTitleCase(parts[0]);
                        // Keep default district
                    }
                }

                setFormData(prev => ({ ...prev, district, village }));
            }

            // 2. Land & Crops (Step 1)
            if (step === 1) {
                // Land Size: support digits AND Marathi/Hindi word numbers
                const landWordMap: Record<string, number> = {
                    '\u090f\u0915': 1, 'ek': 1, 'one': 1,
                    '\u0926\u094b\u0928': 2, '\u0926\u094b': 2, 'don': 2, 'do': 2, 'two': 2,
                    '\u0924\u0940\u0928': 3, 'teen': 3, 'three': 3, 'tin': 3,
                    '\u091a\u093e\u0930': 4, 'char': 4, 'chaar': 4, 'four': 4,
                    '\u092a\u093e\u091a': 5, '\u092a\u093e\u0902\u091a': 5, 'paach': 5, 'panch': 5, 'five': 5,
                    '\u0938\u0939\u093e': 6, 'saha': 6, 'six': 6,
                    '\u0938\u093e\u0924': 7, 'saat': 7, 'seven': 7,
                    '\u0906\u0920': 8, 'aath': 8, 'eight': 8,
                    '\u0928\u0935': 9, '\u0928\u0909': 9, 'nav': 9, 'nau': 9, 'nine': 9,
                    '\u0926\u0939\u093e': 10, 'daha': 10, 'das': 10, 'ten': 10,
                };
                const landText = cleanedText.replace(/,/g, "");
                let landSize = "0";
                // First try digit match
                const digitLandM = landText.match(/(\d+(\.\d+)?)/);
                if (digitLandM) {
                    landSize = digitLandM[0];
                } else {
                    // Try Marathi/Hindi word match in rawText
                    const rawWords = [...rawText.toLowerCase().split(/\s+/), ...cleanedText.toLowerCase().split(/\s+/)];
                    for (const w of rawWords) {
                        // strip trailing punctuation
                        const clean = w.replace(/[^\u0900-\u097fa-z0-9.]/g, '');
                        if (landWordMap[clean] !== undefined) {
                            landSize = String(landWordMap[clean]);
                            break;
                        }
                    }
                }

                // Extract Crops: Keyword matching from a list of common Indian crops
                const detectedCrops: string[] = [];
                const commonCrops = [
                    "onion", "pyaj", "kanda", "कांदा",
                    "wheat", "gehu", "gavhu", "गहू", "गेहू",
                    "rice", "paddy", "chawal", "tandul", "bhat", "bhaat", "भात", "तांदूळ",
                    "cotton", "kapas", "kapus", "कापूस",
                    "soybean", "soyabean", "सोयाबीन",
                    "sugarcane", "ganna", "oos", "उस", "ऊस",
                    "bajra", "bajri", "बाजरी",
                    "maize", "makka", "maka", "मका",
                    "tur", "arhar", "तूर",
                    "moong", "mug", "मूग",
                    "gram", "chana", "harbara", "हरभरा",
                    "jowar", "jwari", "ज्वारी",
                    "groundnut", "mungfali", "shengdana", "शेंगदाणा",
                    "tomato", "tamatar", "टोमॅटो",
                    "potato", "aloo", "batata", "बटाटा",
                    "grapes", "angur", "draksha", "द्राक्षा", "द्राक्ष",
                    "pomegranate", "anar", "dalimb", "डाळिंब",
                    "turmeric", "haldi", "halad", "हळद"
                ];

                commonCrops.forEach(crop => {
                    // Check raw transcript too (for Devanagari)
                    if (rawText.includes(crop) || lowerText.includes(crop)) {
                        let standardName = crop.charAt(0).toUpperCase() + crop.slice(1);
                        if (["pyaj", "kanda", "कांदा"].includes(crop)) standardName = "Onion";
                        if (["gehu", "gavhu", "गहू", "गेहू"].includes(crop)) standardName = "Wheat";
                        if (["chawal", "tandul", "bhat", "bhaat", "भात", "तांदूळ"].includes(crop)) standardName = "Rice";
                        if (["kapas", "kapus", "कापूस"].includes(crop)) standardName = "Cotton";
                        if (["soyabean", "सोयाबीन"].includes(crop)) standardName = "Soybean";
                        if (["ganna", "oos", "उस", "ऊस"].includes(crop)) standardName = "Sugarcane";
                        if (["bajri", "बाजरी"].includes(crop)) standardName = "Bajra";
                        if (["makka", "maka", "मका"].includes(crop)) standardName = "Maize";
                        if (["arhar", "तूर"].includes(crop)) standardName = "Tur";
                        if (["mug", "मूग"].includes(crop)) standardName = "Moong";
                        if (["chana", "harbara", "हरभरा"].includes(crop)) standardName = "Gram";
                        if (["jwari", "ज्वारी"].includes(crop)) standardName = "Jowar";
                        if (["mungfali", "shengdana", "शेंगदाणा"].includes(crop)) standardName = "Groundnut";
                        if (["tamatar", "टोमॅटो"].includes(crop)) standardName = "Tomato";
                        if (["aloo", "batata", "बटाटा"].includes(crop)) standardName = "Potato";
                        if (["angur", "draksha", "द्राक्षा", "द्राक्ष"].includes(crop)) standardName = "Grapes";
                        if (["anar", "dalimb", "डाळिंब"].includes(crop)) standardName = "Pomegranate";
                        if (["haldi", "halad", "हळद"].includes(crop)) standardName = "Turmeric";
                        if (!detectedCrops.includes(standardName)) detectedCrops.push(standardName);
                    }
                });

                // Fallback: only use raw text if it's a clean short word (avoid full Marathi sentences)
                if (detectedCrops.length === 0) {
                    const remaining = cleanedText.replace(/(\d+(\.\d+)?)/, "").replace(/acres?/gi, "").replace(/\u090f\u0915\u0930/g, "").replace(/and/gi, "").replace(/\b(ek|do|don|teen|char|paach|panch|saha|saat|aath|nav|nau|daha|das)\b/gi, "").trim();
                    // Only use if it's short (1-2 words) to avoid dumping full sentences
                    if (remaining.length > 1 && remaining.split(/\s+/).length <= 2) {
                        detectedCrops.push(toTitleCase(remaining));
                    }
                }

                setFormData(prev => ({ ...prev, landSize, crops: detectedCrops }));
            }

            // 3. Income (Step 2)
            // 3. Income (Step 2)
            if (step === 2) {
                let income = "0";

                // Advanced Spoken Number Parser for Indian Context — FIXED for compound amounts
                const parseSpokenNumber = (text: string) => {
                    const lower = text.toLowerCase().replace(/,/g, "").trim();

                    // Map Devanagari digits to ASCII
                    const scriptDigits: Record<string, string> = {
                        '\u0966': '0', '\u0967': '1', '\u0968': '2', '\u0969': '3', '\u096a': '4',
                        '\u096b': '5', '\u096c': '6', '\u096d': '7', '\u096e': '8', '\u096f': '9'
                    };
                    const latinized = lower.replace(/[\u0966-\u096f]/g, d => scriptDigits[d] || d);

                    const wordToNum: Record<string, number> = {
                        // English
                        'one': 1, 'two': 2, 'three': 3, 'four': 4, 'five': 5,
                        'six': 6, 'seven': 7, 'eight': 8, 'nine': 9, 'ten': 10,
                        'twenty': 20, 'thirty': 30, 'forty': 40, 'fifty': 50,
                        'sixty': 60, 'seventy': 70, 'eighty': 80, 'ninety': 90,
                        // Hindi romanized
                        'ek': 1, 'ik': 1, 'do': 2, 'don': 2, 'teen': 3, 'tin': 3,
                        'char': 4, 'chaar': 4, 'paach': 5, 'pach': 5, 'panch': 5,
                        'che': 6, 'sah': 6, 'saha': 6, 'saat': 7, 'sat': 7,
                        'aath': 8, 'nau': 9, 'nav': 9, 'das': 10, 'daha': 10,
                        'bees': 20, 'vis': 20, 'tis': 30, 'chalis': 40,
                        'pachasa': 50, 'pannas': 50, 'sath': 60, 'sattar': 70,
                        'assi': 80, 'navvad': 90, 'nabbe': 90,
                        'sau': 100, 'shambhar': 100,
                        // Devanagari
                        '\u090f\u0915': 1, '\u0926\u094b\u0928': 2, '\u0926\u094b': 2,
                        '\u0924\u0940\u0928': 3, '\u091a\u093e\u0930': 4,
                        '\u092a\u093e\u091a': 5, '\u092a\u093e\u0902\u091a': 5,
                        '\u0938\u0939\u093e': 6, '\u091b\u0939': 6,
                        '\u0938\u093e\u0924': 7, '\u0906\u0920': 8,
                        '\u0928\u0909': 9, '\u0928\u0935': 9,
                        '\u0926\u0939\u093e': 10, '\u0926\u0938': 10,
                        '\u0935\u0940\u0938': 20, '\u092c\u0940\u0938': 20,
                        '\u0924\u093f\u0938': 30, '\u0924\u0940\u0938': 30,
                        '\u091a\u093e\u0933\u0940\u0938': 40, '\u092a\u0928\u094d\u0928\u093e\u0938': 50,
                        '\u0938\u093e\u0920': 60, '\u0938\u0924\u094d\u0924\u0930': 70,
                        '\u0910\u0902\u0936\u0940': 80, '\u0928\u092c\u094d\u092c\u0926': 90,
                        '\u0936\u0902\u092d\u0930': 100, '\u0936\u0924': 100,
                    };

                    // Helper: convert a text segment to a number (digit > word-map, 0 if not found)
                    const segmentToNum = (seg: string): number => {
                        const s = seg.trim();
                        if (!s) return 0;
                        // Try Arabic/Devanagari digits first
                        const digitMatch = s.match(/(\d+(\.\d+)?)/);
                        if (digitMatch) return parseFloat(digitMatch[0]);
                        // Try word-map — scan each whitespace-delimited token
                        for (const w of s.split(/\s+/)) {
                            if (wordToNum[w] !== undefined) return wordToNum[w];
                        }
                        return 0; // unknown segment contributes 0 (not 1, to avoid phantom adds)
                    };

                    // Compound parser: "1 lakh 50 hajar" = 1×100000 + 50×1000 = 150000
                    // Work on a SINGLE string (latinized digits + Devanagari words preserved).
                    // Concatenating latinized+lower used to double the text causing spurious remainders.
                    const MULTIPLIERS: [RegExp, number][] = [
                        [/crore|cr\b|koti|karod|\u0915\u0930\u094b\u0921/i, 10000000],
                        [/lakh|lac|laakh|lakha|\u0932\u093e\u0916/i, 100000],
                        [/thousand|hajar|hazar|\u0939\u091c\u093e\u0930/i, 1000],
                    ];

                    let total = 0;
                    // Use latinized (script digits → ASCII) but keep Devanagari words intact
                    let remaining = latinized;

                    for (const [pattern, factor] of MULTIPLIERS) {
                        const match = remaining.match(pattern);
                        if (match && match.index !== undefined) {
                            const coefficientText = remaining.slice(0, match.index);
                            // If no coefficient found before multiplier, default to 1 (e.g. "लाख" alone = 100000)
                            const coefficient = segmentToNum(coefficientText) || 1;
                            total += coefficient * factor;
                            // Continue with ONLY the text after this multiplier keyword
                            remaining = remaining.slice(match.index + match[0].length).trim();
                        }
                    }

                    // Any leftover plain number (e.g. the "50" in "1 lakh 50")
                    const leftover = segmentToNum(remaining);
                    // Only add leftover if it's clearly a number (non-zero and text has recognisable digits/words)
                    if (leftover > 0) total += leftover;

                    return total;
                };

                const parsedIncome = parseSpokenNumber(cleanedText);
                if (parsedIncome > 0) {
                    income = parsedIncome.toString();
                }

                setFormData(prev => ({ ...prev, income }));
            }

            // 4. Caste (Step 3)
            if (step === 3) {
                let caste = "General"; // Default
                const fullText = rawText.toLowerCase();

                if (
                    fullText.includes("obc") ||
                    fullText.includes("other backward") ||
                    fullText.includes("ओबीसी") ||
                    fullText.includes("ओ बी सी")
                ) caste = "OBC";
                else if (
                    fullText.includes("sc") ||
                    fullText.includes("एस सी") ||
                    fullText.includes("scheduled caste") ||
                    fullText.includes("dalit") ||
                    fullText.includes("अनुसूचित जाती")
                ) caste = "SC";
                else if (
                    fullText.includes("st") ||
                    fullText.includes("एस टी") ||
                    fullText.includes("scheduled tribe") ||
                    fullText.includes("adivasi") ||
                    fullText.includes("आदिवासी") ||
                    fullText.includes("अनुसूचित जनजाती")
                ) caste = "ST";
                else if (
                    fullText.includes("nt") ||
                    fullText.includes("nomadic") ||
                    fullText.includes("भटके")
                ) caste = "NT";
                else if (
                    fullText.includes("general") ||
                    fullText.includes("open") ||
                    fullText.includes("खुला") ||
                    fullText.includes("सामान्य")
                ) caste = "General";

                setFormData(prev => ({ ...prev, caste }));
            }

            // 5. Gender (Step 4) — handled via tap buttons, processAnswer just stores voice fallback
            if (step === 4) {
                const fullText = rawText.toLowerCase();
                let gender = "Male";
                if (fullText.includes("female") || fullText.includes("woman") || fullText.includes("महिला") || fullText.includes("स्त्री")) gender = "Female";
                else if (fullText.includes("other") || fullText.includes("अन्य")) gender = "Other";
                setFormData(prev => ({ ...prev, gender }));
            }

            // 6. Age (Step 5)
            if (step === 5) {
                const ageMatch = rawText.replace(/,/g, "").match(/(\d+)/);
                const age = ageMatch ? ageMatch[1] : "";
                setFormData(prev => ({ ...prev, age }));
            }

            setIsProcessing(false);
        }, 800);
    };

    const handleManualSubmit = () => {
        if (!manualInput.trim()) return;
        setTranscript(manualInput);
        processAnswer(currentStep, manualInput); // Pass directly
        setManualInput("");
        setIsManualMode(false);
    };

    const handleNext = async () => {
        if (currentStep < STEPS.length - 1) {
            setCurrentStep(prev => prev + 1);
            setTranscript("");
        } else {
            // Finish
            // 1. Save Local (Offline First)
            await saveUserProfile({
                name: formData.name || "Guest Farmer",
                aadhaarNumber: formData.aadhaar,
                language: formData.language,
                age: formData.age ? Number(formData.age) : undefined,
                landSize: Number(formData.landSize),
                income: Number(formData.income),
                state: formData.state || "Maharashtra",
                district: formData.district,
                village: formData.village,
                caste: formData.caste,
                gender: formData.gender || "Male",
                crops: formData.crops as string[]
            });

            // 2. Save to Supabase (Cloud) - ONLY IF LOGGED IN
            if (user) {
                try {
                    const { error } = await supabase.from('farmer_profiles').upsert({
                        user_id: user.id,
                        full_name: formData.name,
                        aadhaar_number: formData.aadhaar,
                        language_preference: formData.language,
                        state: formData.state || "Maharashtra",
                        district: formData.district,
                        village: formData.village,
                        land_size_acres: Number(formData.landSize),
                        annual_income: Number(formData.income),
                        caste_category: formData.caste,
                        gender: formData.gender || "Male",
                        age: formData.age ? Number(formData.age) : null,
                        crops_grown: formData.crops as string[]
                    });
                    if (error) {
                        console.error("Supabase Save Error Details:", JSON.stringify(error, null, 2));
                        // toast.error(`Cloud Save Failed: ${JSON.stringify(error)}`); - Suppress for demo if needed
                    } else {
                        toast.success("Profile Synced to Cloud!");
                    }
                } catch (err: any) {
                    console.error("Supabase Exception:", err);
                }
                router.push("/schemes");
            } else {
                // GUEST MODE: Save Local & Redirect to Public Schemes
                toast.success("Eligibility Checked! Showing Schemes...");
                router.push("/schemes?journey=guest");
            }
        }
    };

    const StepIcon = STEPS[currentStep].icon;

    return (
        <div className="min-h-screen bg-[#F5F5F0] flex flex-col p-4">
            {/* Header / Progress */}
            <div className="mb-8 pt-4">
                <div className="flex justify-between text-sm font-medium text-gray-500 mb-2">
                    <span>Question {currentStep + 1} of {STEPS.length}</span>
                    <span>{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} className="h-2 bg-gray-200" />
            </div>

            {/* Main Card */}
            <Card className="flex-1 flex flex-col justify-between p-6 shadow-lg border-t-4 border-green-600">

                <div className="flex flex-col items-center text-center space-y-6 mt-4">
                    <div className="bg-green-100 p-4 rounded-full">
                        <StepIcon className="h-8 w-8 text-green-700" />
                    </div>

                    <h2 className="text-2xl font-bold text-[#1A1A1A]">
                        {STEPS[currentStep].question}
                    </h2>

                    <p className="text-gray-500 italic">
                        Hint: {STEPS[currentStep].hint}
                    </p>

                    {/* Gender Step: Tap to Select */}
                    {currentStep === 4 && (
                        <div className="w-full flex flex-col items-center gap-4 mt-2">
                            <div className="flex gap-4 flex-wrap justify-center">
                                {["Male", "Female", "Other"].map(opt => (
                                    <button
                                        key={opt}
                                        onClick={() => {
                                            setFormData(prev => ({ ...prev, gender: opt }));
                                            setTranscript(opt);
                                        }}
                                        className={`w-32 h-20 rounded-2xl border-2 text-lg font-bold transition-all shadow-sm ${formData.gender === opt
                                            ? "bg-green-600 text-white border-green-600 scale-110 shadow-lg"
                                            : "bg-white text-gray-700 border-gray-200 hover:border-green-400 hover:bg-green-50"
                                            }`}
                                    >
                                        {opt === "Male" ? "👨 Male" : opt === "Female" ? "👩 Female" : "🧑 Other"}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Age Step: Number Input */}
                    {currentStep === 5 && (
                        <div className="w-full flex flex-col items-center gap-4 mt-2">
                            <div className="flex gap-3 items-center">
                                <input
                                    type="number"
                                    min="18" max="100"
                                    placeholder="e.g. 42"
                                    value={formData.age}
                                    onChange={e => {
                                        const val = e.target.value;
                                        setFormData(prev => ({ ...prev, age: val }));
                                        if (val) setTranscript(val);
                                    }}
                                    className="w-40 h-16 text-4xl font-bold text-center rounded-2xl border-2 border-gray-200 focus:border-green-500 focus:outline-none text-gray-800"
                                />
                                <span className="text-gray-500 font-medium text-lg">years</span>
                            </div>
                            <p className="text-sm text-gray-400">Must be 18+ to apply for schemes</p>
                        </div>
                    )}

                    {/* Transcript Area - voice only for steps 0-3 */}
                    {currentStep <= 3 && (
                        <div className={`w-full bg-gray-50 rounded-lg p-4 min-h-[80px] text-left border-2 ${isListening ? 'border-green-400 animate-pulse' : 'border-dashed border-gray-300'}`}>
                            {transcript ? (
                                <p className="text-lg text-gray-800">{transcript}</p>
                            ) : isListening && interimText ? (
                                <p className="text-lg text-gray-400 italic">{interimText}...</p>
                            ) : isListening ? (
                                <p className="text-gray-400 animate-pulse">Listening... 🎙️</p>
                            ) : isManualMode ? (
                                <div className="flex gap-2">
                                    <Input
                                        autoFocus
                                        placeholder="Type answer..."
                                        className="bg-white text-black border-gray-300 focus:border-green-500"
                                        value={manualInput}
                                        onChange={(e) => setManualInput(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && handleManualSubmit()}
                                    />
                                    <Button size="sm" onClick={handleManualSubmit} className="bg-green-600 hover:bg-green-700 cursor-pointer">OK</Button>
                                </div>
                            ) : (
                                <p className="text-gray-400">Tap microphone and speak...</p>
                            )}
                        </div>
                    )}

                    {/* Extracted Data Preview (The "Magic") */}
                    {!isProcessing && !isListening && transcript && (
                        <div className="w-full bg-green-50 border border-green-200 rounded-lg p-3 animate-in fade-in slide-in-from-bottom-2">
                            <p className="text-xs font-bold text-green-800 uppercase mb-1">Extracted Information</p>
                            <div className="flex flex-wrap gap-2 justify-center">
                                {currentStep === 0 && <span className="bg-white px-2 py-1 rounded shadow-sm">📍 {formData.village || "Unknown"}, {formData.district || "Unknown"}</span>}
                                {currentStep === 1 && <><span className="bg-white px-2 py-1 rounded shadow-sm">🌱 {formData.landSize || "0"} Acres</span><span className="bg-white px-2 py-1 rounded shadow-sm">🌾 {formData.crops.length > 0 ? formData.crops.join(", ") : "None Detected"}</span></>}
                                {currentStep === 2 && <span className="bg-white px-2 py-1 rounded shadow-sm">💰 ₹{formData.income || "0"}</span>}
                                {currentStep === 3 && <span className="bg-white px-2 py-1 rounded shadow-sm">🏷️ {formData.caste || "General"}</span>}
                                {currentStep === 4 && <span className="bg-white px-2 py-1 rounded shadow-sm">{formData.gender === "Female" ? "👩" : formData.gender === "Other" ? "🧑" : "👨"} {formData.gender}</span>}
                                {currentStep === 5 && <span className="bg-white px-2 py-1 rounded shadow-sm">🎂 {formData.age} years old</span>}
                            </div>
                        </div>
                    )}
                </div>

                {/* Controls */}
                <div className="mt-8 space-y-4">
                    {currentStep <= 3 && !isManualMode && (
                        /* Mic Button */
                        <div className="flex justify-center">
                            <Button
                                size="lg"
                                className={`h-20 w-20 rounded-full shadow-xl transition-all cursor-pointer ${isListening ? 'bg-red-500 animate-pulse' : 'bg-green-600 hover:bg-green-700 hover:scale-110 active:scale-95'}`}
                                onClick={toggleListening}
                                disabled={isProcessing}
                            >
                                {isProcessing ? <Loader2 className="h-8 w-8 animate-spin" /> : <Mic className="h-8 w-8" />}
                            </Button>
                        </div>
                    )}

                    {/* Manual / Next Navigation */}
                    {transcript && !isListening && !isProcessing && (
                        <Button
                            onClick={handleNext}
                            className="w-full h-12 text-lg bg-[#1A1A1A] hover:bg-black hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
                        >
                            {currentStep === STEPS.length - 1 ? "Finish Profile" : "Confirm & Next"} <ChevronRight className="ml-2" />
                        </Button>
                    )}

                    {currentStep <= 3 && !isManualMode && (
                        <div className="text-center">
                            <Button
                                variant="link"
                                className="text-gray-400 text-xs hover:text-green-600 cursor-pointer"
                                onClick={() => {
                                    setTranscript(""); // Clear any previous transcript
                                    setIsManualMode(true);
                                }}
                            >
                                Type manually instead
                            </Button>
                        </div>
                    )}

                    {isManualMode && (
                        <div className="text-center">
                            <Button
                                variant="link"
                                className="text-gray-400 text-xs hover:text-red-500 cursor-pointer"
                                onClick={() => setIsManualMode(false)}
                            >
                                Cancel manual input
                            </Button>
                        </div>
                    )}
                </div>

            </Card>
        </div>
    );
}
