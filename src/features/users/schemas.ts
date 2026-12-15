import { z } from 'zod';
import { optionalPhoneNumber } from '@/lib/validation';
import { OTP_LENGTH } from '@/features/users/phone-otp';

// Schema for updating the user profile
export const updateProfileSchema = z.object({
  // Messages are keys of the `validation` messages
  name: z.string().min(3, 'nameMin3'),
  email: z.string().min(3, 'emailMin3'),
});

// Schema to update users
export const updateUserSchema = updateProfileSchema.extend({
  id: z.string().min(1, 'ID is required'),
  role: z.string().min(1, 'Role is required'),
});

// The customer's own account details: name and phone (the email is the
// sign-in identity and is not editable here)
export const accountDetailsSchema = updateProfileSchema.extend({
  phone: optionalPhoneNumber,
});

// A verification code as typed (spaces allowed)
export const phoneCodeSchema = z.object({
  code: z
    .string()
    .transform((v) => v.replace(/\s/g, ''))
    .pipe(
      z
        .string()
        .length(OTP_LENGTH, 'codeDigits')
        .regex(/^\d+$/, 'codeDigits')
    ),
});
