import type { Metadata } from 'next';
import { IBM_Plex_Mono, Space_Grotesk, Syncopate } from 'next/font/google';
import './globals.css';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-space-grotesk',
  display: 'swap',
});

const syncopate = Syncopate({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-syncopate',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'NOIR SENTINEL // 01 — Interactive 3D Portfolio Showcase',
  description:
    'Interactive real-time WebGL digital twin and architectural blueprint showcase for the Noir Sentinel 3D character asset.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${syncopate.variable} ${ibmPlexMono.variable}`}
    >
      <body className="min-h-screen bg-[#050505] text-[#f4f4f6] selection:bg-[#38bdf8]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
