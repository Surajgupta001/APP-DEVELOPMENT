import { SupabaseClient } from "@supabase/supabase-js";
import { startOfMonth } from "date-fns";

export async function countGenerationsThisMonth(supabase: SupabaseClient, userId: string) {
    const { count, error } = await supabase
        .from("usage_events")
        .select("*", {
            count: "exact",
            head: true,
        })
        .eq("user_id", userId)
        .eq("kind", "TTS")
        .gte("created_at", startOfMonth(new Date()).toISOString());

    if (error) throw error;
    return count ?? 0;
};

export async function logUsage(
    supabase: SupabaseClient,
    userId: string,
    event: {
        kind: "CHAT" | "TTS" | "CLONE";
        model: string;
        cost_usd: number;
    }
) {
    const { error } = await supabase
        .from("usage_events")
        .insert({
            user_id: userId,
            ...event
        });
    if (error) throw error;
}