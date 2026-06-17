"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Search, FileText, CheckCircle, Sprout, Landmark, Handshake, GraduationCap, Heart, Sun, MapPin, Building2, BookOpen, Microscope, Radio, Laptop, Shield, Moon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";

import { AuthButton } from "@/components/AuthButton";
import { GoogleTranslate } from "@/components/GoogleTranslate";

export default function Home() {
    const steps = [
        {
            title: "1. Enter Details",
            description: "Start by providing your basic demographic, income, and agricultural details.",
            icon: <FileText className="h-10 w-10 text-[#000080]" />,
        },
        {
            title: "2. Discover Schemes",
            description: "Our platform instantly matches you with government schemes you are eligible for.",
            icon: <Search className="h-10 w-10 text-[#000080]" />,
        },
        {
            title: "3. Apply Seamlessly",
            description: "Select the most beneficial scheme and directly proceed to the verified application.",
            icon: <CheckCircle className="h-10 w-10 text-[#000080]" />,
        }
    ];

    const categories = [
        { name: "Agriculture, Rural & Environment", icon: <Sprout className="h-10 w-10 text-[#607D63]" />, count: "832 Schemes" },
        { name: "Banking, Financial Services and Insurance", icon: <Landmark className="h-10 w-10 text-[#C69C4B]" />, count: "308 Schemes" },
        { name: "Business & Entrepreneurship", icon: <Handshake className="h-10 w-10 text-[#6E808C]" />, count: "703 Schemes" },
        { name: "Education & Learning", icon: <GraduationCap className="h-10 w-10 text-[#B86B6B]" />, count: "1088 Schemes" },
        { name: "Health & Wellness", icon: <Heart className="h-10 w-10 text-[#5F9DA0]" />, count: "283 Schemes" }
    ];

    const states = [
        { name: "Andaman and...", ut: "19", central: "603", icon: <MapPin className="h-6 w-6 text-[#A5D8D8]" /> },
        { name: "Andhra Pradesh", state: "51", central: "603", icon: <Landmark className="h-6 w-6 text-[#98C19D]" /> },
        { name: "Arunachal Pradesh", state: "38", central: "607", icon: <Landmark className="h-6 w-6 text-[#ECCEA5]" /> },
        { name: "Assam", state: "75", central: "610", icon: <Sprout className="h-6 w-6 text-[#E1A6A6]" /> },
        { name: "Bihar", state: "113", central: "604", icon: <Landmark className="h-6 w-6 text-[#F0B8B8]" /> },
        { name: "Chandigarh", ut: "20", central: "602", icon: <Building2 className="h-6 w-6 text-[#E2B7A8]" /> },
        { name: "Chhattisgarh", state: "107", central: "604", icon: <Landmark className="h-6 w-6 text-[#C9D1A7]" /> },
        { name: "Dadra & Nagar...", ut: "56", central: "602", icon: <Building2 className="h-6 w-6 text-[#F1D0A3]" /> }
    ];

    const ministries = [
        { name: "Comptroller and Auditor General", count: "2", icon: <FileText className="h-6 w-6 text-[#F6C6A0]" /> },
        { name: "Ministry of Agriculture & Farmers Welfare", count: "43", icon: <Sprout className="h-6 w-6 text-[#AEEFB1]" /> },
        { name: "Ministry of Ayush", count: "4", icon: <BookOpen className="h-6 w-6 text-[#9ADEF2]" /> },
        { name: "Ministry of Chemicals & Fertilizers", count: "3", icon: <Microscope className="h-6 w-6 text-[#CCD9F0]" /> },
        { name: "Ministry of Commerce & Industry", count: "33", icon: <Building2 className="h-6 w-6 text-[#BBC2D1]" /> },
        { name: "Ministry of Communication", count: "6", icon: <Radio className="h-6 w-6 text-[#E2CDED]" /> },
        { name: "Ministry of Consumer Affairs", count: "1", icon: <FileText className="h-6 w-6 text-[#F4D9C7]" /> },
        { name: "Ministry of Corporate Affairs", count: "2", icon: <Handshake className="h-6 w-6 text-[#A7E2E0]" /> },
        { name: "Ministry of Culture", count: "13", icon: <Heart className="h-6 w-6 text-[#F2B0C4]" /> },
        { name: "Ministry of Defence", count: "16", icon: <Shield className="h-6 w-6 text-[#F6D0B4]" /> },
        { name: "Ministry of Development of North Eastern Region", count: "1", icon: <Sprout className="h-6 w-6 text-[#DEF0C9]" /> },
        { name: "Ministry of Earth Sciences", count: "1", icon: <MapPin className="h-6 w-6 text-[#C1EDD2]" /> },
        { name: "Ministry of Education", count: "83", icon: <GraduationCap className="h-6 w-6 text-[#CDECF5]" /> },
        { name: "Ministry of Electronics & Information Technology", count: "9", icon: <Laptop className="h-6 w-6 text-[#D0EBF2]" /> },
        { name: "Ministry of Environment, Forest & Climate Change", count: "2", icon: <Sprout className="h-6 w-6 text-[#D5EFD4]" /> }
    ];



    const [activeTab, setActiveTab] = useState('categories');
    const [searchQuery, setSearchQuery] = useState("");
    const { setTheme, theme } = useTheme();
    const router = useRouter();

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            router.push(`/schemes?q=${encodeURIComponent(searchQuery)}`);
        } else {
            router.push('/schemes');
        }
    };

    return (
        <div className="min-h-screen flex flex-col font-sans">
            {/* National Theme Background Brushes (Restricted to Landing Page) */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute top-0 left-0 w-full h-full bg-[linear-gradient(180deg,rgba(255,153,51,0.08)_0%,rgba(255,153,51,0.02)_30%,transparent_50%,rgba(19,136,8,0.02)_70%,rgba(19,136,8,0.08)_100%)]"></div>
                <div className="absolute top-0 right-0 w-[85%] h-[75%] bg-[radial-gradient(circle_at_top_right,rgba(255,153,51,0.35),transparent_70%)] opacity-90"></div>
                <div className="absolute bottom-0 left-0 w-[85%] h-[75%] bg-[radial-gradient(circle_at_bottom_left,rgba(19,136,8,0.35),transparent_70%)] opacity-90"></div>
            </div>

            {/* Header */}
            <header className="w-full bg-transparent sticky top-0 z-50 transition-all font-bold">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-24 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="bg-[#000080] text-white p-3 rounded-xl">
                            <Sprout className="h-8 w-8" />
                        </div>
                        <span className="font-extrabold text-2xl tracking-tight text-[#000080] dark:text-blue-400">Krushi Sahayak</span>
                    </div>
                    <div className="flex-1 max-w-xl mx-8 hidden lg:block">
                        <form onSubmit={handleSearch} className="relative">
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Enter scheme name to search..."
                                className="w-full pl-4 pr-10 py-2.5 outline-none rounded-md dark:bg-slate-900/40 dark:text-slate-100 text-sm font-medium backdrop-blur-sm bg-black/5"
                            />
                            <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-700 dark:text-gray-400 hover:text-[#2E7D32]">
                                <Search className="h-5 w-5" />
                            </button>
                        </form>
                    </div>
                    <div className="flex gap-4 items-center">
                        <div className="hidden lg:flex items-center gap-3 mr-2 pr-6">
                            <GoogleTranslate />

                            <button
                                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                                className="flex items-center justify-center w-8 h-8 bg-[#322F43] text-white rounded-md hover:bg-[#201d2e] transition-colors outline-none cursor-pointer"
                            >
                                <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                                <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                                <span className="sr-only">Toggle theme</span>
                            </button>
                        </div>
                        <AuthButton size="lg" withArrow />
                    </div>
                </div>
            </header>

            {/* Hero Section */}
            <main className="flex-1 relative z-10">
                <section className="relative px-4 pt-24 pb-32 lg:pt-36 lg:pb-40 bg-transparent overflow-hidden">


                    <div className="max-w-4xl mx-auto text-center relative z-10">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-50/30 dark:bg-orange-950/10 mb-8 cursor-default">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#FF9933] animate-pulse"></span>
                            <span className="text-[10px] font-bold tracking-[0.2em] uppercase text-[#FF9933]">PROUDLY MADE IN INDIA</span>
                            <span className="w-1.5 h-1.5 rounded-full bg-[#138808] animate-pulse"></span>
                        </div>
                        <h1 className="text-4xl md:text-5xl lg:text-[4.8rem] font-black text-gray-900 dark:text-slate-100 tracking-tight leading-[1.05] mb-8">
                            <span className="text-[#FF9933] drop-shadow-sm">Discover</span><br />
                            <span className="text-[#000080] dark:text-blue-400">Government Schemes</span><br />
                            <span className="text-[#138808] drop-shadow-sm">Seamlessly.</span>
                        </h1>
                        <p className="text-lg md:text-xl text-gray-600 dark:text-slate-400 mb-12 max-w-3xl mx-auto font-medium">
                            A one-stop digital platform matching farmers to essential financial, irrigation, and agricultural benefits in 3 simple steps.
                        </p>
                        <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
                            <Button asChild size="lg" className="w-full sm:w-auto h-14 px-10 text-lg bg-[#000080] hover:bg-[#000066] text-white hover:-translate-y-1 transition-all rounded-xl font-bold">
                                <Link href="/find-schemes">
                                    Find Eligible Schemes for Me
                                </Link>
                            </Button>
                            <Button asChild size="lg" variant="outline" className="w-full sm:w-auto h-14 px-10 text-lg border-0 text-[#000080] dark:text-blue-400 bg-white/30 dark:bg-slate-900/30 hover:-translate-y-1 hover:bg-white/50 dark:hover:bg-slate-800 transition-all rounded-xl font-bold">
                                <Link href="/schemes">
                                    Browse All Schemes
                                </Link>
                            </Button>
                        </div>
                    </div>
                </section>

                {/* Workflow Section */}
                <section id="workflow" className="py-32 bg-transparent">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-16">
                            <h2 className="text-4xl font-bold text-gray-900 dark:text-slate-100 mb-4">How myScheme Works</h2>
                            <p className="text-lg text-gray-600 dark:text-slate-400 max-w-3xl mx-auto">Identify and apply for benefits without visiting multiple portals.</p>
                        </div>
                        <div className="grid md:grid-cols-3 gap-16 relative">
                            {/* Connecting line for desktop */}
                            {/* Removed connecting line for more seamless look */}

                            {steps.map((step, idx) => (
                                <div key={idx} className="relative z-10 flex flex-col items-center text-center group">
                                    <div className="w-40 h-40 bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm rounded-full flex items-center justify-center border border-blue-50 dark:border-slate-700 mb-10 group-hover:-translate-y-4 transition-transform duration-300">
                                        {step.icon}
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-slate-100 mb-4 bg-white/30 dark:bg-slate-800/30 px-4 py-1 rounded-full">
                                        {step.title}
                                    </h3>
                                    <p className="text-base text-gray-600 dark:text-slate-400 max-w-xs leading-relaxed">{step.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Explore Section */}
                <section id="explore" className="py-24 bg-transparent relative z-10">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        {/* Tabs */}
                        <div className="flex justify-center gap-6 sm:gap-12 mb-12 text-sm sm:text-base font-bold">
                            <button
                                type="button"
                                onClick={() => setActiveTab('categories')}
                                suppressHydrationWarning
                                className={`px-4 py-1.5 rounded-md transition-colors cursor-pointer ${activeTab === 'categories' ? 'text-[#000080] bg-blue-50 dark:bg-blue-900/20' : 'text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-200'}`}
                            >
                                Categories
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('states')}
                                suppressHydrationWarning
                                className={`px-4 py-1.5 rounded-md transition-colors cursor-pointer ${activeTab === 'states' ? 'text-[#000080] bg-blue-50 dark:bg-blue-900/20' : 'text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-200'}`}
                            >
                                States/UTs
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveTab('ministries')}
                                suppressHydrationWarning
                                className={`px-4 py-1.5 rounded-md transition-colors cursor-pointer ${activeTab === 'ministries' ? 'text-[#000080] bg-blue-50 dark:bg-blue-900/20' : 'text-gray-600 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-200'}`}
                            >
                                Central Ministries
                            </button>
                        </div>

                        <div className="text-center mb-16">
                            <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-slate-100 leading-tight">
                                {activeTab === 'categories' && <>Find schemes based<br />on categories</>}
                                {activeTab === 'states' && <>Explore schemes of<br />States/UTs</>}
                                {activeTab === 'ministries' && <>Explore schemes of<br />Central Schemes</>}
                            </h2>
                        </div>

                        {/* Content */}
                        {activeTab === 'categories' && (
                            <div className="grid grid-cols-2 lg:grid-cols-5 gap-x-4 gap-y-12">
                                {categories.map((category, idx) => (
                                    <div key={idx} className="flex flex-col items-center text-center group cursor-pointer hover:-translate-y-1 transition-transform">
                                        <div className="bg-blue-50/30 dark:bg-slate-900/30 p-8 rounded-full mb-4 group-hover:bg-blue-100/40 dark:group-hover:bg-slate-800/40 transition-colors">
                                            {category.icon}
                                        </div>
                                        <span className="text-[#000080] dark:text-blue-400 font-medium text-[13px] mb-2">{category.count}</span>
                                        <h3 className="font-medium text-black dark:text-slate-200 text-sm leading-snug px-2 max-w-[160px]">{category.name}</h3>
                                    </div>
                                ))}
                            </div>
                        )}

                        {activeTab === 'states' && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                                {states.map((state, idx) => (
                                    <div key={idx} className="bg-white/30 dark:bg-slate-900/30 rounded-xl p-6 hover:bg-white/50 dark:hover:bg-slate-900/50 transition-all flex items-center gap-5 cursor-pointer">
                                        <div className="flex-shrink-0">
                                            {state.icon}
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-[15px] text-gray-900 dark:text-slate-100 mb-1 line-clamp-1">{state.name}</h3>
                                            <div className="flex items-center gap-3 text-xs">
                                                {state.state ? (
                                                    <span className="text-[#000080] dark:text-blue-400 font-semibold">{state.state} <span className="text-gray-500 dark:text-slate-400 font-normal">State</span></span>
                                                ) : (
                                                    <span className="text-[#000080] dark:text-blue-400 font-semibold">{state.ut} <span className="text-gray-500 dark:text-slate-400 font-normal">UT</span></span>
                                                )}
                                                <span className="text-[#000080] dark:text-blue-400 font-semibold">{state.central} <span className="text-gray-500 dark:text-slate-400 font-normal">Central</span></span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}

                        {activeTab === 'ministries' && (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
                                {ministries.map((ministry, idx) => (
                                    <Link key={idx} href={`/schemes?ministry=${encodeURIComponent(ministry.name)}`} className="bg-white/20 dark:bg-slate-900/20 border-l-2 border-l-[#000080] rounded-lg p-5 hover:bg-white/40 dark:hover:bg-slate-900/40 transition-all flex flex-col justify-between cursor-pointer min-h-[110px] relative overflow-hidden group">
                                        <div className="absolute -right-4 -bottom-4 opacity-30 transition-opacity group-hover:opacity-60">
                                            {ministry.icon}
                                        </div>
                                        <h3 className="font-bold text-[14px] text-gray-900 dark:text-slate-100 mb-3 leading-snug line-clamp-2 pr-4 relative z-10">{ministry.name}</h3>
                                        <span className="text-gray-500 dark:text-slate-400 text-sm font-medium relative z-10">{ministry.count} Schemes</span>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                </section>

                {/* Highlighted Call to Action */}
                <section className="py-32 bg-[#000080] text-white overflow-hidden relative">
                    <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] shadow-[inset_0_0_100px_rgba(0,0,0,0.5)]"></div>
                    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
                        <h2 className="text-4xl md:text-5xl font-black mb-8 leading-tight">Ready to unlock government benefits targeted at your growth?</h2>
                        <p className="text-lg md:text-xl font-medium text-blue-100 mb-12 max-w-2xl mx-auto leading-relaxed">Join the myScheme ecosystem today. Answer a few questions about yourself and immediately see what you qualify for.</p>
                        <Button asChild size="lg" className="bg-[#FF9933] text-white hover:bg-[#e68a00] h-16 px-10 text-xl font-bold shadow-xl shadow-black/20 hover:-translate-y-1 transition-transform border-2 border-[#FF9933] hover:border-[#e68a00]">
                            <Link href="/schemes">
                                Check Your Eligibility Now
                            </Link>
                        </Button>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="bg-slate-950 text-gray-400 py-24 relative z-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-3 gap-12 text-center md:text-left">
                    <div>
                        <div className="flex items-center gap-4 justify-center md:justify-start mb-8">
                            <div className="bg-[#000080] p-2 rounded-xl shadow-lg shadow-blue-500/10 border border-blue-400/20">
                                <Sprout className="h-8 w-8 text-white" />
                            </div>
                            <span className="font-bold text-2xl text-white tracking-tight">Krushi Sahayak</span>
                        </div>
                        <p className="text-base leading-relaxed">Empowering farmers through technology and easy access to national initiatives.</p>
                    </div>
                    <div>
                        <h4 className="font-bold text-white text-xl mb-6">Quick Links</h4>
                        <ul className="space-y-4 text-base">
                            <li><Link href="/find-schemes" className="hover:text-white transition-colors">Find Schemes</Link></li>
                            <li><Link href="/faq" className="hover:text-white transition-colors">Platform FAQ</Link></li>
                            <li><Link href="/document-checklist" className="hover:text-white transition-colors">Document Checklist</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="font-bold text-white text-xl mb-6">Support</h4>
                        <ul className="space-y-4 text-base">
                            <li><Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link></li>
                            <li><Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                            <li><Link href="/terms" className="hover:text-white transition-colors">Terms of Use</Link></li>
                        </ul>
                    </div>
                </div>
                <div className="max-w-7xl mx-auto px-4 mt-16 pt-8 text-center text-sm font-medium opacity-50">
                    © {new Date().getFullYear()} Krushi Sahayak. Inspired by myScheme.gov.in architecture.
                </div>
            </footer>
        </div>
    );
}
