"use client";

import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";
import { cn } from "@/lib/utils";

export function OfflineIndicator() {
    const [isOffline, setIsOffline] = useState(false);

    useEffect(() => {
        const handleOnline = () => setIsOffline(false);
        const handleOffline = () => setIsOffline(true);

        if (typeof window !== "undefined") {
            setIsOffline(!navigator.onLine);
            window.addEventListener("online", handleOnline);
            window.addEventListener("offline", handleOffline);
        }

        return () => {
            window.removeEventListener("online", handleOnline);
            window.removeEventListener("offline", handleOffline);
        };
    }, []);

    if (!isOffline) return null;

    return (
        <div className={cn(
            "fixed top-0 left-0 right-0 bg-orange-600 text-white text-sm font-medium py-2 px-4 text-center z-50 flex items-center justify-center gap-2 transition-all duration-300 transform translate-y-0"
        )}>
            <WifiOff className="h-4 w-4" />
            <span>You are offline. Showing cached data.</span>
        </div>
    );
}
