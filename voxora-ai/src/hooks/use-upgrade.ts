import { useAuth, useUser } from "@clerk/expo";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import Constants from "expo-constants";
import * as Linking from "expo-linking";
import { Alert, AppState, Platform } from "react-native";
import { isSessionTransferError, openInBrowser, prepareSessionTransfer } from "@clerk/expo/native-to-web"
import * as webBrowser from "expo-web-browser";
import { queryKeys } from "@/lib/query/keys";
import { messageFor } from "@/lib/errors";

function isLocalHost(hostname: string) {
    return (
        hostname === "localhost" ||
        hostname === "127.0.0.1" ||
        /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(hostname)
    );
}

function upgradePageUrl() {
    if (process.env.EXPO_PUBLIC_UPGRADE_URL) return process.env.EXPO_PUBLIC_UPGRADE_URL;
    const host = Constants.expoConfig?.hostUri;
    if (!host) return null;
    // The local Expo dev server speaks HTTP; only tunneled/remote hosts use HTTPS
    const hostname = host.split(":")[0];
    return `${isLocalHost(hostname) ? "http" : "https"}://${host}/upgrade`;
};

function nextTimeAppIsActive() {
    return new Promise<void>((resolve) => {
        const subscription = AppState.addEventListener("change", (state) => {
            if (state !== "active") return;
            subscription.remove();
            resolve();
        })
    })
};

export function useUpgrade() {

    const { getToken } = useAuth();
    const { user } = useUser();
    const queryClient = useQueryClient();

    const open = async (manage: boolean) => {
        const page = upgradePageUrl();
        if (!page) {
            throw new Error("Couldn't find the upgrade page. Start the app with bunx expo start");
        }

        const returnUrl = Linking.createURL("settings");
        const destination = `${page}?return=${encodeURIComponent(returnUrl)}${manage ? "&manage=1" : ""}`;

        try {
            if (Platform.OS === "android") {
                await openInBrowser({ destination });
                await nextTimeAppIsActive();
            } else {
                const transfer = await prepareSessionTransfer({
                    destination,
                    presentation: "browser",
                });
                await webBrowser.openAuthSessionAsync(transfer.url, returnUrl);
            }
        } catch (error) {
            if (isSessionTransferError(error) && error.code === "feature_not_enabled") {
                throw new Error("Turn on Native to web SSO in your Clerk dashboard to enable this feature.");
            }
            throw error;
        }

        // Fetch a fresh session token so has({ plan: "pro" }) see the new plan
        await getToken({
            skipCache: true,
        });
        await user?.reload();
        await queryClient.invalidateQueries({
            queryKey: queryKeys.subscription(user?.id)
        });
    };

    return useMutation({
        mutationFn: (options: {
            manage?: boolean;
        } | void) => open(!!(options && options.manage)),
        onError: (error) => {
            Alert.alert("Couldn't open the plans", messageFor(error));
        }
    })
};