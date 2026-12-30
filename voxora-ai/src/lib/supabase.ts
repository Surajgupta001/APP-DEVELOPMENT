import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_KEY!;

if (!supabaseUrl || !supabaseKey) {
    throw new Error('Add your Supabase URL and Key to the .env file');
}

export function createClerkSupabaseClient(getToken: () => Promise<string | null>) {
    return createClient(
        supabaseUrl,
        supabaseKey, {
        async accessToken() {
            return getToken();
        }
    });
}