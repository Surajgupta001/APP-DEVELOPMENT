import { View, Text, KeyboardAvoidingView, Platform, TextInput, Pressable } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import colors from "@/constants/colors";
import { useState } from 'react';
import Wordmark from '@/components/wordmark';
import { isClerkAPIResponseError, useSignIn, useSignUp } from '@clerk/expo';
import { messageFor } from '@/lib/errors';
import CodeInput from '@/components/code-input';
import { router } from 'expo-router';

type Step = "email" | "name" | "code";

const field = "gap-1 border rounded-button border-line bg-card px-3.5 py-2.5";
const label = "text-[13px] text-muted";
const input = "min-h-6 p-0 text-base tracking-normal text-ink";

function isMissingAccount(error: unknown) {
    return (
        isClerkAPIResponseError(error) &&
        error.errors[0]?.code === 'form_identifier_not_found'
    )
};

export default function SignIn() {

    const inset = useSafeAreaInsets();

    const { signIn } = useSignIn();
    const { signUp } = useSignUp();

    const [email, setEmail] = useState("");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [code, setCode] = useState("");
    const [step, setStep] = useState<Step>("email");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const emailAddress = email.trim();
    // Only a new email goes through the name step, so a name we're signing up
    const isSigningUp = firstName.trim() !== "";

    const run = async (action: () => Promise<void>) => {
        setBusy(true);
        setError(null);
        try {
            await action();
        } catch (e) {
            setError(messageFor(e) ?? null);
        }
        setBusy(false);
    };

    // The submit functions for each step
    const sendCode = () => run(async () => {
        if (!emailAddress) return;
        const { error: sendError } = await signIn.emailCode.sendCode({
            emailAddress,
        });
        if (isMissingAccount(sendError)) return setStep("name");
        if (sendError) throw sendError;
        setStep("code");
    });

    // The createAccount function is called when the user is signing up and has entered their first and last name. It creates a new account using the Clerk signUp method.
    const createAccount = () => run(async () => {
        if (!firstName.trim() || !lastName.trim()) {
            throw new Error("Please enter your first and last name.");
        }
        const { error: createError } = await signUp.create({
            emailAddress,
            firstName: firstName.trim(),
            lastName: lastName.trim(),
        });

        if (createError) throw createError;
        const { error: sendError } = await signUp.verifications.sendEmailCode();
        if (sendError) throw sendError;
        setStep("code");
    });

    const finishOptions = {
        // Stack.Proctected in the root layout swaps the screen to the tabs when the user is signed in, so we don't need to navigate anywhere here.
        navigate: () => router.replace("/"),
    }

    // The verify function is called when the user has entered the 6-digit code sent to their email. It verifies the code using the Clerk signIn method.
    const verify = (value = code) => {
        if (value.length < 6 || busy) return;
        return (run(async () => {
            if (isSigningUp) {
                const { error: verifyError } = await signUp.verifications.verifyEmailCode({
                    code: value,
                });
                if (verifyError) throw verifyError;
                if (signUp.status !== 'complete') {
                    throw new Error('Sign-up needs  more details. Check the required in the Clerk dashboard.');
                }
                await signUp.finalize(finishOptions);
            } else {
                const { error: verifyError } = await signIn.emailCode.verifyCode({
                    code: value,
                });
                if (verifyError) throw verifyError;
                if (signIn.status !== 'complete') {
                    throw new Error('This account needs sign-in step we don\'t support yet.');
                }
                await signIn.finalize(finishOptions);
            }
        }))
    };

    const startOver = () => {
        setStep("email");
        setFirstName("");
        setLastName("");
        setCode("");
        setError(null);
    };

    const submit = { email: sendCode, name: createAccount, code: () => verify() }[step];


    return (
        <KeyboardAvoidingView
            className='flex-1 bg-background'
            behavior={Platform.OS === 'ios' ? 'padding' : "height"}
        >
            <View
                className='justify-center flex-1 gap-4 px-7'
                style={{
                    paddingTop: inset.top,
                    paddingBottom: inset.bottom + 16
                }}
            >
                <View className='gap-3 mb-2'>
                    <Wordmark height={100} color={colors.accent} />
                    <Text className='text-[17px] text-muted'>
                        Your ideas, your voice, your world in minutes.
                    </Text>
                </View>
                {
                    step === 'email' && (
                        <View className={field}>
                            <Text className={label}>Email</Text>
                            <TextInput
                                value={email}
                                onChangeText={setEmail}
                                placeholder="you@example.com"
                                placeholderTextColor={colors.muted}
                                autoCapitalize="none"
                                autoComplete="email"
                                keyboardType="email-address"
                                textContentType="emailAddress"
                                returnKeyType="go"
                                className={input}
                            />
                        </View>
                    )
                }
                {/* Name step: A new email gives its first and last name here */}
                {
                    step === 'name' && (
                        <>
                            <View>
                                <Text className="mb-0.5 text-xl font-bold text-ink">Create your account</Text>
                                <Text className="text-[13px] text-muted">{emailAddress}</Text>
                            </View>
                            <View className="flex-row gap-2.5">
                                <View className={`${field} flex-1`}>
                                    <Text className="text-[13px] text-muted">First name</Text>
                                    <TextInput
                                        value={firstName}
                                        onChangeText={setFirstName}
                                        autoCapitalize="words"
                                        autoComplete="given-name"
                                        textContentType="givenName"
                                        autoFocus
                                        returnKeyType="next"
                                        className={input}
                                    />
                                </View>
                                <View className={`${field} flex-1`}>
                                    <Text className="text-[13px] text-muted">Last name</Text>
                                    <TextInput
                                        value={lastName}
                                        onChangeText={setLastName}
                                        autoCapitalize="words"
                                        autoComplete="family-name"
                                        textContentType="familyName"
                                        returnKeyType="go"
                                        onSubmitEditing={createAccount}
                                        className={input}
                                    />
                                </View>
                            </View>
                        </>
                    )
                }
                {/* Code step: six boxes for the emailed code */}
                {
                    step === 'code' && (
                        <View className='gap-2.5'>
                            <Text className={label}>Code sent to {emailAddress}</Text>
                            {/* Six input fields for the 6-digit code */}
                            <CodeInput
                                value={code}
                                onChangeText={setCode}
                                onComplete={verify}
                            />
                        </View>
                    )
                }
                {error && <Text className='text-sm text-danger'>{error}</Text>}
                <Pressable
                    accessibilityRole='button'
                    disabled={busy}
                    onPress={submit}
                    className='h-[52px] items-center justify-center rounded-button bg-button active:opacity-80'
                >
                    <Text className='text-base font-bold text-on-button'>Continue</Text>
                </Pressable>
                {
                    step === 'email' ? (
                        <Text className='text-center text-[13px] text-muted'>
                            We'll email you a 6-digit code to sign in. By continuing, you agree to our Terms of Service and Privacy Policy.
                        </Text>
                    ) : (
                        <Pressable
                            accessibilityRole='button'
                            onPress={startOver}
                            hitSlop={8}
                        >
                            <Text className='text-center text-[15px] font-bold text-accent'>
                                Use a different email
                            </Text>
                        </Pressable>
                    )
                }
            </View>
        </KeyboardAvoidingView>
    );
}