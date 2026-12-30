import { SupabaseClient } from "@supabase/supabase-js";
import { ProjectFormat } from "../formats";

export type Project = {
    id: string;
    user_id: string;
    title: string;
    brief: string;
    format: ProjectFormat;
    target_seconds: number;
    // 1, or 2 for a Host and Guest dialogue
    speakers: 1 | 2;
    status: "DRAFT" | "APPROVED";
    script: string;
    // Dialogue only: the script split into Host and Guest turns
    turns: {
        speaker: "Host" | "Guest";
        text: string;
    }[] | null;
    word_count: number;
    revision: number;
    approved_at: string | null;
    created_at: string;
    updated_at: string;
};

export type newProject = Pick<Project, "title" | "brief" | "format" | "target_seconds"> & Partial<Pick<Project, "speakers">>;

// API: Getting all projects
export async function getProjects(supabase: SupabaseClient, projectId: string) {
    const { data, error } = await supabase
        .from("projects")
        .select("*")
        .eq("id", projectId)
        .single();

    if (error) throw error;
    return data as Project;
};

// API: Creating a new project
export async function createProject(supabase: SupabaseClient, userId: string, project: newProject) {
    const { data, error } = await supabase
        .from("projects")
        .insert({
            user_id: userId,
            ...project,
        })
        .select()
        .single();
    
    if (error) throw error;
    return data as Project;
};

export function titleFromBrief(brief: string) {
    const line = brief.split("\n")[0].trim();
    return line.length > 48 ? `${line.slice(0, 47).trimEnd()}...` : line;
}