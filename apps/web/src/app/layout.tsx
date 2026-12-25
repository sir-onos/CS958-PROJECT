import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import '@fontsource-variable/atkinson-hyperlegible-next';
import '@/styles/globals.css';

export const metadata: Metadata = { title: { default: 'Telemedicine', template: '%s | Telemedicine' }, robots: { index: false } };

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en-GB"><body>{children}</body></html>;
}
