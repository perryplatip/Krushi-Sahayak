"use client";

import { useState, useEffect } from "react";
import { getUserProfile } from "@/services/offlineStorage";
import { MOCK_SCHEMES } from "@/data/schemes";
import { Card, CardHeader, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ArrowRight, Search, Clock, ArrowLeft, Volume2, StopCircle, Globe, Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/contexts/LanguageContext";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { languageOptions } from "@/contexts/translations";
import { SCHEME_TRANSLATIONS } from "@/data/scheme-translations";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// Check if a user profile qualifies for a given scheme
function checkEligibility(scheme: any, profile: any): boolean {
    if (!profile) return false;
    const land = parseFloat(profile.landSize ?? profile.land_size ?? 0);
    const income = parseFloat(profile.income ?? profile.annual_income ?? 0);
    const caste = (profile.caste ?? "").toString();
    const state = (profile.state ?? "").toString();
    const gender = (profile.gender ?? "Any").toString();

    // State check — Central / All India schemes always pass
    if (scheme.state && scheme.state !== "All India" && state && scheme.state !== state) return false;
    // Land
    if (typeof scheme.min_land === "number" && land < scheme.min_land) return false;
    if (typeof scheme.max_land === "number" && scheme.max_land < 9999 && land > scheme.max_land) return false;
    // Income
    if (typeof scheme.max_income === "number" && scheme.max_income > 0 && income > scheme.max_income) return false;
    // Caste
    if (Array.isArray(scheme.allowed_castes) && scheme.allowed_castes.length > 0 && caste) {
        if (!scheme.allowed_castes.includes(caste)) return false;
    }
    // Gender
    if (scheme.gender && scheme.gender !== "Any" && gender !== "Any" && scheme.gender !== gender) return false;
    return true;
}

export default function PublicSchemesPage() {
    const router = useRouter();
    const { t, language, setLanguage } = useLanguage();
    const [searchTerm, setSearchTerm] = useState("");
    const [playingSchemeId, setPlayingSchemeId] = useState<string | null>(null);
    const [isMounted, setIsMounted] = useState(false);
    const [allSchemes, setAllSchemes] = useState<any[]>(MOCK_SCHEMES as any[]);
    const [profile, setProfile] = useState<any>(null);
    const [eligibleOnly, setEligibleOnly] = useState(true);

    useEffect(() => {
        setIsMounted(true);
        // Load user profile for eligibility matching
        getUserProfile().then(p => { if (p) setProfile(p); }).catch(() => { });
        // Fetch all schemes from Supabase
        supabase
            .from("schemes")
            .select("*")
            .eq("is_active", true)
            .order("name")
            .then(({ data }) => {
                if (data && data.length > 0) {
                    setAllSchemes(data.map((s: any) => ({
                        ...s,
                        benefitValue: s.benefit_value || s.benefitValue,
                        benefitType: s.benefit_type || s.benefitType || s.category,
                    })));
                }
            });
    }, []);

    // Prevent hydration mismatch for language dependent content
    if (!isMounted) {
        return null; // or a loading spinner
    }

    const handleSpeak = (scheme: any) => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel(); // Stop any previous

            // 1. Capture text from DOM immediately
            const nameEl = document.getElementById(`scheme-name-${scheme.id}`);
            const descEl = document.getElementById(`scheme-desc-${scheme.id}`);
            const benefitEl = document.getElementById(`scheme-benefit-${scheme.id}`);

            const name = nameEl?.innerText || scheme.name;
            const desc = descEl?.innerText || scheme.description;
            const benefit = benefitEl?.innerText || scheme.benefitValue;

            // 2. Clean text, remove labels
            const text = `${name}. ${benefit}. ${desc}`;
            const utterance = new SpeechSynthesisUtterance(text);

            // 3. Robust Voice Selection with Devanagari Fallback
            const langCode = language;
            const targetLang = langCode === 'en' ? 'en-IN' : `${langCode}-IN`;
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

            utterance.onend = () => setPlayingSchemeId(null);
            utterance.onerror = () => setPlayingSchemeId(null);

            setPlayingSchemeId(scheme.id);
            window.speechSynthesis.speak(utterance);
        } else {
            alert("Text-to-Speech not supported in this browser.");
        }
    };

    const handleStop = () => {
        if ('speechSynthesis' in window) {
            window.speechSynthesis.cancel();
            setPlayingSchemeId(null);
        }
    };

    const filteredSchemes = allSchemes
        .map((scheme: any) => ({ ...scheme, _eligible: checkEligibility(scheme, profile) }))
        .filter((scheme: any) => {
            const term = searchTerm.toLowerCase();
            const matchSearch = !term ||
                scheme.name?.toLowerCase().includes(term) ||
                scheme.description?.toLowerCase().includes(term) ||
                (scheme.tags || []).some((tag: string) => tag.toLowerCase().includes(term)) ||
                (scheme.ministry || "").toLowerCase().includes(term);
            const matchEligible = !eligibleOnly || scheme._eligible;
            return matchSearch && matchEligible;
        })
        // Sort: eligible schemes first
        .sort((a: any, b: any) => (b._eligible ? 1 : 0) - (a._eligible ? 1 : 0));
    const eligibleCount = allSchemes.filter(s => checkEligibility(s, profile)).length;

    return (
        <div className="min-h-screen bg-[#F5F5F0]">
            {/* Header */}
            <div className="bg-green-700 text-white p-6 shadow-lg sticky top-0 z-10">
                <div className="max-w-7xl mx-auto">
                    <div className="flex items-center justify-between mb-6">
                        <div className="flex items-center gap-4">
                            <Button
                                variant="ghost"
                                size="icon"
                                className="text-white hover:bg-green-600"
                                onClick={() => router.push("/")}
                            >
                                <ArrowLeft className="h-6 w-6" />
                            </Button>
                            <h1 className="text-2xl font-bold">{t('schemesPage.title')}</h1>
                        </div>

                        {/* Language Switcher */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="icon" className="text-white hover:bg-green-600 rounded-full">
                                    <Globe className="h-6 w-6" />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="h-96 overflow-y-auto bg-white/95 backdrop-blur-sm border-2 border-green-100 shadow-xl rounded-xl">
                                {languageOptions.map((option) => (
                                    <DropdownMenuItem
                                        key={option.code}
                                        onClick={() => setLanguage(option.code)}
                                        className={`flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-green-50 ${language === option.code ? 'bg-green-50 text-green-700 font-bold' : 'text-gray-700'}`}
                                    >
                                        <div className="flex flex-col">
                                            <span className="text-sm">{option.label}</span>
                                            <span className="text-xs text-gray-500 opacity-70">{option.nativeName}</span>
                                        </div>
                                        {language === option.code && <Check className="h-4 w-4 ml-2" />}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>

                    {/* Search Bar */}
                    <div className="relative max-w-2xl mx-auto">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 h-5 w-5" />
                        <Input
                            placeholder={t('schemesPage.searchPlaceholder')}
                            className="pl-10 h-12 text-lg bg-white text-black border-0 focus-visible:ring-2 focus-visible:ring-green-400 shadow-xl"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
                <div className="flex flex-wrap justify-between items-center mb-6 gap-2">
                    <div>
                        <p className="text-gray-600">
                            Showing <span className="font-bold text-gray-900">{filteredSchemes.length}</span> schemes
                            {profile && <span className="ml-2 text-green-700 font-semibold">· {eligibleCount} you qualify for</span>}
                        </p>
                    </div>
                    <div className="flex gap-2">
                        {profile && (
                            <Button
                                size="sm"
                                variant={eligibleOnly ? "default" : "outline"}
                                className={eligibleOnly ? "bg-green-600 text-white" : "border-green-600 text-green-700"}
                                onClick={() => setEligibleOnly(v => !v)}
                            >
                                {eligibleOnly ? "✓ Eligible Only" : "Show All Schemes"}
                            </Button>
                        )}
                        {playingSchemeId && (
                            <Button variant="destructive" size="sm" onClick={handleStop} className="animate-pulse">
                                <StopCircle className="mr-2 h-4 w-4" /> Stop Audio
                            </Button>
                        )}
                    </div>
                </div>

                {filteredSchemes.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-xl shadow-sm">
                        <p className="text-2xl text-gray-300 mb-4">🔍</p>
                        <p className="text-gray-500">{t('schemesPage.noSchemes')} "{searchTerm}"</p>
                        <Button
                            variant="link"
                            className="text-green-600 mt-2"
                            onClick={() => setSearchTerm("")}
                        >
                            {t('schemesPage.clearSearch')}
                        </Button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredSchemes.map((scheme) => {
                            // Localize scheme data
                            const localizedScheme = {
                                ...scheme,
                                ...(SCHEME_TRANSLATIONS[scheme.id]?.[language] || {})
                            };

                            return (
                                <Card key={scheme.id} className={`flex flex-col hover:shadow-xl transition-all duration-300 border-t-4 group ${playingSchemeId === scheme.id ? 'border-t-green-400 ring-2 ring-green-400' : 'border-t-green-600'}`}>
                                    <CardHeader className="pb-2">
                                        <div className="flex justify-between items-start mb-2">
                                            <Badge variant="secondary" className="bg-green-50 text-green-700 border-green-100">
                                                {localizedScheme.ministry || localizedScheme.type || "Government Scheme"}
                                            </Badge>
                                            <div className="flex gap-1 flex-wrap justify-end max-w-[50%]">
                                                {scheme._eligible && (
                                                    <span className="text-[10px] bg-green-600 text-white px-2 py-1 rounded-full font-bold">✓ You Qualify</span>
                                                )}
                                                {(scheme.tags || [scheme.type, scheme.category].filter(Boolean)).slice(0, 2).map((tag: string) => (
                                                    <span key={tag} className="text-[10px] bg-gray-100 text-gray-600 px-2 py-1 rounded-full uppercase tracking-wider font-bold">
                                                        {tag}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                        <div className="flex justify-between items-start gap-2">
                                            <h2 id={`scheme-name-${scheme.id}`} className="text-xl font-bold text-[#1A1A1A] group-hover:text-green-700 transition-colors">
                                                {localizedScheme.name}
                                            </h2>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className={`rounded-full shrink-0 ${playingSchemeId === scheme.id ? 'text-green-600 bg-green-100' : 'text-gray-400 hover:text-green-600'}`}
                                                onClick={() => playingSchemeId === scheme.id ? handleStop() : handleSpeak(localizedScheme)}
                                                title="Read Aloud"
                                            >
                                                {playingSchemeId === scheme.id ? <StopCircle className="h-6 w-6" /> : <Volume2 className="h-6 w-6" />}
                                            </Button>
                                        </div>
                                    </CardHeader>

                                    <CardContent className="flex-1">
                                        <div className="mb-4">
                                            <p className="text-sm text-gray-400 uppercase font-bold tracking-wide mb-1">{t('schemesPage.benefit')}</p>
                                            <p id={`scheme-benefit-${scheme.id}`} className="text-2xl font-bold text-green-700">{localizedScheme.benefitValue}</p>
                                            <p className="text-xs text-gray-500">{localizedScheme.benefitType || localizedScheme.category}</p>
                                        </div>
                                        <p id={`scheme-desc-${scheme.id}`} className="text-gray-600 text-sm line-clamp-3 leading-relaxed">
                                            {localizedScheme.description}
                                        </p>
                                    </CardContent>

                                    <CardFooter className="flex justify-between items-center border-t pt-4 bg-gray-50/50 mt-auto">
                                        <div className="flex items-center text-orange-600 text-xs font-semibold bg-orange-50 px-2 py-1 rounded">
                                            <Clock className="h-3 w-3 mr-1" />
                                            {localizedScheme.deadline || "Open all year"}
                                        </div>
                                        <Button
                                            size="sm"
                                            className="bg-[#1A1A1A] hover:bg-green-700 text-white transition-colors shadow-lg"
                                            onClick={() => router.push("/onboarding/language")} // Redirect to flow
                                        >
                                            {t('nav.checkEligibility')} <ArrowRight className="ml-1 h-3 w-3" />
                                        </Button>
                                    </CardFooter>
                                </Card>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
