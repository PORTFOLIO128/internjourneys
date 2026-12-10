import type { Metadata } from 'next';
import { StudentTypographyScope } from '@/components/layout/StudentTypographyScope';
import { manrope } from '../fonts';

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
