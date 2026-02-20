// @ts-ignore
import translate from 'translate-google';
import * as fs from 'fs';
import * as path from 'path';

// Inline schemes data to avoid TS import issues
const MOCK_SCHEMES = [
    {
        id: "pm-kisan",
        name: "PM-KISAN Samman Nidhi",
        benefitType: "Cash Transfer",
        benefitValue: "₹6,000 / year",
        ministry: "Ministry of Agriculture",
        description: "Financial support of ₹6,000 per year in three equal installments to all land-holding farmer families.",
        matchReason: "Land < 2 hectares"
    },
    {
        id: "mahadbt-seeds",
        name: "MahaDBT Seeds Subsidy",
        benefitType: "Subsidy",
        benefitValue: "50% Off Seeds",
        ministry: "Govt of Maharashtra",
        description: "Subsidy on purchase of certified seeds for Oilseeds and Pulses.",
        matchReason: "Grew Wheat in last season"
    },
    {
        id: "drip-irrigation",
        name: "PM Krishi Sinchayee (Drip)",
        benefitType: "Equipment",
        benefitValue: "80% Subsidy",
        ministry: "Central Govt",
        description: "Subsidy for installing drip irrigation systems to save water.",
        matchReason: "Recommended for Onion crops"
    },
    {
        id: "tractor-subsidy",
        name: "SMAM Tractor Subsidy",
        benefitType: "Subsidy",
        benefitValue: "₹1.25 Lakh Off",
        ministry: "Ministry of Agriculture",
        description: "Financial assistance for purchasing tractors and farm machinery to promote mechanization.",
        matchReason: "General Scheme"
    },
    {
        id: "kcc-loan",
        name: "Kisan Credit Card (KCC)",
        benefitType: "Loan",
        benefitValue: "Low Interest (4%)",
        ministry: "Ministry of Finance",
        description: "Short-term credit for farmers to meet cultivation expenses at subsidized interest rates.",
        matchReason: "Universal Eligibility"
    },
    {
        id: "soil-health",
        name: "Soil Health Card Scheme",
        benefitType: "Service",
        benefitValue: "Free Soil Test",
        ministry: "Ministry of Agriculture",
        description: "Get soil tested for nutrients and receive recommendations for fertilizers.",
        matchReason: "Universal Eligibility"
    },
    {
        id: "livestock-insurance",
        name: "Livestock Insurance Scheme",
        benefitType: "Insurance",
        benefitValue: "Risk Cover",
        ministry: "Dept of Animal Husbandry",
        description: "Insurance cover for cattle and buffaloes against death due to diseases or accidents.",
        matchReason: "State Scheme"
    },
    {
        id: "enam-trade",
        name: "e-NAM Trading Support",
        benefitType: "Market",
        benefitValue: "Better Prices",
        ministry: "Ministry of Agriculture",
        description: "Online trading platform for agricultural commodities to ensure better price discovery.",
        matchReason: "Universal Eligibility"
    },
    {
        id: "fasal-bima",
        name: "PM Fasal Bima Yojana",
        benefitType: "Insurance",
        benefitValue: "Crop Loss Cover",
        ministry: "Ministry of Agriculture",
        description: "Comprehensive crop insurance scheme to cover yield losses due to non-preventable risks.",
        matchReason: "Recommended for all"
    },
    {
        id: "magel-tyala-shettale",
        name: "Magel Tyala Shettale",
        benefitType: "Subsidy",
        benefitValue: "₹50,000 Subsidy",
        ministry: "Govt of Maharashtra",
        description: "Subsidy for construction of farm ponds to ensure water availability during dry spells.",
        matchReason: "State Water Scheme"
    },
    {
        id: "midh-horticulture",
        name: "MIDH Horticulture Mission",
        benefitType: "Subsidy",
        benefitValue: "40% Subsidy",
        ministry: "Ministry of Agriculture",
        description: "Support for holistic growth of horticulture sector ensuring forward and backward linkages.",
        matchReason: "High Value Crops"
    },
    {
        id: "pm-kusum",
        name: "PM-KUSUM Solar Pump",
        benefitType: "Equipment",
        benefitValue: "90% Subsidy",
        ministry: "Ministry of New & Renewable Energy",
        description: "Subsidy for standalone solar pumps for irrigation in off-grid areas.",
        matchReason: "Energy Independence"
    },
    {
        id: "fisheries-yojana",
        name: "PM Matsya Sampada Yojana",
        benefitType: "Support",
        benefitValue: "60% Subsidy",
        ministry: "Dept of Fisheries",
        description: "Scheme to bring about Blue Revolution through sustainable development of fisheries.",
        matchReason: "Allied Sector"
    },
    {
        id: "paramparagat-krishi",
        name: "Paramparagat Krishi Vikas",
        benefitType: "Subsidy",
        benefitValue: "₹50,000 / ha",
        ministry: "Ministry of Agriculture",
        description: "Promotion of organic farming through cluster approach and PGS certification.",
        matchReason: "Sustainable Farming"
    },
    {
        id: "gobardhan",
        name: "Gobardhan Yojana",
        benefitType: "Sanitation",
        benefitValue: "Waste to Wealth",
        ministry: "Ministry of Jal Shakti",
        description: "Galvanizing Organic Bio-Agro Resources Dhan for managing biodegradable waste.",
        matchReason: "Waste Management"
    },
    {
        id: "bhausaheb-falbag",
        name: "Bhausaheb Fundkar Falbag",
        benefitType: "Subsidy",
        benefitValue: "100% Subsidy",
        ministry: "Govt of Maharashtra",
        description: "Plantation scheme for fruit bearing trees on barren land.",
        matchReason: "State Horticulture"
    },
    {
        id: "poultry-venture",
        name: "Poultry Venture Capital Fund",
        benefitType: "Loan",
        benefitValue: "Interest Free Loan",
        ministry: "Dept of Animal Husbandry",
        description: "Encouraging entrepreneurship in poultry sector with back-ended capital subsidy.",
        matchReason: "Agri-Business"
    },
    {
        id: "gramin-bhandaran",
        name: "Gramin Bhandaran Yojana",
        benefitType: "Infra",
        benefitValue: "25% Subsidy",
        ministry: "Ministry of Agriculture",
        description: "Creation of scientific storage capacity in rural areas to prevent distress sale.",
        matchReason: "Post Harvest"
    },
    {
        id: "agri-clinic",
        name: "Agri-Clinics & Business Centers",
        benefitType: "Support",
        benefitValue: "Training & Loan",
        ministry: "Ministry of Agriculture",
        description: "Supplmenting public extension by supporting agriculture graduates to set up agriventures.",
        matchReason: "Youth Scheme"
    },
    {
        id: "beekeeping-mission",
        name: "National Beekeeping Mission",
        benefitType: "Subsidy",
        benefitValue: "Tools Support",
        ministry: "Ministry of Agriculture",
        description: "Promoting sweet revolution through scientific beekeeping.",
        matchReason: "Allied Activity"
    }
];

