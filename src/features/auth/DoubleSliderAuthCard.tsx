'use client';

import React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Eye, EyeOff, Loader2 } from 'lucide-react';
import { z } from 'zod';
import { Badge, Select } from '@/components/ui';
import { isMockUiEnabled } from '@/lib/constants';
import { AppError, type UserRole } from '@/types';
import { authService } from './authService';
import { useAuth } from './useAuth';
import styles from './DoubleSliderAuthCard.module.css';

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(8),
});

const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  password: z.string().min(8),
});

export interface DoubleSliderAuthCardProps {
  initialMode?: 'login' | 'register';
}

export function DoubleSliderAuthCard({ initialMode = 'login' }: DoubleSliderAuthCardProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { session } = useAuth();

  const [mode, setMode] = React.useState<'login' | 'register'>(initialMode);
  const nextUrl = searchParams?.get('next') || '/documents';

  // Login state
  const [loginEmail, setLoginEmail] = React.useState('');
  const [loginPassword, setLoginPassword] = React.useState('');
  const [showLoginPassword, setShowLoginPassword] = React.useState(false);
  const [loginMockRole, setLoginMockRole] = React.useState<UserRole>('user');
  const [loginFieldErrors, setLoginFieldErrors] = React.useState<{
    email?: string;
    password?: string;
  }>({});
  const [loginErrorCode, setLoginErrorCode] = React.useState<string | null>(null);
  const [loginSubmitting, setLoginSubmitting] = React.useState(false);

  // Register state
  const [fullName, setFullName] = React.useState('');
  const [regEmail, setRegEmail] = React.useState('');
  const [regPassword, setRegPassword] = React.useState('');
  const [showRegPassword, setShowRegPassword] = React.useState(false);
  const [regMockRole, setRegMockRole] = React.useState<UserRole>('user');
  const [regFieldErrors, setRegFieldErrors] = React.useState<{
    fullName?: string;
    email?: string;
    password?: string;
  }>({});
  const [regErrorCode, setRegErrorCode] = React.useState<string | null>(null);
  const [checkEmailNotice, setCheckEmailNotice] = React.useState(false);
  const [regSubmitting, setRegSubmitting] = React.useState(false);

  React.useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  React.useEffect(() => {
    if (session) {
      router.replace(nextUrl);
    }
  }, [session, router, nextUrl]);

  function handleBack() {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back();
    } else {
      router.push('/');
    }
  }

  async function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoginErrorCode(null);
    setLoginFieldErrors({});

    const parsed = loginSchema.safeParse({ email: loginEmail, password: loginPassword });
    if (!parsed.success) {
      const nextErrors: { email?: string; password?: string } = {};
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === 'email') nextErrors.email = t('auth.errors.invalidEmail');
        if (issue.path[0] === 'password') nextErrors.password = t('auth.errors.weakPassword');
      }
      setLoginFieldErrors(nextErrors);
      setLoginErrorCode('auth.errors.invalidCredentials');
      return;
    }

    setLoginSubmitting(true);
    try {
      await authService.signIn({ ...parsed.data, mockRole: loginMockRole });
      router.replace(nextUrl);
    } catch (err) {
      if (err instanceof AppError) {
        setLoginErrorCode(err.code);
      } else {
        setLoginErrorCode('auth.errors.unknown');
      }
    } finally {
      setLoginSubmitting(false);
    }
  }

  async function handleRegisterSubmit(e: React.FormEvent) {
    e.preventDefault();
    setRegErrorCode(null);
    setRegFieldErrors({});
    setCheckEmailNotice(false);

    const parsed = registerSchema.safeParse({
      fullName,
      email: regEmail,
      password: regPassword,
    });
    if (!parsed.success) {
      const nextErrors: { fullName?: string; email?: string; password?: string } = {};
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === 'fullName') nextErrors.fullName = t('auth.errors.nameRequired');
        if (issue.path[0] === 'email') nextErrors.email = t('auth.errors.invalidEmail');
        if (issue.path[0] === 'password') nextErrors.password = t('auth.errors.weakPassword');
      }
      setRegFieldErrors(nextErrors);
      return;
    }

    setRegSubmitting(true);
    try {
      const result = await authService.signUp({ ...parsed.data, mockRole: regMockRole });
      if (result.session) {
        router.replace('/documents');
      } else {
        setCheckEmailNotice(true);
      }
    } catch (err) {
      if (err instanceof AppError) {
        setRegErrorCode(err.code);
      } else {
        setRegErrorCode('auth.errors.unknown');
      }
    } finally {
      setRegSubmitting(false);
    }
  }

  const isLogin = mode === 'login';

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.innerContainer}>
        <div className={styles.backButtonRow}>
          <button
            type="button"
            onClick={handleBack}
            className={styles.backButton}
            aria-label="Kembali ke Beranda"
          >
            <ArrowLeft size={16} className={styles.backButtonIcon} aria-hidden="true" />
            <span>Kembali ke Beranda</span>
          </button>
        </div>

        <div className={styles.authCard} data-mode={mode}>
          {/* Mobile Institutional Header */}
          <div className={styles.mobileHeader}>
            <span className={styles.institutionBadge}>FST • UIN Jakarta</span>
            <h2 className={styles.mobileHeaderTitle}>Repositori FST</h2>
            <p className={styles.mobileHeaderSubtitle}>
              Portal karya ilmiah Fakultas Sains dan Teknologi UIN Syarif Hidayatullah Jakarta.
            </p>
          </div>

          {/* Mobile Segmented Tab Switcher */}
          <div className={styles.mobileTabs} role="tablist" aria-label="Pilih mode autentikasi">
            <button
              type="button"
              role="tab"
              aria-selected={isLogin}
              className={`${styles.mobileTabButton} ${isLogin ? styles.mobileTabButtonActive : ''}`}
              onClick={() => setMode('login')}
            >
              Masuk
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={!isLogin}
              className={`${styles.mobileTabButton} ${!isLogin ? styles.mobileTabButtonActive : ''}`}
              onClick={() => setMode('register')}
            >
              Daftar Akun
            </button>
          </div>

          <div className={styles.mobileFormsViewport}>
            {/* Sign In Form Panel */}
            <section
              className={`${styles.formPanel} ${styles.signInPanel}`}
              aria-hidden={!isLogin}
            >
              <div className={styles.formHeader}>
                {isMockUiEnabled && (
                  <div className={styles.mockBadgeWrap}>
                    <Badge variant="primary">{t('auth.mockBadge')}</Badge>
                  </div>
                )}
                <h1 className={styles.formTitle}>Masuk ke Repositori</h1>
                <p className={styles.formSubtitle}>
                  Gunakan akun akademik FST UIN Jakarta Anda untuk mengakses koleksi dan layanan.
                </p>
              </div>

              <form onSubmit={handleLoginSubmit} noValidate className={styles.form}>
                <div className={styles.fieldGroup}>
                  <label htmlFor="login-email" className={styles.fieldLabel}>
                    Email
                  </label>
                  <div className={styles.inputWrap}>
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      required
                      placeholder="nama@uinjkt.ac.id"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      tabIndex={isLogin ? 0 : -1}
                      className={`${styles.inputControl} ${
                        loginFieldErrors.email ? styles.inputControlError : ''
                      }`}
                    />
                  </div>
                  {loginFieldErrors.email && (
                    <p className={styles.fieldError}>{loginFieldErrors.email}</p>
                  )}
                </div>

                <div className={styles.fieldGroup}>
                  <label htmlFor="login-password" className={styles.fieldLabel}>
                    Kata Sandi
                  </label>
                  <div className={styles.inputWrap}>
                    <input
                      id="login-password"
                      type={showLoginPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      placeholder="Masukkan kata sandi"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      tabIndex={isLogin ? 0 : -1}
                      className={`${styles.inputControl} ${styles.inputControlWithToggle} ${
                        loginFieldErrors.password ? styles.inputControlError : ''
                      }`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword((prev) => !prev)}
                      tabIndex={isLogin ? 0 : -1}
                      aria-label={showLoginPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                      className={styles.passwordToggle}
                    >
                      {showLoginPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {loginFieldErrors.password && (
                    <p className={styles.fieldError}>{loginFieldErrors.password}</p>
                  )}
                </div>

                {isMockUiEnabled && (
                  <Select
                    label={t('auth.mockRoleLabel')}
                    value={loginMockRole}
                    onChange={(e) => setLoginMockRole(e.target.value as UserRole)}
                    tabIndex={isLogin ? 0 : -1}
                    options={[
                      { value: 'user', label: t('role.user') },
                      { value: 'admin', label: t('role.admin') },
                    ]}
                  />
                )}

                {loginErrorCode && (
                  <p className={styles.alertError} role="alert">
                    {t(loginErrorCode)}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loginSubmitting}
                  tabIndex={isLogin ? 0 : -1}
                  className={styles.submitButton}
                >
                  {loginSubmitting && <Loader2 size={18} className="animate-spin" aria-hidden="true" />}
                  <span>Masuk</span>
                </button>
              </form>
            </section>

            {/* Create Account Form Panel */}
            <section
              className={`${styles.formPanel} ${styles.signUpPanel}`}
              aria-hidden={isLogin}
            >
              <div className={styles.formHeader}>
                {isMockUiEnabled && (
                  <div className={styles.mockBadgeWrap}>
                    <Badge variant="primary">{t('auth.mockBadge')}</Badge>
                  </div>
                )}
                <h1 className={styles.formTitle}>Buat Akun Baru</h1>
                <p className={styles.formSubtitle}>
                  Daftarkan identitas Anda untuk menyimpan koleksi dan mengelola publikasi.
                </p>
              </div>

              {checkEmailNotice ? (
                <p className={styles.alertSuccess} role="status">
                  {t('auth.checkEmail')}
                </p>
              ) : (
                <form onSubmit={handleRegisterSubmit} noValidate className={styles.form}>
                  <div className={styles.fieldGroup}>
                    <label htmlFor="register-fullname" className={styles.fieldLabel}>
                      Nama Lengkap
                    </label>
                    <div className={styles.inputWrap}>
                      <input
                        id="register-fullname"
                        type="text"
                        autoComplete="name"
                        required
                        placeholder="Masukkan nama lengkap"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        tabIndex={!isLogin ? 0 : -1}
                        className={`${styles.inputControl} ${
                          regFieldErrors.fullName ? styles.inputControlError : ''
                        }`}
                      />
                    </div>
                    {regFieldErrors.fullName && (
                      <p className={styles.fieldError}>{regFieldErrors.fullName}</p>
                    )}
                  </div>

                  <div className={styles.fieldGroup}>
                    <label htmlFor="register-email" className={styles.fieldLabel}>
                      Email
                    </label>
                    <div className={styles.inputWrap}>
                      <input
                        id="register-email"
                        type="email"
                        autoComplete="email"
                        required
                        placeholder="nama@uinjkt.ac.id"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        tabIndex={!isLogin ? 0 : -1}
                        className={`${styles.inputControl} ${
                          regFieldErrors.email ? styles.inputControlError : ''
                        }`}
                      />
                    </div>
                    {regFieldErrors.email && (
                      <p className={styles.fieldError}>{regFieldErrors.email}</p>
                    )}
                  </div>

                  <div className={styles.fieldGroup}>
                    <label htmlFor="register-password" className={styles.fieldLabel}>
                      Kata Sandi
                    </label>
                    <div className={styles.inputWrap}>
                      <input
                        id="register-password"
                        type={showRegPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        placeholder="Minimal 8 karakter"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        tabIndex={!isLogin ? 0 : -1}
                        className={`${styles.inputControl} ${styles.inputControlWithToggle} ${
                          regFieldErrors.password ? styles.inputControlError : ''
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPassword((prev) => !prev)}
                        tabIndex={!isLogin ? 0 : -1}
                        aria-label={showRegPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                        className={styles.passwordToggle}
                      >
                        {showRegPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    <p className={styles.fieldHint}>{t('auth.passwordHint')}</p>
                    {regFieldErrors.password && (
                      <p className={styles.fieldError}>{regFieldErrors.password}</p>
                    )}
                  </div>

                  {isMockUiEnabled && (
                    <Select
                      label={t('auth.mockRoleLabel')}
                      value={regMockRole}
                      onChange={(e) => setRegMockRole(e.target.value as UserRole)}
                      tabIndex={!isLogin ? 0 : -1}
                      options={[
                        { value: 'user', label: t('role.user') },
                        { value: 'admin', label: t('role.admin') },
                      ]}
                    />
                  )}

                  {regErrorCode && (
                    <p className={styles.alertError} role="alert">
                      {t(regErrorCode)}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={regSubmitting}
                    tabIndex={!isLogin ? 0 : -1}
                    className={styles.submitButton}
                  >
                    {regSubmitting && <Loader2 size={18} className="animate-spin" aria-hidden="true" />}
                    <span>Daftar Akun</span>
                  </button>
                </form>
              )}
            </section>
          </div>

          {/* Desktop Sliding Navy Overlay Panel */}
          <aside className={styles.overlayContainer} aria-label="Panel perpindahan autentikasi">
            <div className={styles.circleOne} aria-hidden="true" />
            <div className={styles.circleTwo} aria-hidden="true" />

            <div className={styles.overlayContent}>
              {/* Prompt when Sign In is active (Inviting to Register) */}
              <div
                className={`${styles.overlaySlide} ${styles.overlayForSignIn}`}
                aria-hidden={!isLogin}
              >
                <span className={styles.institutionBadge}>FST • UIN Jakarta</span>
                <h2 className={styles.overlayHeading}>Halo, Sivitas FST!</h2>
                <p className={styles.overlayDescription}>
                  Belum memiliki akun repositori? Daftarkan diri Anda untuk mulai menyimpan dan
                  menelusuri karya ilmiah.
                </p>
                <button
                  type="button"
                  onClick={() => setMode('register')}
                  tabIndex={isLogin ? 0 : -1}
                  className={styles.ghostButton}
                >
                  Buat Akun
                </button>
              </div>

              {/* Prompt when Create Account is active (Inviting to Sign In) */}
              <div
                className={`${styles.overlaySlide} ${styles.overlayForSignUp}`}
                aria-hidden={isLogin}
              >
                <span className={styles.institutionBadge}>FST • UIN Jakarta</span>
                <h2 className={styles.overlayHeading}>Selamat Datang Kembali!</h2>
                <p className={styles.overlayDescription}>
                  Sudah memiliki akun Repositori FST? Masuk dengan akun Anda untuk melanjutkan.
                </p>
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  tabIndex={!isLogin ? 0 : -1}
                  className={styles.ghostButton}
                >
                  Masuk
                </button>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
