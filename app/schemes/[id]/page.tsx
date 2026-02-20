"use client";

import { useParams, useRouter } from "next/navigation";
import { MOCK_SCHEMES } from "@/data/schemes";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, FileText, ArrowLeft, Mic } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";

export default function SchemeDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const scheme = (MOCK_SCHEMES as any[]).find(s => s.id === params.id);
    const [applying, setApplying] = useState(false);

    if (!scheme) return <div className="p-8">Scheme not found</div>;

    const { language } = useLanguage();
    const [isSpeaking, setIsSpeaking] = useState(false);

    const handleApply = () => {
        setApplying(true);
        // Simulate API call
        setTimeout(() => {
            setApplying(false);
            toast.success("Application Submitted Successfully!", {
                description: "Reference ID: APP-2024-8892",
                duration: 5000,
            });
            // router.push("/dashboard"); // Optional redirect
        }, 2000);
    };

    const handleSpeak = () => {
        if ('speechSynthesis' in window) {
            if (isSpeaking) {
                window.speechSynthesis.cancel();
                setIsSpeaking(false);
                return;
            }

            // 1. Capture text from DOM immediately
            const nameEl = document.getElementById('scheme-name');
            const descEl = document.getElementById('scheme-desc');
            const benefitEl = document.getElementById('scheme-benefit');

            const name = nameEl?.innerText || scheme.name;
            const desc = descEl?.innerText || scheme.description;
            const benefit = benefitEl?.innerText || scheme.benefitValue;

            // 2. Clean text, remove "Benefit" label
            const text = `${name}. ${benefit}. ${desc}`;
            const utterance = new SpeechSynthesisUtterance(text);

            // 3. Robust Voice Selection with Devanagari Fallback
            const langCode = language;
            const targetLang = langCode === 'en' ? 'en-IN' : `${langCode}-IN`; // e.g. hi-IN
            utterance.lang = targetLang;

            const voices = window.speechSynthesis.getVoices();

            // Languages that can use Hindi voice as fallback (Devanagari script)
            const useHindiFallback = ['mr', 'bho', 'mai', 'kok', 'ne'].includes(langCode);

            let matchingVoice =
                voices.find(v => v.lang === targetLang) ||
                voices.find(v => v.lang.startsWith(langCode));

            // Fallback to Hindi voice for Devanagari languages if native voice missing
            if (!matchingVoice && useHindiFallback) {
                matchingVoice = voices.find(v => v.lang === 'hi-IN') || voices.find(v => v.lang.startsWith('hi'));
            }

            if (matchingVoice) {
                utterance.voice = matchingVoice;
            }

            utterance.onend = () => setIsSpeaking(false);
            utterance.onerror = () => setIsSpeaking(false);

            setIsSpeaking(true);
            window.speechSynthesis.speak(utterance);
        }
    };

    return (
        <div className="min-h-screen bg-[#F5F5F0] p-4 pb-24">
            <Button variant="ghost" className="mb-4 pl-0 hover:bg-transparent" onClick={() => router.back()}>
                <ArrowLeft className="mr-2 h-5 w-5" /> Back
            </Button>

            <div className="space-y-6">
                {/* Header Card */}
                <Card className="p-6 border-t-4 border-green-600 shadow-lg">
                    <Badge className="mb-2 bg-green-100 text-green-800 hover:bg-green-100">{scheme.ministry || scheme.type || "Government Scheme"}</Badge>
                    <h1 id="scheme-name" className="text-2xl font-bold text-[#1A1A1A] mb-2">{scheme.name}</h1>
                    <div className="flex items-baseline gap-2">
                        <span id="scheme-benefit" className="text-3xl font-bold text-green-700">{scheme.benefitValue}</span>
                        <span className="text-sm text-gray-500">{scheme.benefitType || scheme.category}</span>
                    </div>
                    {/* Hidden description for TTS to grab if needed, or grab from main desc below if it exists */}
                </Card>

                {/* Action Bar (Voice) */}
                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        className={`flex-1 h-12 border-green-600 ${isSpeaking ? 'bg-green-100 text-green-800' : 'text-green-700'}`}
                        onClick={handleSpeak}
                    >
                        <Mic className={`mr-2 h-4 w-4 ${isSpeaking ? 'animate-pulse' : ''}`} />
                        {isSpeaking ? 'Stop Listening' : 'Listen'}
                    </Button>
                    <Button variant="outline" className="flex-1 h-12">
                        Read in Marathi
                    </Button>
                </div>

                {/* Explainability Panel (The USP) */}
                <Card className="p-5 bg-blue-50 border-blue-100">
                    <h3 className="font-bold text-blue-900 mb-3 flex items-center">
                        <CheckCircle2 className="mr-2 h-5 w-5 text-blue-600" />
                        Why you are eligible:
                    </h3>
                    <p id="scheme-desc" className="text-sm text-gray-700 mb-4">{scheme.description}</p>
                    <ul className="space-y-3">
                        <li className="flex items-start gap-3">
                            <div className="mt-1 h-5 w-5 rounded-full bg-green-200 flex items-center justify-center shrink-0">
                                <CheckCircle2 className="h-3 w-3 text-green-700" />
                            </div>
                            <span className="text-sm text-gray-700">Your land size (3 Acres) is within the limit of 5 Acres.</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <div className="mt-1 h-5 w-5 rounded-full bg-green-200 flex items-center justify-center shrink-0">
                                <CheckCircle2 className="h-3 w-3 text-green-700" />
                            </div>
                            <span className="text-sm text-gray-700">You belong to the <b>OBC</b> category.</span>
                        </li>
                        <li className="flex items-start gap-3">
                            <div className="mt-1 h-5 w-5 rounded-full bg-green-200 flex items-center justify-center shrink-0">
                                <CheckCircle2 className="h-3 w-3 text-green-700" />
                            </div>
                            <span className="text-sm text-gray-700">Scheme is active in <b>Nashik</b> district.</span>
                        </li>
                    </ul>
                </Card>

                {/* Documents Required */}
                <div className="space-y-3">
                    <h3 className="font-bold text-gray-900">Required Documents</h3>
                    <div className="grid grid-cols-2 gap-3">
                        {(scheme.docRequired || scheme.documents || []).map((doc: string, i: number) => (
                            <div key={i} className="flex items-center gap-2 bg-white p-3 rounded-lg border shadow-sm">
                                <FileText className="h-5 w-5 text-gray-400" />
                                <span className="text-sm font-medium">{doc}</span>
                            </div>
                        ))}
                    </div>
                </div>

            </div>

            {/* Floating Apply Button */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-200 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
                <Button
                    size="lg"
                    className="w-full text-lg h-14 bg-green-700 hover:bg-green-800 shadow-xl"
                    onClick={handleApply}
                    disabled={applying}
                >
                    {applying ? "Submitting Application..." : "Apply Now"}
                </Button>
            </div>
        </div>
    );
}
