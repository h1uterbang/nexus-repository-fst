'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { Bookmark, ChevronDown, Clock, Globe, LogOut } from 'lucide-react';
import { useAuth } from '@/features/auth';
import { LANG_STORAGE_KEY, type SupportedLang } from '@/lib/constants';

function getInitials(name: string): string {
  const cleaned = name
    .replace(/\(.*?\)/g, ' ')
    .replace(/[^\p{L}\s]/gu, ' ')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

function getShortName(name: string): string {
  const cleaned = name.replace(/\(.*?\)/g, ' ').trim();
  const first = cleaned.split(/\s+/)[0];
  return first || 'Pengguna';
}

export function ProfileMenu() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { profile, isAdmin, signOut } = useAuth();
  const [open, setOpen] = React.useState(false);
  const wrapperRef = React.useRef<HTMLDivElement>(null);

  const currentLang = (i18n.language?.slice(0, 2) || 'id') as SupportedLang;
  const fullName = profile?.full_name?.trim() || t('role.user');
  const shortName = getShortName(fullName);
  const initials = getInitials(fullName);

  React.useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const handleLanguageChange = (lang: SupportedLang) => {
    void i18n.changeLanguage(lang);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
      document.documentElement.lang = lang;
      document.title =
        lang === 'en'
          ? 'FST Repository — UIN Syarif Hidayatullah Jakarta'
          : 'Repositori FST — UIN Syarif Hidayatullah Jakarta';
    }
  };

  const handleLogout = async () => {
    setOpen(false);
    await signOut();
    router.replace('/');
  };

  return (
    <div ref={wrapperRef} className="profile-menu-wrapper">
      <button
        type="button"
        className="profile-trigger"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label={t('nav.profileMenu')}
        onClick={() => setOpen((prev) => !prev)}
      >
        <span className="profile-avatar" aria-hidden="true">
          {initials}
        </span>
        <span>{shortName}</span>
        <ChevronDown size={15} aria-hidden="true" />
      </button>

      {open && (
        <div className="profile-dropdown" role="menu" aria-label={t('nav.profileMenu')}>
          <div className="profile-header">
            <span className="profile-name">{fullName}</span>
            <span className="profile-role">
              {isAdmin ? t('role.adminDesc') : t('role.userDesc')}
            </span>
          </div>

          <Link
            href="/bookmarks"
            role="menuitem"
            className="profile-item"
            onClick={() => setOpen(false)}
          >
            <Bookmark size={16} aria-hidden="true" />
            <span>{t('nav.bookmarks')}</span>
          </Link>

          <Link
            href="/history"
            role="menuitem"
            className="profile-item"
            onClick={() => setOpen(false)}
          >
            <Clock size={16} aria-hidden="true" />
            <span>{t('nav.history')}</span>
          </Link>

          <hr className="profile-divider" />

          <div className="profile-lang-section">
            <div className="profile-lang-label">
              <Globe size={14} aria-hidden="true" />
              <span>{t('nav.languageSetting')}</span>
            </div>
            <div className="profile-lang-row">
              <button
                type="button"
                className="profile-lang-btn"
                lang="id"
                aria-current={currentLang === 'id' ? 'true' : undefined}
                onClick={() => handleLanguageChange('id')}
              >
                Indonesia (ID)
              </button>
              <button
                type="button"
                className="profile-lang-btn"
                lang="en"
                aria-current={currentLang === 'en' ? 'true' : undefined}
                onClick={() => handleLanguageChange('en')}
              >
                English (EN)
              </button>
            </div>
          </div>

          <hr className="profile-divider" />

          <button
            type="button"
            role="menuitem"
            className="profile-item profile-logout"
            onClick={handleLogout}
          >
            <LogOut size={16} aria-hidden="true" />
            <span>{t('nav.logout')}</span>
          </button>
        </div>
      )}
    </div>
  );
}
