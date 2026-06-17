import Link from "next/link";
import { Sprout } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Terms of Use – Krushi Sahayak",
    description: "Read the Terms of Use governing your access to and use of the Krushi Sahayak platform.",
};

const sections = [
    {
        title: "1. Acceptance of Terms",
        content: `By accessing or using Krushi Sahayak ("the Platform"), you agree to be bound by these Terms of Use. If you do not agree with any part of these terms, please discontinue use of the Platform immediately.

These terms apply to all visitors, registered users, and any other persons who access or use the Platform.`,
    },
    {
        title: "2. Nature of the Platform",
        content: `Krushi Sahayak is an informational aggregator that helps farmers discover government schemes. We do not:

• Directly process scheme applications.
• Guarantee eligibility for any specific scheme.
• Represent any government ministry or department.
• Provide legal, financial, or agricultural consulting services.

All applications are submitted to the respective official government portals. We are not a government entity.`,
    },
    {
        title: "3. User Accounts",
        content: `To access personalised features, you may register an account. You agree to:

• Provide accurate and up-to-date information during registration.
• Keep your password confidential and not share it with others.
• Notify us immediately at support@krushisahayak.in if you suspect unauthorised access to your account.
• Accept responsibility for all activities conducted under your account.

We reserve the right to suspend or terminate accounts that violate these Terms.`,
    },
    {
        title: "4. Acceptable Use",
        content: `You agree not to use the Platform to:

• Misrepresent your identity or eligibility for schemes.
• Scrape, crawl, or systematically extract data without written permission.
• Introduce viruses, malware, or any other harmful code.
• Engage in any activity that interferes with or disrupts the Platform's servers or networks.
• Attempt to gain unauthorised access to any portion of the Platform.
• Use the Platform for any unlawful purpose or in violation of these Terms.`,
    },
    {
        title: "5. Intellectual Property",
        content: `All content on the Platform, including text, graphics, logos, icons, and software, is the property of Krushi Sahayak or its content suppliers and is protected by applicable intellectual property laws.

You may not reproduce, distribute, modify, create derivative works from, or publicly display any content from the Platform without our prior written consent, except for personal, non-commercial use.`,
    },
    {
        title: "6. Accuracy of Information",
        content: `We strive to keep scheme information accurate and up to date by syncing with official government sources. However:

• Scheme eligibility criteria, application windows, and benefits may change without notice.
• We do not warrant that all information on the Platform is error-free or current.
• You should always verify details on the relevant official government portal before applying.

We are not liable for any loss arising from reliance on outdated or inaccurate information.`,
    },
    {
        title: "7. Third-Party Links",
        content: `The Platform contains links to official government portals and third-party websites. These links are provided for convenience only. We do not endorse, control, or assume responsibility for the content, privacy policies, or practices of any third-party site. You access third-party sites at your own risk.`,
    },
    {
        title: "8. Disclaimer of Warranties",
        content: `The Platform is provided on an "as is" and "as available" basis without warranties of any kind, either express or implied, including but not limited to implied warranties of merchantability, fitness for a particular purpose, or non-infringement.

We do not warrant that:
• The Platform will be uninterrupted, timely, secure, or error-free.
• The results obtained from using the Platform will be accurate or reliable.`,
    },
    {
        title: "9. Limitation of Liability",
        content: `To the fullest extent permitted by law, Krushi Sahayak and its affiliates, officers, employees, and agents shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, data, or goodwill, arising from your use of or inability to use the Platform, even if we have been advised of the possibility of such damages.`,
    },
    {
        title: "10. Indemnification",
        content: `You agree to indemnify, defend, and hold harmless Krushi Sahayak and its team from any claims, damages, losses, costs, or expenses (including reasonable legal fees) arising out of or related to your violation of these Terms or your use of the Platform.`,
    },
    {
        title: "11. Changes to Terms",
        content: `We reserve the right to update these Terms of Use at any time. When we do, we will update the "Last Updated" date at the top of this page. Continued use of the Platform after any changes constitutes your acceptance of the new terms. We encourage you to review these Terms periodically.`,
    },
    {
        title: "12. Governing Law",
        content: `These Terms shall be governed by and construed in accordance with the laws of India. Any disputes arising under or in connection with these Terms shall be subject to the exclusive jurisdiction of the courts located in Pune, Maharashtra, India.`,
    },
    {
        title: "13. Contact",
        content: `If you have questions about these Terms of Use, please contact us:

Email: support@krushisahayak.in
Helpline: 1800-599-9999 (Toll-free, Mon–Sat, 9 AM – 6 PM IST)`,
    },
];

export default function TermsPage() {
    return (
        <div className="min-h-screen bg-white dark:bg-slate-950 font-sans">
            {/* Nav bar */}
            <header className="w-full bg-white dark:bg-slate-950 border-b border-gray-200 dark:border-slate-800 sticky top-0 z-50 shadow-sm">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center gap-4">
                    <Link href="/" className="flex items-center gap-3 group">
                        <div className="bg-[#000080] text-white p-2.5 rounded-xl shadow-sm group-hover:bg-[#000066] transition-colors">
                            <Sprout className="h-6 w-6" />
                        </div>
                        <span className="font-extrabold text-xl tracking-tight text-[#000080] dark:text-blue-400">
                            Krushi Sahayak
                        </span>
                    </Link>
                </div>
            </header>

            {/* Hero */}
            <section className="bg-[#000080] text-white py-24 px-4 relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] shadow-[inset_0_0_100px_rgba(0,0,0,0.5)]"></div>
                <div className="max-w-3xl mx-auto text-center relative z-10">
                    <h1 className="text-4xl md:text-5xl font-black mb-3">Terms of Use</h1>
                    <p className="text-blue-100 text-base font-medium">Last Updated: March 2026</p>
                </div>
            </section>

            {/* Intro */}
            <div className="max-w-3xl mx-auto px-4 pt-12 pb-2">
                <p className="text-gray-600 dark:text-slate-400 text-base leading-relaxed">
                    Please read these Terms of Use carefully before using the <strong className="text-gray-900 dark:text-slate-100">Krushi Sahayak</strong> platform. These terms outline your rights, responsibilities, and limitations when accessing our services.
                </p>
            </div>

            {/* Sections */}
            <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
                {sections.map((section, idx) => (
                    <div key={idx} className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
                        <h2 className="text-lg font-bold text-gray-900 dark:text-slate-100 mb-3">{section.title}</h2>
                        <div className="text-gray-600 dark:text-slate-400 text-sm leading-relaxed whitespace-pre-line">
                            {section.content}
                        </div>
                    </div>
                ))}
            </div>

            {/* Footer */}
            <footer className="bg-slate-950 text-gray-500 text-center py-10 text-sm border-t-4 border-[#000080]">
                <p>© {new Date().getFullYear()} Krushi Sahayak.{" "}
                    <Link href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
                    {" · "}
                    <Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link>
                </p>
            </footer>
        </div>
    );
}
