import { findLibraryVoice } from "@/lib/voices";
import { useVoicesQuery } from "./queries/use-voices-query";
import colors from "@/constants/colors";
import { useAudioUrlQuery } from "./queries/use-generations-query";

export type VoiceInfo = {
    name: string;
    color: string;
    style: string;
    image: number | null;
    photoPath: string | null;
};

export function useVoiceInfo() {
    const clones = useVoicesQuery().data;

    return (voiceId: string | null | undefined): VoiceInfo => {
        const library = findLibraryVoice(voiceId);
        if (library) {
            return {
                name: library.name,
                color: library.color,
                style: library.style,
                image: library.photo,
                photoPath: null,
            };
        }
        const clone = clones?.find((voice) => voice.id === voiceId);
        return {
            name: clone?.name ?? "Your Voice",
            color: clone?.color ?? colors.button,
            style: "Cloned Voice",
            image: null,
            photoPath: clone?.photo_path ?? null,
        };
    };
};

export function useVoicePhoto(voice: VoiceInfo) {
    const url = useAudioUrlQuery(voice.image ? null : voice.photoPath).data;
    return voice.image ?? (url ? { uri: url } : null);
}