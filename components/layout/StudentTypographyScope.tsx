'use client';

import type { ReactNode } from 'react';

interface StudentTypographyScopeProps {
  children: ReactNode;
  fontClassName: string;
}

export function StudentTypographyScope({ children, fontClassName }: StudentTypographyScopeProps) {
  return (
    <div className={`${fontClassName} student-premium-typography`}>
      {children}
    </div>
  );
}
