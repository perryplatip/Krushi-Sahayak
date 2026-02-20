"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { clearOfflineData } from "@/services/offlineStorage";

export default function StartProfile() {
    const router = useRouter();

    useEffect(() => {
        // Clear previous session for fresh "Check Eligibility"
        const resetSession = async () => {
            await clearOfflineData(); // Ensure we don't show old data
            router.replace("/onboarding/profile");
        };
        resetSession();
    }, []);

    return (
        <div className="h-screen flex items-center justify-center bg-[#F5F5F0]">
            <p className="text-gray-500 animate-pulse">Starting Eligibility Check...</p>
        </div>
    );
}
