'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { Badge, Button, Card, Input, Select } from '@/components/ui';
import { isMockUiEnabled } from '@/lib/constants';
import { AppError, type UserRole } from '@/types';
import { authService } from './authService';
import { useAuth } from './useAuth';

const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  password: z.string().min(8),
});

export function RegisterForm() {
  const { t } = useTranslation();
  const router = useRouter();
  const { session } = useAuth();

  const [fullName, setFullName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [mockRole, setMockRole] = React.useState<UserRole>('user');
  const [fieldErrors, setFieldErrors] = React.useState<{
    fullName?: string;
    email?: string;
    password?: string;
  }>({});
  const [errorCode, setErrorCode] = React.useState<string | null>(null);
  const [checkEmailNotice, setCheckEmailNotice] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    if (session) {
      router.replace('/documents');
    }
  }, [session, router]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorCode(null);
    setFieldErrors({});
    setCheckEmailNotice(false);

    const parsed = registerSchema.safeParse({ fullName, email, password });
    if (!parsed.success) {
      const nextErrors: { fullName?: string; email?: string; password?: string } = {};
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === 'fullName') nextErrors.fullName = 'auth.errors.nameRequired';
        if (issue.path[0] === 'email') nextErrors.email = 'auth.errors.invalidEmail';
        if (issue.path[0] === 'password') nextErrors.password = 'auth.errors.weakPassword';
      }
      setFieldErrors(nextErrors);
      return;
    }

    setSubmitting(true);
    try {
      const result = await authService.signUp({ ...parsed.data, mockRole });
      if (result.session) {
        router.replace('/documents');
      } else {
        setCheckEmailNotice(true);
      }
    } catch (err) {
      if (err instanceof AppError) {
        setErrorCode(err.code);
      } else {
        setErrorCode('auth.errors.unknown');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="measure">
      <div style={{ marginBottom: 'var(--space-3)' }}>
        <Link href="/" className="btn btn-secondary btn-sm">
          {t('common.backHome')}
        </Link>
      </div>
      {isMockUiEnabled && (
        <div style={{ marginBottom: 'var(--space-3)' }}>
          <Badge variant="primary">{t('auth.mockBadge')}</Badge>
        </div>
      )}
      <h1>{t('auth.registerTitle')}</h1>
      <p style={{ color: 'var(--color-muted-foreground)' }}>{t('auth.registerSubtitle')}</p>

      {checkEmailNotice ? (
        <p role="status">{t('auth.checkEmail')}</p>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <Input
            label={t('auth.fullName')}
            type="text"
            autoComplete="name"
            required
            value={fullName}
            error={fieldErrors.fullName ? t(fieldErrors.fullName) : undefined}
            onChange={(e) => setFullName(e.target.value)}
          />

          <Input
            label={t('auth.email')}
            type="email"
            autoComplete="email"
            required
            value={email}
            error={fieldErrors.email ? t(fieldErrors.email) : undefined}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Input
            label={t('auth.password')}
            type="password"
            autoComplete="new-password"
            hint={t('auth.passwordHint')}
            required
            value={password}
            error={fieldErrors.password ? t(fieldErrors.password) : undefined}
            onChange={(e) => setPassword(e.target.value)}
          />

          {isMockUiEnabled && (
            <Select
              label={t('auth.mockRoleLabel')}
              value={mockRole}
              onChange={(e) => setMockRole(e.target.value as UserRole)}
              options={[
                { value: 'user', label: t('role.user') },
                { value: 'admin', label: t('role.admin') },
              ]}
            />
          )}

          {errorCode && (
            <p className="field-error" role="alert">
              {t(errorCode)}
            </p>
          )}

          <Button type="submit" loading={submitting}>
            {t('auth.submitRegister')}
          </Button>
        </form>
      )}

      <p style={{ marginTop: 'var(--space-4)', marginBottom: 0 }}>
        {t('auth.hasAccount')}{' '}
        <Link href="/login">{t('auth.submitLogin')}</Link>
      </p>
    </Card>
  );
}
