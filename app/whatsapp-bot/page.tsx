'use client';

import { useState } from 'react';
import Link from 'next/link';

const WHATSAPP_NUMBER = '+14155238886';
const WHATSAPP_MESSAGE = encodeURIComponent(
    'Hello KrushiBot! I am a farmer and I need help finding government schemes.'
);
const WHATSAPP_DEEP_LINK = `https://wa.me/${WHATSAPP_NUMBER.replace('+', '')}?text=${WHATSAPP_MESSAGE}`;

const exampleConversation = [
    {
        role: 'farmer',
        text: 'Hello',
    },
    {
        role: 'bot',
        text: '🌾 Welcome to KrushiBot! 🌾\n\nI help Indian farmers discover government schemes they are eligible for.\n\n📝 How to use:\nJust describe your situation in your own words. For example:\n\n"I am a small farmer in Maharashtra with 2 acres. My crop was damaged by floods."\n\nI will instantly recommend the best schemes for you! 🚀',
    },
    {
        role: 'farmer',
        text: 'I am a small farmer in Maharashtra with 2 acres land. I grow cotton. I need financial help after drought.',
    },
    {
        role: 'bot',
        text: '🌱 Krushi Sahayak – Scheme Recommendations\n\n1. *PM-KISAN* (Ministry of Agriculture)\nProvides ₹6,000/year to all farmer families. You qualify as a land-holding farmer.\n\n2. *Chief Minister\'s Relief Fund* (Maharashtra)\nOfficial drought relief for Maharashtra farmers. Apply at your local Tahsildar office.\n\n3. *Pradhan Mantri Fasal Bima Yojana*\nCrop insurance scheme. File claim for drought loss with your bank.\n\n💡 Visit myscheme.gov.in to apply online!',
    },
];

