import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
    console.log("Creating `farmer_profiles` table...");
    const query = `CREATE TABLE IF NOT EXISTS farmer_profiles (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        farmer_id UUID REFERENCES farmers(id) ON DELETE CASCADE,
        profile_name VARCHAR(100) NOT NULL,
        preferences JSONB NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );`;

    const { data, error } = await supabase.rpc('exec_sql', { sql_query: query });

    if (error) {
        return NextResponse.json({ success: false, error }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: "Table created successfully.", data });
}
