"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { getUserProfile, saveUserProfile } from "@/services/offlineStorage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Save, LogOut, User, MapPin, Wheat, Coins } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase"; // Sync to Cloud

export default function ProfilePage() {
    const router = useRouter(); // Fix: Define router
    const { signOut, user } = useAuth(); // Need 'user' for cloud sync
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState<any>({});
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        const data = await getUserProfile();
        if (data) {
            setFormData(data);
        }
        setLoading(false);
    };

    const handleSave = async () => {
        // 1. Save Local (Offline First) - Always works
        await saveUserProfile(formData);

        // 2. Sync to Supabase (Cloud) - Might fail if Schema mismatch
        if (user) {
            try {
                const { error } = await supabase.from('farmer_profiles').upsert({
                    user_id: user.id,
                    full_name: formData.name, // Added Name
                    aadhaar_number: formData.aadhaarNumber, // Added
                    language_preference: formData.language, // Added
                    state: "Maharashtra", // Default
                    district: formData.district,
                    village: formData.village,
                    land_size_acres: Number(formData.landSize),
                    annual_income: Number(formData.income),
                    caste_category: formData.caste,
                    crops_grown: formData.crops // Array
                });

                if (error) {
                    console.warn("Supabase Sync Failed:", error);
                } else {
                    console.log("Supabase Sync Success");
                }
            } catch (err) {
                console.warn("Supabase Exception:", err);
            }
        }

        toast.success("Profile Updated Successfully!");
        setIsEditing(false);
    };

    const handleLogout = async () => {
        await signOut();
        router.push("/"); // Redirect to Language Selection
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center bg-[#F5F5F0]">Loading...</div>;

    return (
        <div className="min-h-screen bg-[#F5F5F0] p-4 pb-24">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <Button variant="ghost" onClick={() => router.back()}>
                    <ArrowLeft className="h-6 w-6 text-gray-700" />
                </Button>
                <h1 className="text-xl font-bold text-gray-800">My Profile</h1>
                <Button variant="ghost" onClick={handleLogout} className="text-red-600">
                    <LogOut className="h-6 w-6" />
                </Button>
            </div>

            {/* Profile Card */}
            <Card className="p-6 bg-white shadow-xl rounded-2xl border-t-4 border-green-600 mb-6">
                <div className="flex flex-col items-center mb-6">
                    <div className="h-24 w-24 bg-green-100 rounded-full flex items-center justify-center mb-4">
                        <User className="h-12 w-12 text-green-700" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900">{formData.name || "Farmer"}</h2>
                    <p className="text-sm text-gray-500">
                        {formData.aadhaarNumber || "ID Not Linked"}
                    </p>
                </div>

                <div className="space-y-6">
                    {/* NEW: Personal Details (Aadhaar & Lang) */}
                    <div className="space-y-2">
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <span className="text-xs text-gray-500">Aadhaar Number</span>
                                <Input
                                    value={formData.aadhaarNumber || ""}
                                    disabled={true} // Usually can't edit Aadhaar freely
                                    className="bg-gray-100 font-mono text-gray-500"
                                />
                            </div>
                            <div>
                                <span className="text-xs text-gray-500">Language</span>
                                <Input
                                    value={formData.language || "en"}
                                    onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                                    disabled={!isEditing}
                                    className="bg-gray-50"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Location Section */}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 uppercase flex items-center gap-2">
                            <MapPin className="h-4 w-4" /> Location
                        </label>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <span className="text-xs text-gray-500">District</span>
                                <Input
                                    value={formData.district || ""}
                                    onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                                    disabled={!isEditing}
                                    className="bg-gray-50"
                                />
                            </div>
                            <div>
                                <span className="text-xs text-gray-500">Village/City</span>
                                <Input
                                    value={formData.village || ""} // Assuming you save 'village' in profile
                                    onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                                    disabled={!isEditing}
                                    className="bg-gray-50"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Farm Details */}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 uppercase flex items-center gap-2">
                            <Wheat className="h-4 w-4" /> Farm Details
                        </label>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <span className="text-xs text-gray-500">Land (Acres)</span>
                                <Input
                                    type="number"
                                    value={formData.landSize || ""}
                                    onChange={(e) => setFormData({ ...formData, landSize: e.target.value })}
                                    disabled={!isEditing}
                                    className="bg-gray-50"
                                />
                            </div>
                            <div>
                                <span className="text-xs text-gray-500">Crops</span>
                                <Input
                                    value={formData.crops?.join(", ") || ""}
                                    onChange={(e) => setFormData({ ...formData, crops: e.target.value.split(",").map((s: string) => s.trim()) })}
                                    disabled={!isEditing}
                                    className="bg-gray-50"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Financials */}
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-400 uppercase flex items-center gap-2">
                            <Coins className="h-4 w-4" /> Financials
                        </label>
                        <div>
                            <span className="text-xs text-gray-500">Annual Income (₹)</span>
                            <Input
                                type="number"
                                value={formData.income || ""}
                                onChange={(e) => setFormData({ ...formData, income: e.target.value })}
                                disabled={!isEditing}
                                className="bg-gray-50"
                            />
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="mt-8">
                    {isEditing ? (
                        <Button className="w-full bg-green-700 hover:bg-green-800 text-lg py-6" onClick={handleSave}>
                            <Save className="mr-2 h-5 w-5" /> Save Changes
                        </Button>
                    ) : (
                        <Button variant="outline" className="w-full border-green-600 text-green-700 hover:bg-green-50 text-lg py-6" onClick={() => setIsEditing(true)}>
                            Edit My Profile
                        </Button>
                    )}
                </div>
            </Card>

            {/* Retake Quiz Option */}
            <div className="text-center">
                <Button variant="link" className="text-gray-500" onClick={() => router.push("/onboarding/profile")}>
                    Retake Full Question Wizard
                </Button>
            </div>
        </div>
    );
}
