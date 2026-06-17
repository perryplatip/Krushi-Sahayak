"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
    ArrowLeft,
    User,
    Bell,
    FileText,
    LogOut,
    Bookmark,
    Users,
    Trash,
    AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/lib/supabase";

function ProfileContent() {
    const router = useRouter();
    const searchParams = useSearchParams();

    // Default to 'personal', fallback if URL param provided
    const urlTab = searchParams.get("tab");
    const [activeTab, setActiveTab] = useState(urlTab || "personal");

    const [mounted, setMounted] = useState(false);
    const [profileToDelete, setProfileToDelete] = useState<{ id: string, name: string } | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);

    // Section States
    const [farmerProfiles, setFarmerProfiles] = useState<any[]>([]);
    const [activities, setActivities] = useState<any[]>([]);
    const [applications, setApplications] = useState<any[]>([]);

    // Loading States
    const [loadingProfiles, setLoadingProfiles] = useState(false);
    const [loadingActs, setLoadingActs] = useState(false);
    const [loadingApps, setLoadingApps] = useState(false);

    const [session, setSession] = useState<{
        role: string | null;
        name: string | null;
        email: string | null;
        id: string | null;
        profileData: any;
    } | null>(null);

    useEffect(() => {
        setMounted(true);
        if (urlTab) {
            setActiveTab(urlTab);
        }
    }, [urlTab]);

    useEffect(() => {
        const role = localStorage.getItem('krushiRole');
        if (!role) {
            router.push('/login');
        } else {
            const profileDataStr = localStorage.getItem('krushiProfileData');
            const profileData = profileDataStr ? JSON.parse(profileDataStr) : {};

            setSession({
                role,
                name: localStorage.getItem('krushiName') || 'KRUSHI SAHAYAK USER',
                email: localStorage.getItem('krushiAuthEmail') || localStorage.getItem('krushiAuthId'),
                id: profileData.idReference || 'N/A',
                profileData: profileData
            });
        }
    }, [router]);

    const loadProfiles = async () => {
        setLoadingProfiles(true);
        const farmerId = localStorage.getItem('krushiFarmerId');
        if (farmerId) {
            const { data } = await supabase
                .from('farmer_profiles')
                .select('*')
                .eq('farmer_id', farmerId)
                .order('created_at', { ascending: false });
            if (data) setFarmerProfiles(data);
        }
        setLoadingProfiles(false);
    };

    const loadActivities = async () => {
        setLoadingActs(true);
        const farmerId = localStorage.getItem('krushiFarmerId');
        if (farmerId) {
            const { data } = await supabase
                .from('activities')
                .select('*, schemes(name)')
                .eq('farmer_id', farmerId)
                .order('created_at', { ascending: false });
            if (data) setActivities(data);
        }
        setLoadingActs(false);
    };

    const loadApplications = async () => {
        setLoadingApps(true);
        const farmerId = localStorage.getItem('krushiFarmerId');
        if (farmerId) {
            const { data } = await supabase
                .from('applications')
                .select('*, schemes(name)')
                .eq('farmer_id', farmerId)
                .order('created_at', { ascending: false });
            if (data) setApplications(data);
        }
        setLoadingApps(false);
    };

    useEffect(() => {
        if (activeTab === 'profiles' && session?.role === 'farmer') {
            loadProfiles();
        } else if (activeTab === 'activity') {
            loadActivities();
        } else if (activeTab === 'applications') {
            loadApplications();
        }
    }, [activeTab, session]);

    const handleActivateProfile = (profile: any) => {
        localStorage.setItem('krushiSchemePreferences', JSON.stringify(profile.preferences));
        router.push('/schemes');
    };

    const handleEditProfile = (profile: any) => {
        localStorage.setItem('krushiSchemePreferences', JSON.stringify(profile.preferences));
        router.push('/find-schemes');
    };

    const requestDeleteProfile = (id: string, name: string) => {
        setProfileToDelete({ id, name });
    };

    const confirmDeleteProfile = async () => {
        if (!profileToDelete) return;
        setIsDeleting(true);
        await supabase.from('farmer_profiles').delete().eq('id', profileToDelete.id);
        setFarmerProfiles(prev => prev.filter(p => p.id !== profileToDelete.id));
        setProfileToDelete(null);
        setIsDeleting(false);
    };

    if (!mounted || !session) return null;

    const handleSignOut = () => {
        localStorage.removeItem('krushiRole');
        localStorage.removeItem('krushiName');
        localStorage.removeItem('krushiAuthEmail');
        localStorage.removeItem('krushiAuthId');
        localStorage.removeItem('krushiFarmerId');
        router.push('/');
    };

    return (
        <div className="min-h-screen bg-white dark:bg-slate-950 font-sans flex text-gray-900 dark:text-gray-100">

            {/* Sidebar Navigation */}
            <aside className="w-[280px] bg-white dark:bg-slate-900 border-r border-gray-200 dark:border-slate-800 flex flex-col p-6 sticky top-0 h-screen">
                <button
                    onClick={() => router.back()}
                    className="flex items-center text-[#000080] dark:text-blue-400 font-medium text-sm hover:underline mb-10 w-fit"
                >
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                </button>

                <nav className="flex-1 space-y-2">
                    <button
                        onClick={() => setActiveTab("personal")}
                        className={`w-full flex items-center px-4 py-3 rounded-md transition-colors text-sm font-bold ${activeTab === "personal"
                            ? "bg-gray-100 dark:bg-slate-800 text-gray-900 dark:text-white"
                            : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-800/50"
                            }`}
                    >
                        <User className="w-5 h-5 mr-3" />
                        Profile
                    </button>

                    <button
                        onClick={() => setActiveTab("activity")}
                        className={`w-full flex items-center px-4 py-3 rounded-md transition-colors text-sm font-bold ${activeTab === "activity"
                            ? "bg-gray-100 dark:bg-slate-800 text-gray-900 dark:text-white"
                            : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-800/50"
                            }`}
                    >
                        <Bell className="w-5 h-5 mr-3" />
                        My Activity
                    </button>

                    {(session.role === 'farmer' || session.role === 'agent') && (
                        <button
                            onClick={() => setActiveTab("applications")}
                            className={`w-full flex items-center px-4 py-3 rounded-md transition-colors text-sm font-bold ${activeTab === "applications"
                                ? "bg-gray-100 dark:bg-slate-800 text-gray-900 dark:text-white"
                                : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-800/50"
                                }`}
                        >
                            <FileText className="w-5 h-5 mr-3" />
                            My Applications
                        </button>
                    )}

                    {session.role === 'farmer' && (
                        <button
                            onClick={() => setActiveTab("profiles")}
                            className={`w-full flex items-center px-4 py-3 rounded-md transition-colors text-sm font-bold ${activeTab === "profiles"
                                ? "bg-gray-100 dark:bg-slate-800 text-gray-900 dark:text-white"
                                : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-800/50"
                                }`}
                        >
                            <Users className="w-5 h-5 mr-3" />
                            My Profiles
                        </button>
                    )}

                    <button
                        onClick={handleSignOut}
                        className="w-full flex items-center px-4 py-3 rounded-md transition-colors text-sm font-bold text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10 mt-6"
                    >
                        <LogOut className="w-5 h-5 mr-3" />
                        Sign Out
                    </button>
                </nav>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 p-8 md:p-12 max-w-5xl">

                {/* 1. Profile / Personal Details Tab */}
                {activeTab === "personal" && (
                    <div className="animate-in fade-in duration-300">
                        <h1 className="text-2xl font-black text-[#1F2937] dark:text-white mb-8">Profile</h1>

                        <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-8 mb-8">
                            <div className="flex items-center gap-6 mb-10 pb-8 border-b border-gray-100 dark:border-slate-800">
                                <div className="w-24 h-24 rounded-full bg-gray-200 dark:bg-slate-700 flex items-center justify-center overflow-hidden border-4 border-gray-50 dark:border-slate-800 shadow-inner">
                                    <User className="w-12 h-12 text-gray-400 dark:text-gray-500" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-3">
                                        <h2 className="text-xl font-bold uppercase tracking-wide text-gray-900 dark:text-white">
                                            {session.name}
                                        </h2>
                                        <span className="px-3 py-0.5 rounded-full border-2 border-[#000080] text-[#000080] text-xs font-bold lowercase tracking-wider bg-white dark:bg-slate-900 dark:border-blue-400 dark:text-blue-400">
                                            {session.role}
                                        </span>
                                    </div>
                                    <p className="text-gray-500 dark:text-gray-400 flex items-center gap-2 mt-1">
                                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                                        {session.email}
                                    </p>
                                </div>
                            </div>

                            {session.role !== 'admin' && (
                                <>
                                    <h3 className="text-lg font-bold border-b border-black dark:border-white inline-block mb-6">Personal Details</h3>

                                    <dl className="grid grid-cols-1 md:grid-cols-4 gap-y-6 gap-x-4 text-sm">
                                        <>
                                            <dt className="text-gray-500 dark:text-gray-400 font-medium">Phone</dt>
                                            <dd className="md:col-span-3 font-semibold text-gray-900 dark:text-gray-100">
                                                {session.profileData?.phone || "Not Provided"}
                                            </dd>

                                            <dt className="text-gray-500 dark:text-gray-400 font-medium">ID Reference</dt>
                                            <dd className="md:col-span-3 font-semibold text-gray-900 dark:text-gray-100">{session.id}</dd>
                                        </>

                                        {session.role === 'farmer' && (
                                            <>
                                                <dt className="text-gray-500 dark:text-gray-400 font-medium">Gender</dt>
                                                <dd className="md:col-span-3 font-semibold text-gray-900 dark:text-gray-100">
                                                    {session.profileData?.gender || "Not Provided"}
                                                </dd>

                                                <dt className="text-gray-500 dark:text-gray-400 font-medium">Date of Birth</dt>
                                                <dd className="md:col-span-3 font-semibold text-gray-900 dark:text-gray-100">
                                                    {session.profileData?.dob || "Not Provided"}
                                                </dd>
                                            </>
                                        )}

                                        <>
                                            <dt className="text-gray-500 dark:text-gray-400 font-medium">
                                                {session.role === 'agent' ? 'Location' : 'Address'}
                                            </dt>
                                            <dd className="md:col-span-3 font-semibold text-gray-900 dark:text-gray-100 uppercase">
                                                {session.profileData?.address || "Not Provided"}
                                            </dd>
                                        </>
                                    </dl>
                                </>
                            )}
                        </div>

                        {/* Saved Profiles Card - Only for Farmers */}
                        {session.role === 'farmer' && (
                            <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-6 flex items-center justify-between">
                                <div className="flex items-center text-gray-600 dark:text-gray-300 font-bold">
                                    <Users className="w-5 h-5 mr-3 text-[#000080]" />
                                    Saved Scheme Profiles
                                </div>
                                <Button onClick={() => setActiveTab('profiles')} variant="ghost" className="text-[#000080] font-bold hover:bg-[#000080]/10">
                                    Manage Profiles →
                                </Button>
                            </div>
                        )}
                    </div>
                )}

                {/* 2. My Activity Tab */}
                {activeTab === "activity" && (
                    <div className="animate-in fade-in duration-300">
                        <h1 className="text-2xl font-black text-[#1F2937] dark:text-white mb-8">My Activities</h1>

                        <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-6 min-h-[300px]">
                            <h3 className="flex items-center text-sm font-bold text-gray-600 dark:text-gray-300 mb-6">
                                <Bookmark className="w-4 h-4 mr-2" /> Bookmarks
                            </h3>
                            {loadingActs ? (
                                <div className="flex items-center justify-center text-gray-500 font-medium h-32">Loading activities...</div>
                            ) : activities.length === 0 ? (
                                <div className="flex items-center justify-center text-gray-400 dark:text-gray-600 font-medium h-32">
                                    You don&apos;t have any bookmarks
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                    {activities.map(act => (
                                        <Link key={act.id} href={`/schemes/${act.scheme_id}`} className="block bg-gray-50 dark:bg-slate-800/50 p-4 rounded-xl border border-gray-100 dark:border-slate-800 hover:border-[#000080] transition-colors group flex flex-col justify-between">
                                            <h4 className="font-bold text-gray-900 dark:text-gray-100 mb-4 group-hover:text-[#000080] line-clamp-2">{act.schemes?.name || 'Unknown Scheme'}</h4>
                                            <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Bookmarked on {new Date(act.created_at).toLocaleDateString()}</p>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* 2.5 My Applications Tab */}
                {activeTab === "applications" && (
                    <div className="animate-in fade-in duration-300">
                        <h1 className="text-2xl font-black text-[#1F2937] dark:text-white mb-8">My Applications</h1>

                        <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-6 min-h-[300px]">
                            {loadingApps ? (
                                <div className="flex items-center justify-center text-gray-500 font-medium h-32">Loading applications...</div>
                            ) : applications.length === 0 ? (
                                <div className="flex items-center justify-center text-gray-400 dark:text-gray-600 font-medium h-32">
                                    You haven&apos;t submitted any applications yet
                                </div>
                            ) : (
                                <div className="space-y-4">
                                    {applications.map(app => (
                                        <div key={app.id} className="bg-gray-50 dark:bg-slate-800/50 p-6 rounded-xl border border-gray-100 dark:border-slate-800 hover:border-[#16824D] transition-all group relative overflow-hidden flex flex-col sm:flex-row justify-between sm:items-center gap-4">

                                            {/* Status Accent Bar */}
                                            <div className={`absolute left-0 top-0 bottom-0 w-1 ${app.status === 'Approved' ? 'bg-green-500' :
                                                app.status === 'Returned' ? 'bg-amber-500' :
                                                    app.status === 'Denied' ? 'bg-red-500' :
                                                        'bg-[#16824D]'
                                                }`} />

                                            <div className="pl-3 space-y-2 flex-1">
                                                <div className="flex flex-wrap items-center gap-3">
                                                    <h4 className="font-bold text-lg text-gray-900 dark:text-gray-100 line-clamp-1">{app.schemes?.name || 'Unknown Scheme'}</h4>
                                                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold whitespace-nowrap ${app.status === 'Approved' ? 'bg-green-100 text-green-700 border border-green-200' :
                                                        app.status === 'Returned' ? 'bg-amber-100 text-amber-700 border border-amber-200' :
                                                            app.status === 'Denied' ? 'bg-red-100 text-red-700 border border-red-200' :
                                                                'bg-blue-100 text-blue-700 border border-blue-200'
                                                        }`}>
                                                        {app.status}
                                                    </span>
                                                </div>
                                                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500 dark:text-gray-400 font-medium">
                                                    <p>Ref: <span className="text-gray-900 dark:text-slate-300">{app.submitted_data?.reference_id}</span></p>
                                                    <p>&bull;</p>
                                                    <p>Submitted: <span className="text-gray-900 dark:text-slate-300">{new Date(app.created_at).toLocaleDateString()}</span></p>
                                                </div>

                                                {/* Blockchain Verification Badge */}
                                                {app.submitted_data?.tx_hash && (
                                                    <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-800/50 rounded-md text-xs font-bold cursor-help" title="Cryptographically secured on blockchain">
                                                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
                                                        <span>On-Chain Verified</span>
                                                        <span className="font-mono text-[10px] ml-1 opacity-70">({app.submitted_data.tx_hash.substring(0, 6)}...{app.submitted_data.tx_hash.substring(app.submitted_data.tx_hash.length - 4)})</span>
                                                    </div>
                                                )}

                                                {/* If Returned, Show Feedback Inline */}
                                                {app.status === 'Returned' && app.admin_feedback && (
                                                    <div className="mt-3 p-3 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-900/30 rounded-lg">
                                                        <p className="text-sm text-amber-800 dark:text-amber-400 font-medium flex items-start gap-2">
                                                            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                                                            <span><strong className="font-bold">Admin Feedback:</strong> {app.admin_feedback}</span>
                                                        </p>
                                                    </div>
                                                )}

                                                {/* If Denied, Show Denial Reason */}
                                                {app.status === 'Denied' && app.admin_feedback && (
                                                    <div className="mt-3 p-3 bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/30 rounded-lg">
                                                        <p className="text-sm text-red-800 dark:text-red-400 font-medium flex items-start gap-2">
                                                            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                                                            <span>{app.admin_feedback}</span>
                                                        </p>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="pl-3 sm:pl-0 sm:border-l sm:border-gray-200 dark:sm:border-slate-700 sm:min-h-[80px] flex items-center justify-end sm:justify-center sm:w-32">
                                                {app.status === 'Returned' ? (
                                                    <Button asChild size="sm" className="bg-amber-600 hover:bg-amber-700 text-white w-full sm:w-auto">
                                                        <Link href={`/schemes/${app.scheme_id}/apply`}>Update</Link>
                                                    </Button>
                                                ) : (
                                                    <Button asChild variant="outline" size="sm" className="w-full sm:w-auto">
                                                        <Link href={`/schemes/${app.scheme_id}`}>View Scheme</Link>
                                                    </Button>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* 3. My Profiles Tab */}
                {activeTab === "profiles" && session.role === "farmer" && (
                    <div className="animate-in fade-in duration-300">
                        <div className="flex justify-between items-center mb-8">
                            <h1 className="text-2xl font-black text-[#1F2937] dark:text-white">My Profiles</h1>
                            <Button asChild className="bg-[#000080] hover:bg-[#000066] text-white">
                                <Link href="/find-schemes">Create New Profile</Link>
                            </Button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {loadingProfiles ? (
                                <p className="text-gray-500 font-medium col-span-full">Loading profiles...</p>
                            ) : farmerProfiles.length === 0 ? (
                                <div className="col-span-full bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 p-8 text-center text-gray-500 font-medium">
                                    You don&apos;t have any saved profiles yet.
                                </div>
                            ) : (
                                farmerProfiles.map((profile) => (
                                    <div key={profile.id} className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5 flex flex-col hover:border-blue-300 dark:hover:border-blue-800 transition-colors group">
                                        <h3 className="font-bold text-lg mb-2 text-gray-900 dark:text-white truncate" title={profile.profile_name}>{profile.profile_name}</h3>
                                        <div className="text-sm text-gray-500 dark:text-gray-400 mb-6 flex-1 space-y-2">
                                            <p className="flex justify-between"><span className="font-semibold text-gray-700 dark:text-gray-300">State:</span> {profile.preferences.state || 'All'}</p>
                                            <p className="flex justify-between"><span className="font-semibold text-gray-700 dark:text-gray-300">Gender:</span> <span className="capitalize">{profile.preferences.gender || 'Any'}</span></p>
                                            <p className="flex justify-between"><span className="font-semibold text-gray-700 dark:text-gray-300">Age:</span> {profile.preferences.age || 'Any'}</p>
                                        </div>
                                        <div className="flex justify-between items-center pt-4 border-t border-gray-100 dark:border-slate-800 mt-auto">
                                            <Button variant="ghost" size="sm" onClick={() => handleEditProfile(profile)} className="text-blue-600 hover:text-blue-800 dark:hover:text-blue-400 font-bold px-2 hover:bg-blue-50 dark:hover:bg-blue-900/20">Edit</Button>
                                            <Button size="sm" onClick={() => handleActivateProfile(profile)} className="bg-[#000080] hover:bg-[#000066] text-white font-bold px-4">Activate</Button>
                                            <Button variant="ghost" size="sm" onClick={() => requestDeleteProfile(profile.id, profile.profile_name)} className="text-gray-400 hover:text-red-600 dark:hover:text-red-400 px-2 group-hover:block" title="Delete Profile">
                                                <Trash className="w-4 h-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}

                {/* Delete Confirmation Dialog */}
                <Dialog open={!!profileToDelete} onOpenChange={(open) => !open && setProfileToDelete(null)}>
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2 text-red-600">
                                <AlertCircle className="w-5 h-5" /> Delete Profile
                            </DialogTitle>
                            <DialogDescription>
                                Are you sure you want to delete the profile <strong>&quot;{profileToDelete?.name}&quot;</strong>? This action cannot be undone.
                            </DialogDescription>
                        </DialogHeader>
                        <DialogFooter className="flex sm:justify-end gap-2 mt-4">
                            <Button variant="outline" onClick={() => setProfileToDelete(null)} disabled={isDeleting}>Cancel</Button>
                            <Button variant="destructive" onClick={confirmDeleteProfile} disabled={isDeleting} className="bg-red-600 hover:bg-red-700 text-white">
                                {isDeleting ? "Deleting..." : "Delete Profile"}
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>

            </main>
        </div>
    );
}

export default function ProfilePage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-transparent flex items-center justify-center">Loading...</div>}>
            <ProfileContent />
        </Suspense>
    );
}
