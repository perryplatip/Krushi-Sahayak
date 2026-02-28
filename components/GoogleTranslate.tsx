"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { Check, Languages } from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const languages = [
    { code: 'en', display: 'English', native: 'English' },
    { code: 'hi', display: 'Hindi', native: 'हिंदी' },
    { code: 'mr', display: 'Marathi', native: 'मराठी' },
    { code: 'gu', display: 'Gujarati', native: 'ગુજરાતી' },
    { code: 'ta', display: 'Tamil', native: 'தமிழ்' },
    { code: 'te', display: 'Telugu', native: 'తెలుగు' },
    { code: 'kn', display: 'Kannada', native: 'ಕನ್ನಡ' },
    { code: 'pa', display: 'Punjabi', native: 'ਪੰਜਾਬੀ' },
    { code: 'bn', display: 'Bengali', native: 'বাংলা' },
    { code: 'ml', display: 'Malayalam', native: 'മലയാളം' },
    { code: 'ur', display: 'Urdu', native: 'اردو' },
    { code: 'or', display: 'Odia', native: 'ଓଡ଼ିଆ' },
    { code: 'as', display: 'Assamese', native: 'অসমীয়া' },
    { code: 'fr', display: 'French', native: 'Français' },
    { code: 'es', display: 'Spanish', native: 'Español' },
    { code: 'pt', display: 'Portuguese', native: 'Português' },
    { code: 'ru', display: 'Russian', native: 'Русский' },
    { code: 'zh-CN', display: 'Chinese', native: '中文' }
];

export function GoogleTranslate() {
    const [isMounted, setIsMounted] = useState(false);
    const [activeLang, setActiveLang] = useState('en');

    useEffect(() => {
        setIsMounted(true);

        // Dynamically adjust body margin and sticky headers to align below the Google Translate Banner
        const checkTranslateBanner = setInterval(() => {
            const banner = document.querySelector('.goog-te-banner-frame') as HTMLIFrameElement;
            const headers = document.querySelectorAll('header');

            if (banner && banner.style.display !== 'none' && banner.style.visibility !== 'hidden') {
                const bannerHeight = banner.offsetHeight || 40;
                document.body.style.marginTop = `${bannerHeight}px`;

                headers.forEach(header => {
                    const position = window.getComputedStyle(header).position;
                    if (position === 'sticky' || position === 'fixed') {
                        (header as HTMLElement).style.top = `${bannerHeight}px`;
                    }
                });
            } else {
                document.body.style.marginTop = '0px';
                headers.forEach(header => {
                    (header as HTMLElement).style.top = '0px';
                });
            }
        }, 500);

        // Try to retrieve the active language from Google's translation cookie
        const match = document.cookie.match(/(^|;) ?googtrans=([^;]*)(;|$)/);
        if (match) {
            const currentLang = match[2].split('/')[2];
            if (currentLang) setActiveLang(currentLang);
        }

        // Define the global callback for Google Translate API
        (window as any).googleTranslateElementInit = () => {
            if (!(window as any).google) return;
            new (window as any).google.translate.TranslateElement({
                pageLanguage: 'en',
                includedLanguages: 'en,hi,mr,ta,te,kn,gu,pa,bn,ml,ur,or,as,fr,es,pt,ru,zh-CN',
                layout: (window as any).google.translate.TranslateElement.InlineLayout.SIMPLE,
                autoDisplay: false,
            }, 'google_translate_element_hidden');
        };

        return () => clearInterval(checkTranslateBanner);
    }, []);

    const handleLanguageChange = (langCode: string) => {
        setActiveLang(langCode);

        // Set the google translate cookie manually so it persists across navigations
        // eslint-disable-next-line
        document.cookie = `googtrans=/en/${langCode}; path=/`;
        // eslint-disable-next-line
        document.cookie = `googtrans=/en/${langCode}; path=/; domain=${window.location.hostname}`;

        // InlineLayout.SIMPLE creates a combo box. We trigger a change on it.
        const triggerGoogleTranslate = () => {
            const select = document.querySelector('.goog-te-combo') as HTMLSelectElement;
            if (select) {
                select.value = langCode;
                select.dispatchEvent(new Event('change', { bubbles: true }));
                return true;
            }
            return false;
        };

        if (!triggerGoogleTranslate()) {
            // Fallback: If combo box isn't found instantly, retry shortly or force reload
            setTimeout(() => {
                if (!triggerGoogleTranslate()) {
                    window.location.reload();
                }
            }, 500);
        }
    };

    if (!isMounted) return <div className="h-[36px] w-[50px] bg-gray-100 dark:bg-slate-800 animate-pulse rounded-md"></div>;

    const currentLangLabel = languages.find(l => l.code === activeLang)?.native.charAt(0) || 'E';

    return (
        <div className="flex items-center">
            {/* The absolute hidden hook for the script to attach to */}
            <div id="google_translate_element_hidden" className="hidden"></div>

            <Script
                src="//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"
                strategy="lazyOnload"
            />

            {/* Our beautiful custom styled Dropdown Menu */}
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <button className="flex items-center justify-center gap-2 bg-white dark:bg-slate-900 text-[#16824D] dark:text-green-500 border border-gray-200 dark:border-slate-800 px-3 py-2 rounded-md hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors shadow-sm outline-none font-bold">
                        <Languages className="w-4 h-4" />
                        <span className="font-deva px-1">{currentLangLabel}</span>
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[180px] bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-xl rounded-xl">
                    <div className="px-3 py-2 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">
                        Select Language
                    </div>
                    {languages.map((lang) => (
                        <DropdownMenuItem
                            key={lang.code}
                            onClick={() => handleLanguageChange(lang.code)}
                            className="flex items-center justify-between cursor-pointer py-2.5 px-3 rounded-md hover:bg-gray-50 dark:hover:bg-slate-800"
                        >
                            <span className="font-medium text-gray-700 dark:text-gray-200">{lang.native}</span>
                            {activeLang === lang.code && <Check className="h-4 w-4 text-[#16824D] dark:text-green-500" />}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}
