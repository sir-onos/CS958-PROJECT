import type { Metadata } from 'next';
import { requireStaff } from '@/lib/session';
import { Header } from '@/ui/Header';
import { ClinicianDay } from './ClinicianDay';

export const metadata: Metadata = { title: 'Your day' };

export default async function ClinicianPage() {
  const me = await requireStaff('clinical_record.read');
  return <><Header title={me.staff.clinicName} area="Clinician" person={me.displayName} /><ClinicianDay today={me.today} timeZone={me.timeZone} /></>;
}
