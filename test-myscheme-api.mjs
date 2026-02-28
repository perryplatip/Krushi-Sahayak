import https from 'https';

const url = "https://api.myscheme.gov.in/search/v6/schemes?lang=en&q=%5B%5D&keyword=&sort=multiple_sort&from=0&size=1";

https.get(url, {
    headers: {
        "User-Agent": "Mozilla/5.0",
        "Origin": "https://www.myscheme.gov.in",
        "Referer": "https://www.myscheme.gov.in/"
    }
}, (res) => {
    let data = '';
    res.on('data', chunk => data += chunk);
    res.on('end', () => {
        try {
            const parsed = JSON.parse(data);
            console.log("Top-level keys:", Object.keys(parsed));
            if (parsed.hits) {
                console.log("Hits type:", Array.isArray(parsed.hits) ? 'Array' : typeof parsed.hits);
                console.log("Sample hit:", JSON.stringify(parsed.hits[0], null, 2));
            } else {
                console.log("Full response:", JSON.stringify(parsed).substring(0, 500) + '...');
            }
        } catch (e) {
            console.log("Parse Error:", e.message);
            console.log("Raw Data snippet:", data.substring(0, 200));
        }
    });
}).on("error", (err) => {
    console.log("Error: " + err.message);
});
