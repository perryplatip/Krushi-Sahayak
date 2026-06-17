"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CheckCircle2, ChevronRight, FileSearch, FileText, Search, User, XCircle, FileWarning } from "lucide-react";
import { Input } from "@/components/ui/input";
import Image from "next/image";

interface Application {
    id: string;
    created_at: string;
    status: string;
    admin_feedback: string | null;
    submitted_data: {
        reference_id: string;
        applicant_name: string;
        applicant_email: string;
        tx_hash?: string;
        bank_details?: {
            bank_name: string;
            ifsc_code: string;
            account_number: string;
        };
        documents?: (string | { name: string; type: string; data: string })[];
    };
    farmers: {
        full_name: string;
        email: string;
        mobile_number: string;
    } | null;
    schemes: {
        name: string;
    } | null;
}

export default function AdminApplicationsPage() {
    const router = useRouter();
    const [applications, setApplications] = useState<Application[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("Pending");

    const [selectedApp, setSelectedApp] = useState<Application | null>(null);
    const [returnDialogOpen, setReturnDialogOpen] = useState(false);
    const [denyDialogOpen, setDenyDialogOpen] = useState<string | null>(null);
    const [feedbackText, setFeedbackText] = useState("");
    const [isProcessing, setIsProcessing] = useState(false);
    const [viewingDoc, setViewingDoc] = useState<Application['submitted_data']['documents'] extends Array<infer T> ? T : any | null>(null);

    const fetchApplications = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('applications')
            .select(`
                *,
                farmers (*),
                schemes (name)
            `)
            .order('created_at', { ascending: false });

        if (error) {
            console.error("Error fetching applications:", error);
        } else if (data) {
            setApplications(data);
        }
        setLoading(false);
    };

    useEffect(() => {
        // Strict Admin Check
        const role = localStorage.getItem('krushiRole');
        if (role !== 'admin') {
            router.push('/');
            return;
        }

        const loadData = async () => {
            await fetchApplications();
        };
        loadData();
    }, [router]);

    const handleApprove = async (id: string) => {
        setIsProcessing(true);
        const { error } = await supabase
            .from('applications')
            .update({ status: 'Approved', admin_feedback: null })
            .eq('id', id);

        if (!error) {
            setApplications(prev => prev.map(app => app.id === id ? { ...app, status: 'Approved', admin_feedback: null } : app));
            setSelectedApp(null);
        }
        setIsProcessing(false);
    };

    const handleReturn = async () => {
        if (!selectedApp || !feedbackText.trim()) return;
        setIsProcessing(true);

        const { error } = await supabase
            .from('applications')
            .update({ status: 'Returned', admin_feedback: feedbackText })
            .eq('id', selectedApp.id);

        if (!error) {
            setApplications(prev => prev.map(app => app.id === selectedApp.id ? { ...app, status: 'Returned', admin_feedback: feedbackText } : app));
            setReturnDialogOpen(false);
            setFeedbackText("");
            setSelectedApp(null);
        }
        setIsProcessing(false);
    };

    const handleDeny = async (id: string) => {
        setDenyDialogOpen(id);
    };

    const confirmDeny = async () => {
        if (!denyDialogOpen) return;
        setIsProcessing(true);
        const { error } = await supabase
            .from('applications')
            .update({ status: 'Denied', admin_feedback: 'Application did not meet the criteria for this scheme.' })
            .eq('id', denyDialogOpen);

        if (!error) {
            setApplications(prev => prev.map(app => app.id === denyDialogOpen ? { ...app, status: 'Denied', admin_feedback: 'Application did not meet the criteria for this scheme.' } : app));
            setSelectedApp(null);
            setDenyDialogOpen(null);
        }
        setIsProcessing(false);
    };

    const filteredApps = applications.filter(app => {
        const matchesStatus = statusFilter === 'All' || app.status === statusFilter;
        const matchesSearch =
            app.submitted_data?.reference_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            app.farmers?.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            app.schemes?.name?.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    return (
        <>
            <div className="max-w-[1200px] mx-auto space-y-8 animate-in fade-in duration-300">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-black text-[#1F2937] dark:text-white tracking-tight">Application Reviews</h1>
                        <p className="text-gray-500 mt-1 font-medium">Review and process farmer applications submitted via Krushi Sahayak.</p>
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 bg-white dark:bg-slate-900 p-4 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                            placeholder="Search by Tracker ID, Scheme or Farmer Name..."
                            className="pl-10 border-gray-200 dark:border-slate-700 w-full"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex gap-2">
                        {['Pending', 'Approved', 'Returned', 'All'].map(status => (
                            <button
                                key={status}
                                onClick={() => setStatusFilter(status)}
                                className={`px-4 py-2 rounded-lg text-sm font-bold transition-colors ${statusFilter === status ? 'bg-gray-900 text-white dark:bg-gray-100 dark:text-gray-900 shadow' : 'bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-slate-800 dark:text-gray-400 dark:hover:bg-slate-700'}`}
                            >
                                {status}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm overflow-hidden min-h-[500px]">
                    {loading ? (
                        <div className="p-12 text-center text-gray-500 font-medium">Loading Database...</div>
                    ) : filteredApps.length === 0 ? (
                        <div className="p-16 flex flex-col items-center justify-center text-center">
                            <div className="w-16 h-16 bg-gray-50 dark:bg-slate-800/50 rounded-full flex items-center justify-center mb-4 border border-gray-100 dark:border-slate-800">
                                <FileSearch className="w-8 h-8 text-gray-400" />
                            </div>
                            <h3 className="font-bold text-gray-900 dark:text-slate-100 text-lg mb-1">No Applications Found</h3>
                            <p className="text-gray-500 font-medium max-w-sm">There are no {statusFilter !== 'All' ? statusFilter.toLowerCase() : ''} applications matching your filters at this time.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-6">
                            {filteredApps.map((app) => (
                                <div key={app.id}
                                    onClick={() => setSelectedApp(app)}
                                    className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm p-5 flex flex-col hover:border-[#000080] hover:shadow-md transition-all group cursor-pointer"
                                >
                                    <div className="flex justify-between items-start mb-4">
                                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${app.status === 'Approved' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                                            app.status === 'Returned' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                                                app.status === 'Pending' ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400' :
                                                    'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                                            }`}>
                                            {app.status}
                                        </span>
                                        <div className="flex flex-col items-end gap-1">
                                            <span className="text-xs text-gray-400 font-mono">{app.submitted_data?.reference_id || 'N/A'}</span>
                                            {app.submitted_data?.tx_hash && (
                                                <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-purple-600 dark:text-purple-400 bg-purple-50 dark:bg-purple-900/20 px-1.5 py-0.5 rounded border border-purple-200 dark:border-purple-800/50" title={`On-Chain Verified: ${app.submitted_data.tx_hash}`}>
                                                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
                                                    <span className="hidden sm:inline ml-0.5">Verified</span>
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <h3 className="font-bold text-lg mb-1 text-gray-900 dark:text-white line-clamp-2" title={app.schemes?.name}>
                                        {app.schemes?.name || 'Unknown Scheme'}
                                    </h3>

                                    <div className="text-sm text-gray-500 dark:text-gray-400 mb-6 flex-1 space-y-3 mt-4">
                                        <div className="flex items-center gap-2">
                                            <User className="w-4 h-4 text-gray-400" />
                                            <span className="font-semibold text-gray-700 dark:text-gray-200">{app.submitted_data?.applicant_name || 'Farmer Profile'}</span>
                                        </div>
                                        <p className="flex justify-between"><span className="text-gray-500">Email:</span> <span className="font-medium text-gray-700 dark:text-gray-300 line-clamp-1 max-w-[150px]" title={app.farmers?.email || app.submitted_data?.applicant_email}>{app.farmers?.email || app.submitted_data?.applicant_email || 'N/A'}</span></p>
                                        <p className="flex justify-between"><span className="text-gray-500">Submitted:</span> <span className="font-medium text-gray-700 dark:text-gray-300">{new Date(app.created_at).toLocaleDateString()}</span></p>
                                    </div>

                                    <div className="flex justify-between items-center pt-4 border-t border-gray-100 dark:border-slate-800 mt-auto">
                                        {app.status === 'Pending' ? (
                                            <div className="flex gap-2 w-full">
                                                <Button size="sm" variant="outline" className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200" onClick={(e) => { e.stopPropagation(); setSelectedApp(app); setReturnDialogOpen(true); }}>
                                                    Return
                                                </Button>
                                                <Button size="sm" className="flex-1 bg-[#000080] hover:bg-[#000066] text-white" onClick={(e) => { e.stopPropagation(); handleApprove(app.id); }}>
                                                    Approve
                                                </Button>
                                            </div>
                                        ) : (
                                            <Button size="sm" variant="ghost" className="w-full font-bold text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-slate-800">
                                                View Details <ChevronRight className="w-4 h-4 ml-1" />
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Application Detail Dialog */}
            <Dialog open={!!selectedApp} onOpenChange={(open) => !open && setSelectedApp(null)}>
                <DialogContent className="sm:max-w-[700px] md:max-w-[850px] lg:max-w-[950px] p-0 overflow-hidden bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-800">
                    <div className="bg-gray-50 dark:bg-slate-800/50 p-6 border-b border-gray-200 dark:border-slate-800">
                        <div className="flex justify-between items-start mb-2">
                            <DialogTitle className="text-xl font-bold text-gray-900 dark:text-white m-0">Application Review</DialogTitle>
                            <span className={`px-3 py-1 rounded-full text-xs font-bold ${selectedApp?.status === 'Approved' ? 'bg-green-100 text-green-700' :
                                selectedApp?.status === 'Returned' ? 'bg-red-100 text-red-700' :
                                    'bg-amber-100 text-amber-700'
                                }`}>
                                {selectedApp?.status}
                            </span>
                        </div>
                        <div>
                            <DialogDescription className="text-sm font-medium text-gray-500 m-0">Tracker ID: {selectedApp?.submitted_data?.reference_id}</DialogDescription>
                            {selectedApp?.submitted_data?.tx_hash && (
                                <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 border border-purple-200 dark:border-purple-800/50 rounded-md text-xs font-bold cursor-help" title="Cryptographically secured on blockchain">
                                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" /></svg>
                                    <span>On-Chain Verified</span>
                                    <span className="font-mono text-[10px] ml-1 opacity-70">({selectedApp.submitted_data.tx_hash.substring(0, 6)}...{selectedApp.submitted_data.tx_hash.substring(selectedApp.submitted_data.tx_hash.length - 4)})</span>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="space-y-4">
                                <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider border-b border-gray-100 dark:border-slate-800 pb-2">Applicant Info</h3>
                                <div className="space-y-3">
                                    <div className="flex flex-col">
                                        <span className="text-gray-500 font-medium text-xs mb-1">Name</span>
                                        <span className="font-bold text-gray-900 dark:text-white text-sm">{selectedApp?.submitted_data?.applicant_name || 'Farmer Profile'}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-gray-500 font-medium text-xs mb-1">Mobile</span>
                                        <span className="font-bold text-gray-900 dark:text-white text-sm">{selectedApp?.farmers?.mobile_number || 'N/A'}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-gray-500 font-medium text-xs mb-1">Email</span>
                                        <span className="font-bold text-gray-900 dark:text-white text-sm truncate" title={selectedApp?.farmers?.email || selectedApp?.submitted_data?.applicant_email}>{selectedApp?.farmers?.email || selectedApp?.submitted_data?.applicant_email || 'N/A'}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider border-b border-gray-100 dark:border-slate-800 pb-2">Scheme Details</h3>
                                <div className="space-y-3">
                                    <div className="flex flex-col">
                                        <span className="text-gray-500 font-medium text-xs mb-1">Applying for</span>
                                        <span className="font-bold text-gray-900 dark:text-white text-sm leading-tight">{selectedApp?.schemes?.name}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-gray-500 font-medium text-xs mb-1">Applied on</span>
                                        <span className="font-bold text-gray-900 dark:text-white text-sm">{selectedApp && new Date(selectedApp.created_at).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            </div>
                            <div className="space-y-4">
                                <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider border-b border-gray-100 dark:border-slate-800 pb-2">Bank Details</h3>
                                <div className="space-y-3">
                                    <div className="flex flex-col">
                                        <span className="text-gray-500 font-medium text-xs mb-1">Bank Name</span>
                                        <span className="font-bold text-gray-900 dark:text-white text-sm">{selectedApp?.submitted_data?.bank_details?.bank_name || 'N/A'}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-gray-500 font-medium text-xs mb-1">IFSC Code</span>
                                        <span className="font-bold text-gray-900 dark:text-white text-sm">{selectedApp?.submitted_data?.bank_details?.ifsc_code || 'N/A'}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-gray-500 font-medium text-xs mb-1">Account No</span>
                                        <span className="font-bold text-gray-900 dark:text-white text-sm">{selectedApp?.submitted_data?.bank_details?.account_number || 'N/A'}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-4 pt-4 border-t border-gray-100 dark:border-slate-800">
                            <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider mb-3">Submitted Documents</h3>
                            <div className="bg-gray-50 dark:bg-slate-800/40 p-4 rounded-xl border border-gray-200 dark:border-slate-800 flex items-center justify-between">
                                <div className="flex items-center">
                                    <FileText className="w-5 h-5 text-blue-500 mr-3" />
                                    <div>
                                        <p className="font-bold text-gray-900 dark:text-slate-100 text-sm">Land Record Document</p>
                                        <p className="text-xs text-gray-500">
                                            {typeof selectedApp?.submitted_data?.documents?.[0] === 'object'
                                                ? selectedApp?.submitted_data?.documents?.[0]?.name
                                                : selectedApp?.submitted_data?.documents?.[0] || 'No file attached'}
                                        </p>
                                    </div>
                                </div>
                                <Button size="sm" variant="outline" className="text-blue-600 bg-blue-50 hover:bg-blue-100 border-blue-200" onClick={() => setViewingDoc(selectedApp?.submitted_data?.documents?.[0])}>
                                    View File
                                </Button>
                            </div>
                        </div>

                        {selectedApp?.admin_feedback && (
                            <div className="mt-6 p-4 bg-red-50 dark:bg-red-900/10 rounded-xl border border-red-100 dark:border-red-900/30">
                                <h4 className="text-sm font-bold text-red-800 dark:text-red-400 mb-2 flex items-center"><FileWarning className="w-4 h-4 mr-2" /> Previous Feedback Provided</h4>
                                <p className="text-sm text-red-700 dark:text-red-300">{selectedApp.admin_feedback}</p>
                            </div>
                        )}
                    </div>

                    <div className="bg-gray-50 dark:bg-slate-800/50 p-6 border-t border-gray-200 dark:border-slate-800 flex flex-wrap justify-end gap-3 rounded-b-lg">
                        <Button variant="outline" onClick={() => setSelectedApp(null)}>Cancel</Button>
                        <Button variant="outline" className="text-red-900 border-red-900 hover:bg-red-100 dark:text-red-400 dark:border-red-900 dark:hover:bg-red-900/20 bg-red-50" onClick={() => handleDeny(selectedApp.id)} disabled={selectedApp?.status === 'Denied' || selectedApp?.status === 'Approved' || isProcessing}>
                            Deny
                        </Button>
                        <Button variant="outline" className="text-amber-600 border-amber-200 hover:bg-amber-50 dark:text-amber-400 dark:border-amber-900 dark:hover:bg-amber-900/20" onClick={() => setReturnDialogOpen(true)} disabled={selectedApp?.status === 'Returned' || selectedApp?.status === 'Approved' || selectedApp?.status === 'Denied'}>
                            <XCircle className="w-4 h-4 mr-2" /> Return for Correction
                        </Button>
                        <Button className="bg-[#16824D] hover:bg-[#126b3f] text-white" onClick={() => handleApprove(selectedApp.id)} disabled={selectedApp?.status === 'Approved' || selectedApp?.status === 'Denied' || isProcessing}>
                            {isProcessing ? "Processing..." : <><CheckCircle2 className="w-4 h-4 mr-2" /> Approve</>}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Return Application Feedback Dialog */}
            <Dialog open={returnDialogOpen} onOpenChange={setReturnDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="text-red-600 flex items-center"><FileWarning className="w-5 h-5 mr-2" /> Issue in Documents</DialogTitle>
                        <DialogDescription>
                            Please provide specific feedback to the applicant so they understand what is wrong with their submitted information or documents.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <textarea
                            placeholder="E.g., Your 7/12 extract is blurry. Please re-upload a clear copy of your land records..."
                            className="w-full min-h-[120px] p-3 rounded-md border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500"
                            value={feedbackText}
                            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFeedbackText(e.target.value)}
                        />
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setReturnDialogOpen(false)}>Cancel</Button>
                        <Button variant="destructive" onClick={handleReturn} disabled={!feedbackText.trim() || isProcessing}>
                            {isProcessing ? "Sending..." : "Return to User"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Deny Application Confirmation Dialog */}
            <Dialog open={!!denyDialogOpen} onOpenChange={(open) => !open && setDenyDialogOpen(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle className="text-red-600 flex items-center"><XCircle className="w-5 h-5 mr-2" /> Deny Application</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to permanently deny this application? The applicant will be notified that they did not meet the criteria for this scheme.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <p className="text-sm font-medium text-gray-700 dark:text-gray-300 bg-red-50 dark:bg-red-900/10 p-4 border border-red-100 dark:border-red-900/30 rounded-lg">
                            This action cannot be easily undone. Proceeding will mark the Tracker ID as Denied in our records permanently.
                        </p>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDenyDialogOpen(null)}>Cancel</Button>
                        <Button variant="destructive" onClick={confirmDeny} disabled={isProcessing}>
                            {isProcessing ? "Processing..." : "Yes, Deny Application"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Document Viewer Dialog */}
            <Dialog open={!!viewingDoc} onOpenChange={(open) => !open && setViewingDoc(null)}>
                <DialogContent hideCloseButton className={`sm:max-w-5xl h-[85vh] flex flex-col p-0 overflow-hidden bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-800`}>
                    <div className="bg-gray-50 dark:bg-slate-800/50 p-4 border-b border-gray-200 dark:border-slate-800 flex justify-between items-start">
                        <div>
                            <DialogTitle className="text-md font-bold text-gray-900 dark:text-white m-0 flex items-center gap-2">
                                <FileText className="w-5 h-5 text-blue-500" /> Secure Document Viewer
                            </DialogTitle>
                            <DialogDescription className="text-xs font-medium text-gray-500 m-0 mt-1">
                                Viewing: {typeof viewingDoc === 'object' ? viewingDoc?.name : viewingDoc}
                            </DialogDescription>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => setViewingDoc(null)} className="h-8 w-8 text-gray-500 hover:text-gray-900 dark:hover:text-white">
                            <span className="sr-only">Close</span>
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                        </Button>
                    </div>
                    <div className={`flex-1 flex flex-col overflow-hidden ${typeof viewingDoc === 'object' && viewingDoc?.data ? 'bg-white dark:bg-slate-900 p-0' : 'bg-gray-50 dark:bg-slate-950 p-6 items-center justify-center text-center'}`}>
                        {typeof viewingDoc === 'object' && viewingDoc?.data ? (
                            viewingDoc.type.startsWith('image/') ? (
                                <div className="w-full h-full overflow-auto flex items-center justify-center bg-gray-100/50 dark:bg-slate-950/50 p-4">
                                    <Image 
                                        src={viewingDoc.data} 
                                        alt={viewingDoc.name} 
                                        width={800} 
                                        height={600} 
                                        className="max-w-full h-auto object-contain rounded-md shadow-sm border border-gray-200 dark:border-slate-800" 
                                    />
                                </div>
                            ) : viewingDoc.type === 'application/pdf' ? (
                                <iframe src={viewingDoc.data} title={viewingDoc.name} className="w-full h-full border-0" />
                            ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center">
                                    <FileWarning className="w-16 h-16 text-amber-500 mb-4" />
                                    <h3 className="text-lg font-bold text-gray-700 dark:text-slate-300">Unsupported File Format</h3>
                                    <p className="text-sm text-gray-500 mt-2">Cannot preview {viewingDoc.type} files natively.</p>
                                </div>
                            )
                        ) : (
                            <>
                                <FileText className="w-16 h-16 text-gray-300 dark:text-slate-700 mb-4" />
                                <h3 className="text-lg font-bold text-gray-400 dark:text-slate-500">Document Content Protected</h3>
                                <p className="text-sm text-gray-400 dark:text-slate-600 max-w-sm mt-2">
                                    Actual file fetching from the secure storage bucket is simulated for older, legacy applications in this environment.
                                </p>
                                <p className="text-xs text-gray-400 dark:text-slate-600 font-mono mt-6 bg-gray-100 dark:bg-slate-800 p-2 rounded truncate max-w-md">
                                    target_ref: {viewingDoc}
                                </p>
                            </>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
