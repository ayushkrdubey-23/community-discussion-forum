export const metadata = {
  title: 'Community Forum',
  description: 'Forum threads with real-time chat',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
