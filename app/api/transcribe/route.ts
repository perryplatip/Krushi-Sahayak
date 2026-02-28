import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const formData = await req.formData();
        const file = formData.get('file') as Blob;

        if (!file) {
            return NextResponse.json(
                { error: 'No audio file provided' },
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

        // Forward the audio directly to Groq's OpenAI-compatible endpoint
        const groqFormData = new FormData();
        groqFormData.append('file', file, 'audio.webm');
        groqFormData.append('model', 'whisper-large-v3');

        // Optional parameters for Whisper Translation (translates any language to English)
        groqFormData.append('temperature', '0.0');

        const response = await fetch('https://api.groq.com/openai/v1/audio/translations', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${groqApiKey}`,
            },
            body: groqFormData,
        });

        if (!response.ok) {
            const errorData = await response.text();
            console.error('Groq API Error:', errorData);
            return NextResponse.json(
                { error: 'Failed to transcribe audio' },
                { status: response.status }
            );
        }

        const data = await response.json();

        return NextResponse.json({ text: data.text });
    } catch (error) {
        console.error('Transcription Error:', error);
        return NextResponse.json(
            { error: 'An unexpected error occurred during transcription' },
            { status: 500 }
        );
    }
}
