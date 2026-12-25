import type { AppointmentKind, AppointmentStatus, Channel } from '@/api/generated';

export const KIND: Record<AppointmentKind, string> = { new_problem: 'New problem', follow_up: 'Follow-up', routine: 'Routine' };
export const CHANNEL: Record<Channel, string> = { video: 'Video', phone: 'Phone', in_person: 'In person' };
export const STATUS: Record<AppointmentStatus, string> = {
  booked: 'Booked', arrived: 'Arrived', in_consultation: 'With clinician', seen: 'Seen', cancelled: 'Cancelled',
};
