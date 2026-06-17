import { NextRequest, NextResponse } from 'next/server';
import twilio from 'twilio';
import { createClient } from '@supabase/supabase-js';
import { fetchSchemesForBot } from '@/lib/supabase-schemes';

const accountSid = process.env.TWILIO_ACCOUNT_SID!;
const authToken = process.env.TWILIO_AUTH_TOKEN!;
const twilioNumber = process.env.TWILIO_WHATSAPP_NUMBER!;
const groqApiKey = process.env.GROQ_API_KEY!;

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

// ─── AI: Generate scheme recommendations via Groq ──────────────────────────
async function getSchemeRecommendations(
    profile: { age: string; farming_type: string; land_acres: string; state_name: string },
    schemes: Array<{ title: string; description: string; ministry: string; category: string; tags: string[]; state?: string }>
): Promise<string> {
    const schemeList = schemes
        .slice(0, 30) // Strictly limit to 30 to avoid Groq token limit errors
        .map(
            (s, i) =>
                `${i + 1}. [${s.title}] (${s.ministry}) – ${s.description.slice(0, 100)}... Tags: ${(s.tags || []).join(', ')}`
        )
        .join('\n');

    const systemPrompt = `You are KrushiBot, an expert assistant helping Indian farmers discover government schemes they are eligible for.
You will receive a farmer's profile (age, farming type, land size, state) and a list of available government schemes.
Your job is to find the TOP 3 most relevant schemes for that exact profile and explain WHY each is relevant.

Rules:
- Be warm, empathetic, and simple in language.
- Format your reply clearly for WhatsApp (use *bold* for scheme names, and numbered points).
- Keep the total reply under 1000 characters.
- Do NOT include any website URLs or links in your reply — a link will be added automatically.
- If no schemes match, apologize and suggest visiting the local Krishi Bhavan.`;

    const userPrompt = `Farmer Profile:
- Age: ${profile.age}
- Farming Type: ${profile.farming_type}
- Land Area: ${profile.land_acres} acres
- State: ${profile.state_name}

Available Government Schemes:
${schemeList}

Please recommend the top 3 most relevant schemes for this farmer.`;

    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${groqApiKey}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            model: 'llama-3.3-70b-versatile',
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userPrompt },
            ],
            max_tokens: 800,
            temperature: 0.5,
        }),
    });

    if (!response.ok) {
        const errorText = await response.text();
        console.error('[KrushiBot] Groq API failed:', errorText);
        throw new Error(`Groq API failed: ${errorText}`);
    }

    const data = await response.json();
    return data.choices?.[0]?.message?.content ?? 'Sorry, I could not generate recommendations right now.';
}

// ─── Send WhatsApp Reply via Twilio ────────────────────────────────────────
async function sendWhatsAppReply(to: string, body: string) {
    const client = twilio(accountSid, authToken);
    await client.messages.create({
        from: twilioNumber,
        to,
        body,
    });
}

// ─── Webhook Handler (State Machine) ────────────────────────────────────────
export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const incomingMsg = (formData.get('Body') as string)?.trim() ?? '';
        const from = formData.get('From') as string;

        if (!incomingMsg || !from) {
            return NextResponse.json({ error: 'Missing message or sender' }, { status: 400 });
        }

        const lowerMsg = incomingMsg.toLowerCase();

        // 1. Check if user wants to restart
        if (lowerMsg === 'hi' || lowerMsg === 'hello' || lowerMsg === 'restart' || lowerMsg === 'start') {
            await supabase.from('bot_sessions').upsert({
                phone: from,
                step: 'ask_age',
                age: null,
                farming_type: null,
                land_acres: null,
                state_name: null,
                updated_at: new Date().toISOString()
            });

            await sendWhatsAppReply(
                from,
                `🌾 *Welcome to KrushiBot!* 🌾\n\nI will help you find the best government schemes for your farm.\n\nTo get started, *what is your age?* (e.g., reply with "35")`
            );
            return NextResponse.json({ success: true });
        }

        // 2. Load conversation state
        const { data: sessionData } = await supabase
            .from('bot_sessions')
            .select('*')
            .eq('phone', from)
            .single();

        let session = sessionData;

        // If no session exists, start one automatically
        if (!session) {
            session = { phone: from, step: 'ask_age' };
            await supabase.from('bot_sessions').insert(session);
            await sendWhatsAppReply(from, `🌾 *Welcome to KrushiBot!*\n\nTo find the best schemes for you, *what is your age?* (e.g., "35")`);
            return NextResponse.json({ success: true });
        }

        // 3. Process message based on current step
        const step = session.step;

        if (step === 'ask_age') {
            await supabase.from('bot_sessions').update({ age: incomingMsg, step: 'ask_farming_type' }).eq('phone', from);
            await sendWhatsAppReply(from, `Great. *What type of farming do you do?* (e.g., "Organic", "Cotton", "Dairy", "Poultry")`);
        }
        else if (step === 'ask_farming_type') {
            await supabase.from('bot_sessions').update({ farming_type: incomingMsg, step: 'ask_land' }).eq('phone', from);
            await sendWhatsAppReply(from, `Understood. *How many acres of land do you own?* (e.g., "2", "0.5", "5")`);
        }
        else if (step === 'ask_land') {
            await supabase.from('bot_sessions').update({ land_acres: incomingMsg, step: 'ask_state' }).eq('phone', from);
            await sendWhatsAppReply(from, `Almost done! *Which State do you live in?* (e.g., "Maharashtra", "Punjab")`);
        }
        else if (step === 'ask_state') {
            // Save final step
            await supabase.from('bot_sessions').update({ state_name: incomingMsg, step: 'completed' }).eq('phone', from);

            // Build the profile
            const profile = {
                age: session.age!,
                farming_type: session.farming_type!,
                land_acres: session.land_acres!,
                state_name: incomingMsg
            };

            // MUST await this so it actually sends before we start the long Groq fetch
            await sendWhatsAppReply(from, `⏳ *Searching for schemes...*\n\nFinding the best schemes for a ${profile.age}-year-old ${profile.farming_type} farmer in ${profile.state_name} with ${profile.land_acres} acres...`);

            try {
                // Fetch and recommend
                const schemes = await fetchSchemesForBot();
                const recommendation = await getSchemeRecommendations(profile, schemes);

                // MUST await the final reply so NextJS doesn't kill the function early
                await sendWhatsAppReply(from, `🌱 *Krushi Sahayak – Scheme Recommendations*\n\n${recommendation}\n\n🔗 *Apply & explore all schemes on our website:*\nhttp://localhost:3000/find-schemes\n\n_(Reply "restart" to search again)_`);
            } catch (err) {
                console.error('[KrushiBot] Failed to get recommendations:', err);
                await sendWhatsAppReply(from, `❌ Sorry, our AI is currently taking too long to respond. Please try replying "restart" in a few minutes.`);
            }
        }
        else if (step === 'completed') {
            await sendWhatsAppReply(from, `You have already completed the profile. Reply with *"restart"* to search for schemes again with a new profile!`);
        }

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('[KrushiBot] Webhook error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

export async function GET() {
    return NextResponse.json({ status: 'KrushiBot Guided Webhook is live ✅' });
}
