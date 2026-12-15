'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import {
  AnimateIcon,
  BarChart3,
  Bookmark,
  BookOpen,
  FolderCog,
  Globe,
  Home,
  LogOut,
  Menu,
  Upload,
  UserCheck,
  X,
} from '@/components/animate-ui/icons';
import { useAuth } from '@/features/auth';
import {
  ConfirmDialog,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@/components/ui';
import { LanguageSwitcher } from './LanguageSwitcher';

export function Navbar() {
  const { t } = useTranslation();
  const pathname = usePathname() ?? '';
  const router = useRouter();
  const { session, user, profile, isAdmin, signOut } = useAuth();
  const [mounted, setMounted] = React.useState(false);
  const effectiveSession = mounted ? session : null;
  const effectiveUser = mounted ? user : null;
  const effectiveProfile = mounted ? profile : null;
  const effectiveIsAdmin = mounted ? isAdmin : false;
  const isHome = pathname === '/';
  const isLoginRoute = pathname === '/login';
  const isAuthRoute = isLoginRoute || pathname === '/register';

  const [menuOpen, setMenuOpen] = React.useState(false);
  const [accountOpen, setAccountOpen] = React.useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = React.useState(false);
  const [bookmarkPulse, setBookmarkPulse] = React.useState(false);
  const [pastHero, setPastHero] = React.useState(!isHome);
  const [scrolled, setScrolled] = React.useState(false);
  const [compact, setCompact] = React.useState(false);

  const lastScrollY = React.useRef(0);
  const rafIdRef = React.useRef<number | null>(null);
  const modalRef = React.useRef<HTMLDivElement>(null);
  const navBarRef = React.useRef<HTMLDivElement>(null);
  const accountWrapRef = React.useRef<HTMLDivElement>(null);
  const lastTriggerRef = React.useRef<HTMLButtonElement | null>(null);
  const navSwipeStartRef = React.useRef<{ x: number; y: number; time: number } | null>(null);

  const heroCenterLinks = [
    { href: '/', label: t('nav.home'), aliases: ['/'] },
    {
      href: '/publikasi',
      label: t('nav.catalog'),
      aliases: ['/publikasi', '/documents'],
    },
    { href: '/unggah', label: t('nav.upload'), aliases: ['/unggah'] },
    {
      href: '/koleksi',
      label: t('nav.bookmarks'),
      aliases: ['/koleksi', '/bookmarks'],
    },
    {
      href: '/metrik',
      label: t('nav.dashboard'),
      aliases: ['/metrik', '/dashboard'],
    },
    ...(effectiveIsAdmin
      ? [
          {
            href: '/admin/moderasi',
            label: t('nav.adminModeration'),
            aliases: ['/admin/moderasi', '/admin/documents'],
          },
        ]
      : []),
  ];

  const navItems = [
    { href: '/', label: t('nav.home'), Icon: Home, aliases: ['/'] },
    {
      href: '/publikasi',
      label: t('nav.catalog'),
      Icon: BookOpen,
      aliases: ['/publikasi', '/documents'],
    },
    ...(effectiveSession
      ? [
          {
            href: '/unggah',
            label: t('nav.upload'),
            Icon: Upload,
            aliases: ['/unggah'],
          },
          {
            href: '/koleksi',
            label: t('nav.bookmarks'),
            Icon: Bookmark,
            aliases: ['/koleksi', '/bookmarks'],
          },
        ]
      : []),
    {
      href: '/metrik',
      label: t('nav.dashboard'),
      Icon: BarChart3,
      aliases: ['/metrik', '/dashboard'],
    },
    ...(effectiveIsAdmin
      ? [
          {
            href: '/admin/moderasi',
            label: t('nav.adminModeration'),
            Icon: FolderCog,
            aliases: ['/admin/moderasi', '/admin/documents'],
          },
        ]
      : []),
  ];

  React.useEffect(() => {
    setMounted(true);
  }, []);

  React.useEffect(() => {
    setMenuOpen(false);
    setAccountOpen(false);
  }, [pathname, isHome, isAuthRoute]);

  React.useEffect(() => {
    let timer: number | undefined;
    const handlePulse = () => {
      setBookmarkPulse(true);
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => setBookmarkPulse(false), 900);
    };
    window.addEventListener('nexus:bookmark-pulse', handlePulse);
    return () => {
      window.removeEventListener('nexus:bookmark-pulse', handlePulse);
      if (timer) window.clearTimeout(timer);
    };
  }, []);

  React.useEffect(() => {
    if (!accountOpen) return;
    const handleOutside = (e: PointerEvent) => {
      if (accountWrapRef.current && !accountWrapRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAccountOpen(false);
    };
    document.addEventListener('pointerdown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [accountOpen]);

  React.useLayoutEffect(() => {
    if (isHome) {
      const isAtTop = typeof window === 'undefined' || window.scrollY <= 24;
      if (isAtTop) {
        setPastHero(false);
        setScrolled(false);
      }
    } else {
      setPastHero(true);
    }
  }, [pathname, isHome]);

  React.useEffect(() => {
    const syncScroll = () => {
      rafIdRef.current = null;
      const currentY = Math.max(0, window.scrollY || 0);
      const delta = currentY - lastScrollY.current;
      const isAtTop = currentY <= 24;

      setScrolled(!isAuthRoute && !isAtTop);

      if (!isHome) {
        setPastHero(true);
      } else if (isAtTop) {
        setPastHero(false);
      } else {
        const hero = document.querySelector('.hero-band');
        if (!hero) {
          setPastHero(false);
        } else {
          const navBottom =
            navBarRef.current?.getBoundingClientRect().bottom ??
            (window.innerWidth <= 768 ? 64 : 72);
          setPastHero(hero.getBoundingClientRect().bottom <= navBottom);
        }
      }

      if (currentY <= 48) {
        setCompact(false);
        lastScrollY.current = currentY;
      } else if (delta > 4) {
        setCompact(true);
        lastScrollY.current = currentY;
      } else if (delta < -4) {
        setCompact(false);
        lastScrollY.current = currentY;
      }
    };

    lastScrollY.current = Math.max(0, window.scrollY || 0);
    syncScroll();

    const handleScroll = () => {
      if (rafIdRef.current !== null) return;
      rafIdRef.current = window.requestAnimationFrame(syncScroll);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [pathname, isHome, isAuthRoute, menuOpen]);

  React.useEffect(() => {
    if (!menuOpen) return;

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        lastTriggerRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
    };
  }, [menuOpen]);

  const openMenu = (e: React.MouseEvent<HTMLButtonElement>) => {
    lastTriggerRef.current = e.currentTarget;
    setMenuOpen((prev) => !prev);
  };

  const closeMenu = () => {
    if (
      typeof document !== 'undefined' &&
      document.activeElement instanceof HTMLElement &&
      modalRef.current?.contains(document.activeElement)
    ) {
      document.activeElement.blur();
    }
    setMenuOpen(false);
  };

  const handleNavTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    navSwipeStartRef.current = { x: touch.clientX, y: touch.clientY, time: Date.now() };
  };

  const handleNavTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = navSwipeStartRef.current;
    navSwipeStartRef.current = null;
    if (!start) return;
    const touch = e.changedTouches[0];
    if (!touch) return;
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    const elapsed = Date.now() - start.time;
    const isFlingUp = dy < -48 && Math.abs(dy) > Math.abs(dx) && elapsed < 500;
    const isFlingRight = dx > 56 && Math.abs(dx) > Math.abs(dy) && elapsed < 500;
    if (isFlingUp || isFlingRight) {
      closeMenu();
    }
  };

  const requestLogout = () => {
    setMenuOpen(false);
    setAccountOpen(false);
    setLogoutDialogOpen(true);
  };

  const handleConfirmLogout = async () => {
    setLogoutDialogOpen(false);
    await signOut();
    router.replace('/');
  };

  const fullName = effectiveProfile?.full_name?.trim() || t('role.user');
  const userEmail = (effectiveUser?.email || effectiveSession?.user?.email || '').trim();
  const inferredRole = React.useMemo(() => {
    if (effectiveIsAdmin || effectiveProfile?.role === 'admin') return t('role.admin');
    const lowerEmail = userEmail.toLowerCase();
    if (lowerEmail.endsWith('@mhs.uinjkt.ac.id')) return t('role.student');
    if (lowerEmail.endsWith('@uinjkt.ac.id')) return t('role.lecturer');
    return null;
  }, [effectiveIsAdmin, effectiveProfile?.role, userEmail, t]);

  const profileSubtitle = React.useMemo(() => {
    if (inferredRole && userEmail) return `${inferredRole} · ${userEmail}`;
    if (inferredRole) return inferredRole;
    return userEmail || t('nav.memberCaption');
  }, [inferredRole, userEmail, t]);

  const initials = React.useMemo(() => {
    const name = effectiveProfile?.full_name?.trim();
    if (!name) return '';
    const parts = name.split(/\s+/).filter(Boolean);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }, [effectiveProfile?.full_name]);

  const surface = isAuthRoute ? 'dark' : isHome && !pastHero ? 'dark' : 'light';

  return (
    <>
      <header
        className="hero-top-nav"
        data-surface={surface}
        data-scrolled={scrolled && !isAuthRoute ? 'true' : 'false'}
        data-compact={compact && !isAuthRoute ? 'true' : 'false'}
        data-auth={isAuthRoute ? 'true' : undefined}
        aria-label={t('app.name')}
      >
        <div ref={navBarRef} className="hero-top-nav-bar">
          <div className="hero-top-nav-inner">
          <Link
            href="/"
            className="hero-top-logo-mobile"
            aria-label={t('app.name')}
          >
            <img
              src="/images/logo-uin.png"
              alt=""
              className="hero-top-logo"
            />
          </Link>

          <Link href="/" className="hero-top-brand" aria-label={t('app.name')}>
            <img
              src="/images/logo-uin.png"
              alt=""
              className="hero-top-logo"
            />
            <span className="hero-top-brand-title">{t('app.name')}</span>
          </Link>

          <nav className="hero-top-links" aria-label={t('app.name')}>
            {heroCenterLinks.map((item) => {
              const isActive = item.aliases.some((alias) =>
                alias === '/'
                  ? pathname === '/'
                  : pathname === alias || pathname.startsWith(`${alias}/`)
              );
              const isCollectionPulse = bookmarkPulse && item.href === '/koleksi';
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`hero-top-link${isCollectionPulse ? ' nav-bookmark-pulse' : ''}`}
                  aria-current={isActive ? 'page' : undefined}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="hero-top-right">
            <LanguageSwitcher variant="hero" />

            {effectiveSession ? (
              <div ref={accountWrapRef} className="hero-top-account-wrap">
                <Tooltip>
                  <TooltipTrigger asChild id="navbar-account-trigger">
                    <button
                      type="button"
                      className="hero-top-avatar"
                      aria-expanded={accountOpen}
                      aria-haspopup="menu"
                      aria-label={t('nav.accountMenu')}
                      onClick={() => setAccountOpen((prev) => !prev)}
                    >
                      {initials ? (
                        <span className="hero-top-account-initials">{initials}</span>
                      ) : (
                        <UserCheck size={18} aria-hidden="true" />
                      )}
                    </button>
                  </TooltipTrigger>
                  <TooltipContent side="bottom" sideOffset={6}>
                    {fullName}
                  </TooltipContent>
                </Tooltip>

                {accountOpen && (
                  <div
                    className="hero-account-popover"
                    role="menu"
                    aria-label={t('nav.accountMenu')}
                  >
                    <div className="hero-account-popover-name">{fullName}</div>
                    <AnimateIcon animateOnHover asChild>
                      <Link
                        href="/koleksi"
                        role="menuitem"
                        className="hero-account-popover-item"
                        onClick={() => setAccountOpen(false)}
                      >
                        <Bookmark size={16} aria-hidden="true" />
                        <span>{t('nav.bookmarks')}</span>
                      </Link>
                    </AnimateIcon>
                    <AnimateIcon animateOnHover asChild>
                      <Link
                        href="/unggah"
                        role="menuitem"
                        className="hero-account-popover-item"
                        onClick={() => setAccountOpen(false)}
                      >
                        <Upload size={16} aria-hidden="true" />
                        <span>{t('nav.upload')}</span>
                      </Link>
                    </AnimateIcon>
                    <AnimateIcon animateOnHover asChild>
                      <button
                        type="button"
                        role="menuitem"
                        className="hero-account-popover-item hero-account-popover-logout"
                        onClick={requestLogout}
                      >
                        <LogOut size={16} aria-hidden="true" />
                        <span>{t('nav.logout')}</span>
                      </button>
                    </AnimateIcon>
                  </div>
                )}
              </div>
            ) : (
              <Link href="/login" className="hero-top-login-pill">
                <span className="hero-top-login-label">{t('nav.login')}</span>
              </Link>
            )}

            <Tooltip>
              <TooltipTrigger asChild id="navbar-menu-trigger">
                <AnimateIcon animateOnHover asChild>
                  <button
                    type="button"
                    className="hero-top-toggle"
                    aria-expanded={menuOpen}
                    aria-controls="morph-nav-modal"
                    aria-label={t('nav.toggleMenu')}
                    onClick={openMenu}
                  >
                    <Menu size={20} aria-hidden="true" />
                  </button>
                </AnimateIcon>
              </TooltipTrigger>
              <TooltipContent side="bottom" sideOffset={6}>
                {t('nav.toggleMenu')}
              </TooltipContent>
            </Tooltip>
          </div>
          </div>
        </div>
      </header>

      <div
        className="morph-nav-backdrop"
        data-open={menuOpen ? 'true' : 'false'}
        aria-hidden="true"
        onClick={closeMenu}
      />

      <div
        id="morph-nav-modal"
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label={t('app.name')}
        inert={!menuOpen}
        className="morph-nav-shell"
        data-open={menuOpen ? 'true' : 'false'}
        onTouchStart={handleNavTouchStart}
        onTouchEnd={handleNavTouchEnd}
      >
        <div className="morph-nav-bar">
          <Link
            href="/"
            className="morph-nav-mark"
            aria-label={t('app.name')}
            tabIndex={menuOpen ? 0 : -1}
            onClick={closeMenu}
          >
            <img
              src="/images/logo-uin.png"
              alt=""
              width={24}
              height={24}
            />
          </Link>

          <Link
            href="/"
            className="morph-nav-brand"
            tabIndex={menuOpen ? 0 : -1}
            onClick={closeMenu}
          >
            {t('app.name')}
          </Link>

          <Tooltip>
            <TooltipTrigger asChild id="navbar-close-trigger">
              <AnimateIcon animateOnHover asChild>
                <button
                  type="button"
                  className="morph-nav-toggle"
                  aria-label={t('common.close')}
                  tabIndex={menuOpen ? 0 : -1}
                  onClick={closeMenu}
                >
                  <X size={20} aria-hidden="true" />
                </button>
              </AnimateIcon>
            </TooltipTrigger>
            <TooltipContent side="bottom" sideOffset={6}>
              {t('common.close')}
            </TooltipContent>
          </Tooltip>
        </div>

        <div className="morph-nav-body">
          <div className="morph-nav-grid">
            <nav className="morph-nav-links" aria-label="Main">
              {navItems.map((item) => {
                const active = item.aliases.some((alias) =>
                  alias === '/'
                    ? pathname === '/'
                    : pathname === alias || pathname.startsWith(`${alias}/`)
                );
                const Icon = item.Icon;
                return (
                  <AnimateIcon key={item.href} animateOnHover asChild>
                    <Link
                      href={item.href}
                      className="morph-nav-link"
                      aria-current={active ? 'page' : undefined}
                      tabIndex={menuOpen ? 0 : -1}
                      onClick={closeMenu}
                    >
                      <Icon size={18} aria-hidden="true" />
                      <span>{item.label}</span>
                    </Link>
                  </AnimateIcon>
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

          <div className="morph-nav-footer morph-nav-footer-desktop">
            <div className="morph-nav-lang">
              <LanguageSwitcher />
            </div>

            {effectiveSession ? (
              <div className="morph-nav-account">
                <span className="morph-nav-user" title={fullName}>
                  {fullName}
                </span>
                <AnimateIcon animateOnHover asChild>
                  <Link
                    href="/unggah"
                    className="btn btn-primary btn-sm"
                    tabIndex={menuOpen ? 0 : -1}
                    onClick={closeMenu}
                  >
                    <Upload size={16} aria-hidden="true" />
                    <span>{t('nav.upload')}</span>
                  </Link>
                </AnimateIcon>
                <AnimateIcon animateOnHover asChild>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    tabIndex={menuOpen ? 0 : -1}
                    onClick={requestLogout}
                  >
                    <LogOut size={16} aria-hidden="true" />
                    <span>{t('nav.logout')}</span>
                  </button>
                </AnimateIcon>
              </div>
            ) : (
              <div className="morph-nav-auth">
                <Link
                  href="/login"
                  className="btn btn-outline btn-sm"
                  tabIndex={menuOpen ? 0 : -1}
                  onClick={closeMenu}
                >
                  {t('nav.login')}
                </Link>
                <Link
                  href="/register"
                  className="btn btn-primary btn-sm"
                  tabIndex={menuOpen ? 0 : -1}
                  onClick={closeMenu}
                >
                  {t('nav.register')}
                </Link>
              </div>
            )}
          </div>

          <div className="morph-nav-footer-mobile">
            <div className="morph-nav-lang-row">
              <div className="morph-nav-lang-label">
                <Globe size={16} aria-hidden="true" />
                <span>{t('nav.languageLabel')}</span>
              </div>
              <LanguageSwitcher />
            </div>

            {effectiveSession ? (
              <>
                <div className="morph-nav-account-card">
                  <div className="morph-nav-account-info">
                    <span className="morph-nav-avatar" aria-hidden="true">
                      {initials || <UserCheck size={18} />}
                    </span>
                    <div className="morph-nav-account-text">
                      <span className="morph-nav-account-name">{fullName}</span>
                      <span className="morph-nav-account-caption">
                        {profileSubtitle}
                      </span>
                    </div>
                  </div>
                </div>

                <AnimateIcon animateOnHover asChild>
                  <button
                    type="button"
                    className="morph-nav-logout-btn"
                    tabIndex={menuOpen ? 0 : -1}
                    onClick={requestLogout}
                  >
                    <LogOut size={16} aria-hidden="true" />
                    <span>{t('nav.logout')}</span>
                  </button>
                </AnimateIcon>
              </>
            ) : (
              <Link
                href="/login"
                className="morph-nav-login-cta"
                tabIndex={menuOpen ? 0 : -1}
                onClick={closeMenu}
              >
                <span className="morph-nav-login-label">{t('nav.loginRegister')}</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={logoutDialogOpen}
        title={t('nav.logoutConfirmTitle')}
        description={t('nav.logoutConfirmDesc')}
        confirmLabel={t('nav.logout')}
        cancelLabel={t('common.cancel')}
        destructive
        onConfirm={() => void handleConfirmLogout()}
        onCancel={() => setLogoutDialogOpen(false)}
      />
    </>
  );
}
