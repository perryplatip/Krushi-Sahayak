import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function run() {
    const query = `ALTER TABLE applications ADD COLUMN IF NOT EXISTS tx_hash TEXT;`;
    const { data, error } = await supabase.rpc('exec_sql', { sql_query: query });
    console.log(error || data || 'Column added successfully!')
}
run();