// Define target languages (Google Translate codes)
const TARGET_LANGUAGES = [
    'hi', 'mr', 'gu', 'bn', 'ta', 'te', 'kn', 'ml', 'pa', 'or', 'ur'
];

// Helper to delay execution (avoid rate limits)
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Helper to read existing translations if file exists
function readExistingTranslations(filePath: string): any {
    if (fs.existsSync(filePath)) {
        // This is a rough way to read TS file value, in a real env better use a proper parser or JSON
        // But for this script we will start fresh to ensure consistency
        return {};
    }
    return {};
}

async function main() {
    console.log("🚀 Starting Scheme Data Translation...");
    console.log(`CWD: ${process.cwd()}`);

    const allTranslations: Record<string, any> = {};

    for (const scheme of MOCK_SCHEMES) {
        allTranslations[scheme.id] = {};

        console.log(`\nProcessing Scheme: ${scheme.name} (${scheme.id})`);

        for (const lang of TARGET_LANGUAGES) {
            process.stdout.write(`  -> ${lang} `);

            try {
                // Prepare object to translate
                const toTranslate = {
                    name: scheme.name,
                    description: scheme.description,
                    benefitValue: scheme.benefitValue,
                    benefitType: scheme.benefitType,
                    ministry: scheme.ministry,
                    matchReason: scheme.matchReason
                };

                const res = await translate(toTranslate, { to: lang });

                if (res) {
                    allTranslations[scheme.id][lang] = res;
                    process.stdout.write(`✅ `);
                } else {
                    process.stdout.write(`❌ (empty) `);
                }

                // Small delay between languages
                await delay(500);

            } catch (error) {
                process.stdout.write(`❌ (error) `);
            }
        }
        // Delay between schemes
        await delay(1000);
    }

    // Construct file content
    const fileContent = `
import { Language } from "@/contexts/translations";

interface SchemeTranslation {
    name?: string;
    description?: string;
    benefitValue?: string;
    benefitType?: string;
    ministry?: string;
    matchReason?: string;
}

export const SCHEME_TRANSLATIONS: Record<string, Partial<Record<Language, SchemeTranslation>>> = ${JSON.stringify(allTranslations, null, 4)};
`;

    // Write to file
    const outputPath = path.join(process.cwd(), 'data', 'scheme-translations.ts');
    fs.writeFileSync(outputPath, fileContent);

    console.log(`\n\n✨ Scheme Translation Completed! Saved to: ${outputPath}`);
}

main();
