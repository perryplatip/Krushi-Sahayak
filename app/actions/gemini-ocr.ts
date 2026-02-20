'use server';

import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY as string);

export async function extractAadhaarData(formData: FormData) {
    try {
        const file = formData.get("file") as File;
        if (!file) {
            throw new Error("No file uploaded");
        }

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const base64Image = buffer.toString("base64");

        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const prompt = `
      Analyze this Aadhaar card image and extract the following details in strict JSON format.
      If a field is not visible or unclear, use null.
      
      Output JSON Format:
      {
        "name": "Full Name (In Title Case, e.g. Shravan Ghadge)",
        "aadhaar_number": "XXXX XXXX XXXX",
        "dob": "DD/MM/YYYY or YYYY",
        "gender": "Male/Female/Other",
        "address": "Full Address String",
        "district": "City or District Name",
        "pincode": "6 digit pincode"
      }

      Do not include markdown code blocks. Just return the raw JSON string.
    `;

        const result = await model.generateContent([
            prompt,
            {
                inlineData: {
                    data: base64Image,
                    mimeType: file.type,
                },
            },
        ]);

        const response = await result.response;
        const text = response.text();

        // Clean code blocks if present
        const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();

        return JSON.parse(cleanedText);

    } catch (error: any) {
        console.error("Gemini OCR Error:", error);
        // Return specific error message for debugging
        return { error: error.message || "Failed to extract data using AI." };
    }
}
