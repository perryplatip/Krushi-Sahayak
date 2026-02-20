const https = require('https');

// Use the key from the user's request (or env if set)
const API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "AIzaSyCAsBF_DtwmRerqpPuDtMj1sG8VnlZS-qA";
const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`;

console.log(`Testing API Key: ${API_KEY.substring(0, 10)}... (Length: ${API_KEY.length})`);

https.get(url, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        console.log(`HTTP Status Code: ${res.statusCode}`);
        if (res.statusCode === 200) {
            console.log("✅ Success! Key is valid.");
            try {
                const response = JSON.parse(data);
                const models = response.models || [];
                console.log(`Found ${models.length} models.`);
                const flash15 = models.find(m => m.name.includes('gemini-1.5-flash'));
                const pro = models.find(m => m.name.includes('gemini-pro'));
                const flash20 = models.find(m => m.name.includes('gemini-2.0-flash'));

                console.log('Gemini 1.5 Flash:', flash15 ? flash15.name : 'NOT FOUND');
                console.log('Gemini Pro:', pro ? pro.name : 'NOT FOUND');
                console.log('Gemini 2.0 Flash:', flash20 ? flash20.name : 'NOT FOUND');
            } catch (e) {
                console.log("Could not parse model list, but check passed.");
            }
        } else {
            console.error("❌ Authentication Failed.");
            console.error("Error Details:", data);
        }
    });
}).on('error', (e) => {
    console.error("Network Error:", e);
});
