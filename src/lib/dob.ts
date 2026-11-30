/**
 * Pure helpers for passenger dates of birth.
 *
 * Passengers usually share only their age, but IRCTC's form asks for a date of
 * birth, so one is generated to match the age (or the real one is entered).
 * Dates are stored as `YYYY-MM-DD` and shown / typed as `DD-MM-YYYY`, the only
 * format IRCTC's field accepts.
 */
import { addDays, differenceInCalendarDays, format, max, startOfDay, startOfYear, subDays, subYears } from "date-fns";

export const MIN_PASSENGER_AGE = 1;
export const MAX_PASSENGER_AGE = 150;

/** A generated date keeps giving the same age for at least this many days. */
const GENERATED_DOB_VALID_DAYS = 120;

/** Completed years between `dob` and `today`. */
export function getAgeFromDob(dob: Date, today: Date = new Date()): number {
  const birthdayPending =
    today.getMonth() < dob.getMonth() ||
    (today.getMonth() === dob.getMonth() && today.getDate() < dob.getDate());
  return today.getFullYear() - dob.getFullYear() - (birthdayPending ? 1 : 0);
}

export const isValidPassengerAge = (age: number): boolean =>
  Number.isInteger(age) && age >= MIN_PASSENGER_AGE && age <= MAX_PASSENGER_AGE;

/** Earliest and latest dates of birth that give an accepted passenger age. */
export function getDobBounds(today: Date = new Date()): { minDob: Date; maxDob: Date } {
  const day = startOfDay(today);
  return {
    // The day after the (MAX + 1)th birthday would have fallen.
    minDob: addDays(subYears(day, MAX_PASSENGER_AGE + 1), 1),
    maxDob: subYears(day, MIN_PASSENGER_AGE),
  };
}

/**
 * A random date of birth for `age`: born in (current year - age), on or before
 * today's day and month, so the date gives exactly that age. Dates whose next
 * birthday is close are excluded, so the age does not change before the ticket
 * is booked.
 */
export function generateDobForAge(age: number, today: Date = new Date(), random: () => number = Math.random): Date {
  const latest = subYears(startOfDay(today), age);
  // 363, not 365: leaves room for leap days between the two years.
  const earliest = max([startOfYear(latest), subDays(latest, 363 - GENERATED_DOB_VALID_DAYS)]);
  const span = differenceInCalendarDays(latest, earliest);
  return subDays(latest, Math.floor(random() * (span + 1)));
}

const buildDate = (year: number, month: number, day: number): Date | null => {
  const date = new Date(year, month - 1, day);
  const matches = date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  return matches ? date : null;
};

/** Parses typed `DD-MM-YYYY`; null unless it is a real date giving an accepted age. */
export function parseDobInput(text: string, today: Date = new Date()): Date | null {
  const match = /^(\d{1,2})-(\d{1,2})-(\d{4})$/.exec(text.trim());
  if (!match) return null;
  const date = buildDate(Number(match[3]), Number(match[2]), Number(match[1]));
  return date && isValidPassengerAge(getAgeFromDob(date, today)) ? date : null;
}

/** Parses a stored `YYYY-MM-DD` value. */
export function parseStoredDob(value: unknown): Date | null {
  if (typeof value !== "string") return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return match ? buildDate(Number(match[1]), Number(match[2]), Number(match[3])) : null;
}

export const toStoredDob = (date: Date): string => format(date, "yyyy-MM-dd");

export const toDobInput = (date: Date): string => format(date, "dd-MM-yyyy");

/**
 * Formats what is being typed or pasted into the DOB field towards
 * `DD-MM-YYYY`: digits get their dashes added, and pasted `D/M/YYYY` or
 * `YYYY-MM-DD` dates are converted.
 */
export function maskDobInput(raw: string): string {
  const text = raw.trim();

  const iso = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(text);
  if (iso) return `${iso[3].padStart(2, "0")}-${iso[2].padStart(2, "0")}-${iso[1]}`;

  // A separator typed after a one-digit month closes it: 04-3- is 04-03-.
  const closedMonth = /^(\d{2})-(\d)\D$/.exec(text);
  if (closedMonth) return `${closedMonth[1]}-0${closedMonth[2]}-`;

  // Already in shape (including edits in the middle of a date): leave it alone
  // so the caret does not jump.
  if (/^\d{0,2}-\d{0,2}-\d{0,4}$/.test(text)) return text;

  const separated = /^(\d{1,2})[/. ](\d{1,2})[/. ](\d{4})$/.exec(text);
  if (separated) return `${separated[1].padStart(2, "0")}-${separated[2].padStart(2, "0")}-${separated[3]}`;

  const parts = text.split(/\D/);
  let digits = "";
  parts.forEach((part, index) => {
    // "4-" means day (or month) 04.
    const closed = index < parts.length - 1;
    const isDayOrMonth = digits.length === 0 || digits.length === 2;
    digits += closed && isDayOrMonth && part.length === 1 ? `0${part}` : part;
  });
  digits = digits.slice(0, 8);

  const masked = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join("-");
  const endsWithSeparator = /\D$/.test(text) && (digits.length === 2 || digits.length === 4);
  return endsWithSeparator ? `${masked}-` : masked;
}
