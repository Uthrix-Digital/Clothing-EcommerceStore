import { z } from 'zod';

// Rules every new password must meet. Shared by the schema below and the
// live checklist on the forms (client-safe). `key` names the checklist line
// (auth.rules.<key>); `message` is the schema error, a key of the
// `validation` messages, like every message in this file.
export const PASSWORD_RULES = [
  {
    key: 'length',
    message: 'passwordMin',
    test: (value: string) => value.length >= 8,
  },
  {
    key: 'number',
    message: 'passwordNumber',
    test: (value: string) => /\d/.test(value),
  },
  {
    key: 'special',
    message: 'passwordSpecial',
    test: (value: string) => /[^A-Za-z0-9\s]/.test(value),
  },
] as const;

export const meetsPasswordRules = (value: string) =>
  PASSWORD_RULES.every((rule) => rule.test(value));

// New passwords: the rules above, plus Better Auth's maximum
// (maxPasswordLength). Sign-in has no rules so older passwords still work.
const newPassword = z
  .string()
  .max(128, 'passwordMax')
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
  message: 'passwordsMismatch',
  path: ['confirmPassword'],
};

// Schema for signing users in
export const signInFormSchema = z.object({
  email: z.string().email('emailInvalid'),
  // No length rule on sign-in: an older, shorter password must still work
  password: z.string().min(1, 'passwordRequired'),
});

// Schema for signing up a user
export const signUpFormSchema = z
  .object({
    name: z.string().min(3, 'nameMin3'),
    email: z.string().email('emailInvalid'),
    password: newPassword,
    confirmPassword: z.string(),
  })
  .refine(passwordsMatch, passwordMismatch);

// Schema for asking for a password reset link
export const forgotPasswordSchema = z.object({
  email: z.string().email('emailInvalid'),
});

// Schema for choosing a new password from a reset link
export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, 'resetLinkInvalid'),
    password: newPassword,
    confirmPassword: z.string(),
  })
  .refine(passwordsMatch, passwordMismatch);

// Schema for changing the password from the account page
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'currentPasswordRequired'),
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
