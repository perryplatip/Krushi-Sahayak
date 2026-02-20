import { GoogleGenerativeAI } from "@google/generative-ai";
import fs from "fs";
import path from "path";

// Load .env.local manually since ts-node doesn't do it automatically
const envPath = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
    const envConfig = fs.readFileSync(envPath, "utf-8");
    envConfig.split("\n").forEach(line => {
        const [key, value] = line.split("=");
        if (key && value) {
            process.env[key.trim()] = value.trim();
        }
    });
}

const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
if (!apiKey) {
    console.error("Please set NEXT_PUBLIC_GEMINI_API_KEY environment variable.");
    process.exit(1);
}

const genAI = new GoogleGenerativeAI(apiKey);

async function generateWithFallback(prompt: string) {
    const models = ["gemini-2.0-flash", "gemini-pro-latest", "gemini-2.5-flash", "gemini-1.5-pro-latest"];

    // 1. Try SDK
    for (const modelName of models) {
        console.log(`Trying SDK with model: ${modelName}...`);
        try {
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent(prompt);
            return result;
        } catch (error: any) {
            console.warn(`SDK Model ${modelName} failed: ${error.status || error.message}`);
        }
    }

    // 2. Try Raw Fetch (REST API) as last resort
    console.log("SDK failed, trying raw REST API with gemini-pro...");
    try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${apiKey}`;
        const response = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                contents: [{ parts: [{ text: prompt }] }]
            })
        });

        if (!response.ok) {
            throw new Error(`REST API Error: ${response.status} ${response.statusText} - ${await response.text()}`);
        }

        const data = await response.json();
        const text = data.candidates[0].content.parts[0].text;

        // Mock the SDK result structure
        return {
            response: {
                text: () => text
            }
        };

    } catch (error) {
        console.error("REST API failed:", error);
        throw error;
    }
}

async function fetchSchemes() {
    const prompt = `
    Generate a JSON list of 20 popular Government Schemes in India for farmers.
    For each scheme, provide:
    - id: unique string (e.g., "pm-kisan")
    - name: string (Scheme Name)
    - description: string (Short summary)
    - type: string ("Central" or "State")
    - state: string (e.g., "Maharashtra" or "All India")
    - category: string (e.g., "Financial", "Insurance", "Irrigation", "Seeds", "Equipment")
    - benefitValue: string (e.g., "₹6000/year")
    - eligibility: array of strings (e.g., ["Small farmer", "Land < 2 hectares"])
    - documents: array of strings (e.g., ["Aadhaar", "Land Records"])
    
    Output ONLY valid JSON. Do not include markdown formatting.
    `;

    console.log("Asking Gemini to generate schemes...");
    try {
        const result: any = await generateWithFallback(prompt);
        if (!result) throw new Error("No result from AI");

        let text = "";
        if (typeof result.response.text === 'function') {
            text = result.response.text();
        } else {
            text = result.response.text;
        }

        // Clean markdown code blocks if present
        const jsonStr = text.replace(/```json/g, "").replace(/```/g, "").trim();
        const schemes = JSON.parse(jsonStr);

        console.log(`Generated ${schemes.length} schemes.`);

        const outputPath = path.join(process.cwd(), "data/schemes.ts");
        const fileContent = `export const SCHEMES = ${JSON.stringify(schemes, null, 4)};\n\nexport const MOCK_SCHEMES = SCHEMES;`;

        fs.writeFileSync(outputPath, fileContent);
        console.log(`Saved schemes to ${outputPath}`);
    } catch (error: any) {
        console.error("Error fetching schemes:", error);
        if (error.response && typeof error.response.text === 'function') {
            try {
                console.error("Error Response:", await error.response.text());
            } catch (e) { }
        }
    }
}

fetchSchemes();
