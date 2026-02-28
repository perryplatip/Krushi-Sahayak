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

async function testLimit() {
    console.log("Fetching with .limit(5000)...");
    const { data, error } = await supabase.from('schemes').select('id').limit(5000);
    if (error) {
        console.error("Error:", error);
    } else {
        console.log("Count with limit:", data.length);
    }
}

testLimit();
