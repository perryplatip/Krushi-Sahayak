import emailjs from '@emailjs/browser';

const SERVICE_ID = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID!;
const TEMPLATE_ID = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID!;
const PUBLIC_KEY = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY!;

export const sendEmailOTP = async (email: string, otp: string, name: string) => {
    // Debug: log what keys we have (safe to log in dev)
    console.log("[EmailJS] Service:", SERVICE_ID, "| Template:", TEMPLATE_ID, "| Key:", PUBLIC_KEY ? "✅" : "❌ MISSING");

    try {
        const templateParams = {
            to_email: email,
            to_name: name,
            otp: otp,
            message: `Your verification code is ${otp}. Valid for 10 minutes.`,
            // Also send as 'email' in case the template uses that variable name
            email: email,
            name: name,
        };

        const response = await emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, {
            publicKey: PUBLIC_KEY,
        });

        console.log("[EmailJS] ✅ Sent! Status:", response.status, response.text);
        return { success: true };
    } catch (error: any) {
        // Log the full error object details
        console.error("[EmailJS] ❌ Failed:", {
            message: error?.message,
            status: error?.status,
            text: error?.text,
            name: error?.name,
        });
        return { success: false, error };
    }
};
