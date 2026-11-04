import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AAROHAN_2K26 | Technical & Cultural Fest - Mother Theresa Institute of Engineering and Technology',
  description:
    'Official Portal for AAROHAN-2K26 organized by Mother Theresa Institute of Engineering and Technology on 14th & 15th December, 2026. Register for Web Designing, Tech Quiz, Paper Presentation, Project Expo, Poster Presentation, Free Fire, BGMI, Treasure Hunt, and more!',
  keywords: [
    'AAROHAN_2K26',
    'AAROHAN 2026',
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
    <html lang="en" className="scroll-smooth">
      <body className="min-h-screen bg-[#edf7ef] text-emerald-950 antialiased selection:bg-emerald-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
