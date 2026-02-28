"use client";

import { useState, useMemo, Suspense, useEffect } from "react";
import { Search, ChevronDown, Check, ChevronLeft, ChevronRight, AlertCircle, CheckCircle2, Volume2, Square, Sun, Moon } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AuthButton } from "@/components/AuthButton";
import { GoogleTranslate } from "@/components/GoogleTranslate";
import { useSearchParams, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/lib/supabase";

function SchemesContent() {
    const { setTheme, theme } = useTheme();
    const searchParams = useSearchParams();
    const router = useRouter();

    const [activeLang, setActiveLang] = useState('en');
    const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || "");
    const ministryQuery = searchParams.get('ministry') ? decodeURIComponent(searchParams.get('ministry')!) : "";
    const [selectedFilters, setSelectedFilters] = useState<Record<string, string[]>>({});
    const [activeTab, setActiveTab] = useState("all");
    const [sortBy, setSortBy] = useState("relevant");
    const [currentPage, setCurrentPage] = useState(1);
    const [hasPreferences, setHasPreferences] = useState(false);
    const [preferences, setPreferences] = useState<Record<string, string> | null>(null);
    const [isSavingProfile, setIsSavingProfile] = useState(false);
    const [saveStatus, setSaveStatus] = useState<'idle' | 'auth_required' | 'success' | 'error'>('idle');
    const [profileName, setProfileName] = useState("");
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [speakingId, setSpeakingId] = useState<number | null>(null);
    const itemsPerPage = 10;

    const toggleFilter = (groupId: string, value: string) => {
        setSelectedFilters(prev => {
            const current = prev[groupId] || [];
            if (current.includes(value)) {
                const next = current.filter(v => v !== value);
                if (next.length === 0) {
                    const copy = { ...prev };
                    delete copy[groupId];
                    return copy;
                }
                return { ...prev, [groupId]: next };
            } else {
                return { ...prev, [groupId]: [...current, value] };
            }
        });
        setCurrentPage(1); // Reset to page 1 on filter
    };
    const [schemes, setSchemes] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isMounted, setIsMounted] = useState(false);

    useEffect(() => {
        return () => {
            if (typeof window !== 'undefined') {
                if (window.speechSynthesis) window.speechSynthesis.cancel();
                if ((window as any).currentTTSAudio) {
                    (window as any).currentTTSAudio.pause();
                    (window as any).currentTTSAudio = null;
                }
            }
        };
    }, []);

    useEffect(() => {
        async function fetchSchemes() {
            try {
                // Make 6 concurrent calls to bypass the 1000 limit and fetch all ~5700 schemas
                const [supa1, supa2, supa3, supa4, supa5, supa6, externalRes] = await Promise.all([
                    supabase.from('schemes').select('*').range(0, 999),
                    supabase.from('schemes').select('*').range(1000, 1999),
                    supabase.from('schemes').select('*').range(2000, 2999),
                    supabase.from('schemes').select('*').range(3000, 3999),
                    supabase.from('schemes').select('*').range(4000, 4999),
                    supabase.from('schemes').select('*').range(5000, 5999),
                    fetch('/api/schemes').catch(e => {
                        console.error("External API Network error", e);
                        return { ok: false, json: async () => [] };
                    })
                ]);

                const data1 = supa1.data || [];
                const data2 = supa2.data || [];
                const data3 = supa3.data || [];
                const data4 = supa4.data || [];
                const data5 = supa5.data || [];
                const data6 = supa6.data || [];
                const data = [...data1, ...data2, ...data3, ...data4, ...data5, ...data6];
                const error = supa1.error || supa2.error || supa3.error || supa4.error || supa5.error || supa6.error;

                if (error) {
                    console.error("Error fetching local schemes:", error);
                }


                let formattedData: any[] = [];
                if (data) {
                    // Normalize tags if they exist as JSON arrays or strings
                    formattedData = data.map((s: any) => {
                        let parsedTags: string[] = [];
                        try {
                            if (Array.isArray(s.tags)) {
                                parsedTags = s.tags.filter((t: any) => typeof t === 'string' && t.trim() !== '');
                            } else if (typeof s.tags === 'string' && s.tags.trim() !== '') {
                                try {
                                    const parsedOptions = JSON.parse(s.tags);
                                    if (Array.isArray(parsedOptions)) {
                                        parsedTags = parsedOptions.filter((t: any) => typeof t === 'string' && t.trim() !== '');
                                    } else {
                                        parsedTags = [s.tags.trim()];
                                    }
                                } catch (e) {
                                    parsedTags = [s.tags.trim()];
                                }
                            }
                        } catch (e) {
                            parsedTags = [];
                        }

                        return {
                            ...s,
                            tags: parsedTags
                        };
                    });
                }

                let externalData: any[] = [];
                // @ts-ignore
                if (externalRes && externalRes.ok) {
                    try {
                        // @ts-ignore
                        const hits = await externalRes.json();
                        // Handle multiple possible JSON shapes from the remote search API
                        const hitsArray = Array.isArray(hits?.items) ? hits.items : Array.isArray(hits?.data) ? hits.data : Array.isArray(hits) ? hits : [];

                        externalData = hitsArray.map((s: any, i: number) => ({
                            id: `ext_${s.basicDetails?.schemeId || s.schemeId || i}`,
                            // The api responds with varying keys, we use fallbacks
                            name: s.schemeName || s.basicDetails?.schemeName || "Unknown Scheme",
                            description: s.shortDescription || s.basicDetails?.schemeShortContent || "No description available",
                            ministry: s.nodalMinistryName || s.ministry || "Various Ministries",
                            category: "State Welfare", // Safest default category
                            type: s.state?.name ? "State" : "Central",
                            state: s.state?.name || "All India",
                            tags: [],
                            min_age: 0,
                            max_age: 150,
                            gender: "All",
                            is_differently_abled: false
                        }));
                    } catch (e) {
                        console.error("Failed parsing external API payload", e);
                    }
                }

                // Combine them so ALL schemes are deeply integrated into the website
                setSchemes([...formattedData, ...externalData]);

            } finally {
                setIsLoading(false);
            }
        }
        setIsMounted(true);

        const checkPendingSave = async () => {
            const pendingSaveStr = localStorage.getItem('krushiPendingProfileSave');
            const farmerId = localStorage.getItem('krushiFarmerId');
            const role = localStorage.getItem('krushiRole');

            if (pendingSaveStr && farmerId && role) {
                try {
                    const pendingSave = JSON.parse(pendingSaveStr);
                    // Drop them right into the Name Prompt now that they are logged in!
                    setPreferences(pendingSave.preferences);
                    setHasPreferences(true);

                    localStorage.removeItem('krushiPendingProfileSave');
                    setSaveStatus('idle');
                    setProfileName('');
                    setIsDialogOpen(true);
                } catch (err) {
                    console.error("Error loading pending profile save", err);
                }
            }
        };

        const loadPreferences = () => {
            const savedPrefStr = localStorage.getItem('krushiSchemePreferences');
            if (savedPrefStr) {
                try {
                    const savedPref = JSON.parse(savedPrefStr);
                    setPreferences(savedPref);
                    setHasPreferences(true);
                } catch (e) {
                    console.error("Failed to parse preferences", e);
                }
            }
        };

        checkPendingSave();
        loadPreferences();
        fetchSchemes();
    }, []);

    const filteredSchemes = useMemo(() => {
        return schemes.filter(scheme => {
            // APPLY PREFERENCES FILTER (Find Eligible Schemes Feature)
            if (preferences) {
                // 1. State Filter (If scheme is State type, it must match the user's state)
                if (scheme.type?.toLowerCase() === 'state' && preferences.state) {
                    if (scheme.state?.toLowerCase() !== preferences.state.toLowerCase()) return false;
                }

                // 2. Age Filter
                if (preferences.age) {
                    const userAge = parseInt(preferences.age);
                    const minAge = scheme.min_age || 0;
                    const maxAge = scheme.max_age || 150;
                    if (userAge < minAge || userAge > maxAge) return false;
                }

                // 3. Gender Filter
                if (preferences.gender && scheme.gender) {
                    // If scheme specifies a gender and it's not "All", check if user matches
                    if (scheme.gender !== "All" && scheme.gender.toLowerCase() !== preferences.gender.toLowerCase()) return false;
                }

                // 4. Disability Filter
                if (preferences.disability) {
                    const pd = preferences.disability.toLowerCase();
                    const isDiffAbled = scheme.is_differently_abled || (scheme.tags && scheme.tags.includes('Handicapped'));
                    if (pd === 'yes' && !isDiffAbled) {
                        // Normally, if a user has a disability, they should still see normal schemes. 
                        // But if we want to STRICTLY show ONLY disability schemes, we'd return false here.
                        // Let's not restrict them from normal schemes, only restrict non-disabled from disabled schemes:
                    } else if (pd === 'no' && isDiffAbled) {
                        return false;
                    }
                }

                // 5. Caste Filter
                if (preferences.caste && scheme.caste) {
                    if (scheme.caste !== 'All' && !scheme.caste.includes(preferences.caste)) return false;
                }

                // 6. Residence (Rural/Urban)
                if (preferences.residence && scheme.residence && typeof scheme.residence === 'string') {
                    if (scheme.residence !== 'Both' && scheme.residence.toLowerCase() !== preferences.residence.toLowerCase()) return false;
                }
            }

            // Apply Search Filter
            const schemeName = scheme.name || scheme.title || "";
            if (searchQuery && !schemeName.toLowerCase().includes(searchQuery.toLowerCase())) {
                return false;
            }
            // Apply Unified Sidebar Filters
            const filterEntries = Object.entries(selectedFilters);
            for (const [groupId, selectedValues] of filterEntries) {
                if (selectedValues.length === 0) continue;

                // Map the frontend groupId to the database column
                const dbColumn = groupId === 'scheme_category' ? 'category' : groupId;

                // If the scheme doesn't have this field, or its value not in selected array, it fails the filter
                const schemeValue = scheme[dbColumn];
                const schemeTags = scheme.tags || [];

                if (groupId === 'is_differently_abled' && selectedValues.includes('Yes')) {
                    if (schemeValue !== true && !schemeTags.includes('Handicapped')) return false;
                } else if (groupId === 'age') {
                    // Overlap logic: user selects "18 - 35", scheme allows "min_age 10, max_age 50" -> it overlaps
                    const schemeMin = scheme.min_age || 0;
                    const schemeMax = scheme.max_age || 150;

                    const matchesAge = selectedValues.some(val => {
                        let selMin = 0, selMax = 150;
                        if (val === '65+') selMin = 65;
                        else {
                            const parts = val.split('-');
                            selMin = parseInt(parts[0].trim());
                            selMax = parseInt(parts[1].trim());
                        }
                        return (schemeMax >= selMin && schemeMin <= selMax); // overlap formula
                    });

                    if (!matchesAge) return false;

                } else if (schemeValue !== undefined && schemeValue !== null) {
                    if (typeof schemeValue === 'string') {
                        if (!selectedValues.includes(schemeValue) && !selectedValues.some(v => v.toLowerCase() === schemeValue.toLowerCase())) return false;
                    } else if (Array.isArray(schemeValue)) {
                        if (!schemeValue.some((val: string) => selectedValues.includes(val))) return false;
                    }
                } else {
                    // Fallback to searching inside tags if the strict column doesn't exist
                    if (!schemeTags.some((tag: string) => selectedValues.includes(tag))) {
                        return false;
                    }
                }
            }

            // Apply Ministry Filter
            if (ministryQuery) {
                const schemeMinistry = scheme.ministry || "";
                if (!schemeMinistry.toLowerCase().includes(ministryQuery.toLowerCase())) {
                    return false;
                }
            }
            // Apply Tab Filter
            if (activeTab === "state" && scheme.type?.toLowerCase() !== "state") return false;
            if (activeTab === "central" && scheme.type?.toLowerCase() !== "central") return false;

            return true;
        });
    }, [searchQuery, ministryQuery, activeTab, selectedFilters, schemes, preferences]);

    const sortedSchemes = useMemo(() => {
        let sorted = [...filteredSchemes];
        if (sortBy === "a-z") {
            sorted.sort((a, b) => (a.name || a.title || "").localeCompare(b.name || b.title || ""));
        } else if (sortBy === "z-a") {
            sorted.sort((a, b) => (b.name || b.title || "").localeCompare(a.name || a.title || ""));
        }
        return sorted;
    }, [filteredSchemes, sortBy]);

    const totalPages = Math.ceil(sortedSchemes.length / itemsPerPage);

    // Reset to page 1 when changing active tab or search query
    useEffect(() => {
        setCurrentPage(1);
    }, [activeTab, searchQuery]);

    const clearPreferences = () => {
        localStorage.removeItem("krushiSchemePreferences");
        setPreferences(null);
        setHasPreferences(false);
        // Also clear URL query params if any
        router.replace('/schemes');
    };

    const handleSaveDialogOpen = () => {
        const farmerId = localStorage.getItem('krushiFarmerId');
        const role = localStorage.getItem('krushiRole');

        // Stronger auth check - verify BOTH exist so stale tokens don't falsely authenticate
        if (!farmerId || !role) {
            // Unauthenticated - show auth prompt immediately
            setSaveStatus('auth_required');
            setIsDialogOpen(true);
            return;
        }

        setSaveStatus('idle');
        setProfileName('');
        setIsDialogOpen(true);
    };

    const handleSaveProfile = async () => {
        if (!profileName.trim()) return;
        const farmerId = localStorage.getItem('krushiFarmerId');
        const role = localStorage.getItem('krushiRole');

        if (!farmerId || !role) return;

        setIsSavingProfile(true);
        try {
            const { error } = await supabase.from('farmer_profiles').insert([{
                farmer_id: farmerId,
                profile_name: profileName,
                preferences: preferences
            }]);

            if (error) throw error;
            setSaveStatus('success');
        } catch (err) {
            console.error("Error saving profile:", err);
            setSaveStatus('error');
        } finally {
            setIsSavingProfile(false);
        }
    };

    const paginatedSchemes = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return sortedSchemes.slice(start, start + itemsPerPage);
    }, [sortedSchemes, currentPage]);

    const languages = [
        { code: "en", name: "English", display: "English" },
        { code: "hi", name: "Hindi", display: "हिन्दी" },
    ];

    const sidebarFilters = useMemo(() => {
        const counts: Record<string, Record<string, number>> = {
            category: {}, gender: {}, caste: {}, residence: {}, benefit_type: {}, employment_status: {}, occupation: {}
        };

        schemes.forEach(s => {
            if (s.category) counts.category[s.category] = (counts.category[s.category] || 0) + 1;
            if (s.gender) counts.gender[s.gender] = (counts.gender[s.gender] || 0) + 1;
            if (s.benefit_type) counts.benefit_type[s.benefit_type] = (counts.benefit_type[s.benefit_type] || 0) + 1;

            if (s.caste) {
                if (Array.isArray(s.caste)) s.caste.forEach((c: string) => counts.caste[c] = (counts.caste[c] || 0) + 1);
                else counts.caste[s.caste] = (counts.caste[s.caste] || 0) + 1;
            }
            if (s.residence) {
                if (Array.isArray(s.residence)) s.residence.forEach((r: string) => counts.residence[r] = (counts.residence[r] || 0) + 1);
                else counts.residence[s.residence] = (counts.residence[s.residence] || 0) + 1;
            }
            if (s.employment_status) {
                if (Array.isArray(s.employment_status)) s.employment_status.forEach((e: string) => counts.employment_status[e] = (counts.employment_status[e] || 0) + 1);
                else counts.employment_status[s.employment_status] = (counts.employment_status[s.employment_status] || 0) + 1;
            }
            if (s.occupation) {
                if (Array.isArray(s.occupation)) s.occupation.forEach((o: string) => counts.occupation[o] = (counts.occupation[o] || 0) + 1);
                else counts.occupation[s.occupation] = (counts.occupation[s.occupation] || 0) + 1;
            }

            // Also scan tags for possible unstructured matches
            if (s.tags && Array.isArray(s.tags)) {
                s.tags.forEach((tag: string) => {
                    if (['Rural', 'Urban', 'Both'].includes(tag)) counts.residence[tag] = (counts.residence[tag] || 0) + 1;
                    if (['Cash', 'In Kind', 'Composite'].includes(tag)) counts.benefit_type[tag] = (counts.benefit_type[tag] || 0) + 1;
                    if (['Male', 'Female', 'All', 'Transgender'].includes(tag)) counts.gender[tag] = (counts.gender[tag] || 0) + 1;
                });
            }
        });

        // Calculate Age Bracket Counts
        const ageOptions = [
            { label: '0 - 18', count: 0 },
            { label: '18 - 35', count: 0 },
            { label: '35 - 50', count: 0 },
            { label: '50 - 65', count: 0 },
            { label: '65+', count: 0 },
        ];

        schemes.forEach(s => {
            const sMin = s.min_age || 0;
            const sMax = s.max_age || 150;

            if (sMax >= 0 && sMin <= 18) ageOptions[0].count++;
            if (sMax >= 18 && sMin <= 35) ageOptions[1].count++;
            if (sMax >= 35 && sMin <= 50) ageOptions[2].count++;
            if (sMax >= 50 && sMin <= 65) ageOptions[3].count++;
            if (sMax >= 65 && sMin <= 150) ageOptions[4].count++;
        });

        const mapToOptions = (record: Record<string, number>, defaultOptions: any[] = []) => {
            const dynamic = Object.entries(record)
                .sort((a, b) => b[1] - a[1]) // Sort by count descending
                .map(([label, count]) => ({ label, count }));
            if (dynamic.length > 0) return dynamic;
            return defaultOptions; // Fallback to provided hardcoded array if DB is empty
        };

        return [
            {
                id: 'scheme_category',
                title: 'Scheme Category',
                type: 'checkbox',
                options: mapToOptions(counts.category, [{ label: 'Social welfare & Empowerment', count: 0 }, { label: 'Agriculture,Rural & Environment', count: 0 }])
            },
            {
                id: 'gender',
                title: 'Gender',
                type: 'checkbox',
                options: mapToOptions(counts.gender, [
                    { label: 'All', count: 0 },
                    { label: 'Female', count: 0 },
                    { label: 'Male', count: 0 },
                ])
            },
            {
                id: 'age',
                title: 'Age',
                type: 'checkbox',
                options: ageOptions
            },
            {
                id: 'caste',
                title: 'Caste',
                type: 'checkbox',
                options: mapToOptions(counts.caste, [
                    { label: 'All', count: 0 },
                    { label: 'Scheduled Tribe (ST)', count: 0 },
                    { label: 'Scheduled Caste (SC)', count: 0 },
                    { label: 'General', count: 0 },
                    { label: 'Other Backward Class (OBC)', count: 0 },
                    { label: 'Particularly Vulnerable Tribal Group (PVTG)', count: 0 },
                ])
            },
            {
                id: 'residence',
                title: 'Residence',
                type: 'checkbox',
                options: mapToOptions(counts.residence, [
                    { label: 'Both', count: 0 },
                    { label: 'Rural', count: 0 },
                    { label: 'Urban', count: 0 },
                ])
            },
            {
                id: 'benefit_type',
                title: 'Benefit Type',
                type: 'checkbox',
                options: mapToOptions(counts.benefit_type, [
                    { label: 'Cash', count: 0 },
                    { label: 'In Kind', count: 0 },
                    { label: 'Composite', count: 0 },
                ])
            },
            {
                id: 'is_differently_abled',
                title: 'Differently Abled',
                type: 'checkbox',
                options: [
                    { label: 'Yes', count: schemes.filter(s => s.is_differently_abled === true || (s.tags && s.tags.includes('Handicapped'))).length }
                ]
            },
            {
                id: 'employment_status',
                title: 'Employment Status',
                type: 'checkbox',
                options: mapToOptions(counts.employment_status, [
                    { label: 'All', count: 0 },
                    { label: 'Employed', count: 0 },
                    { label: 'Self-Employed/ Entrepreneur', count: 0 },
                    { label: 'Unemployed', count: 0 },
                ])
            }, {
                id: 'occupation',
                title: 'Occupation',
                type: 'select',
                placeholder: 'Select',
                options: mapToOptions(counts.occupation, [
                    { label: 'Agriculture Labour' },
                    { label: 'All' },
                    { label: 'Dairy Farmer' },
                    { label: 'Ex Servicemen' },
                    { label: 'Farmer' },
                    { label: 'Fishermen' },
                    { label: 'Journalist' },
                ])
            },
        ];
    }, [schemes]);

    if (!isMounted) return null;

    return (
        <div className="min-h-screen flex flex-col font-sans bg-white dark:bg-slate-950">
            {/* Header (Simplified version of landing page header) */}
            <header className="w-full bg-white dark:bg-slate-950 border-b border-gray-200 dark:border-slate-800 sticky top-0 z-50">
                <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-3">
                        <div className="bg-[#2E7D32] text-white p-1.5 rounded-md">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 20h10" /><path d="M10 20c5.5-2.5.8-6.4 3-10" /><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8z" /><path d="M14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z" /></svg>
                        </div>
                        <span className="font-bold text-xl text-[#2E7D32] dark:text-green-500">Krushi Sahayak</span>
                    </Link>

                    <div className="flex gap-4 items-center">
                        <GoogleTranslate />
                        <button
                            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                            className="flex items-center justify-center w-8 h-8 bg-[#322F43] text-white rounded-md hover:bg-[#201d2e] transition-colors outline-none cursor-pointer relative"
                        >
                            <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                            <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                            <span className="sr-only">Toggle theme</span>
                        </button>
                        <AuthButton size="sm" />
                    </div>
                </div>
            </header>

            {/* Main Content Layout */}
            <div className="flex-1 max-w-[1400px] mx-auto w-full flex flex-col lg:flex-row pt-6 pb-20 px-4 sm:px-6 lg:px-8 gap-8">

                {/* Left Sidebar */}
                <aside className="w-full lg:w-72 flex-shrink-0">
                    <button onClick={() => router.back()} className="flex items-center text-blue-600 dark:text-blue-400 font-medium mb-6 text-sm cursor-pointer hover:underline outline-none">
                        ← Back
                    </button>

                    <div className="flex items-center justify-between mb-4 border-b border-gray-200 dark:border-slate-800 pb-2">
                        <h2 className="font-bold text-[#2E7D32] dark:text-green-500">Filter By</h2>
                        <button className="text-sm font-medium text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">Reset Filters</button>
                    </div>

                    {/* Filter Accordions Placeholder */}
                    <div className="space-y-4">
                        <Accordion type="multiple" className="w-full" defaultValue={['scheme_category']}>
                            {sidebarFilters.map((filter) => (
                                <AccordionItem value={filter.id} key={filter.id} className="border-b border-gray-100 dark:border-slate-800/50 group">
                                    <AccordionTrigger className="hover:no-underline py-3 px-1">
                                        <div className="flex w-full justify-between items-center pr-2">
                                            <span className="font-semibold text-[15px] text-gray-900 dark:text-slate-200">{filter.title}</span>
                                        </div>
                                    </AccordionTrigger>
                                    <AccordionContent className="px-1 pb-4 pt-2">
                                        {filter.type === 'checkbox' ? (
                                            <div className="space-y-3 max-h-[260px] overflow-y-auto pr-3 custom-scrollbar">
                                                {filter.options.map((option, idx) => (
                                                    <label key={idx} className="flex items-start justify-between gap-3 cursor-pointer group/label">
                                                        <div className="flex items-start gap-3 flex-1">
                                                            <div className="relative flex items-center justify-center mt-[1px]">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={(selectedFilters[filter.id] || []).includes(option.label)}
                                                                    onChange={() => toggleFilter(filter.id, option.label)}
                                                                    className="peer appearance-none w-[15px] h-[15px] border border-gray-300 dark:border-slate-600 rounded-[3px] bg-white dark:bg-slate-900 checked:bg-[#2E7D32] checked:border-[#2E7D32] transition-colors cursor-pointer"
                                                                />
                                                                <Check className="absolute w-[10px] h-[10px] text-white opacity-0 peer-checked:opacity-100 pointer-events-none" />
                                                            </div>
                                                            <span className="text-[14px] text-[#4a4a4a] dark:text-gray-300 group-hover/label:text-gray-900 dark:group-hover/label:text-slate-200 transition-colors leading-snug">{option.label}</span>
                                                        </div>
                                                        {'count' in option && option.count !== undefined && (
                                                            <span className="text-[13px] text-[#16824D] dark:text-green-500 font-medium whitespace-nowrap ml-2">{(option as any).count}</span>
                                                        )}
                                                    </label>
                                                ))}
                                            </div>
                                        ) : (
                                            <div className="relative mt-1">
                                                <select
                                                    value={(selectedFilters[filter.id] && selectedFilters[filter.id][0]) || ""}
                                                    onChange={(e) => {
                                                        const val = e.target.value;
                                                        if (!val) {
                                                            setSelectedFilters(prev => {
                                                                const copy = { ...prev };
                                                                delete copy[filter.id];
                                                                return copy;
                                                            });
                                                        } else {
                                                            setSelectedFilters(prev => ({ ...prev, [filter.id]: [val] }));
                                                        }
                                                    }}
                                                    className="w-full appearance-none bg-white dark:bg-slate-900 border-[1.5px] border-[#3b82f6] dark:border-blue-500 text-gray-700 dark:text-slate-200 text-sm rounded-md px-3 py-2 outline-none focus:ring-1 focus:ring-[#3b82f6] cursor-pointer"
                                                >
                                                    <option value="">{filter.placeholder}</option>
                                                    {filter.options.map((option, idx) => (
                                                        <option key={idx} value={option.label}>{option.label}</option>
                                                    ))}
                                                </select>
                                                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
                                            </div>
                                        )}
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </div>
                </aside>

                {/* Right Content Area */}
                <main className="flex-1 min-w-0">
                    {/* Search Bar */}
                    <div className="relative mb-2">
                        <input
                            type="text"
                            placeholder="Search"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-4 pr-12 py-3 outline-none rounded-md border-2 border-gray-200 dark:border-slate-800 focus:border-[#2E7D32] dark:focus:border-green-600 text-sm font-medium bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 placeholder:text-gray-400"
                        />
                        <button className="absolute right-0 top-0 bottom-0 px-4 bg-[#16824D] hover:bg-[#126b3f] text-white rounded-r-md transition-colors flex items-center justify-center">
                            <Search className="h-5 w-5" />
                        </button>
                    </div>
                    <div className="flex justify-between items-center mb-6">
                        <p className="text-xs text-gray-500 flex items-center gap-1">
                            <span className="w-3 h-3 rounded-full border border-gray-400 text-[8px] flex items-center justify-center font-bold">i</span>
                            For an exact match, put the words in quotes. For example: &quot;Scheme Name&quot;.
                        </p>
                        <Button asChild size="sm" variant="outline" className="text-[#16824D] border-[#16824D] dark:text-green-500 dark:border-green-500 font-bold hover:bg-[#16824D]/10">
                            <Link href="/find-schemes">
                                Find Eligible Schemes For Me
                            </Link>
                        </Button>
                    </div>

                    {hasPreferences && (
                        <div className="mb-6 p-4 bg-green-50 dark:bg-slate-800/50 border border-green-200 dark:border-green-900/50 rounded-lg flex items-center justify-between animate-in fade-in">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-full">
                                    <Check className="w-4 h-4 text-green-700 dark:text-green-400" />
                                </div>
                                <div>
                                    <h4 className="text-sm font-bold text-green-900 dark:text-green-300">Filtered by your preferences</h4>
                                    <p className="text-xs text-green-700 dark:text-green-400/80">Showing schemes that match your profile.</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <Button asChild variant="outline" size="sm" className="hidden sm:flex text-blue-600 border-blue-200 hover:bg-blue-50 dark:hover:bg-blue-900/30">
                                    <Link href="/find-schemes">
                                        Edit
                                    </Link>
                                </Button>

                                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                                    <Button onClick={handleSaveDialogOpen} variant="default" size="sm" className="bg-[#16824D] hover:bg-[#126b3f] text-white">
                                        Save Profile
                                    </Button>
                                    <DialogContent className="sm:max-w-[425px]">
                                        {saveStatus === 'idle' && (
                                            <>
                                                <DialogHeader>
                                                    <DialogTitle>Save Scheme Profile</DialogTitle>
                                                    <DialogDescription>
                                                        Save your demographic preferences to easily re-apply them later from your Dashboard!
                                                    </DialogDescription>
                                                </DialogHeader>
                                                <div className="grid gap-4 py-4">
                                                    <div className="grid grid-cols-4 items-center gap-4">
                                                        <Label htmlFor="name" className="text-right">
                                                            Profile Name
                                                        </Label>
                                                        <Input
                                                            id="name"
                                                            disabled={isSavingProfile}
                                                            placeholder="e.g. My Profile, Wife's Profile"
                                                            value={profileName}
                                                            onChange={(e) => setProfileName(e.target.value)}
                                                            className="col-span-3"
                                                        />
                                                    </div>
                                                </div>
                                                <DialogFooter>
                                                    <Button type="button" disabled={isSavingProfile || !profileName.trim()} onClick={handleSaveProfile} className="bg-[#16824D] hover:bg-[#126b3f] text-white">
                                                        {isSavingProfile ? "Saving..." : "Save to Account"}
                                                    </Button>
                                                </DialogFooter>
                                            </>
                                        )}

                                        {saveStatus === 'auth_required' && (
                                            <>
                                                <DialogHeader>
                                                    <DialogTitle className="flex items-center gap-2 text-blue-700">
                                                        <AlertCircle className="w-5 h-5" /> Login Required
                                                    </DialogTitle>
                                                    <DialogDescription>
                                                        You need to be logged into a Farmer account to save profiles to the cloud.
                                                    </DialogDescription>
                                                </DialogHeader>
                                                <div className="py-4">
                                                    <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed bg-blue-50 dark:bg-slate-800 p-4 rounded-lg border border-blue-100 dark:border-slate-700">
                                                        We will carefully preserve your current preferences during authentication. After you log in, we will ask you to name your profile!
                                                    </p>
                                                </div>
                                                <DialogFooter className="flex gap-2">
                                                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)} className="w-full sm:w-auto">Cancel</Button>
                                                    <Button type="button" onClick={() => {
                                                        localStorage.setItem('krushiPendingProfileSave', JSON.stringify({ preferences }));
                                                        router.push('/login?redirect=/schemes');
                                                    }} className="bg-[#16824D] hover:bg-[#126b3f] text-white w-full">
                                                        Login to Continue
                                                    </Button>
                                                </DialogFooter>
                                            </>
                                        )}

                                        {saveStatus === 'success' && (
                                            <>
                                                <DialogHeader>
                                                    <DialogTitle className="flex items-center gap-2 text-green-700">
                                                        <CheckCircle2 className="w-5 h-5" /> Profile Saved
                                                    </DialogTitle>
                                                    <DialogDescription>
                                                        Your profile has been successfully saved to your account!
                                                    </DialogDescription>
                                                </DialogHeader>
                                                <div className="py-4">
                                                    <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed text-center">
                                                        You can now effortlessly apply these demographics from the <br /><strong>&quot;My Profiles&quot;</strong> tab in your Dashboard.
                                                    </p>
                                                </div>
                                                <DialogFooter className="flex sm:justify-between w-full">
                                                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>Close</Button>
                                                    <Button type="button" onClick={() => router.push('/profile?tab=profiles')} className="bg-[#16824D] hover:bg-[#126b3f] text-white">
                                                        View Dashboard
                                                    </Button>
                                                </DialogFooter>
                                            </>
                                        )}

                                        {saveStatus === 'error' && (
                                            <>
                                                <DialogHeader>
                                                    <DialogTitle className="flex items-center gap-2 text-red-700">
                                                        <AlertCircle className="w-5 h-5" /> Oops! Save Failed
                                                    </DialogTitle>
                                                    <DialogDescription>
                                                        We encountered an error while saving your profile to the database.
                                                    </DialogDescription>
                                                </DialogHeader>
                                                <div className="py-4 flex justify-center">
                                                    <Button type="button" onClick={() => setSaveStatus('idle')} variant="outline">
                                                        Try Again
                                                    </Button>
                                                </div>
                                            </>
                                        )}
                                    </DialogContent>
                                </Dialog>

                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={clearPreferences}
                                    className="text-gray-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20"
                                >
                                    Clear
                                </Button>
                            </div>
                        </div>
                    )}

                    {/* Tabs */}
                    <div className="flex border-b border-gray-200 dark:border-slate-800 mb-6 gap-8">
                        {['all', 'state', 'central'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`pb-3 text-[15px] font-bold capitalize transition-colors relative ${activeTab === tab
                                    ? 'text-gray-900 dark:text-slate-100'
                                    : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                                    }`}
                            >
                                {tab === 'all' ? 'All Schemes' : `${tab} Schemes`}
                                {activeTab === tab && (
                                    <div className="absolute bottom-[-1px] left-0 right-0 h-[3px] bg-[#16824D] rounded-t-sm" />
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Results Header */}
                    <div className="flex justify-between items-start mb-6">
                        <div className="flex flex-col gap-3">
                            <p className="text-gray-500 dark:text-gray-400 text-sm">
                                Total <span className="font-bold text-gray-900 dark:text-slate-100">{filteredSchemes.length}</span> schemes available
                            </p>
                            {ministryQuery && (
                                <div className="flex items-center gap-2">
                                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Ministry:</span>
                                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#16824D]/10 text-[#16824D] dark:text-green-500 text-sm font-semibold">
                                        {ministryQuery}
                                        <button
                                            onClick={() => router.push(searchQuery ? `/schemes?q=${encodeURIComponent(searchQuery)}` : '/schemes')}
                                            className="hover:text-red-500 transition-colors ml-1 w-4 h-4 flex items-center justify-center rounded-full bg-[#16824D]/20 text-[#16824D] dark:bg-green-500/20 dark:text-green-500"
                                            title="Clear Ministry Filter"
                                        >
                                            ✕
                                        </button>
                                    </span>
                                </div>
                            )}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mt-1 relative z-10">
                            Sort :
                            <DropdownMenu>
                                <DropdownMenuTrigger className="flex items-center gap-1 font-semibold text-gray-900 dark:text-slate-200 outline-none">
                                    {sortBy === 'relevant' ? 'Relevance' : sortBy === 'a-z' ? 'A-Z' : 'Z-A'}
                                    <ChevronDown className="h-4 w-4" />
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => setSortBy('relevant')} className="cursor-pointer">Relevance</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setSortBy('a-z')} className="cursor-pointer">A-Z</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setSortBy('z-a')} className="cursor-pointer">Z-A</DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        </div>
                    </div>

                    {/* Scheme List Placeholder */}
                    <div className="space-y-6">
                        {isLoading ? (
                            <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800">
                                <Search className="mx-auto h-12 w-12 text-gray-300 mb-4 animate-pulse" />
                                <h3 className="text-lg font-bold text-gray-900 dark:text-slate-100">Loading Schemes...</h3>
                            </div>
                        ) : paginatedSchemes.length > 0 ? (
                            <>
                                {paginatedSchemes.map((scheme) => (
                                    <div key={scheme.id} className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-gray-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow relative">
                                        <div className="absolute top-6 right-6 z-10">
                                            <button
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    if (speakingId === scheme.id) {
                                                        if ((window as any).currentTTSAudio) {
                                                            (window as any).currentTTSAudio.pause();
                                                            (window as any).currentTTSAudio = null;
                                                        }
                                                        window.speechSynthesis.cancel();
                                                        (window as any).currentTTSId = null;
                                                        setSpeakingId(null);
                                                    } else {
                                                        const titleElement = document.getElementById(`scheme-title-${scheme.id}`);
                                                        const descElement = document.getElementById(`scheme-desc-${scheme.id}`);
                                                        const finalTitle = titleElement?.innerText || scheme.title || scheme.name;
                                                        const finalDesc = descElement?.innerText || scheme.description;

                                                        // Detect current Google Translate language
                                                        let targetLangCode = 'en';
                                                        if (typeof document !== 'undefined') {
                                                            const match = document.cookie.match(/googtrans=\/[^/]+\/([^;]+)/);
                                                            if (match && match[1]) {
                                                                targetLangCode = match[1];
                                                            }
                                                        }

                                                        const fullText = `${finalTitle}. ${finalDesc}`;

                                                        // Cleanup previous audio streams
                                                        if ((window as any).currentTTSAudio) {
                                                            (window as any).currentTTSAudio.pause();
                                                            (window as any).currentTTSAudio = null;
                                                        }
                                                        window.speechSynthesis.cancel();

                                                        setSpeakingId(scheme.id);
                                                        (window as any).currentTTSId = scheme.id;

                                                        // Native OS TTS Fallback Logic
                                                        const fallbackToNativeOSVoice = (textToSpeak: string) => {
                                                            const fallbackUtterance = new SpeechSynthesisUtterance(textToSpeak);
                                                            const langMap: Record<string, string> = {
                                                                'mr': 'mr-IN', 'hi': 'hi-IN', 'gu': 'gu-IN', 'ta': 'ta-IN', 'te': 'te-IN',
                                                                'bn': 'bn-IN', 'kn': 'kn-IN', 'ml': 'ml-IN', 'pa': 'pa-IN', 'ur': 'ur-IN',
                                                            };
                                                            const bcp47 = langMap[targetLangCode] || targetLangCode;
                                                            fallbackUtterance.lang = bcp47;
                                                            const voices = window.speechSynthesis.getVoices();
                                                            const preferredVoice = voices.find(v => v.lang.replace('_', '-').toLowerCase() === bcp47.toLowerCase() || v.lang.startsWith(bcp47.split('-')[0]));
                                                            if (preferredVoice) {
                                                                fallbackUtterance.voice = preferredVoice;
                                                            }
                                                            fallbackUtterance.onend = () => setSpeakingId(null);
                                                            fallbackUtterance.onerror = () => setSpeakingId(null);
                                                            window.speechSynthesis.speak(fallbackUtterance);
                                                        };

                                                        // If language is English, use native voice (sounds better than the cloud proxy)
                                                        if (targetLangCode === 'en' || targetLangCode.startsWith('en-')) {
                                                            fallbackToNativeOSVoice(fullText);
                                                        } else {
                                                            // Chunk the text to 150 characters (API limit is ~200) for Regional Cloud voices
                                                            const words = fullText.split(' ');
                                                            const chunks: string[] = [];
                                                            let currentChunk = "";
                                                            for (const word of words) {
                                                                if ((currentChunk + " " + word).length > 150) {
                                                                    chunks.push(currentChunk);
                                                                    currentChunk = word;
                                                                } else {
                                                                    currentChunk = currentChunk ? currentChunk + " " + word : word;
                                                                }
                                                            }
                                                            if (currentChunk) chunks.push(currentChunk);

                                                            let chunkIdx = 0;
                                                            const playNextChunk = () => {
                                                                if (chunkIdx >= chunks.length || (window as any).currentTTSId !== scheme.id) {
                                                                    setSpeakingId(null);
                                                                    return;
                                                                }

                                                                // Use the secure Next.js API proxy to bypass browser CORB restrictions
                                                                const url = `/api/tts?lang=${targetLangCode}&text=${encodeURIComponent(chunks[chunkIdx])}`;
                                                                const audio = new Audio(url);
                                                                (window as any).currentTTSAudio = audio;

                                                                audio.onended = () => {
                                                                    chunkIdx++;
                                                                    playNextChunk();
                                                                };

                                                                // Hand off to native browser TTS gracefully if stream breaks or rate limits
                                                                audio.onerror = () => fallbackToNativeOSVoice(chunks.slice(chunkIdx).join(' '));

                                                                audio.play().catch((err) => {
                                                                    console.error("Audio proxy fallback:", err);
                                                                    fallbackToNativeOSVoice(chunks.slice(chunkIdx).join(' ')); // Prevent UI from prematurely clearing pause button
                                                                });
                                                            };

                                                            playNextChunk();
                                                        }
                                                    }
                                                }}
                                                className={`p-2 rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#16824D] dark:focus:ring-offset-slate-900 ${speakingId === scheme.id
                                                    ? 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/60 animate-pulse'
                                                    : 'bg-green-50 text-[#16824D] dark:bg-slate-800 dark:text-green-500 hover:bg-green-100 dark:hover:bg-slate-700'
                                                    }`}
                                                aria-label={speakingId === scheme.id ? "Stop voice reading" : "Read scheme aloud"}
                                            >
                                                {speakingId === scheme.id ? (
                                                    <Square className="w-5 h-5 fill-current" />
                                                ) : (
                                                    <Volume2 className="w-5 h-5" />
                                                )}
                                            </button>
                                        </div>

                                        <Link href={`/schemes/${scheme.id}`} className="hover:underline group block pr-12">
                                            <h3 id={`scheme-title-${scheme.id}`} className="text-[22px] font-bold text-gray-900 dark:text-slate-100 mb-2 group-hover:text-[#2E7D32] transition-colors">{scheme.name || scheme.title}</h3>
                                        </Link>
                                        <p
                                            className="text-[#16824D] dark:text-green-500 text-[14px] font-semibold mb-3 cursor-pointer hover:underline inline-block w-full truncate"
                                            onClick={() => router.push(`/schemes?ministry=${encodeURIComponent(scheme.ministry)}`)}
                                            title={`Filter by ${scheme.ministry}`}
                                        >
                                            {scheme.ministry}
                                        </p>
                                        <p id={`scheme-desc-${scheme.id}`} className="text-gray-600 dark:text-gray-400 text-[14px] leading-relaxed mb-6">{scheme.description}</p>

                                        {scheme.tags && scheme.tags.length > 0 && (
                                            <div className="flex flex-wrap gap-2">
                                                {scheme.tags.map((tag: string, i: number) => (
                                                    <span key={`${scheme.id}-tag-${i}`} className="px-3 py-1 rounded-full border border-[#16824D] text-[#16824D] dark:text-green-500 text-[13px] font-medium bg-[#16824D]/5">
                                                        {tag}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}

                                {/* Pagination Controls */}
                                {totalPages > 1 && (
                                    <div className="flex justify-center items-center pt-8 pb-4 gap-2">
                                        <button
                                            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                            disabled={currentPage === 1}
                                            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-gray-600 dark:text-gray-400"
                                        >
                                            <ChevronLeft className="w-5 h-5" />
                                        </button>

                                        <div className="flex items-center gap-1">
                                            {Array.from({ length: totalPages }).map((_, i) => {
                                                const page = i + 1;
                                                // Show first, last, current, and surrounding pages (simple pagination)
                                                if (
                                                    page === 1 ||
                                                    page === totalPages ||
                                                    (page >= currentPage - 1 && page <= currentPage + 1)
                                                ) {
                                                    return (
                                                        <button
                                                            key={page}
                                                            onClick={() => setCurrentPage(page)}
                                                            className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-colors ${currentPage === page
                                                                ? "bg-[#16824D] text-white"
                                                                : "text-[#16824D] hover:bg-[#16824D]/10 dark:text-green-500 dark:hover:bg-green-500/20"
                                                                }`}
                                                        >
                                                            {page}
                                                        </button>
                                                    );
                                                }
                                                // Ellipsis mapping
                                                if (
                                                    (page === 2 && currentPage > 3) ||
                                                    (page === totalPages - 1 && currentPage < totalPages - 2)
                                                ) {
                                                    return <span key={page} className="px-2 text-gray-400">...</span>;
                                                }
                                                return null;
                                            })}
                                        </div>

                                        <button
                                            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                            disabled={currentPage === totalPages}
                                            className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-gray-600 dark:text-gray-400"
                                        >
                                            <ChevronRight className="w-5 h-5" />
                                        </button>
                                    </div>
                                )}
                            </>
                        ) : (
                            <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800">
                                <Search className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                                <h3 className="text-lg font-bold text-gray-900 dark:text-slate-100">No schemes found</h3>
                                <p className="text-gray-500 dark:text-gray-400 mt-2 text-sm">Try adjusting your filters or search query.</p>
                            </div>
                        )}
                    </div>
                </main>

            </div>
        </div>
    );
}

export default function SchemesPage() {
    return (
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-[#FDFBF7] dark:bg-slate-950 font-bold text-lg text-[#2E7D32]">Loading schemes...</div>}>
            <SchemesContent />
        </Suspense>
    );
}
