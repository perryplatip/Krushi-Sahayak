"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FileCheck, Users, ClipboardList, LogOut, ArrowLeft } from "lucide-react";

export default function AdminSidebar() {
    const pathname = usePathname();
    const router = useRouter();

    const handleSignOut = () => {
        localStorage.removeItem('krushiRole');
        localStorage.removeItem('krushiName');
        localStorage.removeItem('krushiAuthEmail');
        localStorage.removeItem('krushiAuthId');
        localStorage.removeItem('krushiFarmerId');
        router.push('/');
    };

    return (
        <aside className="w-[280px] bg-white dark:bg-slate-900 border-r border-gray-200 dark:border-slate-800 flex flex-col p-6 sticky top-0 h-screen overflow-y-auto">
            <Link
                href="/"
                className="flex items-center text-[#5552db] dark:text-[#7f7cf1] font-medium text-sm hover:underline mb-10 w-fit"
            >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Home
            </Link>

            <nav className="flex-1 space-y-2">
                <Link
                    href="/admin/applications"
                    className={`w-full flex items-center px-4 py-3 rounded-md transition-colors text-sm font-bold ${pathname === "/admin/applications"
                        ? "bg-[#16824D]/10 text-[#16824D] dark:bg-[#16824D]/20 dark:text-green-400"
                        : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-800/50"
                        }`}
                >
                    <FileCheck className="w-5 h-5 mr-3" />
                    Applications
                </Link>



                <Link
                    href="/admin/schemes"
                    className={`w-full flex items-center px-4 py-3 rounded-md transition-colors text-sm font-bold ${pathname === "/admin/schemes"
                        ? "bg-[#16824D]/10 text-[#16824D] dark:bg-[#16824D]/20 dark:text-green-400"
                        : "text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-slate-800/50"
                        }`}
                >
                    <ClipboardList className="w-5 h-5 mr-3" />
                    Schemes
                </Link>

                <button
                    onClick={handleSignOut}
                    className="w-full flex items-center px-4 py-3 rounded-md transition-colors text-sm font-bold text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/10 mt-6"
                >
                    <LogOut className="w-5 h-5 mr-3" />
                    Sign Out
                </button>
            </nav>
        </aside>
    );
}
