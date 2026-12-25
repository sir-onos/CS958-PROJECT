import type { Metadata } from 'next';
import Link from 'next/link';
import { VideoCall } from '@/video/VideoCall';
import styles from '../../../booking.module.css';

export const metadata: Metadata = { title: 'Video call' };

export default async function CallPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main id="main" className={styles.layout}>
      <div className={styles.step}>
        <Link href="/patient">Back to my appointments</Link>
        <h1>Your video call</h1>
        <VideoCall appointmentId={(await params).id} role="patient" />
      </div>
    </main>
  );
}
