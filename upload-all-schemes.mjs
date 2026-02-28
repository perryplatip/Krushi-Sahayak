import fs from 'fs';
import { createClient } from '@supabase/supabase-js';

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

const supabase = createClient(supabaseUrl, supabaseKey);

async function fetchAllSchemes() {
    console.log("Fetching all ~4600 schemes in batches of 100...");

    let allHits = [];

    for (let i = 0; i < 48; i++) {
        const offset = i * 100;
        console.log(`Fetching batch ${i + 1} (offset = ${offset})...`);

        const batchUrl = `https://api.myscheme.gov.in/search/v6/schemes?lang=en&q=%5B%5D&keyword=&sort=multiple_sort&from=${offset}&size=100`;

        try {
            const res = await fetch(batchUrl, {
                headers: {
                    "Accept": "application/json, text/plain, */*",
                    "Origin": "https://www.myscheme.gov.in",
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120.0.0.0",
                    "x-api-key": "tYTy5eEhlu9rFjyxuCr7ra7ACp4dv1RH8gWuHTDc"
                }
            });

            if (!res.ok) {
                console.error(`Error on batch ${i + 1}:`, res.status, await res.text());
                break;
            }

            const json = await res.json();

            let hits = [];
            if (json?.data?.hits?.items) hits = json.data.hits.items;
            else if (json?.hits?.items) hits = json.hits.items;
            else if (json?.hits?.data) hits = json.hits.data;
            else if (Array.isArray(json?.hits)) hits = json.hits;
            else if (Array.isArray(json)) hits = json;

            console.log(`Batch ${i + 1} yielded ${hits.length} schemes.`);
            if (hits.length === 0) break;

            allHits = allHits.concat(hits);

            await new Promise(r => setTimeout(r, 800)); // sleep to prevent generic rate limiting
        } catch (e) {
            console.error("Fetch exception:", e);
            break;
        }
    }

    console.log(`Successfully fetched ${allHits.length} schemes in total. Processing...`);

    await processAndUpload(allHits);
}

async function processAndUpload(hits) {
    if (hits.length === 0) {
        console.log("No hits to process.");
        return;
    }

    console.log(`Formatting schema for Supabase...`);
    const formatted = hits.map((rawItem, idx) => {
        const s = rawItem.fields || rawItem;

        let nameStr = s.schemeName || s.name || `Scheme ${idx}`;
        if (typeof nameStr === 'object') nameStr = nameStr.en || Object.values(nameStr)[0] || `Scheme ${idx}`;

        let descStr = s.briefDescription || s.schemeShortTitle || s.schemeDescription || "";
        if (typeof descStr === 'object') descStr = descStr.en || Object.values(descStr)[0] || "";



        let min_name = "Government of India";
        if (s.nodalMinistryName && typeof s.nodalMinistryName === 'object') min_name = s.nodalMinistryName.en || Object.values(s.nodalMinistryName)[0];
        else if (s.nodalMinistryName) min_name = s.nodalMinistryName;

        let stateStr = null;
        if (s.beneficiaryState && Array.isArray(s.beneficiaryState) && s.beneficiaryState[0] !== 'All') {
            stateStr = s.beneficiaryState[0];
        } else if (s.state?.name && typeof s.state.name === 'object') stateStr = s.state.name.en || Object.values(s.state.name)[0];

        const typeStr = s.level === 'State' || stateStr ? 'State' : 'Central';

        let tagsArr = [];
        if (s.tags && Array.isArray(s.tags)) {
            tagsArr = s.tags.map(t => {
                if (typeof t === 'string') return t;
                if (t.name && typeof t.name === 'object') return t.name.en || t.name;
                return JSON.stringify(t);
            });
        }

        return {
            id: `ext_${rawItem.id || s.schemeId || idx}`,
            name: nameStr,
            description: descStr,
            ministry: min_name,
            type: typeStr,
            state: stateStr,
            category: "Welfare & Governance",
            benefit_type: "Composite",
            gender: "All",
            min_age: 0,
            max_age: 120,
            caste: ["All"],
            residence: ["Both"],
            is_differently_abled: tagsArr.join(" ").toLowerCase().includes('disability'),
            employment_status: ["All"],
            occupation: ["All"],
            tags: tagsArr,
            is_active: true
        };
    });

    const uniqueFormatted = [];
    const idSet = new Set();
    for (const item of formatted) {
        if (!idSet.has(item.id)) {
            idSet.add(item.id);
            uniqueFormatted.push(item);
        }
    }

    console.log(`Uploading ${uniqueFormatted.length} unique formatted schemes to Supabase...`);

    const chunkSize = 500;
    for (let i = 0; i < uniqueFormatted.length; i += chunkSize) {
        const chunk = uniqueFormatted.slice(i, i + chunkSize);
        console.log(`Uploading chunk ${Math.floor(i / chunkSize) + 1} (${chunk.length} items)...`);

        const { error } = await supabase.from('schemes').upsert(chunk, { onConflict: 'id' });

        if (error) {
            console.error("Upload error on chunk:", error);
        } else {
            console.log(`Chunk ${Math.floor(i / chunkSize) + 1} successful!`);
        }
    }
    console.log("All done!");
}

fetchAllSchemes();
