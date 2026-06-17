import Link from "next/link";
import { Sprout, ChevronDown, ChevronUp } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Platform FAQ – Krushi Sahayak",
    description: "Frequently asked questions about using Krushi Sahayak to find and apply for government agricultural schemes.",
};

const faqs = [
    {
        question: "What is Krushi Sahayak?",
        answer:
            "Krushi Sahayak is a one-stop digital platform that helps farmers discover and apply for government schemes they are eligible for. By entering a few personal and agricultural details, the platform instantly matches you with the most relevant central and state schemes.",
    },
    {
        question: "Is the platform free to use?",
        answer:
            "Yes, Krushi Sahayak is completely free for all farmers. There are no registration fees, subscription charges, or hidden costs of any kind.",
    },
    {
        question: "Do I need to create an account to find schemes?",
        answer:
            "You can browse all schemes without an account. However, creating a free account lets you save your eligibility profile, track your applications, and receive personalised scheme alerts.",
    },
    {
        question: "How does the eligibility matching work?",
        answer:
            "You fill in a short questionnaire covering your age, state, land size, farming type, annual income, and other relevant factors. Our system compares your profile against the official eligibility criteria published by central ministries and state departments, then surfaces only the schemes you qualify for.",
    },
    {
        question: "How up-to-date is the scheme information?",
        answer:
            "Our team regularly syncs scheme data with official government portals and ministry websites. We also flag schemes that are about to close or have new application windows so you never miss a deadline.",
    },
    {
        question: "Can I apply for a scheme directly on this platform?",
        answer:
            "Krushi Sahayak redirects you to the official government application portal for each scheme. We do not accept or process applications ourselves, ensuring your data goes directly to the correct authority.",
    },
    {
        question: "In which languages is the platform available?",
        answer:
            "The platform supports English, Hindi, Marathi, Telugu, Tamil, Kannada, Gujarati, Bengali, Punjabi, Odia, Malayalam, Assamese, Urdu, Bhojpuri, Dogri, Kashmiri, and Nepali via the built-in language selector.",
    },
    {
        question: "Can I use the WhatsApp bot to get scheme recommendations?",
        answer:
            "Yes. Send a WhatsApp message to our bot number, describe your farming situation, and the bot will guide you through a short conversation before sharing personalised scheme recommendations—no app download needed.",
    },
    {
        question: "What documents do I typically need to apply?",
        answer:
            "Requirements vary by scheme, but common documents include Aadhaar card, land records (7/12 extract or equivalent), bank passbook, income certificate, caste certificate (if applicable), and passport-size photographs. Check our Document Checklist page for a comprehensive guide.",
    },
    {
        question: "Who do I contact if I face a problem?",
        answer:
            "Visit our Contact Us page or reach us through the live chat widget at the bottom right of every page. We aim to respond within one business day.",
    },
];

export default function FAQPage() {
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
                    <h1 className="text-4xl md:text-5xl font-black mb-4">Platform FAQ</h1>
                    <p className="text-blue-100 text-lg md:text-xl font-medium">
                        Got questions? We&apos;ve got answers.
                    </p>
                </div>
            </section>

            {/* FAQ list */}
            <section className="max-w-3xl mx-auto px-4 py-20">
                <div className="space-y-4">
                    {faqs.map((faq, idx) => (
                        <details
                            key={idx}
                            className="group bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden"
                        >
                            <summary className="flex items-center justify-between gap-4 p-6 cursor-pointer list-none font-semibold text-gray-900 dark:text-slate-100 text-base md:text-lg hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                                <span>{faq.question}</span>
                                <ChevronDown className="h-5 w-5 flex-shrink-0 text-[#000080] group-open:hidden" />
                                <ChevronUp className="h-5 w-5 flex-shrink-0 text-[#000080] hidden group-open:block" />
                            </summary>
                            <div className="px-6 pb-6 text-gray-600 dark:text-slate-400 leading-relaxed text-sm md:text-base border-t border-gray-100 dark:border-slate-800 pt-4">
                                {faq.answer}
                            </div>
                        </details>
                    ))}
                </div>

                <div className="mt-16 text-center">
                    <p className="text-gray-600 dark:text-slate-400 mb-4">Still have questions?</p>
                    <Link
                        href="/contact"
                        className="inline-block bg-[#000080] text-white font-bold px-10 py-3.5 rounded-xl hover:bg-[#000066] transition-all shadow-lg shadow-blue-900/10 hover:-translate-y-0.5"
                    >
                        Contact Us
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
