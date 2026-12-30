import { useUser } from "@clerk/expo";
import { useSupabase } from "./use-supbase";
import { useEffect } from "react";

export function useUserSync() {
    const { user } = useUser();
    const supabase = useSupabase();

    const clerkId = user?.id;
    const email = user?.primaryEmailAddress?.emailAddress;
    const name = user?.firstName ?? null;
    const imageUrl = user?.hasImage ? user?.imageUrl : null;

    useEffect(() => {
        if (!clerkId || !email) return;
        supabase
            .from("users")
            .upsert({
                clerk_id: clerkId,
                email,
                name,
                image_url: imageUrl,
            }, {
                onConflict: "clerk_id",
            })
            .then(({ error }) => {
                if (error) console.error("Error syncing user to Supabase:", error);
            })
    }, [supabase, clerkId, email, name, imageUrl]);
};