"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Building2, CheckCircle2, ChevronRight, FileStack, Globe, Info, LayoutList, MapPin, Bookmark } from "lucide-react";

export default function SchemeDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;

    const [scheme, setScheme] = useState<any>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [activeSection, setActiveSection] = useState("details");
    const [isBookmarked, setIsBookmarked] = useState(false);
    const [isBookmarking, setIsBookmarking] = useState(false);

    useEffect(() => {
        async function fetchScheme() {
            if (!id) return;
            try {
                const { data, error } = await supabase
                    .from('schemes')
                    .select('*')
                    .eq('id', id)
                    .single();

                if (error) {
                    console.error("Error fetching scheme:", error);
                } else if (data) {
                    // Normalize tags
                    let parsedTags: string[] = [];
                    try {
                        if (Array.isArray(data.tags)) {
                            parsedTags = data.tags.filter((t: any) => typeof t === 'string' && t.trim() !== '');
                        } else if (typeof data.tags === 'string' && data.tags.trim() !== '') {
                            const parsedOptions = JSON.parse(data.tags);
                            if (Array.isArray(parsedOptions)) {
                                parsedTags = parsedOptions.filter(t => typeof t === 'string' && t.trim() !== '');
                            }
                        }
                    } catch (e) {
                        try { parsedTags = [data.tags.trim()]; } catch (e) { }
                    }
                    setScheme({ ...data, tags: parsedTags });
                }
            } finally {
                setIsLoading(false);
            }
        }
        fetchScheme();
    }, [id]);

    useEffect(() => {
        const handleScroll = () => {
            const sections = ["details", "eligibility", "documents", "application-process"];
            let current = "details";

            for (const section of sections) {
                const element = document.getElementById(section);
                if (element) {
                    const rect = element.getBoundingClientRect();
                    // If the top of the section is near the top of the viewport
                    if (rect.top <= 150) {
                        current = section;
                    }
                }
            }
            setActiveSection(current);
        };

        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => {
        const checkBookmark = async () => {
            const farmerId = localStorage.getItem('krushiFarmerId');
            if (!farmerId || !id) return;
            const { data } = await supabase
                .from('activities')
                .select('*')
                .eq('farmer_id', farmerId)
                .eq('scheme_id', id)
                .maybeSingle(); // maybeSingle instead of single so it doesn't throw if not found
            if (data) setIsBookmarked(true);
        };
        checkBookmark();
    }, [id]);

    const handleBookmark = async () => {
        const farmerId = localStorage.getItem('krushiFarmerId');
        if (!farmerId) {
            router.push('/login');
            return;
        }
        setIsBookmarking(true);
        if (isBookmarked) {
            await supabase.from('activities').delete().eq('farmer_id', farmerId).eq('scheme_id', id);
            setIsBookmarked(false);
        } else {
            await supabase.from('activities').insert([{ farmer_id: farmerId, scheme_id: id, action_type: 'Saved' }]);
            setIsBookmarked(true);
        }
        setIsBookmarking(false);
    };

    const scrollTo = (id: string) => {
        const element = document.getElementById(id);
        if (element) {
            const y = element.getBoundingClientRect().top + window.scrollY - 100;
            window.scrollTo({ top: y, behavior: 'smooth' });
        }
    };

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#FDFBF7] dark:bg-slate-950 font-bold text-lg text-[#2E7D32]">
                Loading scheme details...
            </div>
        );
    }

    if (!scheme) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-[#FDFBF7] dark:bg-slate-950 px-4">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-4">Scheme Not Found</h2>
                <Button onClick={() => router.push('/schemes')} className="bg-[#000080] hover:bg-[#000066] text-white">Back to Schemes</Button>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col font-sans bg-white dark:bg-slate-950">
            {/* Header Area */}
            <div className="bg-[#000080] text-white pt-12 pb-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden border-b dark:border-slate-800">
                <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] shadow-[inset_0_0_100px_rgba(0,0,0,0.5)]"></div>
                <div className="max-w-[1200px] mx-auto relative z-10">
                    {/* Breadcrumbs */}
                    <div className="flex items-center gap-2 text-sm text-blue-100/70 mb-8 font-medium">
                        <Link href="/" className="hover:text-white transition-colors">Home</Link>
                        <ChevronRight className="w-4 h-4" />
                        <Link href="/schemes" className="hover:text-white transition-colors">Schemes</Link>
                        <ChevronRight className="w-4 h-4" />
                        <span className="text-white truncate max-w-[200px] sm:max-w-md">{scheme.name}</span>
                    </div>

                    {/* Title & Meta */}
                    <button
                        onClick={() => router.back()}
                        className="flex items-center text-blue-100/80 hover:text-white mb-6 text-sm font-semibold transition-colors w-fit"
                    >
                        <ArrowLeft className="w-4 h-4 mr-2" />
                        Back
                    </button>

                    <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-white mb-6 leading-tight max-w-4xl">
                        {scheme.name}
                    </h1>

                    <div className="flex flex-wrap gap-x-8 gap-y-4 text-blue-50">
                        <div className="flex items-center gap-2">
                            <Building2 className="w-5 h-5 opacity-70" />
                            <span className="font-medium">{scheme.ministry}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <MapPin className="w-5 h-5 opacity-70" />
                            <span className="font-medium">{scheme.state === "All States (Central)" ? "Central Scheme" : scheme.state}</span>
                        </div>
                        {scheme.tags && scheme.tags.map((tag: string, i: number) => (
                            <div key={`head-tag-${i}`} className="flex items-center gap-2">
                                <span className="px-3 py-1 rounded-full border border-white/20 text-xs font-bold bg-white/10 uppercase tracking-wider">
                                    {tag}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Layout Grid */}
            <div className="flex-1 max-w-[1200px] mx-auto w-full flex flex-col md:flex-row py-8 px-4 sm:px-6 lg:px-8 gap-8">

                {/* Left Navigation Sidebar */}
                <aside className="w-full md:w-64 flex-shrink-0">
                    <div className="sticky top-24 bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm overflow-hidden">
                        <nav className="flex flex-col">
                            <button
                                onClick={() => scrollTo('details')}
                                className={`text-left px-5 py-4 font-bold text-sm flex items-center gap-3 transition-colors ${activeSection === 'details' ? 'bg-[#000080]/10 text-[#000080] dark:bg-blue-500/10 dark:text-blue-400 border-l-4 border-[#000080] dark:border-blue-400' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-800/50 border-l-4 border-transparent'}`}
                            >
                                <Info className="w-4 h-4" /> Details
                            </button>
                            <button
                                onClick={() => scrollTo('eligibility')}
                                className={`text-left px-5 py-4 font-bold text-sm flex items-center gap-3 transition-colors ${activeSection === 'eligibility' ? 'bg-[#000080]/10 text-[#000080] dark:bg-blue-500/10 dark:text-blue-400 border-l-4 border-[#000080] dark:border-blue-400' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-800/50 border-l-4 border-transparent'}`}
                            >
                                <CheckCircle2 className="w-4 h-4" /> Eligibility
                            </button>
                            <button
                                onClick={() => scrollTo('documents')}
                                className={`text-left px-5 py-4 font-bold text-sm flex items-center gap-3 transition-colors ${activeSection === 'documents' ? 'bg-[#000080]/10 text-[#000080] dark:bg-blue-500/10 dark:text-blue-400 border-l-4 border-[#000080] dark:border-blue-400' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-800/50 border-l-4 border-transparent'}`}
                            >
                                <FileStack className="w-4 h-4" /> Required Documents
                            </button>
                            <button
                                onClick={() => scrollTo('application-process')}
                                className={`text-left px-5 py-4 font-bold text-sm flex items-center gap-3 transition-colors ${activeSection === 'application-process' ? 'bg-[#000080]/10 text-[#000080] dark:bg-blue-500/10 dark:text-blue-400 border-l-4 border-[#000080] dark:border-blue-400' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-800/50 border-l-4 border-transparent'}`}
                            >
                                <LayoutList className="w-4 h-4" /> Application Process
                            </button>
                        </nav>
                    </div>
                </aside>

                {/* Right Content Area */}
                <main className="flex-1 min-w-0 space-y-8">

                    {/* Details Section */}
                    <section id="details" className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-gray-200 dark:border-slate-800 shadow-sm scroll-mt-24">
                        <h2 className="text-2xl font-bold text-[#000080] dark:text-blue-400 mb-6 flex items-center gap-3">
                            <Info className="w-6 h-6 text-[#000080] dark:text-blue-400" /> Details
                        </h2>
                        <div className="prose dark:prose-invert max-w-none text-gray-700 dark:text-gray-300 leading-relaxed space-y-4">
                            <p>{scheme.description}</p>

                            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="bg-gray-50 dark:bg-slate-800/50 p-4 rounded-xl border border-gray-100 dark:border-slate-800">
                                    <p className="text-xs text-gray-500 mb-1 font-semibold uppercase tracking-wider">Benefit Type</p>
                                    <p className="font-bold text-gray-900 dark:text-slate-200">{scheme.benefit_type || 'N/A'}</p>
                                </div>
                                <div className="bg-gray-50 dark:bg-slate-800/50 p-4 rounded-xl border border-gray-100 dark:border-slate-800">
                                    <p className="text-xs text-gray-500 mb-1 font-semibold uppercase tracking-wider">Scheme Category</p>
                                    <p className="font-bold text-gray-900 dark:text-slate-200">{scheme.category || 'N/A'}</p>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Eligibility Section */}
                    <section id="eligibility" className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-gray-200 dark:border-slate-800 shadow-sm scroll-mt-24">
                        <h2 className="text-2xl font-bold text-[#000080] dark:text-blue-400 mb-6 flex items-center gap-3">
                            <CheckCircle2 className="w-6 h-6 text-[#000080] dark:text-blue-400" /> Eligibility Criteria
                        </h2>

                        <div className="bg-blue-50/50 dark:bg-blue-900/10 rounded-xl p-5 border border-blue-100 dark:border-blue-900/30 mb-8">
                            <p className="text-gray-700 dark:text-gray-300 leading-relaxed font-medium">
                                {scheme.eligibility}
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div>
                                    <p className="text-sm text-gray-500 mb-1 font-medium">Age Requirement</p>
                                    <p className="font-bold text-gray-900 dark:text-slate-200 flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-[#000080]"></span>
                                        {scheme.min_age} to {scheme.max_age} Years
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 mb-1 font-medium">Gender Requirement</p>
                                    <p className="font-bold text-gray-900 dark:text-slate-200 flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-[#000080]"></span>
                                        {scheme.gender || "All Genders"}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 mb-1 font-medium">Residence</p>
                                    <p className="font-bold text-gray-900 dark:text-slate-200 flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-[#000080]"></span>
                                        {Array.isArray(scheme.residence) ? scheme.residence.join(", ") : (scheme.residence || "Both")}
                                    </p>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <p className="text-sm text-gray-500 mb-1 font-medium">Caste Entitlement</p>
                                    <div className="flex flex-wrap gap-2 mt-1">
                                        {(Array.isArray(scheme.caste) ? scheme.caste : [scheme.caste]).flat().map((c: string, i: number) => c && (
                                            <span key={`c-${i}`} className="px-3 py-1 rounded-md bg-gray-100 dark:bg-slate-800 text-gray-800 dark:text-slate-200 text-xs font-bold border border-gray-200 dark:border-slate-700">
                                                {c}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-500 mb-1 font-medium">Employment Status</p>
                                    <div className="flex flex-wrap gap-2 mt-1">
                                        {(Array.isArray(scheme.employment_status) ? scheme.employment_status : [scheme.employment_status]).flat().map((e: string, i: number) => e && (
                                            <span key={`e-${i}`} className="px-3 py-1 rounded-md bg-gray-100 dark:bg-slate-800 text-gray-800 dark:text-slate-200 text-xs font-bold border border-gray-200 dark:border-slate-700">
                                                {e}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>

                    {/* Required Documents Section */}
                    <section id="documents" className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-gray-200 dark:border-slate-800 shadow-sm scroll-mt-24">
                        <h2 className="text-2xl font-bold text-[#000080] dark:text-blue-400 mb-6 flex items-center gap-3">
                            <FileStack className="w-6 h-6 text-[#000080] dark:text-blue-400" /> Required Documents
                        </h2>

                        <div className="space-y-3">
                            <ul className="list-disc list-inside space-y-2 text-gray-700 dark:text-gray-300">
                                <li>Aadhaar Card (Mandatory for Authentication)</li>
                                <li>Bank Passbook / Account Details</li>
                                <li>Land Ownership Records (7/12 Extract, 8A)</li>
                                <li>Recent Passport Size Photographs</li>
                            </ul>
                            <p className="text-sm text-gray-500 mt-4 italic">
                                Note: Additional documents may be required based on your state and specific category during the application process.
                            </p>
                        </div>
                    </section>

                    {/* Application Process */}
                    <section id="application-process" className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-gray-200 dark:border-slate-800 shadow-sm scroll-mt-24">
                        <h2 className="text-2xl font-bold text-[#000080] dark:text-blue-400 mb-6 flex items-center gap-3">
                            <LayoutList className="w-6 h-6 text-[#000080] dark:text-blue-400" /> Application Process
                        </h2>

                        <div className="space-y-6">
                            <div className="flex items-start gap-4 p-4 rounded-xl border border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/50">
                                <div className="p-2 rounded-full bg-white dark:bg-slate-700 shadow-sm">
                                    <Globe className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-gray-900 dark:text-slate-200 mb-1">Application Mode</h3>
                                    <p className="text-gray-600 dark:text-gray-400 text-sm">{scheme.application_mode || "Online Form"}</p>
                                </div>
                            </div>

                            <div className="mt-8 flex flex-col sm:flex-row gap-4">
                                <button
                                    onClick={() => router.push(`/login?redirect=/schemes/${id}/apply`)}
                                    className="inline-flex items-center justify-center bg-[#000080] hover:bg-[#000066] text-white px-8 py-3 rounded-lg font-bold transition-all shadow-lg shadow-blue-900/10 hover:-translate-y-0.5 flex-1 sm:flex-none"
                                >
                                    Apply for this Scheme <ChevronRight className="w-5 h-5 ml-2" />
                                </button>

                                <button
                                    onClick={handleBookmark}
                                    disabled={isBookmarking}
                                    className={`inline-flex items-center justify-center px-8 py-3 rounded-lg font-bold transition-colors shadow-sm border-2 flex-1 sm:flex-none ${isBookmarked ? 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-500 border-amber-200 dark:border-amber-900/50 hover:bg-amber-100 dark:hover:bg-amber-900/40' : 'bg-white dark:bg-slate-900 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-slate-800 hover:bg-gray-50 dark:hover:bg-slate-800/50'}`}
                                >
                                    <Bookmark className={`w-5 h-5 mr-2 ${isBookmarked ? 'fill-current' : ''}`} />
                                    {isBookmarked ? 'Bookmarked' : 'Save for Later'}
                                </button>
                            </div>
                        </div>
                    </section>

                </main>
            </div>
        </div>
    );
}
