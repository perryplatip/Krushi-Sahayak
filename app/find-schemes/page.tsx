"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
    Mic,
    ArrowRight,
    ArrowLeft,
    CheckCircle2,
    MapPin,
    Home,
    TreePine,
    Tractor,
    Users,
    Accessibility,
    User,
    Calendar,
    Sparkles
} from "lucide-react";
import { Button } from "@/components/ui/button";

const STEPS = [
    { id: "gender", title: "Gender", icon: User, options: ["Male", "Female", "Transgender"] },
    { id: "age", title: "Age (Years)", icon: Calendar, type: "number" },
    {
        id: "state",
        title: "State",
        icon: MapPin,
        options: [
            "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh",
            "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand",
            "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
            "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan",
            "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh",
            "Uttarakhand", "West Bengal", "Andaman and Nicobar Islands",
            "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu",
            "Delhi", "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry"
        ]
    },
    { id: "residence", title: "Residence", icon: Home, options: ["Urban", "Rural"] },
    { id: "land", title: "Land Owned (Acres)", icon: TreePine, type: "number" },
    { id: "farmingType", title: "Primary Farming Type", icon: Tractor, options: ["Crop", "Livestock", "Horticulture", "Fisheries", "Mixed"] },
    { id: "caste", title: "Caste Category", icon: Users, options: ["General", "OBC", "SC", "ST"] },
    { id: "disability", title: "Disability", icon: Accessibility, options: ["Yes", "No"] },
];

