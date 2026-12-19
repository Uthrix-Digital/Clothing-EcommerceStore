import { currencyConfig } from '@/config/currency';
import { businessConfig } from '@/config/business';

// Format number with decimal places
export function formatNumberWithDecimal(num: number): string {
  const [int, decimal] = num.toString().split('.');
  return decimal ? `${int}.${decimal.padEnd(2, '0')}` : `${int}.00`;
}

// Round number to 2 decimal places
export function round2(value: number | string) {
  if (typeof value === 'number') {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  } else if (typeof value === 'string') {
    return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
  } else {
    throw new Error('Value is not a number or string');
  }
}

// Built once per module: constructing Intl formatters is the costly part.
const currencyFormat = (fractionDigits: number) =>
  new Intl.NumberFormat(currencyConfig.locale, {
    style: 'currency',
    currency: currencyConfig.code,
    currencyDisplay: currencyConfig.display,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  });
const CURRENCY_FORMATTER = currencyFormat(2);
const WHOLE_CURRENCY_FORMATTER = currencyFormat(0);

// Format an amount in the store currency: formatCurrency('1250') → "Rs 1,250.00".
// Pass { cents: false } for marketing copy ("Free shipping over Rs 15,000").
export function formatCurrency(
  amount: number | string | null,
  { cents = true }: { cents?: boolean } = {}
) {
  const value = typeof amount === 'string' ? Number(amount) : amount;
  if (value === null || !Number.isFinite(value)) return '—';
  return (cents ? CURRENCY_FORMATTER : WHOLE_CURRENCY_FORMATTER).format(value);
}

// Format Number
const NUMBER_FORMATTER = new Intl.NumberFormat(currencyConfig.locale);

export function formatNumber(number: number) {
  return NUMBER_FORMATTER.format(number);
}

// Shorten UUID
export function formatId(id: string) {
  return `..${id.substring(id.length - 6)}`;
}

// "1 item", "3 items"
export function pluralize(count: number, one: string, other = `${one}s`) {
  return `${count} ${count === 1 ? one : other}`;
}

// A date for customers, in the store's time zone so the server and the
// browser print the same text: formatDate(d, { dateStyle: 'medium' })
export function formatDate(
  date: Date | string,
  options: Intl.DateTimeFormatOptions
) {
  return new Intl.DateTimeFormat('en', {
    timeZone: businessConfig.timeZone,
    ...options,
  }).format(new Date(date));
}

// Format date and times
export const formatDateTime = (dateString: Date) => {
  const dateTimeOptions: Intl.DateTimeFormatOptions = {
    month: 'short', // abbreviated month name (e.g., 'Oct')
    year: 'numeric', // abbreviated month name (e.g., 'Oct')
    day: 'numeric', // numeric day of the month (e.g., '25')
    hour: 'numeric', // numeric hour (e.g., '8')
    minute: 'numeric', // numeric minute (e.g., '30')
    hour12: true, // use 12-hour clock (true) or 24-hour clock (false)
  };
  const dateOptions: Intl.DateTimeFormatOptions = {
    weekday: 'short', // abbreviated weekday name (e.g., 'Mon')
    month: 'short', // abbreviated month name (e.g., 'Oct')
    year: 'numeric', // numeric year (e.g., '2023')
    day: 'numeric', // numeric day of the month (e.g., '25')
  };
  const timeOptions: Intl.DateTimeFormatOptions = {
    hour: 'numeric', // numeric hour (e.g., '8')
    minute: 'numeric', // numeric minute (e.g., '30')
    hour12: true, // use 12-hour clock (true) or 24-hour clock (false)
  };
  const formattedDateTime: string = new Date(dateString).toLocaleString(
    'en-US',
    dateTimeOptions
  );
  const formattedDate: string = new Date(dateString).toLocaleString(
    'en-US',
    dateOptions
  );
  const formattedTime: string = new Date(dateString).toLocaleString(
    'en-US',
    timeOptions
  );
  return {
    dateTime: formattedDateTime,
    dateOnly: formattedDate,
    timeOnly: formattedTime,
  };
};
