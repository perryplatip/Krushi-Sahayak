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
    const response = await fetch(`${supabaseUrl}/rest/v1/schemes?select=*&limit=1`, {
        headers: {
            'apikey': supabaseKey,
            'Authorization': `Bearer ${supabaseKey}`
        }
    });

    const json = await response.json();
    console.log("Supabase First Scheme:");
    console.log(JSON.stringify(json, null, 2));
}

run();
