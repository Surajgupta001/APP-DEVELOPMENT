import { cachedAudio, saveAudio } from "@/lib/audio-cache";
import { useClipPlayer } from "./use-clip-player";
import { createSpeech } from "@/lib/services/openrouter";
import { PREVIEW_LINE } from "@/lib/voices";

export function useVoicePreview() {
    const clips = useClipPlayer();

    const load = async (voiceId: string) => {
        const cached = cachedAudio(`preview-${voiceId}`);
        if (cached) return cached;
        const { audio } = await createSpeech({
            input: PREVIEW_LINE,
            voice: voiceId,
        });
        return saveAudio(`preview-${voiceId}`, audio);
    };

    return {
        ...clips,
        toggle: (voiceId: string) => clips.toggle(voiceId, () => load(voiceId)),
    }
};