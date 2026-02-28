import fs from 'fs';
import * as cheerio from 'cheerio';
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

function parseHTMLDump() {
    console.log("Parsing HTML with cheerio...");
    const html = fs.readFileSync('myscheme.html', 'utf-8');
    const $ = cheerio.load(html);

    const collectedSchemes = [];

    // Find all scheme cards
    $('[role="article"]').each((i, el) => {
        const title = $(el).find('h2 a span').first().text().trim() || "Unknown Scheme";
        const ministry = $(el).find('h2[aria-label^="Filter by"]').first().text().trim() || "Government of India";
        const description = $(el).find('span[aria-label^="Brief description:"]').text().trim() || "No description provided.";

        let tagsStr = "";
        $(el).find('div[role="button"][aria-label^="Filter by tag:"]').each((j, tagEl) => {
            tagsStr += $(tagEl).text().trim() + " ";
        });

        const state = null;
        const type = state ? 'State' : 'Central';
        const category = 'Welfare & Governance';

        let benefit_type = 'Cash';
        if (tagsStr.toLowerCase().includes('in kind') || tagsStr.toLowerCase().includes('equipment')) benefit_type = 'In Kind';

        if (title && title !== "Unknown Scheme") {
            collectedSchemes.push({
                id: crypto.randomUUID(),
                name: title,
                description: description,
                ministry: ministry,
                type: type,
                state: state,
                category: category,
                benefit_type: benefit_type,
                gender: "All",
                min_age: 0,
                max_age: 120,
                caste: ["All"],
                residence: ["Both", "Rural", "Urban"],
                is_differently_abled: tagsStr.toLowerCase().includes('disability') || description.toLowerCase().includes('disable'),
                employment_status: ["All"],
                occupation: ["All"],
                is_active: true
            });
        }
    });

    return collectedSchemes;
}

async function uploadToSupabase(schemes) {
    if (schemes.length === 0) {
        console.log("No schemes to upload.");
        return;
    }
    console.log(`Uploading ${schemes.length} schemes to Supabase...`);
    const res = await fetch(`${supabaseUrl}/rest/v1/schemes`, {
        method: 'POST',
        headers: {
            'apikey': supabaseKey,
            'Authorization': `Bearer ${supabaseKey}`,
            'Content-Type': 'application/json',
            'Prefer': 'return=minimal'
        },
        body: JSON.stringify(schemes)
    });

    if (!res.ok) {
        console.error("Failed to upload:", await res.text());
    } else {
        console.log("Upload Complete!");
    }
}

const schemes = parseHTMLDump();
uploadToSupabase(schemes);
