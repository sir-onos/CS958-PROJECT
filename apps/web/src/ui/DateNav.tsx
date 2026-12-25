import { addDays } from '@/lib/dates';
import { cx, ui } from '.';

export function DateNav({ date, today, onChange }: { date: string; today: string; onChange: (date: string) => void }) {
  const button = cx(ui.button, ui.secondary);
  return (
    <div className={ui.dateNav} role="group" aria-label="Change day">
      <button type="button" className={button} aria-label="Previous day" onClick={() => onChange(addDays(date, -1))}>Previous</button>
      <button type="button" className={button} onClick={() => onChange(today)} disabled={date === today}>Today</button>
      <button type="button" className={button} aria-label="Next day" onClick={() => onChange(addDays(date, 1))}>Next</button>
    </div>
  );
}
