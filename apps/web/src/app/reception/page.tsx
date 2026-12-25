import type { Metadata } from 'next';
import { requireStaff } from '@/lib/session';
import { Header } from '@/ui/Header';
import { Day } from './Day';

export const metadata: Metadata = { title: 'Reception' };

export default async function ReceptionPage() {
  const me = await requireStaff('appointment.book');
  return <><Header title={me.staff.clinicName} area="Reception" person={me.displayName} /><Day today={me.today} /></>;
}
