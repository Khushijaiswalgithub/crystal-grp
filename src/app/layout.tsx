import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Crystal People (Lite) — Monthly Performance Check-Ins',
  description:
    'Internal performance check-in tool for Crystal Group managers and employees, powered by Supabase and Gemini AI.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-slate-50 text-slate-900 flex flex-col">{children}</body>
    </html>
  );
}
