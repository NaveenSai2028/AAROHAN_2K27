import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['500', '700', '800'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'AAROHAN_2K27 | Technical & Cultural Fest - Mother Theresa Institute of Engineering and Technology',
  description:
    'Official Portal for AAROHAN-2K27 organized by Mother Theresa Institute of Engineering and Technology on 22nd & 23rd January, 2027. Register for Paper Presentation, Poster Presentations, Technical Quiz, Web Designing, Robo Race, Project Expo, AR/VR Gaming Hub, Free Fire, BGMI, Treasure Hunt, and more!',
  keywords: [
    'AAROHAN_2K27',
    'AAROHAN 2027',
    'MTIEAT PALAMANER',
    'Mother Theresa Institute of Engineering and Technology',
    'Autonomous College',
    'Palamaner',
    'College Fest',
  ],
  authors: [{ name: 'MTIEAT Fest Organizing Committee' }],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`scroll-smooth ${plusJakarta.variable} ${jetbrainsMono.variable}`}>
      <body className={`${plusJakarta.className} min-h-screen bg-[#edf7ef] text-emerald-950 antialiased selection:bg-emerald-600 selection:text-white`}>
        {children}
      </body>
    </html>
  );
}
