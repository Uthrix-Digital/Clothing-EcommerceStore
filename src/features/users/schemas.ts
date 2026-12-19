import { z } from 'zod';
import { optionalPhoneNumber } from '@/lib/validation';
import { OTP_LENGTH } from '@/features/users/phone-otp';

// Schema for updating the user profile
export const updateProfileSchema = z.object({
  // Messages are keys of the `validation` messages
  name: z.string().min(3, 'Name must be at least 3 characters'),
  email: z.string().min(3, 'Email must be at least 3 characters'),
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
        .length(OTP_LENGTH, 'Enter the 6-digit code from the SMS')
        .regex(/^\d+$/, 'Enter the 6-digit code from the SMS')
    ),
});
