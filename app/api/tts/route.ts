import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const text = searchParams.get('text');
    const lang = searchParams.get('lang') || 'en';

    if (!text) {
        return new NextResponse('Missing text parameter', { status: 400 });
    }

    try {
        const url = `https://translate.googleapis.com/translate_tts?client=gtx&ie=UTF-8&tl=${lang}&q=${encodeURIComponent(text)}`;

        // Fetch the audio buffer from Google 
        // Providing a User-Agent helps prevent 403 Forbidden blocks
        const response = await fetch(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Referer': 'https://translate.google.com/'
            }
        });

        if (!response.ok) {
            console.error(`Google TTS API failed with status ${response.status}`);
            return new NextResponse('Upstream TTS Error', { status: 502 });
        }

        const arrayBuffer = await response.arrayBuffer();

        // Stream the MP3 buffer securely down to the client <Audio> tag
        return new NextResponse(arrayBuffer, {
            headers: {
                'Content-Type': 'audio/mpeg',
                'Cache-Control': 'public, max-age=86400',
                'Access-Control-Allow-Origin': '*'
            },
        });
    } catch (error) {
        console.error('TTS Proxy Execution Error:', error);
        return new NextResponse('Internal Server Error', { status: 500 });
    }
}
