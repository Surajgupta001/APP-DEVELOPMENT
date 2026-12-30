import { Avatar } from '@/components/avatar';
import { NewVoiceOverButton } from '@/components/new-voice-over-buttons';
import Wordmark from '@/components/wordmark';
import colors from '@/constants/colors';
import { useUsageQuery } from '@/hooks/queries/use-usage-query';
import { useUser } from '@clerk/expo';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { View, Text, ScrollView, Platform, RefreshControl, Pressable } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

function greeting() {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
};

const tile = "gap-1.5 rounded-tile border border-line bg-card p-3.5";

export default function Home() {

    const { user } = useUser();

    const insets = useSafeAreaInsets();

    const [refreshing, setRefreshing] = useState(false);

    const usage = useUsageQuery();
    const loadFailed = usage.isError;

    const email = user?.primaryEmailAddress?.emailAddress ?? "";
    const name = user?.firstName || email.split("@")[0] || "there";

    const refresh = async () => {
        setRefreshing(true);
        await usage.refetch();
        setRefreshing(false);
    };

    return (
        <View className='flex-1 bg-background'>
            <ScrollView
                // iOS adds the status bar and tab bar insets to the first scroll view itself
                contentInsetAdjustmentBehavior="automatic"
                // Bottom padding leaves room for the floating "+" so the last card isn't hidden behind it
                contentContainerClassName="gap-2.5 px-4 pt-4 pb-[110px]"
                contentContainerStyle={Platform.OS === "android" ? { paddingTop: insets.top + 16 } : undefined}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
            >
                <View className='gap-3 px-1 mb-2'>
                    <View className="flex-row items-center justify-between">
                        <Wordmark height={35} color={colors.accent} />
                        <Pressable
                            accessibilityRole="button"
                            accessibilityLabel="Settings"
                            onPress={() => router.push("/settings")}
                            className="active:opacity-80"
                        >
                            <Avatar name={name} imageUrl={user?.hasImage ? user.imageUrl : null} />
                        </Pressable>
                    </View>
                    <View className='gap-0.5'>
                        <Text className="text-2xl font-extrabold tracking-[-0.4px] text-ink" numberOfLines={1}>
                            {greeting()}, {name}
                        </Text>
                        <Text className="text-[15px] text-muted">What should we voice today?</Text>
                    </View>
                </View>
                {loadFailed && (
                    <Text className='text-sm px1 text-danger'>
                        Couldn&aos;t load everything. Pull down to refresh.
                    </Text>
                )}
                <Pressable
                    accessibilityRole="button"
                    onPress={() => router.push("/new")}
                    className="min-h-[140px] gap-1 overflow-hidden rounded-tile bg-button p-4 active:opacity-80"
                >
                    {/* A studio mic, faded into the button blue on the left so the text stays readable */}
                    <Image
                        source={require("@/assets/images/new-voice-over.jpg")}
                        style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0 }}
                        contentFit="cover"
                        contentPosition="right"
                    />
                    <View className="mb-1.5 h-11 w-11 items-center justify-center rounded-button bg-white/20">
                        <SymbolView name={{ ios: "mic.fill", android: "mic" }} size={22} tintColor={colors["on-button"]} />
                    </View>
                    <Text className="text-xl font-bold text-on-button">New voice-over</Text>
                    <Text className="text-sm text-white/90">Describe it, the agent does the rest</Text>
                </Pressable>
                <View className='flex-row gap-2.5'>
                    <View className={`${tile} flex-1`}>
                        <Text className='text-[13px] text-muted'>This month</Text>
                        <Text className="text-[32px] font-extrabold tracking-[-0.6px] text-ink">
                            {usage.data?.left ?? "–"}
                            <Text className="text-[15px] font-semibold text-muted"> left</Text>
                        </Text>
                        <Text className="text-[13px] text-muted">of {usage.data?.limit ?? "–"} voice-overs</Text>
                        <View className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-line">
                            <View
                                className="h-full bg-accent"
                                style={{ width: usage.data ? `${(usage.data.left / usage.data.limit) * 100}%` : 0 }}
                            />
                        </View>
                    </View>
                </View>
            </ScrollView>
            <NewVoiceOverButton />
        </View>
    )
}