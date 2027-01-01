import { SupabaseClient } from "@supabase/supabase-js";

export async function getAudioUrl(supabse: SupabaseClient, path: string) {
    const { data, error } = await supabse.storage
    .from("audio")
    .createSignedUrl(path, 60*60);

    if (error) throw error;
    return data.signedUrl;
}