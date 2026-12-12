'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronRight, ShieldCheck, X } from '@/components/animate-ui/icons';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui';
import { authService, useAuth } from '@/features/auth';
import { isMockUiEnabled } from '@/lib/constants';
import styles from './DemoRoleSwitcher.module.css';

type DemoRole = 'guest' | 'user' | 'admin';

const COLLAPSED_STORAGE_KEY = 'nexus.demoSwitcher.collapsed';

export function DemoRoleSwitcher() {
  const { t } = useTranslation();
  const { session, isAdmin, signOut } = useAuth();
  const [collapsed, setCollapsed] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    try {
      if (window.localStorage.getItem(COLLAPSED_STORAGE_KEY) === '1') {
        setCollapsed(true);
      }
    } catch {
      // ignore storage access issues
    }
  }, []);

  const enabled = process.env.NEXT_PUBLIC_DEMO_MODE !== 'false' && isMockUiEnabled;
  if (!enabled) return null;

  const currentRole: DemoRole = !session ? 'guest' : isAdmin ? 'admin' : 'user';

  const toggleCollapsed = (next: boolean) => {
    setCollapsed(next);
    try {
      window.localStorage.setItem(COLLAPSED_STORAGE_KEY, next ? '1' : '0');
    } catch {
      // ignore storage access issues
    }
  };

  const handleSelect = async (role: DemoRole) => {
    if (busy || role === currentRole) return;
    setBusy(true);
    try {
      if (role === 'guest') {
        await signOut();
      } else {
        await authService.signIn({
          email: role === 'admin' ? 'admin@fst.uinjkt.ac.id' : 'mahasiswa@fst.uinjkt.ac.id',
          password: 'password123',
          mockRole: role,
        });
      }
    } finally {
      setBusy(false);
    }
  };

  const options: Array<{ role: DemoRole; label: string }> = [
    { role: 'guest', label: t('auth.mockGuestShort') },
    { role: 'user', label: t('role.user') },
    { role: 'admin', label: t('role.admin') },
  ];

  if (collapsed) {
    return (
      <div className={styles.wrapper}>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              className={styles.collapsedBtn}
              onClick={() => toggleCollapsed(false)}
              aria-label={t('auth.mockShowPanel')}
            >
              <ShieldCheck size={14} className={styles.demoIcon} aria-hidden="true" />
              <span className={styles.demoTag}>DEMO</span>
              <ChevronRight size={14} aria-hidden="true" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="top" sideOffset={6}>
            {t('auth.mockShowPanel')}
          </TooltipContent>
        </Tooltip>
      </div>
    );
  }

  return (
    <div
      className={styles.wrapper}
      role="group"
      aria-label={t('auth.mockSwitchLabel')}
    >
      <div className={styles.pill}>
        <span className={styles.demoTag}>DEMO</span>

        <div className={styles.segments}>
          {options.map((opt) => {
            const active = currentRole === opt.role;
            return (
              <button
                key={opt.role}
                type="button"
                disabled={busy}
                className={`${styles.segmentBtn}${active ? ` ${styles.segmentActive}` : ''}`}
                aria-pressed={active}
                onClick={() => void handleSelect(opt.role)}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              className={styles.collapseBtn}
              onClick={() => toggleCollapsed(true)}
              aria-label={t('auth.mockHidePanel')}
            >
              <X size={14} aria-hidden="true" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="top" sideOffset={6}>
            {t('auth.mockHidePanel')}
          </TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}
