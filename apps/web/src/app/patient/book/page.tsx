import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Booking } from './Booking';

export const metadata: Metadata = { title: 'Book an appointment' };

export default function BookPage() {
  return <Suspense><Booking /></Suspense>;
}
