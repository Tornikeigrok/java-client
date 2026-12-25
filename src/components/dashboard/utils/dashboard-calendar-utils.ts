import type { DayAvailability } from '../hooks/use-availability';
import type { Booking } from '../hooks/use-book-visit';

const pad = (n: number) => String(n).padStart(2, '0');

// Dates stay "YYYY-MM-DD" strings and are only ever read as local time: new Date('2026-12-24') would mean UTC, a day early in the US.
export const toDateKey = (date: Date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
export const fromDateKey = (key: string) => new Date(`${key}T00:00`);
export const daysBetween = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000;

// Months as one running number, so next and previous are +1 and -1 across years.
export const monthOf = (key: string) => Number(key.slice(0, 4)) * 12 + Number(key.slice(5, 7)) - 1;
export const monthStart = (month: number) => new Date(Math.floor(month / 12), month % 12, 1);

// The month as weeks of date keys, Sunday first; null pads the days that belong to its neighbours.
export function weeksOf(month: number): (string | null)[][] {
  const first = monthStart(month);
  const length = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const weeks = Math.ceil((first.getDay() + length) / 7);
  return Array.from({ length: weeks }, (_, week) =>
    Array.from({ length: 7 }, (_, weekday) => {
      const day = week * 7 + weekday - first.getDay() + 1;
      return day < 1 || day > length ? null : toDateKey(new Date(first.getFullYear(), first.getMonth(), day));
    }),
  );
}

export const minutesOf = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));

export function formatTime(time: string) {
  const [hour, minute] = time.split(':');
  return `${((Number(hour) + 11) % 12) + 1}:${minute} ${Number(hour) < 12 ? 'am' : 'pm'}`;
}

// The API sends all of today's open times; the ones that have already started are no use to anyone.
export function upcoming(days: DayAvailability[], now: Date) {
  const today = toDateKey(now);
  const minutes = now.getHours() * 60 + now.getMinutes();
  return days
    .filter((day) => day.date >= today)
    .map((day) => (day.date === today ? { ...day, slots: day.slots.filter((slot) => minutesOf(slot.time) > minutes) } : day))
    .filter((day) => day.slots.length > 0);
}

// The soonest visit still to come, today's included. The API sends the latest first.
export const nextVisit = (bookings: Booking[], today: string) =>
  bookings.filter(({ date, status }) => date >= today && (status === 'REQUESTED' || status === 'CONFIRMED')).at(-1);
