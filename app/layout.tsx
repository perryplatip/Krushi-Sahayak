import type { Metadata } from "next";
import { Noto_Sans } from "next/font/google";
import "./globals.css";
import { OfflineIndicator } from "@/components/OfflineIndicator";
import { Toaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { GoogleTranslate } from "@/components/GoogleTranslate";
import Script from 'next/script';

const notoSans = Noto_Sans({
  subsets: ["latin", "devanagari"],
  weight: ["400", "500", "700"],
  variable: "--font-noto-sans",
});

export const metadata: Metadata = {
  title: "Digital Agri Assistant",
  description: "AI-Powered Government Scheme Discovery for Farmers",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${notoSans.variable} font-sans antialiased bg-[#F5F5F0]`} suppressHydrationWarning>
        <AuthProvider>
          <LanguageProvider>
            <OfflineIndicator />
            <GoogleTranslate />
            {children}
            <Toaster />
          </LanguageProvider>
        </AuthProvider>
        {/* Zoho SalesIQ Chatbot */}
        <Script id="zoho-salesiq-init" strategy="afterInteractive">
          {`window.$zoho=window.$zoho || {};$zoho.salesiq=$zoho.salesiq||{ready:function(){}}`}
        </Script>
        <Script
          id="zsiqscript"
          src="https://salesiq.zohopublic.in/widget?wc=siqe3ccdd2d04ef244be9dab43d149850a839aeeaa2490c20036fbe15272ad95393"
          strategy="afterInteractive"
          defer
        />
      </body>
    </html>
  );
}
