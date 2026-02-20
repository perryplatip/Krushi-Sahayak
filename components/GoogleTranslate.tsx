"use client";

import { useEffect } from "react";

export const GoogleTranslate = () => {

    useEffect(() => {
        // @ts-ignore
        window.googleTranslateElementInit = () => {
            if (!window.google?.translate?.TranslateElement) return;

            new window.google.translate.TranslateElement(
                {
                    pageLanguage: "en",
                    autoDisplay: false,
                    includedLanguages: "en,hi,mr,gu,bn,ta,te,kn,ml,pa,or,as,ur,bho,mai,kok",
                    layout: window.google.translate.TranslateElement.InlineLayout.SIMPLE,
                },
                "google_translate_element"
            );
        };

        // Inject Script
        const scriptId = "google-translate-script";
        if (!document.getElementById(scriptId)) {
            const script = document.createElement("script");
            script.id = scriptId;
            script.src = "//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
            script.async = true;
            document.body.appendChild(script);
        }
    }, []);

    return (
        <div className="fixed bottom-4 right-4 z-50 hidden">
            <div id="google_translate_element"></div>
        </div>
    );
};
