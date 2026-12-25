/** Clinic-local dates and times, without a date library. */
export const TIME_ZONE = 'Europe/London';

/** Today's date in the clinic. MOCK_TODAY fixes it, so that tests always see the same day. */
export function clinicToday(): string {
  return process.env.MOCK_TODAY || new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE }).format(new Date());
}

/** The mock clinic is always at 10:08 in the morning, so the day is part-way through whenever you open it. */
export const MOCK_TIME = '10:08';

/** Turns a clinic-local date and time into an instant, allowing for British Summer Time. */
export function toInstant(date: string, time: string): string {
  const asUtc = new Date(`${date}T${time}:00Z`);
  const local = new Intl.DateTimeFormat('en-GB', {
    timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(asUtc);
  const minutes = (value: string) => Number(value.slice(0, 2)) * 60 + Number(value.slice(3, 5));
  const offset = minutes(local) - minutes(time);
  return new Date(asUtc.getTime() - offset * 60_000).toISOString();
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

const isWeekend = (date: string) => [0, 6].includes(new Date(`${date}T12:00:00Z`).getUTCDay());

/** Today, then the next weekdays. Today counts even at a weekend, so the demo always has a day to show. */
export function openDays(today: string, count: number): string[] {
  const days = [today];
  for (let d = addDays(today, 1); days.length < count; d = addDays(d, 1)) if (!isWeekend(d)) days.push(d);
  return days;
}
