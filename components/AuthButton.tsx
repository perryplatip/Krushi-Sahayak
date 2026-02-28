"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
    ArrowRight, LogOut, User, Bell, FileCheck, LayoutDashboard,
    FileText
} from "lucide-react";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function AuthButton({ size = "default", withArrow = false }: { size?: "default" | "sm" | "lg" | "icon", withArrow?: boolean }) {
    const router = useRouter();
    const [mounted, setMounted] = useState(false);
    const [session, setSession] = useState<{ role: string | null; name: string | null; email: string | null } | null>(null);

    useEffect(() => {
        setMounted(true);
        const checkSession = () => {
            const role = localStorage.getItem('krushiRole');
            if (role) {
                setSession({
                    role,
                    name: localStorage.getItem('krushiName'),
                    email: localStorage.getItem('krushiAuthEmail') || localStorage.getItem('krushiAuthId'),
                });
            } else {
                setSession(null);
            }
        };

        checkSession();
        // Optional: listen to storage event to sync across tabs
        window.addEventListener("storage", checkSession);
        return () => window.removeEventListener("storage", checkSession);
    }, []);

    if (!mounted) {
        // Dummy skeleton matching the sign in button to prevent hydration layout shift
        return <Button size={size} className="bg-[#16824D]/50 text-transparent pointer-events-none">Sign In</Button>;
    }

    if (session) {
        const initial = session.name ? session.name.charAt(0).toUpperCase() : session.role?.charAt(0).toUpperCase() || "U";

        return (
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <button className="flex items-center justify-center w-10 h-10 bg-white hover:bg-gray-50 dark:bg-slate-900 dark:hover:bg-slate-800 rounded-full transition-colors border-2 border-[#16824D] outline-none shadow-sm">
                        <span className="text-[#16824D] font-bold text-lg dark:text-green-500">
                            {initial}
                        </span>
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 p-2 rounded-xl border border-gray-200 dark:border-slate-800 shadow-xl bg-white dark:bg-slate-900">
                    {session.role === 'admin' && (
                        <DropdownMenuItem asChild className="cursor-pointer py-2.5 px-3 rounded-md hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors focus:bg-gray-100 dark:focus:bg-slate-800">
                            <Link href="/admin/applications" className="flex items-center w-full text-indigo-600 dark:text-indigo-400 font-bold">
                                <LayoutDashboard className="mr-3 h-4 w-4" />
                                <span>Dashboard</span>
                            </Link>
                        </DropdownMenuItem>
                    )}
                    <DropdownMenuItem asChild className="cursor-pointer py-2.5 px-3 rounded-md hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors focus:bg-gray-100 dark:focus:bg-slate-800">
                        <Link href="/profile?tab=personal" className="flex items-center w-full text-gray-700 dark:text-gray-200 font-medium">
                            <User className="mr-3 h-4 w-4 text-gray-500 dark:text-gray-400" />
                            <span>Profile</span>
                        </Link>
                    </DropdownMenuItem>

                    <DropdownMenuItem asChild className="cursor-pointer py-2.5 px-3 rounded-md hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors focus:bg-gray-100 dark:focus:bg-slate-800">
                        <Link href="/profile?tab=activity" className="flex items-center w-full text-gray-700 dark:text-gray-200 font-medium">
                            <Bell className="mr-3 h-4 w-4 text-gray-500 dark:text-gray-400" />
                            <span>My Activity</span>
                        </Link>
                    </DropdownMenuItem>

                    {(session.role === 'farmer') && (
                        <DropdownMenuItem asChild className="cursor-pointer py-2.5 px-3 rounded-md hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors focus:bg-gray-100 dark:focus:bg-slate-800">
                            <Link href="/profile?tab=applications" className="flex items-center w-full text-gray-700 dark:text-gray-200 font-medium">
                                <FileText className="mr-3 h-4 w-4 text-gray-500 dark:text-gray-400" />
                                <span>My Applications</span>
                            </Link>
                        </DropdownMenuItem>
                    )}

                    <DropdownMenuItem
                        className="cursor-pointer py-2.5 px-3 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 text-gray-700 dark:text-gray-200 hover:text-red-700 dark:hover:text-red-400 transition-colors focus:bg-red-50 dark:focus:bg-red-900/20 font-medium mt-1"
                        onClick={() => {
                            localStorage.removeItem('krushiRole');
                            localStorage.removeItem('krushiName');
                            localStorage.removeItem('krushiAuthEmail');
                            localStorage.removeItem('krushiAuthId');
                            localStorage.removeItem('krushiFarmerId');
                            setSession(null);
                            router.push('/');
                        }}
                    >
                        <LogOut className="mr-3 h-4 w-4 text-gray-500 dark:text-gray-400" />
                        <span>Sign Out</span>
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        );
    }

    return (
        <Link href="/login">
            <Button size={size} className="w-full bg-[#16824D] hover:bg-[#126b3f] text-white font-bold block">
                Sign In {withArrow && <ArrowRight className="ml-2 h-4 w-4 inline-block" />}
            </Button>
        </Link>
    );
}
