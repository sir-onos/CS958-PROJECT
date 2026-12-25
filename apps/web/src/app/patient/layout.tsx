import type { ReactNode } from 'react';
import { requirePatient } from '@/lib/session';
import { Header } from '@/ui/Header';

export default async function PatientLayout({ children }: { children: ReactNode }) {
  const me = await requirePatient();
  return <><Header title="My health" person={me.displayName} />{children}</>;
}
