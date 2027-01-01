import { Chip } from '@/components/chip';
import { VoiceAvatar } from '@/components/voice-avatar';
import colors from '@/constants/colors';
import { usePlan } from '@/hooks/use-plan';
import { useUpgrade } from '@/hooks/use-upgrade';
import { useVoiceInfo, useVoicePhoto, VoiceInfo } from '@/hooks/use-voice-info';
import { useVoicePreview } from '@/hooks/use-voice-preview';
import { messageFor } from '@/lib/errors';
import { Accent, ACCENTS, findLibraryVoice, LIBRARY_VOICES, LibraryVoice } from '@/lib/voices';
import { useStudioStore } from '@/store/studio-store';
import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react'
import { View, Text, ScrollView, Platform, Pressable, ActivityIndicator, Alert, StyleSheet } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const listCard = "mx-4 overflow-hidden rounded-card border border-line bg-card"

function CardPicture({ voice }: { voice: VoiceInfo }) {
    const source = useVoicePhoto(voice);
    if (!source) return null;
    return (
        <>
            <Image
                source={source}
                style={StyleSheet.absoluteFill}
                contentFit='cover'
            />
            <View
                className='absolute inset-x-0 bottom-0 h-24'
                style={{
                    backgroundImage: `linear-gradient(to bottom, ${voice.color}00, ${voice.color})`
                }}
            />
        </>
    )
};

function PlayButton({
    playing,
    loading,
    light,
    onPress
}: {
    playing: boolean;
    loading: boolean;
    light?: boolean;
    onPress: () => void
}) {
    return (
        <Pressable
            accessibilityRole="button"
            accessibilityLabel={playing ? "Pause preview" : "Play preview"}
            onPress={onPress}
            disabled={loading}
            hitSlop={6}
            className={`h-10 w-10 items-center justify-center rounded-full active:opacity-80 ${light ? "bg-white/25" : "bg-button"}`}
        >
            {loading ? (
                <ActivityIndicator color={"#ffffff"} />
            ) : (
                <SymbolView
                    name={playing ? { ios: "pause.fill", android: "pause" } : { ios: "play.fill", android: "play_arrow" }}
                    size={16}
                    tintColor={"ffffff"}
                />
            )}
        </Pressable>
    )
};

