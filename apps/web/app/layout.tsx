import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { APP_NAME, CLINIC_TAGLINE } from '@adcms/shared';
import './globals.css';

export const metadata: Metadata = {
  title: APP_NAME,
  description: CLINIC_TAGLINE,
  applicationName: 'ADCMS',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main-content">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
