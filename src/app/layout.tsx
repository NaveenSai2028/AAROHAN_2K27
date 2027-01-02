import type { Metadata } from 'next';
import { Montserrat, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'AAROHAN_2K27 | Technical & Cultural Fest - Mother Theresa Institute of Engineering and Technology',
  description:
    'Official Portal for AAROHAN-2K27 organized by Mother Theresa Institute of Engineering and Technology on 29th & 30th January, 2027. Register for Paper Presentation, Poster Presentations, Technical Quiz, Coding Contest, Web Designing, Robo Race, Project Expo, Dance Competition, Free Fire, BGMI, AR/VR Gaming Hub, Treasure Hunt, and more!',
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
    <html lang="en" className={`scroll-smooth ${montserrat.variable} ${jetbrainsMono.variable}`}>
      <body className={`${montserrat.className} min-h-screen bg-[#edf7ef] text-emerald-950 antialiased selection:bg-emerald-600 selection:text-white`}>
        {children}
      </body>
    </html>
  );
}
