'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { DemoRoleSwitcher } from './DemoRoleSwitcher';
import { RouteProgressBar } from './RouteProgressBar';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() ?? '';
  const isHome = pathname === '/';
  const isUpload = pathname === '/unggah';
  const isCatalog = pathname === '/documents' || pathname === '/publikasi';
  const isCollection = pathname === '/koleksi' || pathname === '/bookmarks';
  const isAdminManage = pathname === '/admin/moderasi' || pathname === '/admin/documents';
  const isAuthRoute = pathname === '/login' || pathname === '/register';

  const mainClass = isAuthRoute
    ? 'app-main app-main-auth'
    : isHome
      ? 'app-main app-main-home'
      : isUpload
        ? 'app-main app-main-padded'
        : isCatalog
          ? 'app-main app-main-catalog'
          : isCollection || isAdminManage
            ? 'app-main app-main-padded app-main-collection'
            : 'app-main app-main-padded';

  return (
    <>
      <RouteProgressBar />
      <Navbar />
      <main id="main-content" className={mainClass} tabIndex={-1}>
        {children}
      </main>
      {!isAuthRoute && <Footer />}
      <DemoRoleSwitcher />
    </>
  );
}
