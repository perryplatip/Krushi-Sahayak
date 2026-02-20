export type Language =
    | 'en' | 'hi' | 'mr' | 'gu' | 'bn' | 'ta' | 'te' | 'kn' | 'ml' | 'pa' | 'or' | 'as' | 'ur' | 'bho' | 'mai' | 'kok';

export const languageOptions: { code: Language; label: string; nativeName: string }[] = [
    { code: 'en', label: "English", nativeName: "English" },
    { code: 'hi', label: "Hindi", nativeName: "हिंदी" },
    { code: 'mr', label: "Marathi", nativeName: "मराठी" },
    { code: 'gu', label: "Gujarati", nativeName: "ગુજરાતી" },
    { code: 'bn', label: "Bengali", nativeName: "বাংলা" },
    { code: 'ta', label: "Tamil", nativeName: "தமிழ்" },
    { code: 'te', label: "Telugu", nativeName: "తెలుగు" },
    { code: 'kn', label: "Kannada", nativeName: "ಕನ್ನಡ" },
    { code: 'ml', label: "Malayalam", nativeName: "മലയാളം" },
    { code: 'pa', label: "Punjabi", nativeName: "ਪੰਜਾਬੀ" },
    { code: 'or', label: "Odia", nativeName: "ଓଡ଼ିଆ" },
    { code: 'as', label: "Assamese", nativeName: "অসমীয়া" },
    { code: 'ur', label: "Urdu", nativeName: "اردو" },
    { code: 'bho', label: "Bhojpuri", nativeName: "भोजपुरी" },
    { code: 'mai', label: "Maithili", nativeName: "मैथिली" },
    { code: 'kok', label: "Konkani", nativeName: "कोंकणी" },
];



import { en as commonEn } from './locales/en';
import { hi } from './locales/hi';
import { mr } from './locales/mr';
import { gu } from './locales/gu';
import { bn } from './locales/bn';
import { ta } from './locales/ta';
import { te } from './locales/te';
import { kn } from './locales/kn';
import { ml } from './locales/ml';
import { ur } from './locales/ur';

export const translations: Record<Language, typeof commonEn> = {
    en: commonEn,
    hi,
    mr,
    gu,
    bn,
    ta,
    te,
    kn,
    ml,
    ur,
    // Fallbacks for languages not auto-generated or supported by free API
    pa: commonEn, // Punjabi
    or: commonEn, // Odia
    as: commonEn, // Assamese
    bho: commonEn, // Bhojpuri
    mai: commonEn, // Maithili
    kok: commonEn // Konkani
};
