import type { SupportedLang } from './constants';

export function formatDate(value: string | Date, lang: SupportedLang = 'id'): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat(lang === 'en' ? 'en-US' : 'id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatNumber(value: number, lang: SupportedLang = 'id'): string {
  return new Intl.NumberFormat(lang === 'en' ? 'en-US' : 'id-ID').format(value);
}

export function toPrefixTsQuery(input: string): string {
  return input
    .slice(0, 100)
    .trim()
    .split(/\s+/)
    .map((word) => word.replace(/[^\p{L}\p{N}]/gu, ''))
    .filter(Boolean)
    .map((word) => `${word}:*`)
    .join(' & ');
}
