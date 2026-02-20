"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { User, Session } from "@supabase/supabase-js";

interface AuthContextType {
    user: User | null;
    session: Session | null;
    loading: boolean;
    signInWithEmail: (email: string) => Promise<{ error: any }>;
    verifyEmailOtp: (email: string, token: string) => Promise<{ data: any; error: any }>;
    signInAnonymously: () => Promise<{ error: any }>;
    signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
    user: null, session: null, loading: true,
    signInWithEmail: async () => ({ error: null }),
    verifyEmailOtp: async () => ({ data: null, error: null }),
    signInAnonymously: async () => ({ error: null }),
    signOut: async () => { },
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [session, setSession] = useState<Session | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            setSession(session); setUser(session?.user ?? null); setLoading(false);
        });
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setSession(session); setUser(session?.user ?? null); setLoading(false);
        });
        return () => subscription.unsubscribe();
    }, []);

    // Email magic-link OTP (Supabase free tier)
    const signInWithEmail = async (email: string) => {
        const { error } = await supabase.auth.signInWithOtp({
            email,
            options: { shouldCreateUser: true },
        });
        return { error };
    };

    const verifyEmailOtp = async (email: string, token: string) => {
        const { data, error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
        return { data, error };
    };

    // Anonymous sign-in — used for Aadhaar demo flow
    const signInAnonymously = async () => {
        const { error } = await supabase.auth.signInAnonymously();
        return { error };
    };

    const signOut = async () => {
        await supabase.auth.signOut();
        window.location.href = "/";
    };

    return (
        <AuthContext.Provider value={{ user, session, loading, signInWithEmail, verifyEmailOtp, signInAnonymously, signOut }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
