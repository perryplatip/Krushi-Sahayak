import fs from 'fs';

async function testFetch() {
    const batchUrl = `https://api.myscheme.gov.in/search/v6/schemes?lang=en&q=%5B%5D&keyword=&sort=multiple_sort&from=0&size=1`;
    try {
        const res = await fetch(batchUrl, {
            headers: {
                "Accept": "application/json, text/plain, */*",
                "Origin": "https://www.myscheme.gov.in",
                "Referer": "https://www.myscheme.gov.in/",
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                "x-api-key": "tYTy5eEhlu9rFjyxuCr7ra7ACp4dv1RH8gWuHTDc"
            }
        });

        const json = await res.json();
        fs.writeFileSync('myscheme-sample.json', JSON.stringify(json, null, 2));
        console.log("Saved myscheme-sample.json");
    } catch (e) {
        console.error(e);
    }
}

testFetch();
