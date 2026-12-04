import type { Metadata } from 'next';
import '@/styles/tokens.css';
import '@/styles/base.css';
import { Providers } from '@/components/layout';

export const metadata: Metadata = {
  title: 'Repositori FST — UIN Syarif Hidayatullah Jakarta',
  description: 'Repositori Digital Fakultas Sains dan Teknologi UIN Syarif Hidayatullah Jakarta',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
