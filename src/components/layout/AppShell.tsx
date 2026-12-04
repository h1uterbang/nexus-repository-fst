'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { SkipLink } from './SkipLink';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { MockRoleFab } from './MockRoleFab';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? '';
  const isHome = pathname === '/';
  const isCatalog = pathname === '/documents';

  const mainClass = isHome
    ? 'app-main'
    : isCatalog
      ? 'app-main app-main-catalog'
      : 'app-main app-main-padded';

  return (
    <>
      <SkipLink />
      <Navbar />
      <main id="main-content" className={mainClass} tabIndex={-1}>
        {children}
      </main>
      <Footer />
      <MockRoleFab />
    </>
  );
}
