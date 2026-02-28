import { webkit } from 'playwright';
import fs from 'fs';

async function fetchHTML() {
    console.log("Launching playwright to dump HTML...");
    let browser;
    try {
        browser = await webkit.launch({ headless: false });
        const context = await browser.newContext({
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Version/17.0 Safari/537.36'
        });
        const page = await context.newPage();

        await page.goto('https://www.myscheme.gov.in/search', { waitUntil: 'networkidle', timeout: 90000 });
        await page.waitForTimeout(5000);

        const html = await page.content();
        fs.writeFileSync('myscheme.html', html);
        console.log("HTML successfully dumped to myscheme.html");

    } catch (err) {
        console.error("Fatal exception:", err);
    } finally {
        if (browser) await browser.close();
    }
}

fetchHTML();
