async function run() {
    try {
        const res = await fetch('http://localhost:3000/api/schemes');
        const text = await res.text();
        console.log("Status:", res.status);
        try {
            const data = JSON.parse(text);
            console.log("Is Array?", Array.isArray(data));
            console.log("Length:", Array.isArray(data) ? data.length : "Not array");
            if (Array.isArray(data) && data.length > 0) {
                console.log("First item sample:", JSON.stringify(data[0]).substring(0, 200));
            } else {
                console.log("Data snippet:", text.substring(0, 300));
            }
        } catch (e) {
            console.log("Parse error:", e);
            console.log("Snippet:", text.substring(0, 300));
        }
    } catch (e) {
        console.log("Fetch error:", e);
    }
}
run();
