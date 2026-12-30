import Wordmark from '@/components/wordmark';
import colors from '@/constants/colors';
import { useLocalSearchParams } from 'expo-router'
import { Text, ScrollView } from 'react-native'
import { PricingTable, UserProfile } from '@clerk/expo/web';

function appLink(url?: string) {
    return url && /^(voxoraai|voxora|exps?):\/\//.test(url) ? url : undefined;
}

export default function Upgrade() {

    const params = useLocalSearchParams<{
        return?: string;
        manage?: string;
        __clerk_state?: string;
        __clerk_error_code?: string;
    }>();

    const backToApp = appLink(params.return);
    const signInFailed = params.__clerk_error_code === "session_transfer_failed";
    // Clerk only accepts http(s) redirect URLs on an allowed origin. Send checkout back to the
    // web app's index page instead of the custom app scheme (which Clerk rejects).
    const webReturn = typeof window !== "undefined" ? `${window.location.origin}/` : undefined;

    const manage = params.manage === '1';
    const appearance = {
        variables: {
            colorPrimary: colors.button,
            fontFamily: "inherit",
        }
    }

    return (
        <ScrollView className="flex-1 bg-background" contentContainerClassName="mx-auto w-full max-w-[760px] gap-5 px-4 py-10">
            <Wordmark height={56} color={colors.accent} />
            <Text className="text-[28px] font-extrabold tracking-[-0.4px] text-ink">
                {manage ? "Your subscription" : "Pick your plan"}
            </Text>
            <Text className="text-[15px] text-muted">
                {manage
                    ? "Cancel or switch your plan, update your card and see invoices. A cancelled plan stays active until the end of the period you paid for."
                    : "Billing by Clerk. In development, pay with Stripe's test card 4242 4242 4242 4242, any future date and any CVC."}
            </Text>

            {signInFailed && (
                <Text className="p-3 text-sm rounded-button bg-warn-soft text-warn">
                    We couldn&apos;t sign you in automatically ({params.__clerk_error_code ?? "unknown error"}). Go back to
                    Timbr and tap Upgrade again, or sign in with the same email you use in the app.
                </Text>
            )}

            {manage ? (
                <UserProfile
                    routing="hash"
                    appearance={appearance}
                />
            ) : (
                <PricingTable
                    for="user"
                    newSubscriptionRedirectUrl={webReturn}
                    appearance={appearance}
                />
            )}

            {backToApp && (
                // A real anchor lets the browser hand the custom app scheme off to the app;
                // window.location.assign to a custom scheme is blocked on mobile browsers.
                <a href={backToApp} style={{ alignSelf: "center", padding: 12, textDecoration: "none" }}>
                    <Text className="text-base font-bold text-accent">
                        Back to Voxora
                    </Text>
                </a>
            )}
        </ScrollView>
    );
}