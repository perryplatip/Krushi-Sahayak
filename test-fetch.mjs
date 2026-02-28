const url = "https://api.myscheme.gov.in/search/v6/schemes?lang=en&q=%5B%5D&keyword=&sort=multiple_sort&from=0&size=1";

async function run() {
    const response = await fetch(url, {
        headers: {
            "User-Agent": "Mozilla/5.0",
            "Origin": "https://www.myscheme.gov.in",
            "Referer": "https://www.myscheme.gov.in/"
        },
        cache: "no-store"
    });

    const text = await response.text();
    console.log("Status:", response.status);
    try {
        const data = JSON.parse(text);
        console.log("Keys:", Object.keys(data));
        if (data.hits) {
            console.log("Hits type:", Array.isArray(data.hits) ? 'Array' : typeof data.hits);
            console.log("Hits keys:", Object.keys(data.hits));
            if (data.hits.items) {
                console.log("Item sample keys:", Object.keys(data.hits.items[0] || {}));
                console.log("Sample shortDescription:", data.hits.items[0].shortDescription);
                console.log("Sample schemeName:", data.hits.items[0].schemeName);
                console.log("Basic details:", JSON.stringify(data.hits.items[0].basicDetails, null, 2));
                console.log("Nodal ministry:", JSON.stringify(data.hits.items[0].nodalMinistryName, null, 2));
            }
        } else {
            console.log("Data snippet:", text.substring(0, 300));
        }
    } catch (e) {
        console.log("Parse error:", e);
        console.log("Raw:", text.substring(0, 300));
    }
}

run();
