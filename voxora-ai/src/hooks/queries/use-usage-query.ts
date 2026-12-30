import { useUser } from "@clerk/expo";
import { useSupabase } from "../use-supbase";
import { usePlan } from "../use-plan";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/keys";
import { countGenerationsThisMonth } from "@/lib/services/usage";

export function useUsageQuery() {
    const { user } = useUser();
    const supabase = useSupabase();
    const limit = usePlan().limits.monthlyVoiceOvers;

    return useQuery({
        queryKey: queryKeys.usageVoiceOvers(user?.id),
        queryFn: () => countGenerationsThisMonth(supabase, user!.id),
        enabled: !!user,
        select: (used) => ({
            used,
            limit,
            left: Math.max(limit - used, 0),
        }),
    });
};