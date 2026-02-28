import fs from 'fs';

const envContent = fs.readFileSync('.env.local', 'utf-8');
let supabaseUrl = '';
let supabaseKey = '';

envContent.split('\n').forEach(line => {
    if (line.startsWith('NEXT_PUBLIC_SUPABASE_URL=')) supabaseUrl = line.substring('NEXT_PUBLIC_SUPABASE_URL='.length).trim();
    if (line.startsWith('NEXT_PUBLIC_SUPABASE_ANON_KEY=')) {
        supabaseKey = line.substring('NEXT_PUBLIC_SUPABASE_ANON_KEY='.length).trim();
        if (supabaseKey.startsWith("'") || supabaseKey.startsWith('"')) supabaseKey = supabaseKey.slice(1, -1);
    }
});

async function run() {
    const response = await fetch(`${supabaseUrl}/rest/v1/schemes?select=*`, {
        headers: {
            'apikey': supabaseKey,
            'Authorization': `Bearer ${supabaseKey}`
        }
    });

    const schemes = await response.json();

    console.log("Columns:", Object.keys(schemes[0]));

    // Check if there is a 'category' or similar column
    if (schemes[0].category !== undefined) {
        console.log("Category values:", [...new Set(schemes.map(s => s.category))]);
    } else if (schemes[0].scheme_category !== undefined) {
        console.log("Scheme_Category values:", [...new Set(schemes.map(s => s.scheme_category))]);
    } else {
        // Look through tags
        const allTags = schemes.flatMap(s => {
            try { return typeof s.tags === 'string' ? JSON.parse(s.tags) : (s.tags || []); } catch { return [s.tags]; }
        }).filter(Boolean);
        console.log("Tags:", [...new Set(allTags)]);
    }
}

run();
