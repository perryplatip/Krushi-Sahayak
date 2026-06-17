import Link from "next/link";
import { Sprout, FileText, CheckCircle2 } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Document Checklist – Krushi Sahayak",
    description: "Complete list of documents you may need when applying for government agricultural schemes through Krushi Sahayak.",
};

const sections = [
    {
        title: "Identity & Address Proof",
        color: "border-blue-400",
        bg: "bg-blue-50 dark:bg-blue-950/30",
        docs: [
            { name: "Aadhaar Card", note: "Mandatory for almost all central schemes" },
            { name: "Voter ID Card", note: "Accepted as address proof" },
            { name: "PAN Card", note: "Required if annual income exceeds ₹1 lakh" },
            { name: "Ration Card", note: "Proof of household & food security category" },
            { name: "Passport (if applicable)", note: "For international trade schemes" },
        ],
    },
    {
        title: "Land & Agricultural Records",
        color: "border-[#2E7D32]",
        bg: "bg-green-50 dark:bg-green-950/30",
        docs: [
            { name: "7/12 Extract (Satbara Utara)", note: "Maharashtra — primary land ownership proof" },
            { name: "Khasra / Khatauni", note: "UP, MP, Rajasthan, Bihar & other states" },
            { name: "Patta / FMB Sketch", note: "Tamil Nadu, Kerala, Karnataka" },
            { name: "Land Passbook", note: "Telangana, Andhra Pradesh" },
            { name: "Mutation Certificate", note: "After transfer of land" },
            { name: "Soil Health Card", note: "Required by PM-KISAN, PMFBY & fertiliser subsidy schemes" },
        ],
    },
    {
        title: "Bank & Financial Documents",
        color: "border-yellow-400",
        bg: "bg-yellow-50 dark:bg-yellow-950/30",
        docs: [
            { name: "Bank Passbook (first page)", note: "IFSC, account number & name must be visible" },
            { name: "Cancelled Cheque", note: "Required for DBT direct-benefit-transfer schemes" },
            { name: "Kisan Credit Card (KCC)", note: "For agricultural credit & interest-subvention schemes" },
            { name: "Income Certificate", note: "Issued by Tahsildar / Revenue Officer" },
        ],
    },
    {
        title: "Category & Special Eligibility",
        color: "border-purple-400",
        bg: "bg-purple-50 dark:bg-purple-950/30",
        docs: [
            { name: "Caste Certificate", note: "SC/ST/OBC farmers — issued by competent authority" },
            { name: "Disability Certificate", note: "For differently-abled farmer benefit schemes" },
            { name: "Women Farmer Declaration", note: "Required for schemes exclusively for women farmers" },
            { name: "Minority Certificate", note: "For schemes targeting minority communities" },
        ],
    },
    {
        title: "Photographs & Miscellaneous",
        color: "border-orange-400",
        bg: "bg-orange-50 dark:bg-orange-950/30",
        docs: [
            { name: "Passport-size Photographs", note: "Typically 2–4 recent colour photos" },
            { name: "Mobile Number linked to Aadhaar", note: "OTP-based verification" },
            { name: "Crop Sowing Certificate", note: "For crop insurance & input subsidy schemes" },
            { name: "Insurance Policy Copy", note: "For claim-based support schemes" },
        ],
    },
];

export default function DocumentChecklistPage() {
    return (
        <div className="min-h-screen bg-white dark:bg-slate-950 font-sans">
            {/* Nav bar */}
            <header className="w-full bg-white dark:bg-slate-950 border-b border-gray-200 dark:border-slate-800 sticky top-0 z-50 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center gap-4">
                    <Link href="/" className="flex items-center gap-3 group">
                        <div className="bg-[#000080] text-white p-2.5 rounded-xl shadow-sm group-hover:bg-[#000066] transition-colors">
                            <Sprout className="h-6 w-6" />
                        </div>
                        <span className="font-extrabold text-xl tracking-tight text-[#000080] dark:text-blue-400">
                            Krushi Sahayak
                        </span>
                    </Link>
                </div>
            </header>

            {/* Hero */}
            <section className="bg-[#000080] text-white py-24 px-4 relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] shadow-[inset_0_0_100px_rgba(0,0,0,0.5)]"></div>
                <div className="max-w-3xl mx-auto text-center relative z-10">
                    <div className="flex justify-center mb-6">
                        <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-sm shadow-xl border border-white/10">
                            <FileText className="h-10 w-10" />
                        </div>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-black mb-4">Document Checklist</h1>
                    <p className="text-blue-100 text-lg md:text-xl font-medium max-w-xl mx-auto">
                        Keep these documents ready before applying for any government scheme to avoid delays.
                    </p>
                </div>
            </section>

            {/* Notice banner */}
            <div className="bg-amber-50 dark:bg-amber-900/20 border-b border-amber-200 dark:border-amber-800 py-4 px-4 text-center">
                <p className="text-amber-800 dark:text-amber-300 text-sm font-medium">
                    📋 Exact requirements vary by scheme. Always cross-check with the official scheme notice before applying.
                </p>
            </div>

            {/* Sections */}
            <section className="max-w-4xl mx-auto px-4 py-20 space-y-10">
                {sections.map((section, idx) => (
                    <div
                        key={idx}
                        className={`rounded-2xl border-l-4 ${section.color} ${section.bg} p-6 shadow-sm`}
                    >
                        <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100 mb-5">
                            {section.title}
                        </h2>
                        <ul className="space-y-3">
                            {section.docs.map((doc, dIdx) => (
                                <li key={dIdx} className="flex items-start gap-3">
                                    <CheckCircle2 className="h-5 w-5 text-[#000080] mt-0.5 flex-shrink-0" />
                                    <div>
                                        <span className="font-semibold text-gray-900 dark:text-slate-100 text-sm">
                                            {doc.name}
                                        </span>
                                        <span className="text-gray-500 dark:text-slate-400 text-sm ml-2">
                                            — {doc.note}
                                        </span>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                ))}

                <div className="text-center pt-8">
                    <p className="text-gray-600 dark:text-slate-400 mb-6 text-base">
                        Ready to find schemes you&apos;re eligible for?
                    </p>
                    <Link
                        href="/find-schemes"
                        className="inline-block bg-[#000080] text-white font-bold px-10 py-4 rounded-xl hover:bg-[#000066] transition-all shadow-lg shadow-blue-900/10 hover:-translate-y-0.5 text-base"
                    >
                        Find My Eligible Schemes →
                    </Link>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-slate-950 text-gray-500 text-center py-10 text-sm border-t-4 border-[#000080]">
                <p>© {new Date().getFullYear()} Krushi Sahayak.{" "}
                    <Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
                    {" · "}
                    <Link href="/terms" className="hover:text-white transition-colors">Terms of Use</Link>
                </p>
            </footer>
        </div>
    );
}
