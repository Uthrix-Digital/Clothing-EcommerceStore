import { z } from 'zod';

// Rules every new password must meet. Shared by the schema below and the
// live checklist on the forms (client-safe). `label` is the checklist line;
// `message` is the schema error.
export const PASSWORD_RULES = [
  {
    key: 'length',
    label: 'Use at least 8 characters',
    message: 'Password must be at least 8 characters',
    test: (value: string) => value.length >= 8,
  },
  {
    key: 'number',
    label: 'Include at least one number',
    message: 'Password must contain a number',
    test: (value: string) => /\d/.test(value),
  },
  {
    key: 'special',
    label: 'Include at least one special character',
    message: 'Password must contain a special character (e.g. ! @ # $)',
    test: (value: string) => /[^A-Za-z0-9\s]/.test(value),
  },
] as const;

export const meetsPasswordRules = (value: string) =>
  PASSWORD_RULES.every((rule) => rule.test(value));

// New passwords: the rules above, plus Better Auth's maximum
// (maxPasswordLength). Sign-in has no rules so older passwords still work.
const newPassword = z
  .string()
  .max(128, 'Password must be at most 128 characters')
  .superRefine((value, ctx) => {
    for (const rule of PASSWORD_RULES) {
      if (!rule.test(value)) {
        ctx.addIssue({ code: 'custom', message: rule.message });
      }
    }
  });

const passwordsMatch = (data: { password: string; confirmPassword: string }) =>
  data.password === data.confirmPassword;

const passwordMismatch = {
  message: "Passwords don't match",
  path: ['confirmPassword'],
};

// Schema for signing users in
export const signInFormSchema = z.object({
  email: z.string().email('Invalid email address'),
  // No length rule on sign-in: an older, shorter password must still work
  password: z.string().min(1, 'Password is required'),
});

// Schema for signing up a user
export const signUpFormSchema = z
  .object({
    name: z.string().min(3, 'Name must be at least 3 characters'),
    email: z.string().email('Invalid email address'),
    password: newPassword,
    confirmPassword: z.string(),
  })
  .refine(passwordsMatch, passwordMismatch);

// Schema for asking for a password reset link
export const forgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

// Schema for choosing a new password from a reset link
export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, 'This reset link is invalid'),
    password: newPassword,
    confirmPassword: z.string(),
  })
  .refine(passwordsMatch, passwordMismatch);

// Schema for changing the password from the account page
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    password: newPassword,
    confirmPassword: z.string(),
  })
  .refine(passwordsMatch, passwordMismatch);

// Schema for adding a password to an account that only uses Google
export const setPasswordSchema = z
  .object({
    password: newPassword,
    confirmPassword: z.string(),
  })
  .refine(passwordsMatch, passwordMismatch);
