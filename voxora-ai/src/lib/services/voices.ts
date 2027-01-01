import { SupabaseClient } from "@supabase/supabase-js";

export type Voice = {
    id: string;
    user_id: string;
    name: string;
    color: string | null;
    fish_voice_id: string | null;
    clip_path: string | null;
    photo_path: string | null;
    created_path: string | null;
};

export async function getVoices(supabase: SupabaseClient, userId: string) {
    const { data, error } = await supabase
        .from("voices")
        .select("*")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

    if (error) throw error;
    return data as Voice[];
}