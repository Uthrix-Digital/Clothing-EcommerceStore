import { z } from 'zod';
// Direct import: the utils barrel pulls in ESM-only query-string, which
// Jest can't load, so schema tests couldn't import this file
import { formatNumberWithDecimal } from '@/lib/utils/format';
import { normalizePhone } from '@/lib/phone';

export const currency = z
  .string()
  .refine(
    (value) => /^\d+(\.\d{2})?$/.test(formatNumberWithDecimal(Number(value))),
    'Price must have exactly two decimal places'
  );

// Messages are keys of the `validation` messages (translated where shown)
const PHONE_MESSAGE = 'phoneInvalid';

// A phone number as typed (077 123 4567, +94 77…) → E.164 (+94771234567)
export const phoneNumber = z
  .string()
  .trim()
  .min(1, 'phoneRequired')
  .transform((value, ctx) => {
    const e164 = normalizePhone(value);
    if (!e164) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: PHONE_MESSAGE });
      return z.NEVER;
    }
    return e164;
  });

// The same, but an empty field means "no phone number" (null)
export const optionalPhoneNumber = z
  .string()
  .trim()
  .transform((value, ctx) => {
    if (!value) return null;
    const e164 = normalizePhone(value);
    if (!e164) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: PHONE_MESSAGE });
      return z.NEVER;
    }
    return e164;
  });

// Optional translation of a text field (e.g. a Sinhala name): trimmed, and
// blank is stored as null so the store falls back to the English
export const optionalTranslation = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep it under ${max.toLocaleString('en')} characters`)
    .nullish()
    .transform((value) => value || null);
