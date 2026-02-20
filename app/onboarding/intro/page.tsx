"use client";

import { Mic, ArrowRight, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function IntroPage() {
    const router = useRouter();
    const [isSpeaking, setIsSpeaking] = useState(false);

    useEffect(() => {
        const timer = setTimeout(() => setIsSpeaking(true), 500);
        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#F5F5F0] text-center">

            {/* Animated Mic Avatar */}
            <div className="mb-8 relative">
                <div className={`absolute inset-0 bg-green-200 rounded-full blur-xl opacity-60 ${isSpeaking ? 'animate-pulse' : ''}`}></div>
                <div className="relative bg-white p-8 rounded-full shadow-xl">
                    <Mic className={`h-14 w-14 text-green-600 ${isSpeaking ? 'animate-bounce' : ''}`} />
                </div>
            </div>

            <h1 className="text-3xl font-bold text-[#1A1A1A] mb-3">
                Welcome to your <br />
                <span className="text-green-700">Digital Agri Assistant</span>
            </h1>

            <p className="text-gray-500 mb-10 max-w-sm text-base leading-relaxed">
                Answer a few quick questions about your farm using your voice.
                We'll find the best government schemes for <strong>you</strong>.
            </p>

            {/* CTA */}
            <Button
                size="lg"
                onClick={() => router.push("/onboarding/profile")}
                className="bg-green-700 hover:bg-green-800 text-white text-lg px-8 py-6 rounded-2xl shadow-lg hover:shadow-xl transition-all gap-3"
            >
                Start Eligibility Check <ArrowRight className="h-5 w-5" />
            </Button>

            <p className="mt-6 text-xs text-gray-400 flex items-center gap-1 justify-center">
                <ShieldCheck className="h-4 w-4 text-green-400" />
                No account needed · Login only required to Apply
            </p>
        </div>
    );
}