export default function FindSchemesPage() {
    const router = useRouter();
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [isRecording, setIsRecording] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [transcribedText, setTranscribedText] = useState<string | null>(null);
    const [extractedAnswers, setExtractedAnswers] = useState<Record<string, string> | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);

    const handleMicClick = async () => {
        if (isRecording) {
            mediaRecorderRef.current?.stop();
            setIsRecording(false);
            setIsProcessing(true);
            return;
        }

        setTranscribedText(null);
        setExtractedAnswers(null);
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
            mediaRecorderRef.current = mediaRecorder;
            const audioChunks: BlobPart[] = [];

            mediaRecorder.ondataavailable = (event) => {
                audioChunks.push(event.data);
            };

            mediaRecorder.onstop = async () => {
                const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
                const formData = new FormData();
                formData.append('file', audioBlob);

                try {
                    const response = await fetch('/api/transcribe', {
                        method: 'POST',
                        body: formData,
                    });

                    if (response.ok) {
                        const data = await response.json();
                        const text = data.text?.trim();
                        if (text) {
                            setTranscribedText(text);
                            setIsProcessing(true); // Keep processing active during LLM extraction

                            // Call LLM extraction API
                            try {
                                const extractRes = await fetch('/api/extract', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ text }),
                                });

                                if (extractRes.ok) {
                                    const extractData = await extractRes.json();
                                    if (extractData.extracted && Object.keys(extractData.extracted).length > 0) {
                                        // Sanitize and strict-case match options to bypass LLM case discrepancies
                                        const sanitizedAnswers: Record<string, string> = {};
                                        for (const [key, rawValue] of Object.entries(extractData.extracted)) {
                                            const val = String(rawValue).trim();
                                            const stepConfig = STEPS.find(s => s.id === key);
                                            if (stepConfig) {
                                                if (stepConfig.options) {
                                                    const exactMatch = stepConfig.options.find(
                                                        o => o.toLowerCase() === val.toLowerCase()
                                                    );
                                                    sanitizedAnswers[key] = exactMatch || val;
                                                } else {
                                                    sanitizedAnswers[key] = val;
                                                }
                                            }
                                        }

                                        setExtractedAnswers(sanitizedAnswers);
                                        // Merge the new extracted answers without deleting existing ones
                                        setAnswers(prev => ({ ...prev, ...sanitizedAnswers }));
                                    }
                                }
                            } catch (error) {
                                console.error("Extraction API failed:", error);
                            }
                        }
                    }
                } catch (error) {
                    console.error("Transcription failed:", error);
                } finally {
                    setIsProcessing(false);
                    stream.getTracks().forEach(track => track.stop());
                }
            };

            mediaRecorder.start();
            setIsRecording(true);
        } catch (error) {
            console.error('Error accessing microphone:', error);
            alert("Please allow microphone access in your browser settings to use voice typing.");
            setIsRecording(false);
            setIsProcessing(false);
        }
    };

    const handleNext = () => {
        // Finish: Save preferences and redirect
        localStorage.setItem("krushiSchemePreferences", JSON.stringify(answers));
        router.push("/schemes?filtered=true");
    };

    const handleSelectOption = (id: string, value: string) => {
        setAnswers(prev => ({ ...prev, [id]: value }));
    };

    const handleInputChange = (id: string, value: string) => {
        setAnswers(prev => ({ ...prev, [id]: value }));
    };

    const missingFieldsCount = STEPS.length - Object.keys(answers).length;

    return (
        <div className="min-h-screen bg-white dark:bg-slate-950 flex flex-col items-center py-12 px-4 shadow-inner">
            <div className="w-full max-w-4xl">

                <button
                    onClick={() => router.back()}
                    className="mb-6 flex items-center text-sm font-bold text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white transition-colors animate-in fade-in"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                </button>

                <div className="text-center mb-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <h1 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white leading-tight mb-4">
                        Find Eligible Schemes
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400 text-lg md:text-xl max-w-2xl mx-auto">
                        Tell us everything about yourself in one sentence, or fill out the form manually below.
                    </p>
                </div>

                {/* Voice Module Component */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-gray-100 dark:border-slate-800 p-8 md:p-10 mb-8 flex flex-col items-center relative overflow-hidden animate-in zoom-in-95 duration-500">

                    {/* Speech-to-Text Button */}
                    <div className="flex justify-center mb-6">
                        <button
                            onClick={handleMicClick}
                            disabled={isProcessing}
                            className={`flex items-center gap-3 px-8 py-4 rounded-full border-2 transition-all font-bold group shadow-md hover:shadow-lg ${isRecording
                                ? 'bg-red-50 text-red-600 border-red-300 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800 scale-105'
                                : isProcessing
                                    ? 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800 opacity-70 cursor-wait'
                                    : 'bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:hover:bg-blue-900/40 border-blue-200 dark:border-blue-800/50 text-[#000080] dark:text-blue-400'
                                } shadow-md hover:shadow-lg transition-all font-bold group scale-100 hover:scale-[1.02] active:scale-[0.98] border-2 flex items-center gap-3 px-10 py-5 rounded-full`}
                        >
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-transform ${isRecording
                                ? 'bg-red-100 dark:bg-red-900/50 animate-pulse'
                                : isProcessing
                                    ? 'bg-amber-100 dark:bg-amber-900/50'
                                    : 'bg-blue-100 dark:bg-blue-900/50 group-hover:scale-110'
                                }`}>
                                {isProcessing ? (
                                    <div className="w-5 h-5 border-2 border-amber-500 border-t-transparent dark:border-amber-400 dark:border-t-transparent rounded-full animate-spin" />
                                ) : (
                                    <Mic className={`w-5 h-5 ${isRecording ? 'text-red-600 dark:text-red-400' : 'text-[#000080] dark:text-blue-400'}`} />
                                )}
                            </div>
                            <span className="text-lg">
                                {isRecording ? "Stop Recording..." : isProcessing ? "Transcribing & Extracting AI..." : "Use AI Voice Auto-Fill"}
                            </span>
                        </button>
                    </div>

                    <p className="text-sm text-gray-500 dark:text-gray-400 text-center italic max-w-lg mx-auto mb-2">
                        💡 Example: &quot;I&apos;m a 35-year-old male farmer in Gujarat growing crops on 5 acres.&quot;
                    </p>

                    {transcribedText && (
                        <div className="mt-6 w-full max-w-2xl mx-auto p-4 rounded-xl border border-dashed border-gray-300 dark:border-slate-700 bg-gray-50/50 dark:bg-slate-800/20 animate-in fade-in slide-in-from-top-4">
                            <div className="text-xs font-bold text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider flex items-center gap-2">
                                <Mic className="w-3 h-3" />
                                What we heard:
                            </div>
                            <p className="text-gray-800 dark:text-slate-200 text-lg font-medium italic">
                                &quot;{transcribedText}&quot;
                            </p>
                        </div>
                    )}

                    {extractedAnswers && Object.keys(extractedAnswers).length > 0 && (
                        <div className="mt-4 w-full max-w-2xl mx-auto p-4 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800/50 animate-in fade-in slide-in-from-top-4">
                            <div className="text-[10px] font-bold text-blue-700 dark:text-blue-500 mb-3 uppercase tracking-wider text-center flex items-center justify-center gap-1">
                                <Sparkles className="w-3 h-3" />
                                Automatically Filled {Object.keys(extractedAnswers).length} Fields
                            </div>
                            <div className="flex flex-wrap gap-2 justify-center">
                                {Object.entries(extractedAnswers).map(([key, value]) => {
                                    const stepConfig = STEPS.find(s => s.id === key);
                                    const StepIcon = stepConfig?.icon || CheckCircle2;
                                    return (
                                        <div key={key} className="flex items-center gap-1.5 bg-white dark:bg-slate-800 border border-blue-200 dark:border-blue-700/50 px-3 py-1.5 rounded-full shadow-sm animate-in zoom-in">
                                            <StepIcon className="w-4 h-4 text-[#000080] dark:text-blue-400" />
                                            <span className="text-sm font-bold text-gray-800 dark:text-gray-200">{value}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* Grid Form Module */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-gray-100 dark:border-slate-800 p-8 md:p-10 mb-8 animate-in slide-in-from-bottom-8 duration-700">
                    <div className="flex items-center justify-between mb-8 border-b pb-4 dark:border-slate-800">
                        <h2 className="text-2xl font-black text-gray-900 dark:text-white">Profile Details</h2>
                        <span className={`text-sm font-bold px-3 py-1 rounded-full ${missingFieldsCount === 0 ? 'bg-blue-100 text-[#000080] dark:bg-blue-900/50 dark:text-blue-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-400'}`}>
                            {missingFieldsCount === 0 ? "Complete" : `${STEPS.length - missingFieldsCount}/${STEPS.length} Filled`}
                        </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-10">
                        {STEPS.map((step) => {
                            const Icon = step.icon;
                            let extractedHighlight = false;

                            // Visual cue if this field was just extracted magically by AI
                            if (extractedAnswers && extractedAnswers[step.id]) {
                                extractedHighlight = true;
                            }

                            return (
                                <div key={step.id} className="flex flex-col gap-3 relative">
                                    <label className="text-sm font-bold text-gray-700 dark:text-gray-300 flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <Icon className={`w-4 h-4 ${answers[step.id] ? 'text-[#000080] dark:text-blue-400' : 'text-gray-400 dark:text-slate-500'}`} />
                                            {step.title}
                                        </div>
                                        {extractedHighlight && (
                                            <span className="text-[10px] uppercase font-black text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 py-0.5 rounded-full animate-pulse">Auto-Filled</span>
                                        )}
                                    </label>

                                    {step.id === 'state' ? (
                                        <select
                                            value={answers[step.id] || ""}
                                            onChange={(e) => handleSelectOption(step.id, e.target.value)}
                                            className={`w-full p-4 rounded-xl border-2 transition-colors duration-200 outline-none font-semibold text-gray-800 dark:text-gray-200 appearance-none bg-white dark:bg-slate-900
                                                ${extractedHighlight ? 'border-blue-400 ring-4 ring-blue-100 dark:ring-blue-900/20 shadow-md' : answers[step.id] ? 'border-[#000080] dark:border-blue-500' : 'border-gray-200 dark:border-slate-700 hover:border-gray-300 dark:hover:border-slate-600'}
                                            `}
                                        >
                                            <option value="" disabled>Select your state...</option>
                                            {step.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                        </select>
                                    ) : step.options ? (
                                        <div className="flex flex-wrap gap-2">
                                            {step.options.map((option) => (
                                                <button
                                                    key={option}
                                                    onClick={() => handleSelectOption(step.id, option)}
                                                    className={`
                                                        px-4 py-2.5 rounded-xl border-2 text-sm font-bold transition-all duration-200
                                                        ${answers[step.id] === option
                                                            ? extractedHighlight ? 'border-blue-400 bg-blue-50 text-blue-700 dark:bg-blue-900/40 dark:border-blue-400 dark:text-blue-400 shadow-md' : 'border-[#000080] bg-[#000080]/5 text-[#000080] dark:bg-blue-900/20 dark:border-blue-500 dark:text-blue-500'
                                                            : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 dark:bg-slate-900 dark:border-slate-700 dark:text-gray-400 dark:hover:border-slate-500'}
                                                    `}
                                                >
                                                    {option}
                                                </button>
                                            ))}
                                        </div>
                                    ) : (
                                        <input
                                            type={step.type}
                                            value={answers[step.id] || ""}
                                            onChange={(e) => handleInputChange(step.id, e.target.value)}
                                            placeholder={`Enter your ${step.title.toLowerCase()}`}
                                            className={`
                                                w-full p-4 rounded-xl border-2 transition-all duration-200 outline-none font-semibold text-gray-800 dark:text-gray-200 bg-white dark:bg-slate-900
                                                ${extractedHighlight ? 'border-blue-400 ring-4 ring-blue-100 dark:ring-blue-900/20 shadow-md' : answers[step.id] ? 'border-[#000080] dark:border-blue-500' : 'border-gray-200 dark:border-slate-700 hover:border-gray-300 dark:hover:border-slate-600'}
                                            `}
                                        />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Final Submit Bar */}
                <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-gray-100 dark:border-slate-800 p-6 flex items-center justify-between mb-12">
                    <p className="text-sm text-gray-500 dark:text-gray-400 font-medium pl-4 hide-on-mobile hidden md:block">
                        Please review all fields before saving your profile.
                    </p>
                    <Button
                        onClick={handleNext}
                        className={`
                            px-8 py-6 rounded-full font-black text-lg text-white shadow-xl transition-all group flex gap-2 ml-auto
                            ${missingFieldsCount === 0
                                ? 'bg-[#000080] hover:bg-[#000066] dark:bg-blue-600 dark:hover:bg-blue-700 hover:scale-105'
                                : 'bg-gray-800 hover:bg-gray-900 dark:bg-slate-700 dark:hover:bg-slate-600'}
                        `}
                    >
                        Find Eligible Schemes
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </Button>
                </div>

            </div>
        </div>
    );
}
