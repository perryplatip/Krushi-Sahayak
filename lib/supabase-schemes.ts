import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export type SchemeForBot = {
    id: string;
    title: string;
    ministry: string;
    description: string;
    category: string;
    tags: string[];
    state?: string;
};

/**
 * Fetch a list of schemes from Supabase for the WhatsApp bot.
 * Returns up to 100 schemes with relevant fields.
 */
export async function fetchSchemesForBot(): Promise<SchemeForBot[]> {
    const { data, error } = await supabase
        .from('schemes')
        .select('id, title, ministry, description, category, tags, state')
        .limit(100);

    if (error) {
        console.error('[supabase-schemes] Error fetching schemes:', error.message);
        return [];
    }

    return (data ?? []) as SchemeForBot[];
}
