"use client";

import { useEffect, useState } from "react";
import { getUserProfile } from "@/services/offlineStorage";
import { MOCK_SCHEMES } from "@/data/schemes";
import { Button } from "@/components/ui/button";
import { ArrowRight, Search, SlidersHorizontal, X, ChevronDown, ChevronUp } from "lucide-react";
import { useRouter } from "next/navigation";
import { useLanguage } from "@/contexts/LanguageContext";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

// Check if a user qualifies for a scheme based on their profile
function checkEligibility(scheme: any, profile: any): boolean {
    if (!profile) return false;
    const land = parseFloat(profile.landSize ?? 0);
    const income = parseFloat(profile.income ?? 0);
    const caste = (profile.caste ?? "").toString();
    const state = (profile.state ?? "").toString();
    const gender = (profile.gender ?? "Any").toString();
    if (scheme.state && scheme.state !== "All India" && state && scheme.state !== state) return false;
    if (typeof scheme.min_land === "number" && land < scheme.min_land) return false;
    if (typeof scheme.max_land === "number" && scheme.max_land < 9999 && land > scheme.max_land) return false;
    if (typeof scheme.max_income === "number" && scheme.max_income > 0 && income > scheme.max_income) return false;
    if (Array.isArray(scheme.allowed_castes) && scheme.allowed_castes.length > 0 && caste) {
        if (!scheme.allowed_castes.includes(caste)) return false;
    }
    if (scheme.gender && scheme.gender !== "Any" && gender !== "Any" && scheme.gender !== gender) return false;
    return true;
}

// Category tag colors
const TAG_COLORS: Record<string, string> = {
    Financial: "bg-green-50 text-green-700 border-green-200",
    Insurance: "bg-blue-50 text-blue-700 border-blue-200",
    Loan: "bg-purple-50 text-purple-700 border-purple-200",
    Training: "bg-orange-50 text-orange-700 border-orange-200",
    Central: "bg-indigo-50 text-indigo-700 border-indigo-200",
    State: "bg-teal-50 text-teal-700 border-teal-200",
    Default: "bg-gray-100 text-gray-600 border-gray-200",
};
const tagColor = (tag: string) => TAG_COLORS[tag] || TAG_COLORS.Default;

