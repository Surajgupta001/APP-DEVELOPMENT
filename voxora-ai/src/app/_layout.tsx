import { Stack } from "expo-router";
import { ClerkProvider, useAuth } from '@clerk/expo'
import { tokenCache } from '@clerk/expo/token-cache'
import { setAudioModeAsync } from 'expo-audio';

import "../global.css";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/query/client";

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!

if (!publishableKey) {
  throw new Error('Add your Clerk Publishable Key to the .env file')
};

// Play voice-overs even when the iPhone's switch is on, like any audio app
setAudioModeAsync({
  playsInSilentMode: true
}).catch(() => {})

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <ClerkProvider publishableKey={publishableKey} tokenCache={tokenCache}>
        <RootNavigator />
      </ClerkProvider>
    </QueryClientProvider>
  )
}

function RootNavigator() {

  const { isLoaded, isSignedIn } = useAuth();
  if (!isLoaded) return null;

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={isSignedIn}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="settings" options={{ presentation: "modal" }} />
        <Stack.Screen name="new" options={{ presentation: "modal" }} />
      </Stack.Protected>
      <Stack.Protected guard={!isSignedIn}>
        <Stack.Screen name="sign-in" />
      </Stack.Protected>
    </Stack>
  );
}
