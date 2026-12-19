/**
 * Centralized email and password authentication for Muse AI.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Session, User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

const REMEMBER_SESSION_KEY = 'muse_remember_session';

export interface AuthServiceError {
  message: string;
  code:
    | 'INVALID_CREDENTIALS'
    | 'EMAIL_NOT_CONFIRMED'
    | 'USER_ALREADY_EXISTS'
    | 'WEAK_PASSWORD'
    | 'RATE_LIMITED'
    | 'NETWORK_ERROR'
    | 'UNKNOWN';
}

export class MuseAuthError extends Error {
  public readonly code: AuthServiceError['code'];

  constructor(message: string, code: AuthServiceError['code']) {
    super(message);
    this.name = 'MuseAuthError';
    this.code = code;
  }
}

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function mapAuthError(error: unknown): MuseAuthError {
  if (error instanceof MuseAuthError) {
    return error;
  }

  const rawMessage =
    typeof error === 'object' && error !== null && 'message' in error
      ? String((error as { message?: unknown }).message ?? '')
      : typeof error === 'string'
        ? error
        : 'An unexpected authentication error occurred.';

  const rawCode =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '').toLowerCase()
      : '';
  const lower = rawMessage.toLowerCase();

  if (
    lower.includes('network request failed') ||
    lower.includes('failed to fetch') ||
    lower.includes('network error') ||
    lower.includes('unable to resolve host') ||
    rawCode === 'fetch_error'
  ) {
    return new MuseAuthError(
      'Unable to connect to Muse AI servers. Check your internet connection and try again.',
      'NETWORK_ERROR'
    );
  }

  if (
    rawCode === 'invalid_credentials' ||
    lower.includes('invalid login credentials') ||
    lower.includes('invalid email or password')
  ) {
    return new MuseAuthError(
      'Incorrect email or password. Please try again.',
      'INVALID_CREDENTIALS'
    );
  }

  if (rawCode === 'email_not_confirmed' || lower.includes('email not confirmed')) {
    return new MuseAuthError(
      'This account requires email confirmation. Disable email confirmations in Supabase for immediate signup.',
      'EMAIL_NOT_CONFIRMED'
    );
  }

  if (
    rawCode === 'user_already_exists' ||
    rawCode === 'email_exists' ||
    lower.includes('already registered') ||
    lower.includes('already exists')
  ) {
    return new MuseAuthError(
      'An account with this email already exists. Try signing in.',
      'USER_ALREADY_EXISTS'
    );
  }

  if (rawCode === 'weak_password' || lower.includes('password should be')) {
    return new MuseAuthError(
      'Password does not meet the configured security requirements.',
      'WEAK_PASSWORD'
    );
  }

  if (
    rawCode === 'over_email_send_rate_limit' ||
    rawCode === 'over_request_rate_limit' ||
    lower.includes('rate limit') ||
    lower.includes('for security purposes') ||
    lower.includes('too many requests')
  ) {
    return new MuseAuthError(
      'Too many login attempts. Please wait before trying again.',
      'RATE_LIMITED'
    );
  }

  return new MuseAuthError(rawMessage || 'Something went wrong. Please try again.', 'UNKNOWN');
}

export async function setRememberSessionPreference(remember: boolean): Promise<void> {
  await AsyncStorage.setItem(REMEMBER_SESSION_KEY, remember ? 'true' : 'false');
}

export async function getRememberSessionPreference(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(REMEMBER_SESSION_KEY);
    return value !== 'false';
  } catch (error) {
    console.warn('Unable to read the remember-session preference; keeping the session persisted.', error);
    return true;
  }
}

export async function signUpWithEmail(params: {
  fullName: string;
  email: string;
  password: string;
}): Promise<{ session: Session; user: User }> {
  const { data, error } = await supabase.auth.signUp({
    email: normalizeEmail(params.email),
    password: params.password,
    options: {
      data: {
        full_name: params.fullName.trim(),
        name: params.fullName.trim(),
      },
    },
  });

  if (error) {
    throw mapAuthError(error);
  }

  if (data.user?.identities?.length === 0) {
    throw new MuseAuthError(
      'An account with this email already exists. Try signing in.',
      'USER_ALREADY_EXISTS'
    );
  }

  if (!data.session || !data.user) {
    throw new MuseAuthError(
      'Signup did not create a session. Turn off email confirmations in Supabase Authentication settings.',
      'EMAIL_NOT_CONFIRMED'
    );
  }

  return { session: data.session, user: data.user };
}

export async function signInWithPassword(params: {
  email: string;
  password: string;
  rememberSession: boolean;
}): Promise<{ session: Session; user: User }> {
  await setRememberSessionPreference(params.rememberSession);

  const { data, error } = await supabase.auth.signInWithPassword({
    email: normalizeEmail(params.email),
    password: params.password,
  });

  if (error) {
    throw mapAuthError(error);
  }

  if (!data.session || !data.user) {
    throw new MuseAuthError('Unable to establish a valid session.', 'UNKNOWN');
  }

  return { session: data.session, user: data.user };
}

export async function signOutUser(): Promise<void> {
  const { error } = await supabase.auth.signOut();
  if (error) {
    throw mapAuthError(error);
  }
}
