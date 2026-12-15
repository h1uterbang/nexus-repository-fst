import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'Unggah Karya',
};

export default function UnggahLayout({ children }: { children: React.ReactNode }) {
  return children;
}
