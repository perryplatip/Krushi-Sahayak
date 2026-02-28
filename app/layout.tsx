import type { Metadata } from "next";
import { Noto_Sans_Devanagari, Inter } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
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
    description: "Find and apply for government schemes easily.",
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
                    src="https://salesiq.zohopublic.in/widget?wc=siqe3ccdd2d04ef244be9dab43d149850a839aeeaa2490c20036fbe15272ad95393"
                    strategy="afterInteractive"
                    defer
                />
            </head>
            <body className="font-sans bg-[#FDFBF7] dark:bg-slate-950 text-slate-900 dark:text-slate-100 antialiased">
                <ThemeProvider
                    attribute="class"
                    defaultTheme="system"
                    enableSystem
                    disableTransitionOnChange
                >
                    {children}
                </ThemeProvider>
            </body>
        </html>
    );
}
