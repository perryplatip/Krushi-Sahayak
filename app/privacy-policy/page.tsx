import Link from "next/link";
import { Sprout } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Privacy Policy – Krushi Sahayak",
    description: "Understand how Krushi Sahayak collects, uses, and protects your personal information.",
};

const sections = [
    {
        title: "1. Information We Collect",
        content: `When you use Krushi Sahayak, we may collect the following types of information:

• **Account Information** – Name, email address, and mobile number when you register.
• **Profile Data** – Agricultural details such as state, land size, crop type, and annual income that you provide to receive scheme recommendations.
• **Usage Data** – Pages visited, scheme searches performed, and features used, collected automatically via cookies and analytics tools.
• **Device Information** – Browser type, operating system, IP address, and device identifiers.
• **Communications** – Messages you send to our support team via email, contact forms, or the WhatsApp bot.`,
    },
    {
        title: "2. How We Use Your Information",
        content: `We use the information collected for the following purposes:

• To match your profile with eligible government schemes.
• To personalise your experience and surface relevant content.
• To send you notifications about new schemes, application deadlines, and platform updates (only if you opt in).
• To respond to your support queries.
• To improve our platform through aggregate, anonymised analytics.
• To comply with legal obligations.

We do **not** sell your personal data to third parties for advertising purposes.`,
    },
    {
        title: "3. Sharing of Information",
        content: `We may share your information in the following limited circumstances:

• **Government Portals** – When you click to apply for a scheme, only the information you explicitly provide is shared with the relevant government portal. We do not share your full profile automatically.
• **Service Providers** – Trusted third-party vendors (e.g., cloud hosting, analytics, email services) who help us operate the platform, subject to strict data-processing agreements.
• **Legal Requirements** – If required to do so by law, court order, or governmental authority.
• **Business Transfers** – In the event of a merger or acquisition, your data may be transferred to the successor entity under the same privacy commitments.`,
    },
    {
        title: "4. Cookies & Tracking Technologies",
        content: `We use cookies and similar technologies to:

• Keep you logged in across sessions.
• Remember your language and theme preferences.
• Understand how users navigate the platform so we can improve it.

You can disable cookies in your browser settings, but some features may not work correctly as a result.`,
    },
    {
        title: "5. Data Retention",
        content: `We retain your personal data for as long as your account is active or as needed to provide services. You may request deletion of your account and associated data at any time by contacting us at support@krushisahayak.in. We will process deletion requests within 30 days, subject to any legal obligations to retain certain records.`,
    },
    {
        title: "6. Security",
        content: `We implement industry-standard security measures including HTTPS encryption, access controls, and regular security reviews to protect your data. However, no method of transmission over the internet is 100% secure. We encourage you to use a strong password and to contact us immediately if you suspect unauthorised access to your account.`,
    },
    {
        title: "7. Children's Privacy",
        content: `Krushi Sahayak is not directed at individuals under the age of 18. We do not knowingly collect personal information from minors. If you believe a minor has provided us with personal information, please contact us so we can delete it promptly.`,
    },
    {
        title: "8. Your Rights",
        content: `Subject to applicable law, you have the right to:

• **Access** the personal data we hold about you.
• **Correct** inaccurate or incomplete information.
• **Delete** your account and associated data.
• **Object** to or **restrict** certain types of processing.
• **Withdraw consent** at any time where processing is based on consent.

To exercise any of these rights, please write to us at support@krushisahayak.in.`,
    },
    {
        title: "9. Third-Party Links",
        content: `Our platform contains links to external government portals and third-party websites. We are not responsible for the privacy practices of those sites and encourage you to review their privacy policies before providing any personal information.`,
    },
    {
        title: "10. Changes to This Policy",
        content: `We may update this Privacy Policy periodically. When we do, we will revise the "Last Updated" date at the top of this page and, where appropriate, notify you via email or an in-app notification. Continued use of the platform after changes constitutes your acceptance of the updated policy.`,
    },
    {
        title: "11. Contact Us",
        content: `If you have any questions or concerns about this Privacy Policy, please contact us at:

**Krushi Sahayak Support Team**
Email: support@krushisahayak.in
Helpline: 1800-599-9999 (Toll-free, Mon–Sat, 9 AM – 6 PM IST)`,
    },
];

export default function PrivacyPolicyPage() {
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
                    <h1 className="text-4xl md:text-5xl font-black mb-3">Privacy Policy</h1>
                    <p className="text-blue-100 text-base font-medium">Last Updated: March 2026</p>
                </div>
            </section>

            {/* Intro */}
            <div className="max-w-3xl mx-auto px-4 pt-12 pb-2">
                <p className="text-gray-600 dark:text-slate-400 text-base leading-relaxed">
                    At <strong className="text-gray-900 dark:text-slate-100">Krushi Sahayak</strong>, we are committed to protecting your privacy. This Privacy Policy explains what information we collect, how we use it, and the choices you have. By using our platform, you agree to the practices described below.
                </p>
            </div>

            {/* Sections */}
            <div className="max-w-3xl mx-auto px-4 py-10 space-y-8">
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
                    <Link href="/terms" className="hover:text-white transition-colors">Terms of Use</Link>
                    {" · "}
                    <Link href="/contact" className="hover:text-white transition-colors">Contact Us</Link>
                </p>
            </footer>
        </div>
    );
}
