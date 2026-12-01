import type { Metadata } from 'next';
import localFont from 'next/font/local';
import { ThemeProvider } from 'next-themes';
import Navbar from '@/components/Navbar';
import './globals.css';

const manrope = localFont({
  src: './fonts/manrope-latin.woff2',
  weight: '400 800',
  variable: '--font-manrope',
  display: 'swap',
});

export const metadata: Metadata = {
  title: { default: 'Nozomi', template: '%s | Nozomi' },
  description: 'Watch hentai online — stream free, English subbed, uncensored hentai series and episodes.',
  openGraph: {
    siteName: 'Nozomi',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={manrope.variable} suppressHydrationWarning>
      <body className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)] antialiased">
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <Navbar />
          <main className="flex-1">{children}</main>
          <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] mt-14">
            <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--ink-muted)]">
              <span className="font-semibold text-[var(--ink-secondary)]">
                Nozomi
              </span>
              <p>© 2026 Nozomi. For educational purposes only.</p>
            </div>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
