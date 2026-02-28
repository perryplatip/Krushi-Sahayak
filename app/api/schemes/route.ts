import { NextResponse } from 'next/server';

export async function GET() {
    try {
        const response = await fetch(
            "https://api.myscheme.gov.in/search/v6/schemes?lang=en&q=%5B%5D&keyword=&sort=multiple_sort&from=0&size=1000",
            {
                headers: {
                    "User-Agent": "Mozilla/5.0",
                    "Origin": "https://www.myscheme.gov.in",
                    "Referer": "https://www.myscheme.gov.in/"
                },
                cache: "no-store"
            }
        );

        if (!response.ok) {
            console.error("External API returned:", response.status, response.statusText);
            return NextResponse.json({ error: "Failed to fetch top-level schemes" }, { status: 502 });
        }

        const data = await response.json();
        return NextResponse.json(data.hits || []);
    } catch (err) {
        console.error("Error connecting to myscheme API:", err);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
