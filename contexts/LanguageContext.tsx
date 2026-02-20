"use client";

declare global {
    interface Window {
        google: any;
    }
}

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { translations, Language } from './translations';

interface LanguageContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
    const [language, setLanguage] = useState<Language>('en');

    // Load saved language on mount
    useEffect(() => {
        const savedLang = localStorage.getItem('app_language') as Language;
        if (savedLang && Object.keys(translations).includes(savedLang)) {
            setLanguage(savedLang);
        }
    }, []);

    const handleSetLanguage = (lang: Language) => {
        setLanguage(lang);
        localStorage.setItem('app_language', lang);

        // Set Google Translate Cookie
        document.cookie = `googtrans=/en/${lang}; path=/; domain=${window.location.hostname}`;
        document.cookie = `googtrans=/en/${lang}; path=/;`; // Fallback

        // Reload to apply translation if it didn't trigger
        if (lang !== 'en') {
            setTimeout(() => {
                window.location.reload();
            }, 100);
        } else {
            // If switching back to English, clear cookie
            document.cookie = `googtrans=; path=/; domain=${window.location.hostname}; expires=Thu, 01 Jan 1970 00:00:00 UTC`;
            document.cookie = `googtrans=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC`;
            setTimeout(() => window.location.reload(), 100);
        }
    };

    // Helper function to access nested keys (e.g., "hero.title")
    const t = (path: string): string => {
        const keys = path.split('.');
        let current: any = translations[language];

        for (const key of keys) {
            if (current === undefined || current[key] === undefined) {
                // Fallback to English
                let fallback: any = translations['en'];
                for (const k of keys) {
                    if (fallback === undefined || fallback[k] === undefined) {
                        console.warn(`Translation missing for key: ${path} in language: ${language} and en`);
                        return path; // Not found in English either
                    }
                    fallback = fallback[k];
                }
                return fallback;
            }
            current = current[key];
        }
        return current;
    };

    return (
        <LanguageContext.Provider value={{ language, setLanguage: handleSetLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error("useLanguage must be used within a LanguageProvider");
    }
    return context;
};
