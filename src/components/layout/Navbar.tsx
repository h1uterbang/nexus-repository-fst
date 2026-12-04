'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import {
  BarChart3,
  Bookmark,
  BookOpen,
  Clock,
  FolderCog,
  Home,
  LogOut,
} from 'lucide-react';
import { useAuth } from '@/features/auth';
import { LanguageSwitcher } from './LanguageSwitcher';

export function Navbar() {
  const { t } = useTranslation();
  const pathname = usePathname() ?? '';
  const router = useRouter();
  const { session, profile, isAdmin, signOut } = useAuth();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [overDarkHero, setOverDarkHero] = React.useState(pathname === '/');
  const [hidden, setHidden] = React.useState(false);
  const lastScrollY = React.useRef(0);
  const shellRef = React.useRef<HTMLElement>(null);
  const menuBtnRef = React.useRef<HTMLButtonElement>(null);

  const navItems = [
    { href: '/', label: t('nav.home'), Icon: Home },
    { href: '/documents', label: t('nav.catalog'), Icon: BookOpen },
    { href: '/dashboard', label: t('nav.dashboard'), Icon: BarChart3 },
    ...(session
      ? [
          { href: '/bookmarks', label: t('nav.bookmarks'), Icon: Bookmark },
          { href: '/history', label: t('nav.history'), Icon: Clock },
        ]
      : []),
    ...(isAdmin
      ? [{ href: '/admin/documents', label: t('nav.adminDocuments'), Icon: FolderCog }]
      : []),
  ];

  React.useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Deteksi posisi hero & arah scroll (sembunyi saat scroll ke bawah, muncul saat scroll ke atas)
  React.useEffect(() => {
    lastScrollY.current = window.scrollY;

    const handleScroll = () => {
      const hero = document.querySelector('.hero-band');
      if (!hero) {
        setOverDarkHero(false);
      } else {
        const rect = hero.getBoundingClientRect();
        setOverDarkHero(rect.top <= 48 && rect.bottom > 56);
      }

      const currentY = window.scrollY;
      if (menuOpen || currentY <= 60) {
        setHidden(false);
      } else if (currentY > lastScrollY.current + 6) {
        setHidden(true);
      } else if (currentY < lastScrollY.current - 6) {
        setHidden(false);
      }
      lastScrollY.current = currentY;
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, [pathname, menuOpen]);

  React.useEffect(() => {
    if (!menuOpen) return;

    const handleOutside = (e: MouseEvent | TouchEvent) => {
      if (shellRef.current && !shellRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        menuBtnRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  const handleLogout = async () => {
    setMenuOpen(false);
    await signOut();
    router.replace('/');
  };

  const fullName = profile?.full_name?.trim() || t('role.user');
  const navTheme = !menuOpen && overDarkHero ? 'navy' : 'light';

  return (
    <>
      <div
        className="morph-nav-backdrop"
        data-open={menuOpen ? 'true' : 'false'}
        aria-hidden="true"
        onClick={() => setMenuOpen(false)}
      />

      <header
        ref={shellRef}
        className="morph-nav-shell"
        data-open={menuOpen ? 'true' : 'false'}
        data-theme={navTheme}
        data-hidden={hidden && !menuOpen ? 'true' : 'false'}
      >
        <div className="morph-nav-bar">
          <Link
            href="/"
            className="morph-nav-mark"
            aria-label={t('app.name')}
            onClick={() => setMenuOpen(false)}
          >
            <img
              src="/images/logo-uin.png"
              alt=""
              width={22}
              height={22}
            />
          </Link>

          <Link
            href="/"
            className="morph-nav-brand"
            onClick={() => setMenuOpen(false)}
          >
            {t('app.name')}
          </Link>

          <button
            ref={menuBtnRef}
            type="button"
            className="morph-nav-toggle"
            aria-expanded={menuOpen}
            aria-controls="morph-nav-panel"
            aria-label={t('nav.toggleMenu')}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <span className="morph-fries-icon" aria-hidden="true">
              <span className="morph-fries-line morph-fries-top" />
              <span className="morph-fries-line morph-fries-mid" />
              <span className="morph-fries-line morph-fries-bot" />
            </span>
          </button>
        </div>

        <div
          id="morph-nav-panel"
          className="morph-nav-collapse"
          aria-hidden={!menuOpen}
        >
          <div className="morph-nav-collapse-inner">
            <div className="morph-nav-body">
              <div className="morph-nav-grid">
                <nav className="morph-nav-links" aria-label="Main">
                  {navItems.map((item) => {
                    const active =
                      item.href === '/'
                        ? pathname === '/'
                        : pathname === item.href || pathname.startsWith(`${item.href}/`);
                    const Icon = item.Icon;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="morph-nav-link"
                        aria-current={active ? 'page' : undefined}
                        tabIndex={menuOpen ? 0 : -1}
                        onClick={() => setMenuOpen(false)}
                      >
                        <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}
                </nav>

                <div className="morph-nav-showcase">
                  <img
                    src="/images/logo-fst.png"
                    alt="Fakultas Sains dan Teknologi UIN Syarif Hidayatullah Jakarta"
                    className="morph-showcase-logo"
                  />
                  <div className="morph-showcase-caption">
                    <strong>{t('app.faculty')}</strong>
                    <span>{t('app.university')}</span>
                  </div>
                </div>
              </div>

              <div className="morph-nav-footer">
                <div className="morph-nav-lang">
                  <LanguageSwitcher />
                </div>

                {session ? (
                  <div className="morph-nav-account">
                    <span className="morph-nav-user" title={fullName}>
                      {fullName}
                    </span>
                    <button
                      type="button"
                      className="btn btn-outline btn-sm"
                      tabIndex={menuOpen ? 0 : -1}
                      onClick={handleLogout}
                    >
                      <LogOut size={14} aria-hidden="true" />
                      <span>{t('nav.logout')}</span>
                    </button>
                  </div>
                ) : (
                  <div className="morph-nav-auth">
                    <Link
                      href="/login"
                      className="btn btn-outline btn-sm"
                      tabIndex={menuOpen ? 0 : -1}
                      onClick={() => setMenuOpen(false)}
                    >
                      {t('nav.login')}
                    </Link>
                    <Link
                      href="/register"
                      className="btn btn-primary btn-sm"
                      tabIndex={menuOpen ? 0 : -1}
                      onClick={() => setMenuOpen(false)}
                    >
                      {t('nav.register')}
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
