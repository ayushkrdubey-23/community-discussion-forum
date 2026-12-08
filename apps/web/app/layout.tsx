import "./globals.css";

import { Providers } from '@/app/providers';

export const metadata = {
  title: 'Community Forum',
  description: 'Forum threads with real-time chat',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
