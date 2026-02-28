import { webkit } from 'playwright';
import fs from 'fs';

async function captureHeaders() {
    console.log("Launching playwright to intercept organic API requests...");
    let browser;
    try {
        browser = await webkit.launch({ headless: false });
        const context = await browser.newContext({
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        });
        const page = await context.newPage();

        let interceptedHeaders = null;

        page.on('request', request => {
            if (request.url().includes('api.myscheme.gov.in/search/v6/schemes')) {
                console.log("Intercepted scheme API request!");
                interceptedHeaders = request.headers();
                fs.writeFileSync('myscheme-headers.json', JSON.stringify(interceptedHeaders, null, 2));
            }
        });

        console.log("Navigating to site...");
        await page.goto('https://www.myscheme.gov.in/search', { waitUntil: 'networkidle', timeout: 60000 });

        await page.waitForTimeout(5000);

        if (interceptedHeaders) {
            console.log("Headers successfully captured!");
        } else {
            console.log("No API request was caught. Printing page HTML to see if we got blocked...");
            // maybe it didn't trigger search
            // try to click a filter or type something
        }

    } catch (err) {
        console.error("Fatal exception:", err);
    } finally {
        if (browser) await browser.close();
    }
}

captureHeaders();
