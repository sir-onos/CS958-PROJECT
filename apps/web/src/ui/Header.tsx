import Link from 'next/link';
import { demoSignInEnabled } from '@/lib/config';
import { ui } from '.';

export function Header({ title, area, person }: { title: string; area?: string; person: string }) {
  const demo = demoSignInEnabled();
  return (
    <>
      <a className={ui.skip} href="#main">Skip to main content</a>
      <header className={ui.header}>
        <div className={ui.headerInner}>
          <strong>{title}</strong>
          <span>{area}</span>
          <div>{person}</div>
          {demo && <Link href="/">Switch person</Link>}
        </div>
      </header>
      {demo && <div className={ui.demo}>Demo with made-up people. Don&apos;t enter real health information.</div>}
    </>
  );
}
