'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { Check, UserCog } from '@/components/animate-ui/icons';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui';
import { authService, useAuth } from '@/features/auth';
import { isMockUiEnabled } from '@/lib/constants';

export function MockRoleFab() {
  const { t } = useTranslation();
  const { session, isAdmin, signOut } = useAuth();
  const [open, setOpen] = React.useState(false);
  const wrapperRef = React.useRef<HTMLDivElement>(null);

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

  if (!isMockUiEnabled) return null;

  const currentMode: 'guest' | 'user' | 'admin' = !session
    ? 'guest'
    : isAdmin
      ? 'admin'
      : 'user';

  const currentLabel =
    currentMode === 'guest'
      ? t('auth.mockGuestShort')
      : currentMode === 'admin'
        ? t('role.admin')
        : t('role.user');

  const handleSelect = async (mode: 'guest' | 'user' | 'admin') => {
    setOpen(false);
    if (mode === 'guest') {
      await signOut();
      return;
    }
    await authService.signIn({
      email: mode === 'admin' ? 'admin@fst.uinjkt.ac.id' : 'mahasiswa@fst.uinjkt.ac.id',
      password: 'password123',
      mockRole: mode,
    });
  };

  const options: Array<{ mode: 'guest' | 'user' | 'admin'; label: string }> = [
    { mode: 'guest', label: t('auth.mockGuest') },
    { mode: 'user', label: t('role.user') },
    { mode: 'admin', label: t('role.admin') },
  ];

  return (
    <div ref={wrapperRef} className="mock-fab-wrapper">
      {open && (
        <div className="mock-fab-menu" role="menu" aria-label={t('auth.mockSwitchLabel')}>
          {options.map((opt) => (
            <button
              key={opt.mode}
              type="button"
              role="menuitem"
              className="mock-fab-option"
              aria-current={currentMode === opt.mode ? 'true' : undefined}
              onClick={() => handleSelect(opt.mode)}
            >
              <span>{opt.label}</span>
              {currentMode === opt.mode && <Check size={16} aria-hidden="true" />}
            </button>
          ))}
        </div>
      )}

      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            className="mock-fab-btn"
            aria-expanded={open}
            aria-haspopup="menu"
            aria-label={`${t('auth.mockSwitchLabel')} ${currentLabel}`}
            onClick={() => setOpen((prev) => !prev)}
          >
            <UserCog size={18} animateOnHover aria-hidden="true" />
            <span>{currentLabel}</span>
          </button>
        </TooltipTrigger>
        <TooltipContent side="top" sideOffset={6}>
          {t('auth.mockBadge')}
        </TooltipContent>
      </Tooltip>
    </div>
  );
}
