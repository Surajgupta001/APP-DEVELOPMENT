import { type AudioPlayer, type AudioStatus, useAudioPlayer, useAudioPlayerStatus } from "expo-audio";
import { useCallback, useState } from "react";

export async function PlayOrPause(player: AudioPlayer, status: AudioStatus) {
    if (status.playing) return player.pause();
    if (status.didJustFinish || status.currentTime >= status.duration - 0.2) await player.seekTo(0);
    player.play();
};

export function useClipPlayer() {
    const player = useAudioPlayer(null);
    const status = useAudioPlayerStatus(player);

    const [currentId, setCurrentId] = useState<string | null>(null);
    const [loadingId, setLoadingId] = useState<string | null>(null);

    const pause = useCallback(() => player.pause(), [player]);

    const toggle = async (id: string, load: () => Promise<string>) => {
        if (currentId === id) return PlayOrPause(player, status);
        setLoadingId(id);

        try {
            player.replace({ uri: await load() });
        } finally {
            setLoadingId(null);
        }
        setCurrentId(id);
        player.play();
    };

    return {
        toggle,
        pause,
        playingId: status.playing ? currentId : null,
        loadingId,
        progress: (id: string) => id === currentId && status.duration ? status.currentTime / status.duration : 0
    }
}