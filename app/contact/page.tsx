"use client";

import Link from "next/link";
import { Sprout, Mail, MessageCircle, Phone, Send } from "lucide-react";
import { useState } from "react";

export default function ContactPage() {
    const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // In production, connect to an API route / email service
        setSubmitted(true);
    };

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
                    <h1 className="text-4xl md:text-5xl font-black mb-4">Contact Us</h1>
                    <p className="text-blue-100 text-lg md:text-xl font-medium">
                        We&apos;re here to help. Reach us through any channel below.
                    </p>
                </div>
            </section>

            <section className="max-w-6xl mx-auto px-4 py-20 grid md:grid-cols-2 gap-16 items-start">
                {/* Contact info */}
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-slate-100 mb-8">Get in Touch</h2>

                    <div className="space-y-6">
                        <div className="flex items-start gap-5">
                            <div className="bg-[#000080]/10 dark:bg-[#000080]/20 p-3 rounded-xl flex-shrink-0">
                                <Mail className="h-6 w-6 text-[#000080]" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-900 dark:text-slate-100 mb-1">Email Support</h3>
                                <p className="text-gray-500 dark:text-slate-400 text-sm mb-1">
                                    For general queries and scheme-related questions.
                                </p>
                                <a
                                    href="mailto:support@krushisahayak.in"
                                    className="text-[#000080] dark:text-green-400 font-semibold hover:underline"
                                >
                                    support@krushisahayak.in
                                </a>
                            </div>
                        </div>

                        <div className="flex items-start gap-5">
                            <div className="bg-[#000080]/10 dark:bg-[#000080]/20 p-3 rounded-xl flex-shrink-0">
                                <Phone className="h-6 w-6 text-[#000080]" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-900 dark:text-slate-100 mb-1">Helpline</h3>
                                <p className="text-gray-500 dark:text-slate-400 text-sm mb-1">
                                    Mon–Sat, 9 AM – 6 PM IST
                                </p>
                                <a
                                    href="tel:+911800599999"
                                    className="text-[#000080] dark:text-green-400 font-semibold hover:underline"
                                >
                                    1800-599-9999 (Toll-free)
                                </a>
                            </div>
                        </div>

                        <div className="flex items-start gap-5">
                            <div className="bg-[#000080]/10 dark:bg-[#000080]/20 p-3 rounded-xl flex-shrink-0">
                                <MessageCircle className="h-6 w-6 text-[#000080]" />
                            </div>
                            <div>
                                <h3 className="font-semibold text-gray-900 dark:text-slate-100 mb-1">WhatsApp Bot</h3>
                                <p className="text-gray-500 dark:text-slate-400 text-sm mb-1">
                                    Get scheme recommendations instantly via WhatsApp.
                                </p>
                                <Link
                                    href="/whatsapp-bot"
                                    className="text-[#000080] dark:text-green-400 font-semibold hover:underline"
                                >
                                    Learn more →
                                </Link>
                            </div>
                        </div>
                    </div>

                    <div className="mt-10 p-6 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-2xl">
                        <p className="text-amber-800 dark:text-amber-300 text-sm font-medium leading-relaxed">
                            ⏱ <strong>Response time:</strong> We aim to reply within <strong>1 business day</strong>. 
                            For urgent queries about scheme deadlines, please call the helpline directly.
                        </p>
                    </div>
                </div>

                {/* Contact form */}
                <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl shadow-sm p-8">
                    {submitted ? (
                        <div className="text-center py-12">
                            <div className="flex justify-center mb-4">
                                <div className="bg-blue-50 dark:bg-blue-900/40 p-4 rounded-full">
                                    <Send className="h-8 w-8 text-[#000080]" />
                                </div>
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-slate-100 mb-2">
                                Message Sent!
                            </h3>
                            <p className="text-gray-500 dark:text-slate-400 text-sm">
                                Thank you for reaching out. We&apos;ll get back to you within 1 business day.
                            </p>
                            <button
                                onClick={() => { setSubmitted(false); setForm({ name: "", email: "", subject: "", message: "" }); }}
                                className="mt-6 text-[#000080] dark:text-blue-400 font-semibold text-sm hover:underline"
                            >
                                Send another message
                            </button>
                        </div>
                    ) : (
                        <>
                            <h2 className="text-xl font-bold text-gray-900 dark:text-slate-100 mb-6">Send a Message</h2>
                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-1.5">
                                        Full Name <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        required
                                        type="text"
                                        value={form.name}
                                        onChange={e => setForm({ ...form, name: e.target.value })}
                                        placeholder="Ramesh Patil"
                                        className="w-full px-4 py-2.5 rounded-lg border border-gray-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#000080] focus:border-transparent"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-1.5">
                                        Email Address <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        required
                                        type="email"
                                        value={form.email}
                                        onChange={e => setForm({ ...form, email: e.target.value })}
                                        placeholder="ramesh@example.com"
                                        className="w-full px-4 py-2.5 rounded-lg border border-gray-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#000080] focus:border-transparent"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-1.5">
                                        Subject <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        required
                                        type="text"
                                        value={form.subject}
                                        onChange={e => setForm({ ...form, subject: e.target.value })}
                                        placeholder="Scheme application help"
                                        className="w-full px-4 py-2.5 rounded-lg border border-gray-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#000080] focus:border-transparent"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 dark:text-slate-300 mb-1.5">
                                        Message <span className="text-red-500">*</span>
                                    </label>
                                    <textarea
                                        required
                                        rows={5}
                                        value={form.message}
                                        onChange={e => setForm({ ...form, message: e.target.value })}
                                        placeholder="Describe your issue or question..."
                                        className="w-full px-4 py-2.5 rounded-lg border border-gray-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:ring-2 focus:ring-[#000080] focus:border-transparent resize-none"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="w-full bg-[#000080] text-white font-bold py-4 rounded-xl hover:bg-[#000066] transition-all shadow-lg shadow-blue-900/10 flex items-center justify-center gap-2 hover:-translate-y-0.5"
                                >
                                    <Send className="h-4 w-4" />
                                    Send Message
                                </button>
                            </form>
                        </>
                    )}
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
