import { NextRequest, NextResponse } from "next/server";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { createClient } from "@supabase/supabase-js";

const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY || "");
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || "",
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
);

export async function POST(req: NextRequest) {
    try {
        const { userProfile } = await req.json();
        if (!userProfile) return NextResponse.json({ error: "User profile missing" }, { status: 400 });

        const { name, landSize, crops, caste, income, state } = userProfile;
        const landNum = parseFloat(landSize) || 0;
        const incomeNum = parseFloat(income) || 0;
        const casteVal = caste || "General";

        // ── Step 1: SQL pre-filter from Supabase ───────────────────
        let query = supabase
            .from("schemes")
            .select("id, name, description, ministry, type, state, category, benefit_type, benefit_value, eligibility, documents, application_url, tags, allowed_castes, crop_types, max_income, min_land, max_land")
            .eq("is_active", true)
            .or(`state.eq.All India,state.eq.${state || "All India"}`)
            .lte("min_land", landNum)
            .or(`max_land.gte.${landNum},max_land.eq.9999`)
            .or(`max_income.eq.0,max_income.gte.${incomeNum}`)
            .limit(60);

        const { data: candidateSchemes, error: dbError } = await query;

        if (dbError) {
            console.warn("Supabase query failed, falling back to static data:", dbError.message);
        }

        let schemePool = candidateSchemes || [];

        // Fallback: if Supabase has no data yet, use static schemes
        if (schemePool.length === 0) {
            const { SCHEMES } = await import("@/data/schemes");
            schemePool = SCHEMES as any[];
        }

        // Client-side caste filter (array overlap)
        const eligibleSchemes = schemePool.filter((s: any) => {
            if (!s.allowed_castes || s.allowed_castes.length === 0) return true;
            const codes = s.allowed_castes.map((c: string) => c.toLowerCase());
            return codes.includes("all") || codes.includes(casteVal.toLowerCase()) || codes.includes("general");
        });

        // ── Step 2: Gemini ranks top matches with reasons ──────────
        const schemeContext = JSON.stringify(eligibleSchemes.slice(0, 40).map((s: any) => ({
            id: s.id,
            name: s.name,
            eligibility: s.eligibility || [],
            category: s.category,
        })));

        const prompt = `You are an Indian Government Scheme Eligibility Officer.

FARMER PROFILE:
${JSON.stringify({ name, landSize, crops, caste, income, state }, null, 2)}

CANDIDATE SCHEMES (already pre-filtered for basic eligibility):
${schemeContext}

TASK: From the candidate schemes, return ONLY schemes where the farmer CLEARLY qualifies.
Return a JSON array where each item has EXACTLY:
{
  "schemeId": "the scheme id",
  "reason": "One friendly sentence explaining why they qualify",
  "confidence": number 0-100
}

Sort by confidence descending. Return max 15 schemes. OUTPUT JSON ONLY.`;

        const result = await model.generateContent(prompt);
        const text = result.response.text().replace(/```json/g, "").replace(/```/g, "").trim();
        const recommendations: any[] = JSON.parse(text);

        // ── Step 3: Merge full scheme details back ─────────────────
        const schemeMap = new Map(eligibleSchemes.map((s: any) => [s.id, s]));
        const enriched = recommendations
            .filter(r => schemeMap.has(r.schemeId))
            .map(r => ({
                ...schemeMap.get(r.schemeId),
                matchReason: r.reason,
                confidence: r.confidence,
            }));

        return NextResponse.json({ recommendations: enriched });

    } catch (error: any) {
        console.error("Recommend API error:", error);
        return NextResponse.json({ error: "AI processing failed" }, { status: 500 });
    }
}
