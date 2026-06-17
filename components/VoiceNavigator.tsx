"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Mic, MicOff, Volume2, X, HelpCircle } from "lucide-react";

const COMMANDS: { patterns: RegExp[]; action: (router: ReturnType<typeof useRouter>, speak: (text: string) => void) => void; description: string }[] = [
    {
        patterns: [/go to home/i, /open home/i, /navigate home/i, /home page/i],
        action: (router, speak) => { router.push("/"); speak("Navigating to the Home page."); },
        description: "Go to Home",
    },
    {
        patterns: [/find scheme/i, /search scheme/i, /go to schemes/i, /open scheme/i, /view scheme/i],
        action: (router, speak) => { router.push("/find-schemes"); speak("Opening the Find Schemes page."); },
        description: "Find Schemes",
    },
    {
        patterns: [/go to profile/i, /open profile/i, /my profile/i, /my application/i, /show application/i],
        action: (router, speak) => { router.push("/profile"); speak("Opening your Profile page."); },
        description: "Go to Profile",
    },
    {
        patterns: [/go to admin/i, /open admin/i, /admin panel/i, /admin dashboard/i],
        action: (router, speak) => { router.push("/admin/applications"); speak("Opening the Admin dashboard."); },
        description: "Go to Admin",
    },
    {
        patterns: [/blockchain/i, /open blockchain/i, /block explorer/i, /show blockchain/i],
        action: (router, speak) => { router.push("/blockchain"); speak("Opening the Blockchain Explorer."); },
        description: "Blockchain Explorer",
    },
    {
        patterns: [/read page/i, /read this page/i, /what is on this page/i, /describe page/i],
        action: (_router, speak) => {
            const mainContent = document.querySelector("main") || document.body;
            const text = mainContent.innerText.substring(0, 500).replace(/\s+/g, " ");
            speak(text || "Could not read page content.");
        },
        description: "Read Page",
    },
    {
        patterns: [/stop reading/i, /stop/i, /silence/i, /quiet/i],
        action: (_router, _speak) => { window.speechSynthesis.cancel(); },
        description: "Stop Reading",
    },
    {
        patterns: [/scroll down/i, /move down/i, /page down/i],
        action: (_router, speak) => { window.scrollBy({ top: 400, behavior: "smooth" }); speak("Scrolling down."); },
        description: "Scroll Down",
    },
    {
        patterns: [/scroll up/i, /move up/i, /page up/i, /go back up/i],
        action: (_router, speak) => { window.scrollBy({ top: -400, behavior: "smooth" }); speak("Scrolling up."); },
        description: "Scroll Up",
    },
    {
        patterns: [/go back/i, /navigate back/i, /previous page/i],
        action: (router, speak) => { router.back(); speak("Going back to previous page."); },
        description: "Go Back",
    },
    {
        patterns: [/help/i, /what can you do/i, /commands/i, /available commands/i, /list commands/i],
        action: (_router, speak) => {
            speak("Available commands: Go to Home, Find Schemes, Go to Profile, Go to Admin, Blockchain Explorer, Read Page, Stop Reading, Scroll Down, Scroll Up, Go Back.");
        },
        description: "Help / List Commands",
    },
];

