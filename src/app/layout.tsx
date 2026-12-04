import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import { Providers } from './providers';
import type { ReactNode } from 'react';
import { ThemeProvider } from 'next-themes';
import { PaletteProvider } from '@/components/theme/palette-provider';
import { PALETTES, PALETTE_STORAGE_KEY, DEFAULT_PALETTE } from '@/components/theme/palettes';

const geist = Geist({
  subsets: ['latin'],
  variable: '--font-geist',
  display: 'swap',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  display: 'swap',
});

const paletteInitScript = `(function(){var k='${PALETTE_STORAGE_KEY}';var ok=${JSON.stringify(
  PALETTES.map((p) => p.id)
)};var d='${DEFAULT_PALETTE}';var p;try{p=localStorage.getItem(k);}catch(e){p=null;}
if(ok.indexOf(p)===-1){p=d;try{localStorage.setItem(k,p);}catch(e){}}
document.documentElement.dataset.palette=p;})();`;

export const metadata: Metadata = {
  title: 'TrainTrack - Manage Your Bookings',
  description: 'Efficiently manage and track train booking requests.',
  manifest: 'manifest.json', // Added for PWA
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- The App Router root layout loads this font for every route. */}
        <link
          href="https://fonts.googleapis.com/css2?family=Archivo+Black&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className={`${geist.variable} ${geistMono.variable} font-sans antialiased`}>
        <script dangerouslySetInnerHTML={{ __html: paletteInitScript }} />
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <PaletteProvider>
            <Providers>{children}</Providers>
          </PaletteProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
