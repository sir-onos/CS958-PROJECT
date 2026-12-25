/**
 * Dates come from the API in two forms. A calendar day ("2027-01-07") has no time zone.
 * An instant ("2027-01-07T10:20:00Z") is always shown in the clinic's time zone, not the reader's.
 */
const day = (date: string) => new Date(`${date}T12:00:00Z`);
const formatDay = (options: Intl.DateTimeFormatOptions) => {
  const format = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', ...options });
  // British English puts a comma after the weekday in some browsers and not in others.
  return (date: string) => format.format(day(date)).replace(',', '');
};

export const longDay = formatDay({ weekday: 'long', day: 'numeric', month: 'long' });
export const fullDate = formatDay({ day: 'numeric', month: 'long', year: 'numeric' });
export const shortDate = formatDay({ day: 'numeric', month: 'long' });
export const weekday = formatDay({ weekday: 'short' });
export const month = formatDay({ month: 'short' });
export const monthAndYear = formatDay({ month: 'long', year: 'numeric' });
export const dayNumber = (date: string) => day(date).getUTCDate();

export function addDays(date: string, days: number): string {
  const d = day(date);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export const timeOf = (instant: string, timeZone: string) =>
  new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(instant));
export const dayOf = (instant: string, timeZone: string) =>
  new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(instant));

export function ageOn(today: string, dateOfBirth: string): number {
  const years = Number(today.slice(0, 4)) - Number(dateOfBirth.slice(0, 4));
  return today.slice(5) < dateOfBirth.slice(5) ? years - 1 : years;
}
