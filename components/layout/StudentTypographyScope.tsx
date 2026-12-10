'use client';

import type { ReactNode } from 'react';
import { usePathname } from 'next/navigation';

interface StudentTypographyScopeProps {
  children: ReactNode;
  fontClassName: string;
}

export function StudentTypographyScope({ children, fontClassName }: StudentTypographyScopeProps) {
  const pathname = usePathname();
  const isDashboardHome = pathname?.replace(/\/+$/, '') === '/dashboard';

  return (
    <div className={isDashboardHome ? undefined : `${fontClassName} student-premium-typography`}>
      {children}
    </div>
  );
}
