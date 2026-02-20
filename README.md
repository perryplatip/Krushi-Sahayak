# Krushi Sahayak - Digital Agri Assistant

Krushi Sahayak is an AI-powered digital platform designed to empower Indian farmers by simplifying the discovery and application process for government schemes. It provides a localized, secure, and user-friendly experience to ensure that benefits reach the right people efficiently.

## 🌟 Key Features

- **Smart Scheme Discovery**: Browse and filter through various government schemes (Financial, Insurance, Irrigation, etc.) tailored to farmer needs.
- **Aadhaar-Based Authentication**: Secure login using Aadhaar numbers with OTP verification linked to the official registry.
- **AI-Powered Aadhaar OCR**: Automatic data extraction from Aadhaar card photos using OCR.space and Gemini Vision (optional) to auto-fill application forms.
- **Multilingual Support**: Fully localized interface in **English** and **Marathi** to cater to regional users.
- **Supabase Integration**: Robust backend for authentication (Magic Links), real-time database, and registry management.
- **Offline First Approach**: Utilizes local storage and IndexedDB to ensure functionality in areas with poor connectivity.
- **AI Chatbot**: Integrated Gemini-powered assistant to answer farmer queries and provide guidance on schemes.
- **Live Support**: Integrated Zoho SalesIQ for real-time human assistance.

## 🛠️ Tech Stack

- **Frontend**: [Next.js 16](https://nextjs.org/) (App Router), React 19, Tailwind CSS.
- **UI Components**: [Shadcn/UI](https://ui.shadcn.com/), Lucide React, Framer Motion.
- **Backend & Auth**: [Supabase](https://supabase.com/) (Auth, Database).
- **AI / Model**: [Google Gemini API](https://ai.google.dev/), [OCR.space](https://ocr.space/) API.
- **Email Service**: Supabase Auth (Magic Links) and EmailJS (OTP legacy/fallback).
- **Storage**: Browser LocalStorage, SessionStorage, and `idb` for offline data.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js**: Version 18.x or higher.
- **npm**: Version 9.x or higher.
- **Git**: For cloning the repository.

## 🚀 Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd loop
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Environment Configuration**:
   Create a `.env.local` file in the root directory and add the following keys:
   ```env
   # Supabase Configuration
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

   # AI API Keys
   NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key
   # OCR.space (uses 'helloworld' by default, or your own key)
   NEXT_PUBLIC_OCR_SPACE_API_KEY=your_key

   # Email Service (Optional Fallback)
   NEXT_PUBLIC_EMAILJS_SERVICE_ID=your_service_id
   NEXT_PUBLIC_EMAILJS_TEMPLATE_ID=your_template_id
   NEXT_PUBLIC_EMAILJS_PUBLIC_KEY=your_public_key
   ```

4. **Run the Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

## 📜 Available Scripts

- `npm run dev`: Runs the app in development mode.
- `npm run build`: Builds the app for production.
- `npm run start`: Starts the production server.
- `npm run translate`: Script for content translation.
- `npm run fetch:schemes`: Fetches the latest scheme data from the source.

## 🔐 Security & Privacy

- Aadhaar data is processed locally for OCR and verified against a mock registry for privacy.
- Session management is handled securely via Supabase and LocalStorage with expiry limits.

---
Developed with ❤️ for the Indian Farming Community.
