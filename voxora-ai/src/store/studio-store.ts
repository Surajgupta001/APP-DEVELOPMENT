import { router } from "expo-router";
import { create } from "zustand";

type StudioState = {
    // The project open in the Studio tab; kept here so switching tabs doesn't close a draft
    projectId: string | null;
    // Set when a project is opened from another screen, so the Studio shows it on arrival even if it's
    // approved or recorded. Cleared the first time the Studio tab comes into view.
    justOpened: boolean;
    setProjectId: (projectId: string | null) => void;
    markSeen: () => void;
};

// How the next voice-over should sound. App state, not server state, so it lives in Zustand:
// picked on the Voices tab and the Record sheet, read when recording.
// The emotion comes from the script's own [tags], which the agent writes while planning.
export const useStudioStore = create<StudioState>()((set) => ({
    projectId: null,
    justOpened: false,
    setProjectId: (projectId) => set({ projectId, justOpened: !!projectId }),
    markSeen: () => set({ justOpened: false }),
}));

export function openProject(projectId: string) {
    useStudioStore.getState().setProjectId(projectId);
    router.navigate("/studio");
};