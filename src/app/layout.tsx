import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { Bricolage_Grotesque, Instrument_Serif, Inter } from 'next/font/google';
import '@/styles/tokens.css';
import '@/styles/base.css';
import { Providers } from '@/components/layout';
import { DEFAULT_LANG, LANG_STORAGE_KEY, SUPPORTED_LANGS, type SupportedLang } from '@/lib/constants';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-sans',
  display: 'swap',
});

const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-display',
  display: 'swap',
});

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  variable: '--font-serif-editorial',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Repositori FST — UIN Syarif Hidayatullah Jakarta',
  description: 'Repositori Digital Fakultas Sains dan Teknologi UIN Syarif Hidayatullah Jakarta',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get(LANG_STORAGE_KEY)?.value;
  const initialLang: SupportedLang =
    cookieLang && SUPPORTED_LANGS.includes(cookieLang as SupportedLang)
      ? (cookieLang as SupportedLang)
      : DEFAULT_LANG;

  return (
    <html
      lang={initialLang}
      className={`${inter.variable} ${bricolageGrotesque.variable} ${instrumentSerif.variable}`}
      suppressHydrationWarning
    >
      <body>
        <Providers initialLang={initialLang}>{children}</Providers>
      </body>
    </html>
  );
}
