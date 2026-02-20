"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowRight, CheckCircle2, Sprout, TrendingUp, Users, Globe, ShieldCheck, LogOut } from "lucide-react";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/contexts/LanguageContext";
import { languageOptions } from "@/contexts/translations";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";


export default function LandingPage() {
  const router = useRouter();
  const { t, language, setLanguage } = useLanguage();

  const stats = [
    { label: t("stats.activeSchemes"), value: "150+", icon: Sprout },
    { label: t("stats.farmersBenefited"), value: "50,000+", icon: Users },
    { label: t("stats.fundsAllocated"), value: "₹500 Cr", icon: TrendingUp },
  ];

  const schemes = [
    {
      id: "pm-kisan",
      title: t("landing.scheme1.title") || "PM KISAN Samman Nidhi",
      benefit: t("landing.scheme1.benefit") || "₹6,000 / Year",
      image: "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&q=80&w=600",
      emoji: "🌾",
      tags: (t("landing.scheme1.tags") || "Income Support, Central").split(',').map(tag => tag.trim())
    },
    {
      id: "pmfby",
      title: t("landing.scheme2.title") || "Fasal Bima Yojana",
      benefit: t("landing.scheme2.benefit") || "Crop Insurance",
      image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=600",
      emoji: "🛡️",
      tags: (t("landing.scheme2.tags") || "Insurance, Risk Cover").split(',').map(tag => tag.trim())
    },
    {
      id: "solar-pump",
      title: t("landing.scheme3.title") || "Solar Pump Scheme",
      benefit: t("landing.scheme3.benefit") || "90% Subsidy",
      image: "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&q=80&w=600",
      emoji: "☀️",
      tags: (t("landing.scheme3.tags") || "Irrigation, Energy").split(',').map(tag => tag.trim())
    }
  ];

  const testimonials = [
    {
      name: "Ramesh Patil",
      role: t("landing.testimonial1.role") || "Farmer, Nashik",
      text: t("landing.testimonial1.text") || "I found the Solar Pump scheme through this portal. The process was paperless and I got my subsidy in 2 weeks!",
      image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=100"
    },
    {
      name: "Suman Devi",
      role: t("landing.testimonial2.role") || "Farmer, Bihar",
      text: t("landing.testimonial2.text") || "Checking eligibility was so easy. I didn't know I could get support for my organic farming setup.",
      image: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=100"
    }
  ];

  // Aadhaar Session State
  const [verifiedName, setVerifiedName] = useState<string | null>(null);

  const [mounted, setMounted] = useState<boolean>(false);

  useEffect(() => {
    setMounted(true);
    const isVerified = sessionStorage.getItem("aadhaar_verified");
    const name = sessionStorage.getItem("verified_name");
    if (isVerified === "true" && name) setVerifiedName(name);
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem("aadhaar_verified");
    sessionStorage.removeItem("verified_name");
    setVerifiedName(null);
  };

  // DEMO MODE: Always treat as guest, route to onboarding
  const handleCheckEligibility = () => {
    router.push("/onboarding/language");
  };

  return (
    <div className="min-h-screen bg-white font-sans text-[#1A1A1A]">

      {/* Navigation */}
      <nav className="fixed top-0 w-full bg-white/80 backdrop-blur-md z-50 border-b border-gray-100 transition-all duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-2xl">🌾</span>
            <span className="font-bold text-xl tracking-tight text-green-800">{t("nav.brand")}</span>
          </div>
          <div className="flex gap-4 items-center">
            {/* Language Switcher */}
            {/* Language Switcher — only after hydration to avoid Radix ID mismatch */}
            {mounted && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="text-gray-600 hover:text-green-700 gap-2">
                    <Globe className="h-5 w-5" />
                    <span className="hidden md:inline text-sm font-medium uppercase">{language}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="max-h-[300px] overflow-y-auto">
                  {languageOptions.map((lang) => (
                    <DropdownMenuItem
                      key={lang.code}
                      onClick={() => setLanguage(lang.code)}
                      className={language === lang.code ? "bg-green-50 text-green-700 font-bold" : ""}
                    >
                      {lang.nativeName} <span className="text-gray-400 text-xs ml-2">({lang.label})</span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            {/* Auth State: Login or User Avatar */}
            {verifiedName ? (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 bg-green-50 border border-green-200 rounded-full px-3 py-1">
                  <ShieldCheck className="h-4 w-4 text-green-600" />
                  <span className="text-sm font-semibold text-green-800">{verifiedName.split(" ")[0]}</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLogout}
                  className="text-gray-500 hover:text-red-600 gap-1"
                >
                  <LogOut className="h-4 w-4" /> Logout
                </Button>
              </div>
            ) : (
              <Button
                variant="outline"
                onClick={() => router.push("/verify/aadhaar?redirect=/schemes")}
                className="border-green-600 text-green-700 hover:bg-green-50 font-medium gap-2"
              >
                <ShieldCheck className="h-4 w-4" /> Login with Aadhaar
              </Button>
            )}
            <Button
              onClick={handleCheckEligibility}
              className="bg-green-600 hover:bg-green-700 text-white font-medium shadow-lg hover:shadow-xl transition-all"
            >
              {t("nav.checkEligibility")}
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-green-50 to-emerald-50 opacity-70"></div>
          {/* Abstract Shapes */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-green-200 rounded-full blur-3xl opacity-30 animate-pulse"></div>
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-yellow-200 rounded-full blur-3xl opacity-30"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          <span className="inline-block py-1 px-3 rounded-full bg-green-100 text-green-700 text-sm font-semibold mb-6 animate-in fade-in slide-in-from-bottom-4">
            {t("hero.badge")}
          </span>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 bg-gradient-to-r from-gray-900 to-green-800 bg-clip-text text-transparent whitespace-pre-line">
            {t("hero.title")}
          </h1>
          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto leading-relaxed">
            {t("hero.subtitle")}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={handleCheckEligibility}
              size="lg"
              className="h-14 px-8 text-lg bg-[#1A1A1A] hover:bg-black hover:scale-105 transition-all shadow-xl"
            >
              {t("hero.ctaPrimary")} <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button
              onClick={() => router.push("/schemes/public")}
              variant="outline"
              size="lg"
              className="h-14 px-8 text-lg border-2 hover:bg-gray-50"
            >
              {t("hero.ctaSecondary")}
            </Button>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-white border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {stats.map((stat, idx) => (
              <div key={idx} className="flex flex-col items-center text-center p-6 bg-gray-50 rounded-2xl hover:bg-green-50 transition-colors group">
                <div className="p-4 bg-white rounded-full shadow-sm mb-4 group-hover:scale-110 transition-transform">
                  <stat.icon className="h-8 w-8 text-green-600" />
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</div>
                <div className="text-gray-500 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Scheme Categories */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">{t("categories.title")}</h2>
            <p className="text-gray-500">{t("categories.subtitle")}</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { name: t("categories.income"), count: "40+ Schemes", icon: "💰" },
              { name: t("categories.insurance"), count: "50+ Schemes", icon: "🛡️" },
              { name: t("categories.irrigation"), count: "120+ Schemes", icon: "💧" },
              { name: t("categories.seeds"), count: "70+ Schemes", icon: "🌱" },
              { name: t("categories.loans"), count: "90+ Schemes", icon: "💳" },
              { name: t("categories.livestock"), count: "60+ Schemes", icon: "🐄" }
            ].map((cat, idx) => (
              <div key={idx} className="p-4 rounded-xl border border-gray-100 bg-gray-50 hover:bg-green-50 hover:border-green-200 transition-all cursor-pointer text-center group">
                <div className="text-3xl mb-2 group-hover:scale-110 transition-transform">{cat.icon}</div>
                <h3 className="font-bold text-gray-900 text-sm">{cat.name}</h3>
                <p className="text-xs text-gray-500 mt-1">{cat.count}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Schemes */}
      <section className="py-24 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">{t("popular.title")}</h2>
            <p className="text-gray-500 max-w-2xl mx-auto">{t("popular.subtitle")}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {schemes.map((scheme, idx) => (
              <Card key={idx} className="overflow-hidden hover:shadow-xl transition-all duration-300 border-0 shadow-md group cursor-pointer" onClick={() => router.push(`/schemes/${scheme.id}`)}>
                <div className="relative h-48 overflow-hidden bg-green-100">
                  <img
                    src={scheme.image}
                    alt={scheme.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={e => {
                      const t = e.currentTarget;
                      t.style.display = "none";
                      const fallback = t.nextElementSibling as HTMLElement;
                      if (fallback) fallback.style.display = "flex";
                    }}
                  />
                  {/* Emoji fallback if image fails */}
                  <div className="absolute inset-0 items-center justify-center text-7xl hidden bg-gradient-to-br from-green-100 to-emerald-200">
                    {scheme.emoji}
                  </div>
                  <div className="absolute top-4 left-4 flex gap-2">
                    {scheme.tags.map(tag => (
                      <span key={tag} className="bg-white/90 backdrop-blur text-xs font-bold px-2 py-1 rounded-md shadow-sm text-gray-800">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="p-6 bg-white">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{scheme.title}</h3>
                  <div className="flex items-center gap-2 text-green-600 font-medium mb-4">
                    <CheckCircle2 className="h-4 w-4" />
                    <span>{scheme.benefit}</span>
                  </div>
                  <Button
                    variant="outline"
                    className="w-full hover:bg-green-50 hover:text-green-700 hover:border-green-200"
                    onClick={e => { e.stopPropagation(); router.push(`/schemes/${scheme.id}`); }}
                  >
                    {t("popular.viewDetails")}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-white relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">{t("testimonials.title")}</h2>
            <p className="text-gray-500">{t("testimonials.subtitle")}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {testimonials.map((t, idx) => (
              <div key={idx} className="bg-gray-50 p-8 rounded-2xl relative hover:bg-green-50/50 transition-colors">
                <div className="absolute top-6 right-8 text-6xl text-green-200 font-serif leading-none">"</div>
                <p className="text-gray-600 italic mb-6 relative z-10 text-lg leading-relaxed">
                  {t.text}
                </p>
                <div className="flex items-center gap-4">
                  <img src={t.image} alt={t.name} className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-md" />
                  <div>
                    <div className="font-bold text-gray-900">{t.name}</div>
                    <div className="text-xs text-green-600 font-semibold uppercase tracking-wider">{t.role}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Footer */}
      <section className="py-20 bg-[#1A1A1A] text-white text-center">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-4xl font-bold mb-6">{t("ctaFooter.title")}</h2>
          <p className="text-gray-400 mb-8 text-xl">{t("ctaFooter.subtitle")}</p>
          <Button
            onClick={handleCheckEligibility}
            size="lg"
            className="h-16 px-10 text-xl bg-green-600 hover:bg-green-500 hover:scale-105 transition-all shadow-2xl shadow-green-900/20"
          >
            {t("ctaFooter.button")}
          </Button>
        </div>
      </section>

      {/* Simple Footer */}
      <footer className="py-8 bg-black text-gray-600 text-center text-sm border-t border-gray-900">
        <p>&copy; 2024 Digital Krishi Sahayak. Built for Hackathon.</p>
      </footer>
    </div>
  );
}
