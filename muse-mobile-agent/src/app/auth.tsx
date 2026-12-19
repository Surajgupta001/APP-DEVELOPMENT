/**
 * Email Authentication Screen ('/auth')
 *
 * Unified Sign In & Sign Up screen with smooth mode transitions:
 * - Sign In: Email, Password, and optional session persistence
 * - Sign Up: Full Name, Email, Password, and password confirmation
 * - Real-time validation (on change after interaction, on blur, and on submit)
 */

import React, { useRef, useState, type ComponentRef } from 'react';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown, LinearTransition } from 'react-native-reanimated';
import {
  AlertCircleIcon,
  Mail01Icon,
  ShieldKeyIcon,
  Tick02Icon,
  UserIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Colors } from '@/constants/colors';
import { showToast } from '@/context/ToastContext';
import {
  mapAuthError,
  signInWithPassword,
  signUpWithEmail,
} from '@/services/auth';
import {
  validateConfirmPassword,
  validateEmail,
  validateFullName,
  validatePassword,
} from '@/utils/validation';
import {
  AuthBackground,
  AuthHeader,
  AuthInput,
  PrimaryButton,
  useAuthTheme,
} from '@/components/auth';

type AuthMode = 'signin' | 'signup';

interface TouchedFields {
  fullName: boolean;
  email: boolean;
  password: boolean;
  confirmPassword: boolean;
}

const INITIAL_TOUCHED: TouchedFields = {
  fullName: false,
  email: false,
  password: false,
  confirmPassword: false,
};

