import { useUser } from "@clerk/expo";
import { useSupabase } from "../use-supbase";
import { queryKeys } from "@/lib/query/keys";
import { getAudioUrl } from "@/lib/services/generations";
import { useQuery } from "@tanstack/react-query";

export function useAudioUrlQuery(path?: string | null) {
    const { user } = useUser();
    const supabase = useSupabase();

    return useQuery({
        queryKey: queryKeys.audioUrl(user?.id, path),
        queryFn: () => getAudioUrl(supabase, path!),
        enabled: !!user && !!path,
        staleTime: 50 * 60 * 1000, // 50 minutes
    });
};