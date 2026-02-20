// @ts-ignore
import translate from 'translate-google';
import * as fs from 'fs';
import * as path from 'path';

// Inline en object to avoid TS import issues in script
const en = {
    nav: { brand: "Krishi Sahayak", checkEligibility: "Check Eligibility", login: "Login" },
    hero: { badge: "🚀 AI-Powered Government Schemes", title: "Find the Right Scheme \n for Your Farm.", subtitle: "Discover subsidies, loans, and insurance tailored to your crops and land. No paperwork, just instant eligibility checks.", ctaPrimary: "Check Eligibility Free", ctaSecondary: "View All Schemes" },
    stats: { activeSchemes: "Active Schemes", farmersBenefited: "Farmers Benefited", fundsAllocated: "Funds Allocated" },
    categories: { title: "Explore by Category", subtitle: "Browse schemes tailored to your specific farming needs.", income: "Income Support", insurance: "Crop Insurance", irrigation: "Irrigation", seeds: "Seeds & Fert.", loans: "Loans & Credit", livestock: "Livestock" },
    popular: { title: "Popular Schemes", subtitle: "Explore high-impact schemes that are transforming agriculture across the country.", viewDetails: "View Details", benefit: "Benefit" },
    testimonials: { title: "Farmer Success Stories", subtitle: "Real stories from farmers who transformed their lives with our support." },
    ctaFooter: { title: "Ready to find your scheme?", subtitle: "Join 50,000+ farmers getting instant benefits today.", button: "Check Eligibility Now" },
    schemesPage: { title: "Government Schemes Directory", searchPlaceholder: "Search by name, crop, or benefit...", showing: "Showing", schemes: "schemes", noSchemes: "No schemes found matching", clearSearch: "Clear search", benefit: "Benefit", deadline: "Deadline" }
};


// Define target languages (Google Translate codes)
const TARGET_LANGUAGES = [
    'hi', 'mr', 'gu', 'bn', 'ta', 'te', 'kn', 'ml', 'pa', 'or', 'ur'
    // removed: 'as', 'bho', 'mai', 'kok' (might be unsupported or require different codes)
];

// Helper to delay execution (avoid rate limits)
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

async function main() {
    console.log("🚀 Starting Auto-Translation...");
    console.log(`CWD: ${process.cwd()}`);

    for (const lang of TARGET_LANGUAGES) {
        console.log(`\nTyping to translate to: ${lang}...`);

        try {
            // Translate the entire object structure
            const res = await translate(en, { to: lang });

            if (!res) {
                console.error(`❌ Received empty response for ${lang}`);
                continue;
            }

            // Construct file content
            const fileContent = `export const ${lang} = ${JSON.stringify(res, null, 4)};`;

            // Write to file using process.cwd() to be safe
            // Assuming running from root: contexts/locales/[lang].ts
            const outputPath = path.join(process.cwd(), 'contexts', 'locales', `${lang}.ts`);

            fs.writeFileSync(outputPath, fileContent);

            console.log(`✅ Generated: ${outputPath} (Size: ${fileContent.length})`);

            // Wait a bit to be nice to the API
            await delay(1000);

        } catch (error) {
            console.error(`❌ Failed to translate ${lang}:`, error);
        }
    }

    console.log("\n✨ Translation Process Completed!");
}

main();
