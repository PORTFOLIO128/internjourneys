import type { Metadata } from 'next';
import { Manrope } from 'next/font/google';
import { StudentTypographyScope } from '@/components/layout/StudentTypographyScope';

const manrope = Manrope({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-premium-sans',
});

export const metadata: Metadata = {
  title: 'Student Dashboard',
  robots: {
    index: false,
    follow: false,
  },
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <StudentTypographyScope fontClassName={manrope.variable}>{children}</StudentTypographyScope>;
}
