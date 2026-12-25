'use client';
import { LoadFailed } from '@/ui';

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main style={{ padding: 'var(--space-6)' }}><LoadFailed retry={reset} /></main>;
}
