import { focusManager, onlineManager, QueryClient } from "@tanstack/react-query";
import { AppState, Platform } from "react-native";
import * as Network from "expo-network";

export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 30_000, // 30 seconds
            retry: 1,
        },
    },
});

if (Platform.OS !== "web") {

    // React Native has no window focus, so refetch stale queries when the app comes back to the foreground
    focusManager.setEventListener((setFocused) => {
        const subscription = AppState.addEventListener("change", (state) => setFocused(state === "active"));
        return () => subscription.remove()
    });

    // Pause queries when offline and retry them as soon as the phone reconnects
    onlineManager.setEventListener((setOnline) => {
        const subscription = Network.addNetworkStateListener((state) => setOnline(!!state.isConnected));
        return () => subscription.remove();
    });
}