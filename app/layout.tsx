import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { Toaster } from 'sonner';
import { PUBLIC_ENV_SCRIPT_ID, getPublicEnv } from '@/lib/public-env';
import './globals.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Appraisal Bot',
  description: 'Collect and structure evidence for your annual performance review.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const publicEnv = getPublicEnv();

  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="bg-background text-foreground flex min-h-full flex-col">
        <script
          id={PUBLIC_ENV_SCRIPT_ID}
          dangerouslySetInnerHTML={{
            __html: `window.__APPRAISAL_BOT_ENV__=${JSON.stringify(publicEnv).replace(/</g, '\\u003c')};`,
          }}
        />
        {children}
        <Toaster theme="dark" position="bottom-right" richColors />
      </body>
    </html>
  );
}