export default function AuthScreen() {
  const router = useRouter();
  const theme = useAuthTheme();
  const params = useLocalSearchParams<{ mode?: string; email?: string }>();

  const initialMode: AuthMode = params.mode === 'signup' ? 'signup' : 'signin';
  const [mode, setMode] = useState<AuthMode>(initialMode);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState(typeof params.email === 'string' ? params.email : '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [rememberSession, setRememberSession] = useState(true);

  const [touched, setTouched] = useState<TouchedFields>(INITIAL_TOUCHED);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const emailRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const passwordRef = useRef<ComponentRef<typeof TextInput> | null>(null);
  const confirmPasswordRef = useRef<ComponentRef<typeof TextInput> | null>(null);

  const isSignUp = mode === 'signup';

  const nameValidation = validateFullName(fullName);
  const emailValidation = validateEmail(email);
  const passwordValidation = validatePassword(password, {
    requireComplexity: isSignUp,
  });
  const confirmPasswordValidation = validateConfirmPassword(password, confirmPassword);

  const switchMode = (nextMode: AuthMode) => {
    if (nextMode === mode) return;
    Keyboard.dismiss();
    setMode(nextMode);
    setHasSubmitted(false);
    setFormError(null);
    setTouched(INITIAL_TOUCHED);
    setPassword('');
    setConfirmPassword('');
  };

  const markTouched = (field: keyof TouchedFields) => {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  };

  const handleSignIn = async () => {
    Keyboard.dismiss();
    setHasSubmitted(true);
    setFormError(null);

    if (!emailValidation.isValid || !passwordValidation.isValid) {
      return;
    }

    setSubmitting(true);
    try {
      await signInWithPassword({
        email,
        password,
        rememberSession,
      });

      showToast('Welcome back to Muse AI.');
    } catch (error) {
      const mapped = mapAuthError(error);
      setFormError(mapped.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignUp = async () => {
    Keyboard.dismiss();
    setHasSubmitted(true);
    setFormError(null);

    if (
      !nameValidation.isValid ||
      !emailValidation.isValid ||
      !passwordValidation.isValid ||
      !confirmPasswordValidation.isValid
    ) {
      return;
    }

    setSubmitting(true);
    try {
      await signUpWithEmail({ fullName, email, password });
      showToast('Account created! Welcome to Muse AI.');
    } catch (error) {
      const mapped = mapAuthError(error);
      setFormError(mapped.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: theme.background }]}
      edges={['top', 'bottom', 'left', 'right']}>
      <AuthBackground variant="subtle" />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <View style={styles.innerContainer}>
            <AuthHeader
              title={isSignUp ? 'Create your account' : 'Welcome back'}
              subtitle={
                isSignUp
                  ? 'Start your personalized AI workspace with Muse AI.'
                  : 'Sign in with your email and password to continue.'
              }
              onBack={() => {
                if (router.canGoBack()) {
                  router.back();
                } else {
                  router.replace('/');
                }
              }}
            />

            {/* Segmented Mode Switcher */}
            <View
              style={[
                styles.segmentedControl,
                {
                  backgroundColor: theme.segmentedBg,
                  borderColor: theme.cardBorder,
                },
              ]}>
              <Pressable
                onPress={() => switchMode('signin')}
                style={[
                  styles.segmentButton,
                  !isSignUp && [
                    styles.segmentActive,
                    { backgroundColor: theme.segmentedActiveBg },
                  ],
                ]}
                accessibilityRole="tab"
                accessibilityState={{ selected: !isSignUp }}>
                <Text
                  style={[
                    styles.segmentText,
                    { color: !isSignUp ? theme.textPrimary : theme.textSecondary },
                  ]}>
                  Sign In
                </Text>
              </Pressable>

              <Pressable
                onPress={() => switchMode('signup')}
                style={[
                  styles.segmentButton,
                  isSignUp && [
                    styles.segmentActive,
                    { backgroundColor: theme.segmentedActiveBg },
                  ],
                ]}
                accessibilityRole="tab"
                accessibilityState={{ selected: isSignUp }}>
                <Text
                  style={[
                    styles.segmentText,
                    { color: isSignUp ? theme.textPrimary : theme.textSecondary },
                  ]}>
                  Sign Up
                </Text>
              </Pressable>
            </View>

            {/* Form Card */}
            <Animated.View
              layout={LinearTransition.duration(220)}
              style={[
                styles.formCard,
                {
                  backgroundColor: theme.card,
                  borderColor: theme.cardBorder,
                },
              ]}>
              {formError ? (
                <Animated.View
                  entering={FadeIn.duration(180)}
                  style={[
                    styles.errorBanner,
                    {
                      backgroundColor: theme.errorBg,
                      borderColor: theme.error,
                    },
                  ]}>
                  <HugeiconsIcon
                    icon={AlertCircleIcon}
                    size={18}
                    color={theme.error}
                    strokeWidth={2}
                  />
                  <Text style={[styles.errorBannerText, { color: theme.error }]}>
                    {formError}
                  </Text>
                </Animated.View>
              ) : null}

              {isSignUp ? (
                <Animated.View entering={FadeInDown.duration(220)}>
                  <AuthInput
                    label="Full Name"
                    placeholder="Alex Morgan"
                    value={fullName}
                    onChangeText={(text) => {
                      setFullName(text);
                      setFormError(null);
                    }}
                    onBlur={() => markTouched('fullName')}
                    touched={touched.fullName || hasSubmitted}
                    error={nameValidation.error}
                    icon={UserIcon}
                    autoCapitalize="words"
                    autoComplete="name"
                    textContentType="name"
                    returnKeyType="next"
                    onSubmitEditing={() => emailRef.current?.focus()}
                  />
                </Animated.View>
              ) : null}

              <AuthInput
                inputRef={emailRef}
                label="Email Address"
                placeholder="you@domain.com"
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  setFormError(null);
                }}
                onBlur={() => markTouched('email')}
                touched={touched.email || hasSubmitted}
                error={emailValidation.error}
                icon={Mail01Icon}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
                onSubmitEditing={() => passwordRef.current?.focus()}
              />

              <AuthInput
                inputRef={passwordRef}
                label="Password"
                placeholder={isSignUp ? 'Create a strong password' : 'Enter your password'}
                value={password}
                onChangeText={(text) => {
                  setPassword(text);
                  setFormError(null);
                }}
                onBlur={() => markTouched('password')}
                touched={touched.password || hasSubmitted}
                error={passwordValidation.error}
                icon={ShieldKeyIcon}
                secureTextEntry
                autoCapitalize="none"
                autoComplete={isSignUp ? 'new-password' : 'current-password'}
                textContentType={isSignUp ? 'newPassword' : 'password'}
                returnKeyType={isSignUp ? 'next' : 'done'}
                onSubmitEditing={() => {
                  if (isSignUp) {
                    confirmPasswordRef.current?.focus();
                  } else {
                    handleSignIn();
                  }
                }}
              />

              {isSignUp ? (
                <AuthInput
                  inputRef={confirmPasswordRef}
                  label="Confirm Password"
                  placeholder="Re-enter your password"
                  value={confirmPassword}
                  onChangeText={(text) => {
                    setConfirmPassword(text);
                    setFormError(null);
                  }}
                  onBlur={() => markTouched('confirmPassword')}
                  touched={touched.confirmPassword || hasSubmitted}
                  error={confirmPasswordValidation.error}
                  icon={ShieldKeyIcon}
                  secureTextEntry
                  autoCapitalize="none"
                  autoComplete="new-password"
                  textContentType="newPassword"
                  returnKeyType="done"
                  onSubmitEditing={handleSignUp}
                />
              ) : null}

              {!isSignUp ? (
                <View style={styles.signInOptions}>
                  <Pressable
                    onPress={() => setRememberSession((prev) => !prev)}
                    style={styles.checkboxRow}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: rememberSession }}
                    accessibilityLabel="Remember authenticated session">
                    <View
                      style={[
                        styles.checkbox,
                        {
                          borderColor: rememberSession
                            ? theme.primary
                            : theme.inputBorder,
                          backgroundColor: rememberSession
                            ? theme.primary
                            : 'transparent',
                        },
                      ]}>
                      {rememberSession ? (
                        <HugeiconsIcon
                          icon={Tick02Icon}
                          size={13}
                          color={Colors.white}
                          strokeWidth={2.8}
                        />
                      ) : null}
                    </View>
                    <Text style={[styles.checkboxLabel, { color: theme.textSecondary }]}>
                      Remember session
                    </Text>
                  </Pressable>
                </View>
              ) : null}

              <View style={styles.submitWrapper}>
                <PrimaryButton
                  title={isSignUp ? 'Create Account' : 'Sign In'}
                  loading={submitting}
                  loadingText={isSignUp ? 'Creating account...' : 'Signing in...'}
                  onPress={isSignUp ? handleSignUp : handleSignIn}
                />
              </View>
            </Animated.View>

            {/* Bottom Mode Switch Link */}
            <View style={styles.bottomSwitchRow}>
              <Text style={[styles.bottomSwitchPrompt, { color: theme.textSecondary }]}>
                {isSignUp ? 'Already have an account?' : "Don't have an account?"}
              </Text>
              <Pressable
                onPress={() => switchMode(isSignUp ? 'signin' : 'signup')}
                hitSlop={8}
                accessibilityRole="button">
                <Text style={[styles.bottomSwitchAction, { color: theme.primary }]}>
                  {isSignUp ? 'Sign In' : 'Create Account'}
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 32,
  },
  innerContainer: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
  },
  segmentedControl: {
    flexDirection: 'row',
    borderRadius: 16,
    padding: 4,
    borderWidth: 1,
    marginBottom: 18,
  },
  segmentButton: {
    flex: 1,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentActive: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  segmentText: {
    fontSize: 14.5,
    fontWeight: '700',
    letterSpacing: -0.1,
  },
  formCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 20,
    elevation: 3,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
    marginBottom: 16,
  },
  errorBannerText: {
    flex: 1,
    fontSize: 13.5,
    fontWeight: '500',
    lineHeight: 19,
  },
  signInOptions: {
    marginTop: 4,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxLabel: {
    fontSize: 13.5,
    fontWeight: '500',
  },
  submitWrapper: {
    marginTop: 18,
  },
  bottomSwitchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 22,
  },
  bottomSwitchPrompt: {
    fontSize: 14,
    fontWeight: '500',
  },
  bottomSwitchAction: {
    fontSize: 14,
    fontWeight: '700',
  },
});
