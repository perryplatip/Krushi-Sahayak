"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Plus, Search, ClipboardList, PenSquare, EyeOff, Eye, FileText } from "lucide-react";
import { Input } from "@/components/ui/input";

interface Scheme {
    id: string;
    name: string;
    description: string;
    category: string;
    state: string;
    created_at: string;
    is_active?: boolean;
}

export default function AdminSchemesPage() {
    const router = useRouter();
    const [schemes, setSchemes] = useState<Scheme[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    // Filters
    const [categoryFilter, setCategoryFilter] = useState("All");
    const [stateFilter, setStateFilter] = useState("All");

    const fetchSchemes = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('schemes')
            .select('*')
            .order('created_at', { ascending: false });

        if (!error && data) {
            setSchemes(data);
        }
        setLoading(false);
    };

    useEffect(() => {
        const role = localStorage.getItem('krushiRole');
        if (role !== 'admin') {
            router.push('/');
            return;
        }
        const loadData = async () => {
            await fetchSchemes();
        };
        loadData();
    }, [router]);

    const toggleSchemeVisibility = async (id: string, currentStatus: boolean) => {
        // In a real app, you'd add an `is_active` boolean column to the schemes table
        // For this demo, we'll simulate the toggling action visually.
        setSchemes(prev => prev.map(s => s.id === id ? { ...s, is_active: !currentStatus } : s));
    };

    const categories = ["All", ...Array.from(new Set(schemes.map(s => s.category).filter(Boolean)))];
    const states = ["All", "Central", ...Array.from(new Set(schemes.map(s => s.state).filter(s => s && s !== 'Central')))];

    const filteredSchemes = schemes.filter(scheme => {
        const matchesSearch = scheme.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            scheme.description?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = categoryFilter === "All" || scheme.category === categoryFilter;
        const matchesState = stateFilter === "All" || scheme.state === stateFilter;

        return matchesSearch && matchesCategory && matchesState;
    });

    return (
        <div className="max-w-[1200px] mx-auto space-y-8 animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-3xl font-black text-[#1F2937] dark:text-white tracking-tight">Scheme Management</h1>
                    <p className="text-gray-500 mt-1 font-medium">Add, update, or disable agricultural schemes in the system.</p>
                </div>
                <Button className="bg-[#16824D] hover:bg-[#126b3f] text-white" onClick={() => alert("Create Scheme Form would open here...")}>
                    <Plus className="w-5 h-5 mr-2" /> Add New Scheme
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                <div className="md:col-span-6 lg:col-span-8">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <Input
                            placeholder="Search schemes by name or keywords..."
                            className="pl-11 py-6 bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-800 text-base shadow-sm"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="md:col-span-3 lg:col-span-2">
                    <select
                        className="w-full h-full min-h-[48px] px-4 rounded-md border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-bold shadow-sm"
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                    >
                        <option value="All">All Categories</option>
                        {categories.filter(c => c !== "All").map(category => (
                            <option key={category} value={category}>{category}</option>
                        ))}
                    </select>
                </div>

                <div className="md:col-span-3 lg:col-span-2">
                    <select
                        className="w-full h-full min-h-[48px] px-4 rounded-md border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm font-bold shadow-sm"
                        value={stateFilter}
                        onChange={(e) => setStateFilter(e.target.value)}
                    >
                        <option value="All">All Regions</option>
                        {states.filter(s => s !== "All").map(state => (
                            <option key={state} value={state}>{state}</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm overflow-hidden min-h-[500px]">
                {loading ? (
                    <div className="p-12 text-center text-gray-500 font-medium">Loading Schemes...</div>
                ) : filteredSchemes.length === 0 ? (
                    <div className="p-16 flex flex-col items-center justify-center text-center">
                        <div className="w-16 h-16 bg-gray-50 dark:bg-slate-800/50 rounded-full flex items-center justify-center mb-4 border border-gray-100 dark:border-slate-800">
                            <ClipboardList className="w-8 h-8 text-gray-400" />
                        </div>
                        <h3 className="font-bold text-gray-900 dark:text-slate-100 text-lg mb-1">No Schemes Found</h3>
                        <p className="text-gray-500 font-medium max-w-sm">Try adjusting your search or filters to find what you&apos;re looking for.</p>
                    </div>
                ) : (
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700">
                            <tr>
                                <th className="px-6 py-4 font-bold text-gray-900 dark:text-white">Scheme Name</th>
                                <th className="px-6 py-4 font-bold text-gray-900 dark:text-white">Category</th>
                                <th className="px-6 py-4 font-bold text-gray-900 dark:text-white">Region</th>
                                <th className="px-6 py-4 font-bold text-gray-900 dark:text-white text-center">Visibility</th>
                                <th className="px-6 py-4 font-bold text-gray-900 dark:text-white text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredSchemes.map((scheme) => {
                                // Default to active if undefined for demo purposes
                                const isActive = scheme.is_active !== false;

                                return (
                                    <tr key={scheme.id} className={`border-b border-gray-100 dark:border-slate-800 transition-colors ${!isActive ? 'bg-gray-50/50 dark:bg-slate-800/20 opacity-70' : 'hover:bg-gray-50 dark:hover:bg-slate-800/50'}`}>
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-gray-900 dark:text-slate-100 line-clamp-1 max-w-[300px]" title={scheme.name}>
                                                {scheme.name}
                                            </div>
                                            <div className="text-xs text-gray-500 mt-1 flex items-center gap-2">
                                                <FileText className="w-3 h-3" /> Added {new Date(scheme.created_at).toLocaleDateString()}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400">
                                                {scheme.category || 'General'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 dark:text-gray-400 font-medium">
                                            {scheme.state === 'Central' ? (
                                                <span className="text-[#000080] dark:text-blue-400 font-bold">Central</span>
                                            ) : (
                                                scheme.state || 'All India'
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${isActive
                                                ? 'bg-blue-100 text-[#000080] dark:bg-blue-900/30 dark:text-blue-400 border border-blue-200 dark:border-blue-800'
                                                : 'bg-gray-100 text-gray-500 dark:bg-gray-800 dark:text-gray-400 border border-gray-200 dark:border-gray-700'}`}>
                                                {isActive ? 'Public' : 'Hidden'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    className={`hover:bg-gray-200 dark:hover:bg-slate-700 ${!isActive ? 'text-gray-400' : 'text-gray-600 dark:text-gray-300'}`}
                                                    onClick={() => toggleSchemeVisibility(scheme.id, isActive)}
                                                    title={isActive ? "Hide Scheme" : "Publish Scheme"}
                                                >
                                                    {isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                                                </Button>
                                                <Button size="icon" variant="ghost" className="text-blue-600 hover:text-blue-800 hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/20" title="Edit Scheme">
                                                    <PenSquare className="w-4 h-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