export default function VoiceNavigator() {
    const router = useRouter();
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState("");
    const [feedback, setFeedback] = useState("");
    const [showHelp, setShowHelp] = useState(false);
    const [isSupported, setIsSupported] = useState(true);
    const recognitionRef = useRef<any>(null);
    const feedbackTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const speak = useCallback((text: string) => {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = "en-IN";
        utterance.rate = 0.95;
        utterance.pitch = 1;
        window.speechSynthesis.speak(utterance);
        setFeedback(text);
        if (feedbackTimeoutRef.current) clearTimeout(feedbackTimeoutRef.current);
        feedbackTimeoutRef.current = setTimeout(() => setFeedback(""), 4000);
    }, []);

    const processCommand = useCallback((text: string) => {
        setTranscript(text);
        const command = COMMANDS.find(cmd => cmd.patterns.some(p => p.test(text)));
        if (command) {
            command.action(router, speak);
        } else {
            speak(`Sorry, I did not understand: "${text}". Say 'help' to hear available commands.`);
        }
    }, [router, speak]);

    useEffect(() => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) {
            setIsSupported(false);
            return;
        }
        const recognition = new SpeechRecognition();
        recognition.lang = "en-IN";
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onresult = (e: any) => {
            const text = e.results[0][0].transcript;
            processCommand(text);
        };
        recognition.onend = () => setIsListening(false);
        recognition.onerror = (e: any) => {
            if (e.error !== "aborted") speak("Could not hear you clearly. Please try again.");
            setIsListening(false);
        };
        recognitionRef.current = recognition;
    }, [processCommand, speak]);

    const toggleListening = useCallback(() => {
        if (!isSupported) return;
        if (isListening) {
            recognitionRef.current?.abort();
            setIsListening(false);
        } else {
            setTranscript("");
            recognitionRef.current?.start();
            setIsListening(true);
            setFeedback("Listening... speak a command.");
        }
    }, [isListening, isSupported]);

    // Keyboard shortcut: Alt + V
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if (e.altKey && e.key === "v") { e.preventDefault(); toggleListening(); }
        };
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, [toggleListening]);

    if (!isSupported) return null;

    return (
        <>
            {/* Feedback Banner */}
            {feedback && (
                <div
                    role="status"
                    aria-live="polite"
                    className="fixed top-4 left-1/2 -translate-x-1/2 z-[200] bg-gray-900 text-white px-5 py-3 rounded-2xl shadow-2xl text-sm font-medium max-w-sm text-center flex items-center gap-2 animate-in slide-in-from-top-2 duration-300"
                >
                    <Volume2 className="w-4 h-4 text-purple-400 flex-shrink-0" />
                    <span>{feedback}</span>
                </div>
            )}

            {/* Help Panel */}
            {showHelp && (
                <div
                    role="dialog"
                    aria-label="Voice navigation commands"
                    className="fixed bottom-28 right-4 z-[200] bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-700 rounded-2xl shadow-2xl p-5 w-72 animate-in slide-in-from-bottom-4 duration-300"
                >
                    <div className="flex justify-between items-center mb-3">
                        <h2 className="font-bold text-sm text-gray-900 dark:text-white">🎤 Voice Commands</h2>
                        <button onClick={() => setShowHelp(false)} aria-label="Close help" className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                            <X className="w-4 h-4" />
                        </button>
                    </div>
                    <ul className="space-y-2">
                        {COMMANDS.map((cmd) => (
                            <li key={cmd.description} className="flex items-center gap-2 text-xs">
                                <span className="w-2 h-2 rounded-full bg-purple-500 flex-shrink-0" />
                                <span className="text-gray-700 dark:text-gray-300">&quot;{cmd.description}&quot;</span>
                            </li>
                        ))}
                    </ul>
                    <p className="text-xs text-gray-400 mt-3 pt-3 border-t border-gray-100 dark:border-slate-700">
                        Keyboard shortcut: <kbd className="bg-gray-100 dark:bg-slate-800 px-1 rounded">Alt + V</kbd>
                    </p>
                </div>
            )}

            {/* Transcript indicator */}
            {transcript && isListening === false && (
                <div className="fixed bottom-28 left-1/2 -translate-x-1/2 z-[190] bg-purple-700 text-white px-4 py-2 rounded-xl text-xs font-mono shadow">
                    Heard: &quot;{transcript}&quot;
                </div>
            )}

            {/* Floating Controls */}
            <div className="fixed bottom-4 right-4 z-[200] flex flex-col items-end gap-2">
                <button
                    onClick={() => setShowHelp(v => !v)}
                    aria-label="Show voice navigation help"
                    title="Voice commands help"
                    className="w-10 h-10 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-full shadow-lg flex items-center justify-center text-gray-500 hover:text-purple-600 hover:border-purple-400 transition-all"
                >
                    <HelpCircle className="w-4 h-4" />
                </button>

                <button
                    onClick={toggleListening}
                    aria-label={isListening ? "Stop voice navigation — currently listening" : "Start voice navigation (Alt+V)"}
                    aria-pressed={isListening}
                    title={isListening ? "Stop listening" : "Start voice navigation (Alt+V)"}
                    className={`w-14 h-14 rounded-full shadow-xl flex items-center justify-center transition-all focus:outline-none focus:ring-4 focus:ring-purple-400 ${
                        isListening
                            ? "bg-red-500 hover:bg-red-600 animate-pulse"
                            : "bg-purple-600 hover:bg-purple-700"
                    }`}
                >
                    {isListening ? (
                        <MicOff className="w-6 h-6 text-white" />
                    ) : (
                        <Mic className="w-6 h-6 text-white" />
                    )}
                </button>
            </div>
        </>
    );
}