export default function Voices() {

    const [accent, setAccent] = useState<Accent | null>(null);
    const libraryVoices = LIBRARY_VOICES.filter((voice) => !accent || voice.accent === accent);

    const insets = useSafeAreaInsets();
    const voiceInfo = useVoiceInfo();
    const preview = useVoicePreview();

    const selected = useStudioStore((state) => state.voice);
    const setVoice = useStudioStore((state) => state.setVoice);
    const library = useStudioStore((state) => state.library);
    const topCards = [library];

    const { pro } = usePlan();
    const upgrade = useUpgrade();

    const locked = (voice: LibraryVoice) => !voice.free && !pro;

    const tagFor = (voiceId: string) => {
        return voiceId === selected ? "Selected" : findLibraryVoice(voiceId) ? "Library" : "Cloned"
    };

    const play = async (voiceId: string) => {
        try {
            await preview.toggle(voiceId);
        } catch (error) {
            Alert.alert("Couldn't play the preview", messageFor(error));
        }
    };

    const choose = (voice: LibraryVoice) => {
        if (!locked(voice)) {
            setVoice(voice.id);
            return;
        }
        // Free plans get the first three; the rest open the plans, signed in
        Alert.alert("A Pro voice", `${voice.name} and every other library voice, in ${ACCENTS.length} accents, come with Pro.`, [
            { text: "Not now", style: "cancel" },
            { text: "See Pro", onPress: () => upgrade.mutate() },
        ]);
    };

    return (
        <View className='flex-1 bg-background'>
            <ScrollView
                contentInsetAdjustmentBehavior="automatic"
                contentContainerClassName="gap-3 pb-[110px] pt-4"
                contentContainerStyle={Platform.OS === "android" ? { paddingTop: insets.top + 16 } : undefined}
            >
                <View className="flex-row items-center justify-between px-5">
                    <Text className="text-[30px] font-extrabold tracking-[-0.6px] text-ink">Voices</Text>
                </View>
                <Text className='px-5 text-[13px] text-muted'>
                    Tap play to hear each voice
                </Text>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerClassName="gap-1.5 px-4"
                >
                    {topCards.map((voiceId) => {
                        const voice = voiceInfo(voiceId);
                        return (
                            <View key={voiceId} className="w-[168px] overflow-hidden rounded-tile" style={{ minHeight: 196, backgroundColor: voice.color }}>
                                <CardPicture voice={voice} />
                                <View className="flex-1 justify-between gap-2 p-3.5">
                                    <View className="flex-row items-start justify-between">
                                        <Text className="overflow-hidden rounded-tag bg-black/25 px-2 py-[3px] text-xs font-bold text-white">
                                            {tagFor(voiceId)}
                                        </Text>
                                        <PlayButton
                                            light
                                            playing={preview.playingId === voiceId}
                                            loading={preview.loadingId === voiceId}
                                            onPress={() => play(voiceId)}
                                        />
                                    </View>
                                    {/* A clone without a photo has nothing to fill the card */}
                                    {/* {!voice.image && !voice.photoPath && <Waveform bars={24} height={30} seed={11} color="rgba(255, 255, 255, 0.5)" />} */}
                                    <View className="gap-0.5">
                                        <Text className="text-lg font-bold text-white" numberOfLines={1}>
                                            {voice.name}
                                        </Text>
                                        <Text className="text-[13px] text-white/80">{voice.style}</Text>
                                    </View>
                                </View>
                            </View>
                        );
                    })}
                </ScrollView>
                <View className='flex-row items-baseline justify-between px-5 pt-3'>
                    <Text className='text-lg font-bold text-ink'>Library Voice</Text>
                </View>
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerClassName="gap-1.5 px-4"
                >
                    <Chip
                        small
                        label='All'
                        selected={!accent}
                        onPress={() => setAccent(null)}
                    />
                    {ACCENTS.map((item) => (
                        <Chip
                            key={item}
                            small
                            label={item}
                            selected={accent === item}
                            onPress={() => setAccent(item)}
                        />
                    ))}
                </ScrollView>
                <View className={listCard}>
                    {libraryVoices.map((voice, index) => (
                        <Pressable
                            key={voice.id}
                            accessibilityRole="button"
                            accessibilityState={{ selected: library === voice.id }}
                            onPress={() => choose(voice)}
                            className={`flex-row items-center gap-3 px-3.5 py-3 active:bg-card-muted ${index ? 'border-t border-line' : ''}`}
                        >
                            <View className={locked(voice) ? 'opacity-50' : undefined}>
                                <VoiceAvatar voice={voiceInfo(voice.id)} />
                            </View>
                            <View className={`flex-1 gap-0.5 ${locked(voice) ? 'opacity-50' : ''}`}>
                                {""}
                                <View className='flex-row items-center gap-2'>
                                    <Text className='text-base font-bold text-ink'>
                                        {voice.name}
                                    </Text>
                                    {library === voice.id && (
                                        <SymbolView
                                            name={{
                                                ios: "checkmark.circle.fill",
                                                android: "check_circle"
                                            }}
                                            size={16}
                                            tintColor={colors.accent}
                                        />
                                    )}
                                </View>
                                <Text className='text-[13px] text-muted'>
                                    {voice.style} • {voice.accent} {voice.gender.toLowerCase()}
                                </Text>
                            </View>
                            {/* The Play button goes here */}
                            <PlayButton
                                playing={preview.playingId === voice.id}
                                loading={preview.loadingId === voice.id}
                                onPress={() => play(voice.id)}
                            />
                        </Pressable>
                    ))}
                </View>
            </ScrollView>
        </View>
    );
}
