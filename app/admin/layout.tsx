import AdminSidebar from "./AdminSidebar";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="min-h-screen bg-white dark:bg-slate-950 font-sans flex text-gray-900 dark:text-gray-100">
            {/* Sidebar Navigation */}
            <AdminSidebar />

            {/* Main Content Area */}
            <main className="flex-1 p-8 md:p-12 overflow-y-auto h-screen bg-white dark:bg-slate-950">
                {children}
            </main>
        </div>
    );
}
