import type { ReactNode } from 'react';
import styles from './ui.module.css';

export { styles as ui };
export const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ');

/** A box that states something the reader should not miss. `alert` is read out at once by screen readers. */
export function Message({ tone, title, children, alert }: { tone?: 'notice' | 'attention'; title?: string; children?: ReactNode; alert?: boolean }) {
  return (
    <div className={cx(styles.message, tone && styles[tone])} role={alert ? 'alert' : undefined}>
      {title && <strong>{title}</strong>}
      {children}
    </div>
  );
}

export function LoadFailed({ retry }: { retry: () => void }) {
  return (
    <Message tone="attention" title="We couldn't load this" alert>
      <p>Check your connection, then try again.</p>
      <button type="button" className={styles.text} onClick={retry}>Try again</button>
    </Message>
  );
}
