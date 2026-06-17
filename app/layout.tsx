import type { Metadata } from "next";
import { Noto_Sans_Devanagari, Inter } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import VoiceNavigator from "@/components/VoiceNavigator";
import Script from "next/script";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const notoSansDeva = Noto_Sans_Devanagari({
    weight: ['400', '500', '600', '700'],
    subsets: ["devanagari", "latin"],
    variable: "--font-deva",
});

export const metadata: Metadata = {
    title: "Krushi Sahayak - myScheme",
    description: "Find and apply for government agricultural schemes easily. Accessible to all farmers.",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" suppressHydrationWarning className={`${inter.variable} ${notoSansDeva.variable} scroll-smooth`}>
            <head>
                <Script id="zsiq-setup" strategy="afterInteractive">
                    {`
                        window.$zoho=window.$zoho || {};
                        $zoho.salesiq=$zoho.salesiq||{ready:function(){}};
                    `}
                </Script>
                <Script
                    id="zsiqscript"
                    src="https://salesiq.zohopublic.in/widget?wc=siqb1432891da9c0171aebb050e4e7a6b2a953e6a7cf0f09c231dd66670b17643e3"
                    strategy="afterInteractive"
                    defer
                />
            </head>
            <body className="font-sans bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 antialiased relative overflow-x-hidden">

                {/* Skip to main content — critical for screen readers & keyboard users */}
                <a
                    href="#main-content"
                    className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[300] focus:bg-purple-700 focus:text-white focus:px-4 focus:py-2 focus:rounded-lg focus:shadow-lg focus:font-bold focus:text-sm"
                >
                    Skip to main content
                </a>
                <ThemeProvider
                    attribute="class"
                    defaultTheme="system"
                    enableSystem
                    disableTransitionOnChange
                >
                    <main id="main-content" tabIndex={-1} className="outline-none relative z-10">
                        {children}
                    </main>
                    <VoiceNavigator />
                </ThemeProvider>
            </body>
        </html>
    );
}
