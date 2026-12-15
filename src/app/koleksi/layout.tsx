import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'Koleksi Saya',
};

export default function KoleksiLayout({ children }: { children: React.ReactNode }) {
  return children;
}
