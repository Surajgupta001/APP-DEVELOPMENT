/**
 * Authentication Validation Utilities
 *
 * Centralized field validators for Muse AI email and password authentication.
 */

import { z } from 'zod';

export const authRegex = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  password: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/,
  fullName: /^[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ\s'’-]{1,59}$/,
} as const;

export interface FieldValidationResult {
  isValid: boolean;
  error: string | null;
}

export const authSchemas = {
  fullName: z
    .string()
    .trim()
    .min(1, 'Full name is required.')
    .min(2, 'Please enter at least 2 characters.')
    .max(60, 'Full name must be 60 characters or fewer.')
    .regex(authRegex.fullName, 'Please enter a valid name without numbers or special symbols.'),
  email: z.string().superRefine((value, ctx) => {
    if (!value.trim()) {
      ctx.addIssue({ code: 'custom', message: 'Email address is required.' });
    } else if (/\s/.test(value)) {
      ctx.addIssue({ code: 'custom', message: 'Email address cannot contain spaces.' });
    } else if (!authRegex.email.test(value.trim())) {
      ctx.addIssue({
        code: 'custom',
        message: 'Enter a valid email address (e.g. name@domain.com).',
      });
    }
  }),
  password: z
    .string()
    .min(1, 'Password is required.')
    .min(8, 'Password must be at least 8 characters.')
    .regex(authRegex.password, 'Use upper and lowercase letters, a number, and a symbol.'),
  requiredPassword: z.string().min(1, 'Password is required.'),
  passwordConfirmation: z
    .object({
      password: z.string(),
      confirmPassword: z.string().min(1, 'Please confirm your password.'),
    })
    .refine(({ password, confirmPassword }) => password === confirmPassword, {
      path: ['confirmPassword'],
      message: 'Passwords do not match.',
    }),
};

function toFieldValidationResult(
  schema: z.ZodType,
  value: unknown
): FieldValidationResult {
  const result = schema.safeParse(value);

  if (result.success) {
    return { isValid: true, error: null };
  }

  return {
    isValid: false,
    error: result.error.issues[0]?.message ?? 'Invalid value.',
  };
}

/**
 * Validates full name for Sign Up.
 */
export function validateFullName(value: string): FieldValidationResult {
  return toFieldValidationResult(authSchemas.fullName, value);
}

/**
 * Validates email address format (no spaces, valid domain).
 */
export function validateEmail(value: string): FieldValidationResult {
  return toFieldValidationResult(authSchemas.email, value);
}

export function validatePassword(
  value: string,
  options: { requireComplexity?: boolean } = {}
): FieldValidationResult {
  const schema =
    options.requireComplexity === false ? authSchemas.requiredPassword : authSchemas.password;

  return toFieldValidationResult(schema, value);
}

export function validateConfirmPassword(
  password: string,
  confirmPassword: string
): FieldValidationResult {
  return toFieldValidationResult(authSchemas.passwordConfirmation, {
    password,
    confirmPassword,
  });
}