export default function WhatsAppBotPage() {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(WHATSAPP_NUMBER);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="min-h-screen bg-white dark:bg-slate-950 text-gray-900 dark:text-white font-sans">
            {/* Hero Section */}
            <div className="relative overflow-hidden">
                {/* Gradient Orbs */}
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-green-500/20 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute top-20 right-1/4 w-72 h-72 bg-emerald-400/10 rounded-full blur-3xl pointer-events-none" />

                <div className="relative max-w-5xl mx-auto px-6 py-20 text-center">
                    {/* Back Button */}
                    <div className="flex items-center justify-start mb-10">
                        <Link
                            href="/"
                            className="flex items-center gap-2 text-sm text-[#000080] dark:text-blue-400 font-bold hover:underline transition-colors group"
                        >
                            <span className="group-hover:-translate-x-1 transition-transform">←</span>
                            Back to Home
                        </Link>
                    </div>

                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#000080]/10 border border-[#000080]/30 text-[#000080] dark:text-blue-400 text-sm font-black mb-6 uppercase tracking-wider">
                        <span className="w-2 h-2 rounded-full bg-[#000080] animate-pulse" />
                        WhatsApp Assistant — Live
                    </div>

                    {/* Title */}
                    <h1 className="text-5xl md:text-6xl font-black mb-6 leading-tight">
                        🌾 <span className="text-[#FF9933]">Krushi</span><span className="text-[#000080]">Bot</span>
                        <br />
                        <span className="text-3xl md:text-4xl text-gray-700 dark:text-gray-300 font-bold">Your Smart Farming Advisor</span>
                    </h1>
                    <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto mb-10 font-medium">
                        Describe your farming situation in WhatsApp — KrushiBot instantly finds the best{' '}
                        <span className="text-[#000080] font-bold">government schemes</span> you are eligible for,
                        powered by AI.
                    </p>

                    {/* CTA Buttons */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <a
                            href={WHATSAPP_DEEP_LINK}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-3 px-8 py-4 rounded-2xl bg-[#000080] hover:bg-[#000066] text-white font-bold text-lg shadow-xl shadow-blue-900/20 transition-all duration-200 hover:scale-105"
                        >
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                                </svg>
                                Chat on WhatsApp
                            </a>
                            <button
                                onClick={handleCopy}
                                className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 hover:border-[#000080] text-gray-700 dark:text-gray-300 font-bold transition-all duration-200 shadow-md"
                            >
                                {copied ? '✅ Copied!' : `📋 Copy Number: ${WHATSAPP_NUMBER}`}
                            </button>
                        </div>
                </div>
            </div>

            {/* How It Works */}
            <div className="max-w-5xl mx-auto px-6 pb-20">
                <div className="text-center mb-12">
                    <h2 className="text-4xl font-black text-gray-900 dark:text-white mb-3">How It Works</h2>
                    <p className="text-gray-500 dark:text-gray-400 font-medium text-lg">Three simple steps to discover your eligible schemes</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
                    {[
                        {
                            step: '1',
                            icon: '📱',
                            title: 'Open WhatsApp',
                            desc: 'Click "Chat on WhatsApp" or save +14155238886 to your phone contacts.',
                            color: 'from-orange-50 to-orange-100/30 border-orange-200 dark:from-orange-900/10 dark:to-orange-950/20 dark:border-orange-900/30',
                            textColor: 'text-orange-600 dark:text-orange-400',
                            accentColor: 'bg-orange-600',
                        },
                        {
                            step: '2',
                            icon: '✍️',
                            title: 'Describe Your Farm',
                            desc: 'Tell the bot about your land, crops, state residency, and any specific needs you have.',
                            color: 'from-blue-50 to-blue-100/30 border-blue-200 dark:from-blue-900/10 dark:to-blue-950/20 dark:border-blue-900/30',
                            textColor: 'text-blue-600 dark:text-blue-400',
                            accentColor: 'bg-[#000080]',
                        },
                        {
                            step: '3',
                            icon: '🎯',
                            title: 'Instant Support',
                            desc: 'Our AI instantly analyzes your profile and replies with top government schemes you qualify for.',
                            color: 'from-green-50 to-green-100/30 border-green-200 dark:from-green-900/10 dark:to-green-950/20 dark:border-green-900/30',
                            textColor: 'text-green-600 dark:text-green-400',
                            accentColor: 'bg-green-600',
                        },
                    ].map(({ step, icon, title, desc, color, textColor, accentColor }) => (
                        <div
                            key={step}
                            className={`relative rounded-3xl bg-gradient-to-br ${color} border-2 p-8 shadow-sm transition-transform hover:-translate-y-2 duration-300`}
                        >
                            <div className="flex items-center gap-4 mb-6">
                                <span className="text-4xl">{icon}</span>
                                <span className={`w-10 h-10 rounded-full ${accentColor} flex items-center justify-center text-lg font-black text-white shadow-lg`}>
                                    {step}
                                </span>
                            </div>
                            <h3 className={`text-xl font-black mb-3 ${textColor}`}>{title}</h3>
                            <p className="text-gray-600 dark:text-gray-400 text-base leading-relaxed font-medium">{desc}</p>
                        </div>
                    ))}
                </div>

                {/* Example Conversation */}
                <div className="mb-20">
                    <div className="text-center mb-10">
                        <h2 className="text-3xl font-bold text-white mb-3">See It in Action</h2>
                        <p className="text-gray-400">A sample conversation with KrushiBot</p>
                    </div>

                    <div className="max-w-md mx-auto">
                        {/* WhatsApp Chat UI */}
                        <div className="rounded-3xl overflow-hidden shadow-2xl shadow-black/50 border border-white/5">
                            {/* WhatsApp Header */}
                            <div className="bg-[#075e54] px-5 py-4 flex items-center gap-3">
                                <div className="w-12 h-12 rounded-full bg-white flex items-center justify-center text-2xl shadow-inner">
                                    🌾
                                </div>
                                <div>
                                    <div className="font-bold text-white text-base">KrushiBot</div>
                                    <div className="text-xs text-green-200 flex items-center gap-1">
                                        <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                                        Online • Official Assistant
                                    </div>
                                </div>
                            </div>

                            {/* Chat Messages */}
                            <div className="bg-[#e5ddd5] dark:bg-[#0b141a] p-5 space-y-4 min-h-[400px] overflow-y-auto">
                                <div className="flex justify-center mb-6">
                                    <span className="px-3 py-1 rounded-lg bg-gray-200/80 dark:bg-slate-800 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Today</span>
                                </div>
                                {exampleConversation.map((msg, i) => (
                                    <div
                                        key={i}
                                        className={`flex ${msg.role === 'farmer' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-500`}
                                        style={{ animationDelay: `${i * 150}ms` }}
                                    >
                                        <div
                                            className={`max-w-[85%] rounded-[20px] px-4 py-3 text-sm whitespace-pre-wrap leading-relaxed shadow-sm ${
                                                msg.role === 'farmer'
                                                    ? 'bg-[#dcf8c6] dark:bg-[#005c4b] text-gray-800 dark:text-white rounded-tr-none'
                                                    : 'bg-white dark:bg-[#202c33] text-gray-800 dark:text-gray-100 rounded-tl-none'
                                            }`}
                                        >
                                            {msg.text}
                                            <div
                                                className={`text-[10px] mt-2 flex items-center justify-end gap-1 ${msg.role === 'farmer' ? 'text-green-700/60 dark:text-green-300/60' : 'text-gray-400 dark:text-gray-500'}`}
                                            >
                                                {new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                                                {msg.role === 'farmer' && (
                                                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                                                        <path d="M23.5 7L12 18.5 6.5 13l1.5-1.5 3.5 3.5 10.5-10.5L23.5 7zM17 7l-1.5-1.5L10 11l1.5 1.5L17 7z" />
                                                    </svg>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* WhatsApp Input Bar */}
                            <div className="bg-[#f0f0f0] dark:bg-[#1f2c34] px-4 py-4 flex items-center gap-3">
                                <div className="flex-1 bg-white dark:bg-[#2a3942] rounded-full px-5 py-2.5 text-gray-400 dark:text-gray-500 text-sm font-medium shadow-inner">
                                    Type a message...
                                </div>
                                <div className="w-12 h-12 rounded-full bg-[#00a884] flex items-center justify-center shadow-lg text-white">
                                    <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Setup Instructions for Admin */}
                <div className="rounded-[40px] bg-white dark:bg-slate-900 border-2 border-gray-100 dark:border-slate-800 p-10 md:p-14 shadow-xl">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12">
                        <div>
                            <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-2">Technical Setup</h2>
                            <p className="text-gray-500 font-medium">Configure the Twilio WhatsApp API in minutes</p>
                        </div>
                        <span className="px-5 py-2 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200 dark:border-amber-800 text-sm font-black uppercase tracking-widest">
                            Admin Only
                        </span>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                        <div className="space-y-10">
                            {[
                                {
                                    num: '1',
                                    title: 'Twilio Console',
                                    content: (
                                        <p className="text-gray-600 dark:text-gray-400 text-base leading-relaxed font-medium">
                                            Create an account at{' '}
                                            <a
                                                href="https://console.twilio.com"
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-[#000080] dark:text-blue-400 underline font-bold"
                                            >
                                                console.twilio.com
                                            </a>{' '}
                                            and grab your <span className="text-gray-900 dark:text-white">Account SID</span> and{' '}
                                            <span className="text-gray-900 dark:text-white">Auth Token</span>.
                                        </p>
                                    ),
                                },
                                {
                                    num: '2',
                                    title: 'Environment Variables',
                                    content: (
                                        <div className="bg-gray-900 rounded-2xl p-5 font-mono text-xs text-blue-300 space-y-2 border border-blue-900/30">
                                            <div className="flex justify-between border-b border-white/5 pb-2 mb-2"><span className="text-white/40">.env.local</span> <span className="text-blue-500">Copy</span></div>
                                            <div>TWILIO_ACCOUNT_SID=<span className="text-amber-400">ACxxxxxxxxxx</span></div>
                                            <div>TWILIO_AUTH_TOKEN=<span className="text-amber-400">your_token</span></div>
                                            <div>TWILIO_WHATSAPP_NUMBER=<span className="text-amber-400">whatsapp:+14155238886</span></div>
                                        </div>
                                    ),
                                },
                            ].map(({ num, title, content }) => (
                                <div key={num} className="flex gap-6 group">
                                    <div className="flex-none w-12 h-12 rounded-2xl bg-[#000080]/10 border-2 border-[#000080]/20 text-[#000080] dark:text-blue-400 flex items-center justify-center text-xl font-black group-hover:bg-[#000080] group-hover:text-white transition-all duration-300 shadow-sm">
                                        {num}
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-lg font-black text-gray-900 dark:text-white mb-3">{title}</h3>
                                        {content}
                                    </div>
                                </div>
                            ))}
                        </div>
                        <div className="space-y-10">
                            {[
                                {
                                    num: '3',
                                    title: 'Sandbox Activation',
                                    content: (
                                        <p className="text-gray-600 dark:text-gray-400 text-base leading-relaxed font-medium">
                                            Go to Messaging → Try it out → Send a WhatsApp message. Send the joining code to{' '}
                                            <strong className="text-[#000080] dark:text-blue-400 font-black">+14155238886</strong> to activate your number.
                                        </p>
                                    ),
                                },
                                {
                                    num: '4',
                                    title: 'Webhook Management',
                                    content: (
                                        <div className="space-y-4">
                                            <div className="bg-gray-100 dark:bg-slate-800 rounded-xl p-4 font-mono text-xs text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-slate-700">
                                                ngrok http 3000
                                            </div>
                                            <p className="text-gray-500 dark:text-gray-500 text-sm font-medium">
                                                Set your Twilio Webhook URL to: <br/>
                                                <code className="text-[#000080] dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-2 py-0.5 rounded font-bold break-all">https://your-domain.ngrok.io/api/whatsapp</code>
                                            </p>
                                        </div>
                                    ),
                                },
                            ].map(({ num, title, content }) => (
                                <div key={num} className="flex gap-6 group">
                                    <div className="flex-none w-12 h-12 rounded-2xl bg-[#000080]/10 border-2 border-[#000080]/20 text-[#000080] dark:text-blue-400 flex items-center justify-center text-xl font-black group-hover:bg-[#000080] group-hover:text-white transition-all duration-300 shadow-sm">
                                        {num}
                                    </div>
                                    <div className="flex-1">
                                        <h3 className="text-lg font-black text-gray-900 dark:text-white mb-3">{title}</h3>
                                        {content}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Final CTA */}
                <div className="mt-20 rounded-[40px] bg-[#000080] p-12 md:p-16 text-center text-white relative overflow-hidden shadow-2xl">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-[#FF9933]/20 rounded-full blur-[80px] -mr-32 -mt-32" />
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#138808]/20 rounded-full blur-[80px] -ml-32 -mb-32" />
                    
                    <div className="relative z-10">
                        <h2 className="text-4xl md:text-5xl font-black mb-6">Empowering Farmers with AI</h2>
                        <p className="text-blue-100 text-lg mb-10 max-w-2xl mx-auto font-medium">
                            Join thousands of Indian farmers who are discovering life-changing government support right from their favorite chat app.
                        </p>
                        <a
                            href={WHATSAPP_DEEP_LINK}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-4 px-12 py-6 rounded-2xl bg-white text-[#000080] font-black text-2xl shadow-xl hover:scale-105 transition-transform duration-300"
                        >
                            Get Started Now
                            <span className="text-3xl">→</span>
                        </a>
                    </div>
                </div>
            </div>
        </div>
    );
}
