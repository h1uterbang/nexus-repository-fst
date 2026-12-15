import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'Kelola Publikasi',
};

export default function AdminModerasiLayout({ children }: { children: React.ReactNode }) {
  return children;
}
