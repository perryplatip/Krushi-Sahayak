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

function standardizeAgricultureScheme(raw) {
    const title = raw.basicDetails?.schemeName || "Unknown Agricultural Scheme";
    const desc = raw.basicDetails?.schemeShortTitle || raw.basicDetails?.schemeDescription?.substring(0, 200) || "";
    const ministry = raw.basicDetails?.schemeMinistry?.ministryName || "Ministry of Agriculture & Farmers Welfare";
    const state = raw.basicDetails?.schemeNodalStateName || null;
    const type = state ? 'State' : 'Central';
    const category = 'Agriculture,Rural & Environment';

    let benefit_type = 'Cash';
    const tagsStr = JSON.stringify(raw.tags || []);
    if (tagsStr.toLowerCase().includes('in kind') || tagsStr.toLowerCase().includes('equipment')) benefit_type = 'In Kind';

    let min_age = 18, max_age = 100;
    const occupations = ['All'];
    if (desc.toLowerCase().includes('dairy')) occupations.push('Dairy Farmer');
    else if (desc.toLowerCase().includes('labour')) occupations.push('Agriculture Labour');
    else occupations.push('Farmer');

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
        residence: ["Both", "Rural"],
        is_differently_abled: tagsStr.toLowerCase().includes('handicap') || desc.toLowerCase().includes('disable'),
        employment_status: ["Employed", "Self-Employed/ Entrepreneur"],
        occupation: occupations,
        is_active: true
    };
}

async function scrapeRealData() {
    console.log("Launching playwright webkit browser...");
    let browser;
    try {
        // Run completely stealthy
        browser = await webkit.launch({ headless: false }); // Open physical window to bypass extreme bot checks
        const context = await browser.newContext({
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Version/17.0 Safari/537.36'
        });
        const page = await context.newPage();

        const collectedSchemes = [];

        // Let's log exactly what URLs the website is trying to call so we know if they changed the search engine
        page.on('response', async response => {
            const url = response.url();

            // They moved to 'multi-search' recently
            if (url.includes('search') || url.includes('multi-search') || url.includes('/api/')) {
                const type = response.request().resourceType();
                if (type === 'fetch' || type === 'xhr') {
                    try {
                        const json = await response.json();

                        let hits = [];
                        if (json.results && Array.isArray(json.results) && json.results[0].hits) {
                            hits = json.results[0].hits;
                        } else if (json.hits && Array.isArray(json.hits)) {
                            hits = json.hits;
                        }

                        if (hits.length > 0) {
                            console.log(`BINGO! Intercepted ${hits.length} schemes from: ${url}`);
                            hits.forEach(hit => {
                                if (!collectedSchemes.some(s => s.name === (hit.basicDetails?.schemeName || ""))) {
                                    collectedSchemes.push(standardizeAgricultureScheme(hit));
                                }
                            });
                        }
                    } catch (e) {
                        // ignore html/text responses
                    }
                }
            }
        });

        console.log("Navigating to myScheme Home Page...");
        // Go home first to establish cookies
        await page.goto('https://www.myscheme.gov.in/', { waitUntil: 'load', timeout: 90000 });
        await page.waitForTimeout(2000);

        console.log("Opening Agriculture Section...");
        await page.goto('https://www.myscheme.gov.in/search?category=Agriculture%2CRural%20%26%20Environment', { waitUntil: 'networkidle', timeout: 90000 });

        console.log("Waiting for Hydration...");
        await page.waitForTimeout(4000);

        // Scroll down to potentially trigger infinite scroll APIs
        await page.evaluate(() => window.scrollBy(0, document.body.scrollHeight));
        await page.waitForTimeout(4000);
        await page.evaluate(() => window.scrollBy(0, document.body.scrollHeight));
        await page.waitForTimeout(4000);

        console.log(`Successfully intercepted ${collectedSchemes.length} raw agriculture schemes.`);

        if (collectedSchemes.length > 0) {
            console.log("Uploading scraped schemes to Supabase...");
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
            console.log("Scraping and Uploading Complete!");
        } else {
            console.log("No schemes intercepted. MyScheme is fully blocking automated requests or rendering server-side.");
        }
    } catch (err) {
        console.error("Fatal exception during launch:", err);
    } finally {
        if (browser) await browser.close();
    }
}

scrapeRealData();
