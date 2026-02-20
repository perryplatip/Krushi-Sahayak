"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Volume2, Mic } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";


// Mock Language Data
const languages = [
  { code: "hi", name: "हिंदी", label: "Hindi" },
  { code: "mr", name: "मराठी", label: "Marathi" },
  { code: "en", name: "English", label: "English" },
  { code: "ta", name: "தமிழ்", label: "Tamil" },
];

export default function LanguagePage() {
  const router = useRouter();
  // const { isSignedIn, user } = useUser(); // Clerk Hook removed
  const [playing, setPlaying] = useState<string | null>(null);

  const playGreeting = (langCode: string) => {
    // In a real app, this would play an audio file
    console.log(`Playing greeting for ${langCode}`);
    setPlaying(langCode);
    setTimeout(() => setPlaying(null), 2000); // Simulate audio length
  };

  const handleSelect = (langCode: string) => {
    // Save language preference (e.g., to localStorage or Context)
    localStorage.setItem("app_language", langCode);

    // Always go to intro after language selection
    router.push("/onboarding/intro");
  };

  return (
    <div className="min-h-screen bg-[#F5F5F0] flex flex-col items-center justify-center p-4">
      {/* Hero Illustration Placeholder */}
      <div className="w-full max-w-md h-48 bg-green-100 rounded-xl mb-8 flex items-center justify-center">
        <span className="text-green-800 text-6xl">🌾</span>
      </div>

      <h1 className="text-2xl font-bold text-[#1A1A1A] mb-2 text-center">
        Digital Krishi Sahayak
      </h1>

      <p className="text-gray-600 mb-8 text-center">
        Select your language to continue
      </p>

      {/* Language Grid */}
      <div className="grid grid-cols-2 gap-4 w-full max-w-md">
        {languages.map((lang) => (
          <Card
            key={lang.code}
            className="p-4 flex flex-col items-center justify-center gap-3 cursor-pointer hover:border-green-600 border-2 border-transparent transition-all"
            onClick={() => handleSelect(lang.code)}
          >
            <Button
              variant="outline"
              size="icon"
              className={`rounded-full ${playing === lang.code ? "bg-green-100 text-green-700 animate-pulse" : ""}`}
              onClick={(e) => {
                e.stopPropagation();
                playGreeting(lang.code);
              }}
            >
              <Volume2 className="h-5 w-5" />
            </Button>
            <div className="text-center">
              <div className="text-xl font-bold">{lang.name}</div>
              <div className="text-sm text-gray-500">{lang.label}</div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
