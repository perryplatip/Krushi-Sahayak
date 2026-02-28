import { NextResponse } from 'next/server';

const SYSTEM_PROMPT = `
You are a highly deterministic extraction parser for a government agriculture scheme application.
Your ONLY job is to extract structured parameters from spoken transcripts.

CRITICAL RULES:
1. ONLY extract a field if the user explicitly states it. DO NOT guess, DO NOT assume, and DO NOT hallucinate default values.
2. If the transcript is ambiguous, very short (e.g., "you", "hello", "test"), or contains no obvious demographic data, you MUST return an empty JSON object: {}
3. "gender": "Male", "Female", or "Transgender". (DO NOT default to Male unless they say they are a man/boy/male).
4. "age": Extract as a number.
5. "state": The Indian state they live in.
6. "residence": "Urban" or "Rural". (Words like 'village' or 'farm' = Rural).
7. "land": A number in acres.
8. "farmingType": "Crop", "Livestock", "Horticulture", "Fisheries", or "Mixed".
9. "caste": "General", "OBC", "SC", or "ST".
10. "disability": "Yes" or "No".

Return ONLY a valid JSON object. No markdown, no explanations. 
If no data is found, return exactly: {}
`;

export async function POST(req: Request) {
    try {
        const { text } = await req.json();

        if (!text || typeof text !== 'string') {
            return NextResponse.json(
                { error: 'No transcript text provided' },
                { status: 400 }
            );
        }

        const groqApiKey = process.env.GROQ_API_KEY;
        if (!groqApiKey) {
            return NextResponse.json(
                { error: 'GROQ_API_KEY is not set' },
                { status: 500 }
            );
        }

        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${groqApiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'llama-3.3-70b-versatile',
                messages: [
                    { role: 'system', content: SYSTEM_PROMPT },
                    { role: 'user', content: `Transcript: "${text}"` }
                ],
                temperature: 0.1, // Keep it low for structural determinism
                response_format: { type: "json_object" }
            }),
        });

        if (!response.ok) {
            const errorData = await response.text();
            console.error('Groq LLM Extract Error:', errorData);
            return NextResponse.json(
                { error: 'Failed to extract entities' },
                { status: response.status }
            );
        }

        const data = await response.json();
        const jsonContent = data.choices[0]?.message?.content;

        let extractedData = {};
        if (jsonContent) {
            try {
                // The model is instructed to return only JSON, but we parse it safely
                extractedData = JSON.parse(jsonContent);
                console.log("Extracted Data:", extractedData);
            } catch (parseError) {
                console.error("Failed to parse LLM JSON response:", jsonContent);
            }
        }

        return NextResponse.json({ extracted: extractedData });
    } catch (error) {
        console.error('Extraction Route Error:', error);
        return NextResponse.json(
            { error: 'An unexpected error occurred during extraction' },
            { status: 500 }
        );
    }
}
