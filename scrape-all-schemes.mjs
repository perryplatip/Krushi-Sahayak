import { webkit } from 'playwright';
import fs from 'fs';
import crypto from 'crypto';

const envContent = fs.readFileSync('.env.local', 'utf-8');
let supabaseUrl = '';
let supabaseKey = '';

envContent.split('\n').forEach(line => {
    if (line.startsWith('NEXT_PUBLIC_SUPABASE_URL=')) supabaseUrl = line.substring(25).trim();
    if (line.startsWith('NEXT_PUBLIC_SUPABASE_ANON_KEY=')) {
        supabaseKey = line.substring(30).trim();
        if (supabaseKey.startsWith("'") || supabaseKey.startsWith('"')) supabaseKey = supabaseKey.slice(1, -1);
    }
});

function standardizeScheme(raw) {
    const title = raw.schemeName || raw.basicDetails?.schemeName || "Unknown Scheme";
    const desc = raw.shortDescription || raw.basicDetails?.schemeShortContent || raw.basicDetails?.schemeDescription?.substring(0, 200) || "";
    const ministry = raw.nodalMinistryName || raw.ministry || raw.basicDetails?.schemeMinistry?.ministryName || "Government of India";
    const state = raw.state?.name || raw.basicDetails?.schemeNodalStateName || null;
    const type = state ? 'State' : 'Central';
    const category = 'State Welfare';

    let benefit_type = 'Cash';
    const tagsStr = JSON.stringify(raw.tags || []);
    if (tagsStr.toLowerCase().includes('in kind') || tagsStr.toLowerCase().includes('equipment')) benefit_type = 'In Kind';

    let min_age = raw.minAge || 0;
    let max_age = raw.maxAge || 150;

    return {
        id: crypto.randomUUID(),
        name: title,
        description: desc,
        ministry: ministry,
        type: type,
        state: state,
        category: category,
        benefit_type: benefit_type,
        gender: "All",
        min_age: min_age,
        max_age: max_age,
        caste: ["All"],
        residence: ["Both", "Rural", "Urban"],
        is_differently_abled: tagsStr.toLowerCase().includes('handicap') || desc.toLowerCase().includes('disable'),
        employment_status: ["All"],
        occupation: ["All"],
        is_active: true
    };
}

async function scrapeAllRealData() {
    console.log("Launching playwright to scrape Next.js Hydration State...");
    let browser;
    try {
        browser = await webkit.launch({ headless: false });
        const context = await browser.newContext({
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Version/17.0 Safari/537.36'
        });
        const page = await context.newPage();

        console.log("Navigating to myScheme Search Directory...");
        // Go to the main search page without category restrictions
        await page.goto('https://www.myscheme.gov.in/search', { waitUntil: 'load', timeout: 90000 });
        await page.waitForTimeout(5000);

        console.log("Extracting __NEXT_DATA__ hydration object directly from the DOM...");
        const nextData = await page.evaluate(() => {
            return window.__NEXT_DATA__ || {};
        });

        let hits = [];
        try {
            // Dive into the Next.js props structure to find the schemes
            // Structure varies, but usually: props.pageProps.initialState.schemes OR similar
            const props = nextData?.props?.pageProps || {};

            // Search deeply for anything resembling hits array
            const searchDeep = (obj, depth = 0) => {
                if (depth > 5 || !obj) return [];
                if (obj.hits && Array.isArray(obj.hits)) return obj.hits;
                if (obj.items && Array.isArray(obj.items) && obj.items[0]?.schemeName) return obj.items;
                if (obj.data && Array.isArray(obj.data) && obj.data[0]?.schemeName) return obj.data;

                for (const key in obj) {
                    if (typeof obj[key] === 'object' && obj[key] !== null) {
                        const res = searchDeep(obj[key], depth + 1);
                        if (res.length > 0) return res;
                    }
                }
                return [];
            };

            hits = searchDeep(nextData);

            // If NextData fails, try grabbing the text from the UI cards as a fallback
            if (hits.length === 0) {
                hits = await page.evaluate(() => {
                    const cards = document.querySelectorAll('div[class*="SchemeCard_"]'); // Approximation
                    let found = [];
                    for (const card of cards) {
                        found.push({
                            schemeName: card.querySelector('h2, h3')?.innerText || 'Unknown Scheme',
                            shortDescription: card.innerText?.substring(0, 100),
                            nodalMinistryName: 'Various Ministries'
                        });
                    }
                    return found;
                });
            }

        } catch (e) {
            console.error("Extraction error:", e);
        }

        const collectedSchemes = [];
        if (hits.length > 0) {
            console.log(`BINGO! Hydration State yielded ${hits.length} schemes.`);
            hits.forEach(hit => {
                if (!collectedSchemes.some(s => s.name === (hit.schemeName || hit.basicDetails?.schemeName || ""))) {
                    const parsed = standardizeScheme(hit);
                    if (parsed.name && parsed.name !== "Unknown Scheme") {
                        collectedSchemes.push(parsed);
                    }
                }
            });
        }

        console.log(`Intercepted a total of ${collectedSchemes.length} live government schemes!`);

        if (collectedSchemes.length > 0) {
            console.log("Uploading ALL scraped schemes to Supabase...");
            let successCount = 0;
            for (let i = 0; i < collectedSchemes.length; i += 50) {
                const chunk = collectedSchemes.slice(i, i + 50);
                const res = await fetch(`${supabaseUrl}/rest/v1/schemes`, {
                    method: 'POST',
                    headers: {
                        'apikey': supabaseKey,
                        'Authorization': `Bearer ${supabaseKey}`,
                        'Content-Type': 'application/json',
                        'Prefer': 'return=minimal'
                    },
                    body: JSON.stringify(chunk)
                });

                if (!res.ok) {
                    console.error("Failed to upload chunk:", await res.text());
                } else {
                    successCount += chunk.length;
                    console.log(`Uploaded ${successCount}/${collectedSchemes.length}...`);
                }
            }
            console.log("Supabase Data Push Complete!");
        }
    } catch (err) {
        console.error("Fatal exception during launch:", err);
    } finally {
        if (browser) await browser.close();
    }
}

scrapeAllRealData();
