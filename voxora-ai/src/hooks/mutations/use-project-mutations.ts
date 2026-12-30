import { useUser } from "@clerk/expo";
import { useSupabase } from "../use-supbase";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createProject, newProject } from "@/lib/services/projects";
import { queryKeys } from "@/lib/query/keys";

export function useCreateProject() {
    const { user } = useUser();
    const supabase = useSupabase();
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (project: newProject) => createProject(supabase, user!.id, project),
        onSuccess: () => queryClient.invalidateQueries({
            queryKey: queryKeys.projects(user?.id)
        }),
    })
};