export default function SchemesPage() {
    const router = useRouter();
    const { t, language } = useLanguage();
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [aadhaarVerified, setAadhaarVerified] = useState(false);
    const [verifiedName, setVerifiedName] = useState<string | null>(null);
    const [dbSchemes, setDbSchemes] = useState<any[]>([]);
    const [eligibleOnly, setEligibleOnly] = useState(true); // default: show eligible only

    // UI state
    const [search, setSearch] = useState("");
    const [filterCategory, setFilterCategory] = useState<string[]>([]);
    const [filterLevel, setFilterLevel] = useState<string[]>([]);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [catOpen, setCatOpen] = useState(true);
    const [levelOpen, setLevelOpen] = useState(true);

    useEffect(() => {
        const isVerified = sessionStorage.getItem("aadhaar_verified");
        const name = sessionStorage.getItem("verified_name");
        if (isVerified === "true") { setAadhaarVerified(true); setVerifiedName(name); }
        const loadData = async () => {
            try { const user = await getUserProfile(); if (user) setProfile(user); } catch { }
            // Fetch all schemes from Supabase
            try {
                const { data, error } = await supabase
                    .from("schemes")
                    .select("*")
                    .eq("is_active", true)
                    .order("name");
                if (data && data.length > 0) setDbSchemes(data);
                else setDbSchemes(MOCK_SCHEMES as any[]);
            } catch {
                setDbSchemes(MOCK_SCHEMES as any[]);
            }
            setLoading(false);
        };
        loadData();
    }, []);

    if (loading) return <div className="h-screen flex items-center justify-center text-gray-400">Loading…</div>;

    const allSchemes = dbSchemes.map((s: any) => ({
        ...s,
        benefitValue: s.benefit_value || s.benefitValue,
        ministry: s.ministry || s.type,
        _eligible: checkEligibility(s, profile),
    }));
    const categories = [...new Set(allSchemes.map((s: any) => s.category).filter(Boolean))].sort();
    const levels = [...new Set(allSchemes.map((s: any) => s.type).filter(Boolean))].sort();
    const eligibleCount = allSchemes.filter(s => s._eligible).length;

    const filtered = allSchemes
        .filter(s => {
            const q = search.toLowerCase();
            const matchSearch = !q || s.name?.toLowerCase().includes(q) || s.description?.toLowerCase().includes(q);
            const matchCat = filterCategory.length === 0 || filterCategory.includes(s.category);
            const matchLevel = filterLevel.length === 0 || filterLevel.includes(s.type);
            const matchEligible = !eligibleOnly || s._eligible;
            return matchSearch && matchCat && matchLevel && matchEligible;
        })
        .sort((a, b) => (b._eligible ? 1 : 0) - (a._eligible ? 1 : 0));

    const toggleArr = (arr: string[], setArr: any, val: string) =>
        setArr((prev: string[]) => prev.includes(val) ? prev.filter(x => x !== val) : [...prev, val]);

    const resetFilters = () => { setFilterCategory([]); setFilterLevel([]); setSearch(""); };
    const displayName = aadhaarVerified ? (verifiedName || profile?.name) : profile?.name;
    const hasFilters = filterCategory.length > 0 || filterLevel.length > 0;

    // Sidebar component (shared for desktop + mobile)
    const SidebarContent = () => (
        <div className="text-sm">
            <div className="flex items-center justify-between mb-4">
                <span className="font-bold text-gray-800 text-base">Filter By</span>
                {hasFilters && (
                    <button onClick={resetFilters} className="text-green-700 text-xs font-semibold hover:underline">
                        Reset Filters
                    </button>
                )}
            </div>

            {/* Scheme Category */}
            <div className="border-t pt-4 mb-4">
                <button className="flex items-center justify-between w-full text-gray-700 font-semibold mb-3"
                    onClick={() => setCatOpen(o => !o)}>
                    Scheme Category {catOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </button>
                {catOpen && categories.map(cat => (
                    <label key={cat} className="flex items-center gap-2.5 py-1.5 cursor-pointer group">
                        <input type="checkbox" checked={filterCategory.includes(cat)}
                            onChange={() => toggleArr(filterCategory, setFilterCategory, cat)}
                            className="w-4 h-4 accent-green-700 rounded" />
                        <span className="text-gray-600 group-hover:text-gray-900 transition-colors">{cat}</span>
                    </label>
                ))}
            </div>

            {/* Level */}
            <div className="border-t pt-4">
                <button className="flex items-center justify-between w-full text-gray-700 font-semibold mb-3"
                    onClick={() => setLevelOpen(o => !o)}>
                    Level {levelOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </button>
                {levelOpen && levels.map(lvl => (
                    <label key={lvl} className="flex items-center gap-2.5 py-1.5 cursor-pointer group">
                        <input type="checkbox" checked={filterLevel.includes(lvl)}
                            onChange={() => toggleArr(filterLevel, setFilterLevel, lvl)}
                            className="w-4 h-4 accent-green-700 rounded" />
                        <span className="text-gray-600 group-hover:text-gray-900 transition-colors">{lvl}</span>
                    </label>
                ))}
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#F8F8F6]">
            {/* ── Top Nav Bar ── */}
            <header className="bg-white border-b border-gray-100 sticky top-0 z-30 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
                    {/* Logo */}
                    <div className="flex items-center gap-2 shrink-0">
                        <div className="w-8 h-8 bg-green-700 rounded-lg flex items-center justify-center text-white font-bold text-sm">🌾</div>
                        <span className="font-bold text-green-800 text-lg hidden sm:block">Krushi Sahayak</span>
                    </div>

                    {/* Search (desktop) */}
                    <div className="flex-1 max-w-xl hidden md:block">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                            <input value={search} onChange={e => setSearch(e.target.value)}
                                placeholder="Search schemes…"
                                className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-600/30 focus:border-green-600 bg-gray-50" />
                        </div>
                    </div>

                    {/* Right Nav */}
                    <div className="flex items-center gap-2 shrink-0">
                        {/* Mobile filter toggle */}
                        <button onClick={() => setSidebarOpen(o => !o)}
                            className="md:hidden flex items-center gap-1.5 border border-gray-200 rounded-lg px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-50">
                            <SlidersHorizontal className="h-4 w-4" /> Filters {hasFilters && <span className="bg-green-700 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">{filterCategory.length + filterLevel.length}</span>}
                        </button>

                        {/* Profile pill */}
                        {aadhaarVerified ? (
                            <div className="relative group">
                                <button className="flex items-center gap-2 bg-green-700 text-white px-3 py-1.5 rounded-full text-sm font-semibold hover:bg-green-800 transition-colors">
                                    ✅ {displayName?.split(" ")[0]}
                                </button>
                                <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden hidden group-hover:block z-50">
                                    <div className="px-4 py-3 border-b bg-green-50">
                                        <p className="font-bold text-sm text-gray-800 truncate">{displayName}</p>
                                        <p className="text-xs text-green-700 font-medium">🛡️ Aadhaar Verified</p>
                                    </div>
                                    <button onClick={() => { sessionStorage.removeItem("aadhaar_verified"); sessionStorage.removeItem("verified_name"); router.push("/"); }}
                                        className="w-full text-left px-4 py-2.5 text-red-500 hover:bg-red-50 text-sm font-semibold">
                                        🚪 Logout
                                    </button>
                                </div>
                            </div>
                        ) : profile ? (
                            <div className="relative group">
                                <button className="flex items-center gap-2 border border-gray-200 bg-white px-3 py-1.5 rounded-full text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors">
                                    👤 {displayName?.split(" ")[0] || "Guest"}
                                </button>
                                <div className="absolute right-0 top-full mt-2 w-52 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden hidden group-hover:block z-50">
                                    <div className="px-4 py-3 border-b bg-gray-50">
                                        <p className="font-bold text-sm text-gray-800 truncate">{displayName || "Guest Farmer"}</p>
                                        <span className="inline-flex items-center gap-1 text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full font-medium mt-0.5">⚠️ Not Verified</span>
                                    </div>
                                    <button onClick={() => router.push("/verify/aadhaar?redirect=/schemes")}
                                        className="w-full text-left px-4 py-2.5 text-green-700 hover:bg-green-50 text-sm font-semibold border-b">
                                        🛡️ Login with Aadhaar
                                    </button>
                                    <button onClick={() => router.push("/onboarding/profile")}
                                        className="w-full text-left px-4 py-2.5 text-gray-500 hover:bg-gray-50 text-sm">
                                        ✏️ Edit my answers
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <button onClick={() => router.push("/verify/aadhaar?redirect=/schemes")}
                                className="bg-green-700 hover:bg-green-800 text-white px-4 py-1.5 rounded-full text-sm font-bold transition-colors">
                                🛡️ Login
                            </button>
                        )}
                    </div>
                </div>

                {/* Mobile search */}
                <div className="md:hidden px-4 pb-3">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input value={search} onChange={e => setSearch(e.target.value)}
                            placeholder="Search schemes…"
                            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-600/30 bg-gray-50" />
                    </div>
                </div>
            </header>

            <div className="max-w-7xl mx-auto px-4 py-6 flex gap-6">

                {/* ── Desktop Sidebar ── */}
                <aside className="hidden md:block w-56 shrink-0">
                    <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5 sticky top-20">
                        <SidebarContent />
                    </div>
                </aside>

                {/* ── Mobile Sidebar Drawer ── */}
                {sidebarOpen && (
                    <div className="fixed inset-0 z-40 md:hidden">
                        <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
                        <div className="absolute left-0 top-0 h-full w-72 bg-white shadow-2xl p-6 overflow-y-auto">
                            <div className="flex justify-between items-center mb-4">
                                <span className="font-bold text-lg">Filters</span>
                                <button onClick={() => setSidebarOpen(false)}><X className="h-5 w-5 text-gray-500" /></button>
                            </div>
                            <SidebarContent />
                        </div>
                    </div>
                )}

                {/* ── Main Content ── */}
                <main className="flex-1 min-w-0">
                    {/* Results header */}
                    <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                        <div>
                            <p className="text-gray-800 font-semibold">
                                We found{" "}
                                <span className="text-green-700 font-bold">{filtered.length} scheme{filtered.length !== 1 ? "s" : ""}</span>
                                {profile ? " based on your profile" : " matching your search"}
                            </p>
                            {profile && (
                                <p className="text-xs text-gray-400 mt-0.5">
                                    <span className="text-green-700 font-semibold">{eligibleCount} you qualify for</span>
                                    {" · "}{profile.landSize} acres · {profile.crops?.[0]} · {profile.caste}
                                    {" · "}
                                    <button onClick={() => router.push("/onboarding/profile")} className="text-green-700 font-semibold hover:underline">Edit Profile</button>
                                </p>
                            )}
                        </div>
                        <div className="flex gap-2">
                            {profile && (
                                <button
                                    onClick={() => setEligibleOnly(v => !v)}
                                    className={`text-xs px-3 py-1.5 rounded-lg border font-semibold transition-colors ${eligibleOnly ? "bg-green-700 text-white border-green-700" : "border-green-600 text-green-700 hover:bg-green-50"
                                        }`}
                                >
                                    {eligibleOnly ? "✓ Eligible Only" : "Show All Schemes"}
                                </button>
                            )}
                            {hasFilters && (
                                <button onClick={resetFilters} className="text-xs text-gray-400 hover:text-red-500 flex items-center gap-1 transition-colors">
                                    <X className="h-3 w-3" /> Clear filters
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Scheme List */}
                    <div className="space-y-3">
                        {filtered.length === 0 ? (
                            <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
                                <p className="text-4xl mb-3">🔍</p>
                                <p className="text-gray-500 font-medium">No schemes match your filters.</p>
                                <button onClick={resetFilters} className="mt-3 text-green-700 text-sm font-semibold hover:underline">Reset filters</button>
                            </div>
                        ) : filtered.map(scheme => (
                            <div key={scheme.id}
                                className="bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:border-green-200 transition-all p-5 cursor-pointer group"
                                onClick={() => router.push(`/schemes/${scheme.id}`)}>
                                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                                    <div className="flex-1 min-w-0">
                                        {/* Ministry */}
                                        <p className="text-green-700 text-xs font-semibold mb-1 uppercase tracking-wide">
                                            {scheme.ministry || scheme.type}
                                        </p>
                                        {/* Name */}
                                        <h2 className="text-gray-900 font-bold text-base sm:text-lg leading-snug group-hover:text-green-800 transition-colors mb-2">
                                            {scheme.name}
                                        </h2>
                                        {/* Description */}
                                        <p className="text-gray-500 text-sm leading-relaxed line-clamp-2 mb-3">
                                            {scheme.description}
                                        </p>
                                        {/* Tags */}
                                        <div className="flex flex-wrap gap-1.5">
                                            {scheme.category && (
                                                <span className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${tagColor(scheme.category)}`}>
                                                    {scheme.category}
                                                </span>
                                            )}
                                            {scheme.type && (
                                                <span className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${tagColor(scheme.type)}`}>
                                                    {scheme.type}
                                                </span>
                                            )}
                                            {scheme._eligible && (
                                                <span className="text-xs px-2.5 py-0.5 rounded-full border font-medium bg-emerald-50 text-emerald-700 border-emerald-200">
                                                    ✓ You qualify
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Benefit + Apply */}
                                    <div className="sm:text-right shrink-0 flex flex-col sm:items-end gap-2">
                                        {scheme.benefitValue && (
                                            <div className="bg-green-50 rounded-lg px-3 py-2 border border-green-100">
                                                <p className="text-[10px] text-green-600 font-semibold uppercase tracking-wide mb-0.5">Benefit</p>
                                                <p className="text-green-800 font-bold text-sm leading-tight line-clamp-2 max-w-[180px]">{scheme.benefitValue}</p>
                                            </div>
                                        )}
                                        <button
                                            onClick={e => { e.stopPropagation(); router.push(`/apply/${encodeURIComponent(scheme.id || scheme.name)}`); }}
                                            className="flex items-center gap-1.5 bg-green-700 hover:bg-green-800 text-white text-sm font-bold px-4 py-2 rounded-lg transition-colors shadow-sm">
                                            Apply Now <ArrowRight className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Check eligibility CTA if no profile */}
                    {!profile && (
                        <div className="mt-6 bg-green-700 rounded-2xl p-6 text-white text-center">
                            <p className="text-lg font-bold mb-1">🎯 Find schemes for you</p>
                            <p className="text-green-100 text-sm mb-4">Answer 4 quick questions using your voice to get personalized matches</p>
                            <Button onClick={() => router.push("/onboarding/profile")} className="bg-white text-green-800 hover:bg-green-50 font-bold px-6">
                                Check Eligibility
                            </Button>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}
