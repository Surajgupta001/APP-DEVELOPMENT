import { useUser } from "@clerk/expo";
import { useSupabase } from "../use-supbase";
import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query/keys";
import { getVoices } from "@/lib/services/voices";

export function useVoicesQuery() {
    const { user } = useUser();
    const supabse = useSupabase();

    return useQuery({
        queryKey: queryKeys.voices(user?.id),
        queryFn: () => getVoices(supabse, user!.id),
        enabled: !!user,
    })
};