import type { Metadata } from 'next';
import { Move } from './Move';

export const metadata: Metadata = { title: 'Change the time' };

export default async function MovePage({ params }: { params: Promise<{ id: string }> }) {
  return <Move id={(await params).id} />;
}
