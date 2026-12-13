import type { Metadata } from 'next';

const description = 'Explore online internships and virtual internship programs for students in India. Browse active project tracks and guided task roadmaps. Registration, learning, and required tasks are free; certificates cost ₹199, with valid coupon codes giving ₹100 off (₹99 total).';

export const metadata: Metadata = {
  title: 'Online & Virtual Internship Programs for Students',
  description,
  alternates: {
    canonical: '/internships',
  },
  openGraph: {
    title: 'Online & Virtual Internship Programs for Students',
    description,
    url: '/internships',
  },
  twitter: {
    title: 'Online & Virtual Internship Programs for Students',
    description,
  },
};

export default function InternshipsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
