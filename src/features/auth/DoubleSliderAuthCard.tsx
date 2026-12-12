'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { ChevronRight, Eye, EyeOff, GoogleIcon, Loader2 } from '@/components/animate-ui/icons';
import { z } from 'zod';
import LiquidChrome from '@/components/LiquidChrome';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui';
import { type SupportedLang } from '@/lib/constants';
import { applyAppLanguage } from '@/lib/i18n';
import { AppError } from '@/types';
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

interface GoogleBottomSectionProps {
  label: string;
  dividerLabel: string;
  loading: boolean;
  disabled: boolean;
  tabIndex: number;
  onClick: () => void;
}

function GoogleBottomSection({
  label,
  dividerLabel,
  loading,
  disabled,
  tabIndex,
  onClick,
}: GoogleBottomSectionProps) {
  return (
    <>
      <div className={styles.divider} role="separator">
        <span className={styles.dividerLine} aria-hidden="true" />
        <span>{dividerLabel}</span>
        <span className={styles.dividerLine} aria-hidden="true" />
      </div>

      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-busy={loading}
        tabIndex={tabIndex}
        className={styles.googleButton}
      >
        {loading ? (
          <Loader2 size={18} className="animate-spin" aria-hidden="true" />
        ) : (
          <GoogleIcon />
        )}
        <span>{label}</span>
      </button>
    </>
  );
}

export interface DoubleSliderAuthCardProps {
  initialMode?: 'login' | 'register';
}

export function DoubleSliderAuthCard({ initialMode = 'login' }: DoubleSliderAuthCardProps) {
  const { t, i18n } = useTranslation();
  const currentLang = (i18n.language?.slice(0, 2) || 'id') as SupportedLang;
  const router = useRouter();
  const searchParams = useSearchParams();
  const { session } = useAuth();

  const [mode, setMode] = React.useState<'login' | 'register'>(initialMode);
  const [mobileStep, setMobileStep] = React.useState<'welcome' | 'form'>(
    initialMode === 'register' ? 'form' : 'welcome'
  );
  const [isMobileViewport, setIsMobileViewport] = React.useState<boolean | null>(null);
  const nextParam = searchParams?.get('next');
  const nextUrl = nextParam && nextParam.startsWith('/') ? nextParam : '/';

  // Login state
  const [loginEmail, setLoginEmail] = React.useState('');
  const [loginPassword, setLoginPassword] = React.useState('');
  const [rememberMe, setRememberMe] = React.useState(false);
  const [showLoginPassword, setShowLoginPassword] = React.useState(false);
  const [loginFieldErrors, setLoginFieldErrors] = React.useState<{
    email?: string;
    password?: string;
  }>({});
  const [loginErrorCode, setLoginErrorCode] = React.useState<string | null>(null);
  const [forgotPasswordOpen, setForgotPasswordOpen] = React.useState(false);
  const [loginSubmitting, setLoginSubmitting] = React.useState(false);

  // Register state
  const [fullName, setFullName] = React.useState('');
  const [regEmail, setRegEmail] = React.useState('');
  const [regPassword, setRegPassword] = React.useState('');
  const [showRegPassword, setShowRegPassword] = React.useState(false);
  const [regFieldErrors, setRegFieldErrors] = React.useState<{
    fullName?: string;
    email?: string;
    password?: string;
  }>({});
  const [regErrorCode, setRegErrorCode] = React.useState<string | null>(null);
  const [checkEmailNotice, setCheckEmailNotice] = React.useState(false);
  const [regSubmitting, setRegSubmitting] = React.useState(false);

  // Google OAuth state
  const [googleSubmitting, setGoogleSubmitting] = React.useState(false);

  React.useEffect(() => {
    const mq = window.matchMedia('(max-width: 768px)');
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  React.useEffect(() => {
    setMode(initialMode);
    setMobileStep(initialMode === 'register' ? 'form' : 'welcome');
  }, [initialMode]);

  React.useEffect(() => {
    if (session) {
      router.replace(nextUrl);
    }
  }, [session, router, nextUrl]);

  function switchMode(nextMode: 'login' | 'register') {
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    setMode(nextMode);
    setLoginErrorCode(null);
    setRegErrorCode(null);
    setForgotPasswordOpen(false);
    if (typeof window !== 'undefined') {
      const suffix = nextParam ? `?next=${encodeURIComponent(nextParam)}` : '';
      window.history.replaceState(null, '', `/${nextMode}${suffix}`);
    }
  }

  function handleLanguageChange(lang: SupportedLang) {
    applyAppLanguage(i18n, lang);
  }

  async function handleGoogleSignIn() {
    setLoginErrorCode(null);
    setRegErrorCode(null);
    setGoogleSubmitting(true);
    try {
      const result = await authService.signInWithGoogle(nextUrl);
      if (result && 'session' in result && result.session) {
        router.replace(nextUrl);
      }
    } catch (err) {
      const code = err instanceof AppError ? err.code : 'auth.errors.unknown';
      if (mode === 'login') {
        setLoginErrorCode(code);
      } else {
        setRegErrorCode(code);
      }
      setGoogleSubmitting(false);
    }
  }

  async function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (anySubmitting) return;
    setLoginErrorCode(null);
    setLoginFieldErrors({});
    setForgotPasswordOpen(false);

    const parsed = loginSchema.safeParse({ email: loginEmail, password: loginPassword });
    if (!parsed.success) {
      const nextErrors: { email?: string; password?: string } = {};
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === 'email') {
          nextErrors.email = 'auth.errors.invalidEmail';
        }
        if (issue.path[0] === 'password') {
          nextErrors.password = 'auth.errors.weakPassword';
        }
      }
      setLoginFieldErrors(nextErrors);
      return;
    }

    setLoginSubmitting(true);
    try {
      await authService.signIn({ ...parsed.data, mockRole: 'user' });
      router.replace(nextUrl);
    } catch (err) {
      setLoginErrorCode(err instanceof AppError ? err.code : 'auth.errors.unknown');
    } finally {
      setLoginSubmitting(false);
    }
  }

  async function handleRegisterSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (anySubmitting) return;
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
        if (issue.path[0] === 'fullName') {
          nextErrors.fullName = 'auth.errors.nameRequired';
        }
        if (issue.path[0] === 'email') {
          nextErrors.email = 'auth.errors.invalidEmail';
        }
        if (issue.path[0] === 'password') {
          nextErrors.password = 'auth.errors.weakPassword';
        }
      }
      setRegFieldErrors(nextErrors);
      return;
    }

    setRegSubmitting(true);
    try {
      const result = await authService.signUp({ ...parsed.data, mockRole: 'user' });
      if (result.session) {
        router.replace(nextUrl);
      } else {
        setCheckEmailNotice(true);
      }
    } catch (err) {
      setRegErrorCode(err instanceof AppError ? err.code : 'auth.errors.unknown');
    } finally {
      setRegSubmitting(false);
    }
  }

  const isLogin = mode === 'login';
  const anySubmitting = loginSubmitting || regSubmitting || googleSubmitting;

  return (
    <div className={styles.pageWrapper}>
      {/* Mobile Full-Bleed LiquidChrome Background (<= 768px) */}
      <div className={styles.mobileBgLayer} aria-hidden="true">
        {isMobileViewport === true && (
          <LiquidChrome
            amplitude={0.3}
            color="#0284c7"
            detail={4}
            interactive={true}
            maxDevicePixelRatio={1.25}
            speed={0.1}
            thickness={1}
          />
        )}
        <div className={styles.mobileBgGradient} />
      </div>

      {/* Unobstructed LiquidChrome tap-to-dismiss area above sheet on Mobile (<= 768px) */}
      {mobileStep === 'form' && (
        <div
          className={styles.mobileLiquidSpacer}
          onClick={() => setMobileStep('welcome')}
          aria-hidden="true"
        />
      )}

      {/* Mobile Step 1: Full-Bleed LiquidChrome Welcome Screen (<= 768px) */}
      <div
        className={styles.mobileWelcomeBlock}
        data-visible={mobileStep === 'welcome' ? 'true' : 'false'}
        inert={mobileStep !== 'welcome'}
      >
        <h2 className={styles.mobileWelcomeHeading}>{t('auth.brandHeadlineLogin')}</h2>
        <p className={styles.mobileWelcomeSubtitle}>{t('auth.brandPanelSubtitle')}</p>

        <button
          type="button"
          className={styles.mobileWelcomeCta}
          tabIndex={mobileStep === 'welcome' ? 0 : -1}
          onClick={() => {
            switchMode('login');
            setMobileStep('form');
          }}
        >
          <span>{t('auth.enterPortal')}</span>
          <ChevronRight size={18} animateOnHover aria-hidden="true" />
        </button>

        <p className={styles.mobileWelcomeSwitch}>
          <span>{t('auth.noAccount')}</span>{' '}
          <button
            type="button"
            className={styles.mobileWelcomeLink}
            tabIndex={mobileStep === 'welcome' ? 0 : -1}
            onClick={() => {
              switchMode('register');
              setMobileStep('form');
            }}
          >
            {t('auth.switchToRegister')}
          </button>
        </p>
      </div>

      <div className={styles.authCard} data-mode={mode} data-mobile-step={mobileStep}>
        <button
          type="button"
          className={styles.mobileDragHandle}
          aria-label={t('auth.backHome')}
          tabIndex={mobileStep === 'form' ? 0 : -1}
          onClick={() => setMobileStep('welcome')}
        />
        <div className={styles.formsViewport}>
          {/* Sign In Form Panel */}
          <section
            className={`${styles.formPanel} ${styles.signInPanel}`}
            inert={!isLogin}
          >
            <div className={styles.formInner}>
              <div className={styles.formHeader}>
                <h1 className={styles.formTitle}>{t('auth.loginPanelTitle')}</h1>
                <p className={styles.formSubtitle}>{t('auth.loginPanelSubtitle')}</p>
              </div>

              <form onSubmit={handleLoginSubmit} noValidate className={styles.form}>
                <div className={styles.fieldGroup}>
                  <label htmlFor="login-email" className={styles.fieldLabel}>
                    {t('auth.email')}
                  </label>
                  <div className={styles.inputWrap}>
                    <input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      placeholder={t('auth.emailPlaceholder')}
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      tabIndex={isLogin ? 0 : -1}
                      aria-invalid={Boolean(loginFieldErrors.email)}
                      className={`${styles.inputControl} ${
                        loginFieldErrors.email ? styles.inputControlError : ''
                      }`}
                    />
                  </div>
                  {loginFieldErrors.email && (
                    <p className={styles.fieldError} role="alert">
                      {t(loginFieldErrors.email)}
                    </p>
                  )}
                </div>

                <div className={styles.fieldGroup}>
                  <label htmlFor="login-password" className={styles.fieldLabel}>
                    {t('auth.password')}
                  </label>
                  <div className={styles.inputWrap}>
                    <input
                      id="login-password"
                      type={showLoginPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      placeholder={t('auth.enterPasswordHint')}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      tabIndex={isLogin ? 0 : -1}
                      aria-invalid={Boolean(loginFieldErrors.password)}
                      className={`${styles.inputControl} ${styles.inputControlWithToggle} ${
                        loginFieldErrors.password ? styles.inputControlError : ''
                      }`}
                    />
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button
                          type="button"
                          onClick={() => setShowLoginPassword((prev) => !prev)}
                          tabIndex={isLogin ? 0 : -1}
                          className={styles.passwordToggle}
                          aria-label={
                            showLoginPassword ? t('auth.hidePassword') : t('auth.showPassword')
                          }
                        >
                          {showLoginPassword ? (
                            <EyeOff size={16} animateOnHover aria-hidden="true" />
                          ) : (
                            <Eye size={16} animateOnHover aria-hidden="true" />
                          )}
                        </button>
                      </TooltipTrigger>
                      <TooltipContent side="top" sideOffset={6}>
                        {showLoginPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  {loginFieldErrors.password && (
                    <p className={styles.fieldError} role="alert">
                      {t(loginFieldErrors.password)}
                    </p>
                  )}
                </div>

                <div className={styles.utilityRow}>
                  <label className={styles.rememberLabel}>
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      tabIndex={isLogin ? 0 : -1}
                      className={styles.rememberCheckbox}
                    />
                    <span>{t('auth.rememberMe')}</span>
                  </label>
                  <button
                    type="button"
                    tabIndex={isLogin ? 0 : -1}
                    className={styles.forgotLink}
                    onClick={() => setForgotPasswordOpen((prev) => !prev)}
                  >
                    {t('auth.forgotPassword')}
                  </button>
                </div>

                {forgotPasswordOpen && (
                  <p className={styles.alertInfo} role="status">
                    {t('auth.forgotPasswordNotice')}
                  </p>
                )}

                {loginErrorCode && (
                  <p className={styles.alertError} role="alert">
                    {t(loginErrorCode)}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={anySubmitting}
                  aria-busy={loginSubmitting}
                  tabIndex={isLogin ? 0 : -1}
                  className={styles.submitButton}
                >
                  {loginSubmitting && (
                    <Loader2 size={18} className="animate-spin" aria-hidden="true" />
                  )}
                  <span>{loginSubmitting ? t('auth.submitting') : t('auth.enterPortal')}</span>
                </button>
              </form>

              <GoogleBottomSection
                label={t('auth.continueWithGoogle')}
                dividerLabel={t('auth.orDivider')}
                loading={googleSubmitting && isLogin}
                disabled={anySubmitting}
                tabIndex={isLogin ? 0 : -1}
                onClick={handleGoogleSignIn}
              />

              <p className={styles.switchFooterRow}>
                <span>{t('auth.noAccount')}</span>{' '}
                <button
                  type="button"
                  tabIndex={isLogin ? 0 : -1}
                  className={styles.switchFooterLink}
                  onClick={() => switchMode('register')}
                >
                  {t('auth.switchToRegister')}
                </button>
              </p>
            </div>
          </section>

          {/* Create Account Form Panel */}
          <section
            className={`${styles.formPanel} ${styles.signUpPanel}`}
            inert={isLogin}
          >
            <div className={styles.formInner}>
              <div className={styles.formHeader}>
                <h1 className={styles.formTitle}>{t('auth.registerPanelTitle')}</h1>
                <p className={styles.formSubtitle}>{t('auth.registerPanelSubtitle')}</p>
              </div>

              {checkEmailNotice ? (
                <p className={styles.alertSuccess} role="status">
                  {t('auth.checkEmail')}
                </p>
              ) : (
                <>
                  <form onSubmit={handleRegisterSubmit} noValidate className={styles.form}>
                    <div className={styles.fieldGroup}>
                      <label htmlFor="register-fullname" className={styles.fieldLabel}>
                        {t('auth.fullName')}
                      </label>
                      <div className={styles.inputWrap}>
                        <input
                          id="register-fullname"
                          type="text"
                          autoComplete="name"
                          placeholder={t('auth.fullNamePlaceholder')}
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          tabIndex={!isLogin ? 0 : -1}
                          aria-invalid={Boolean(regFieldErrors.fullName)}
                          className={`${styles.inputControl} ${
                            regFieldErrors.fullName ? styles.inputControlError : ''
                          }`}
                        />
                      </div>
                      {regFieldErrors.fullName && (
                        <p className={styles.fieldError} role="alert">
                          {t(regFieldErrors.fullName)}
                        </p>
                      )}
                    </div>

                    <div className={styles.fieldGroup}>
                      <label htmlFor="register-email" className={styles.fieldLabel}>
                        {t('auth.email')}
                      </label>
                      <div className={styles.inputWrap}>
                        <input
                          id="register-email"
                          type="email"
                          autoComplete="email"
                          placeholder={t('auth.emailPlaceholder')}
                          value={regEmail}
                          onChange={(e) => setRegEmail(e.target.value)}
                          tabIndex={!isLogin ? 0 : -1}
                          aria-invalid={Boolean(regFieldErrors.email)}
                          className={`${styles.inputControl} ${
                            regFieldErrors.email ? styles.inputControlError : ''
                          }`}
                        />
                      </div>
                      {regFieldErrors.email && (
                        <p className={styles.fieldError} role="alert">
                          {t(regFieldErrors.email)}
                        </p>
                      )}
                    </div>

                    <div className={styles.fieldGroup}>
                      <label htmlFor="register-password" className={styles.fieldLabel}>
                        {t('auth.password')}
                      </label>
                      <div className={styles.inputWrap}>
                        <input
                          id="register-password"
                          type={showRegPassword ? 'text' : 'password'}
                          autoComplete="new-password"
                          placeholder={t('auth.passwordHint')}
                          value={regPassword}
                          onChange={(e) => setRegPassword(e.target.value)}
                          tabIndex={!isLogin ? 0 : -1}
                          aria-invalid={Boolean(regFieldErrors.password)}
                          className={`${styles.inputControl} ${styles.inputControlWithToggle} ${
                            regFieldErrors.password ? styles.inputControlError : ''
                          }`}
                        />
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <button
                              type="button"
                              onClick={() => setShowRegPassword((prev) => !prev)}
                              tabIndex={!isLogin ? 0 : -1}
                              className={styles.passwordToggle}
                              aria-label={
                                showRegPassword ? t('auth.hidePassword') : t('auth.showPassword')
                              }
                            >
                              {showRegPassword ? (
                                <EyeOff size={17} aria-hidden="true" />
                              ) : (
                                <Eye size={17} aria-hidden="true" />
                              )}
                            </button>
                          </TooltipTrigger>
                          <TooltipContent side="top" sideOffset={6}>
                            {showRegPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                          </TooltipContent>
                        </Tooltip>
                      </div>
                      {regFieldErrors.password && (
                        <p className={styles.fieldError} role="alert">
                          {t(regFieldErrors.password)}
                        </p>
                      )}
                    </div>

                    {regErrorCode && (
                      <p className={styles.alertError} role="alert">
                        {t(regErrorCode)}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={anySubmitting}
                      aria-busy={regSubmitting}
                      tabIndex={!isLogin ? 0 : -1}
                      className={styles.submitButton}
                    >
                      {regSubmitting && (
                        <Loader2 size={18} className="animate-spin" aria-hidden="true" />
                      )}
                      <span>{regSubmitting ? t('auth.submitting') : t('auth.tabRegister')}</span>
                    </button>
                  </form>

                  <GoogleBottomSection
                    label={t('auth.continueWithGoogle')}
                    dividerLabel={t('auth.orDivider')}
                    loading={googleSubmitting && !isLogin}
                    disabled={anySubmitting}
                    tabIndex={!isLogin ? 0 : -1}
                    onClick={handleGoogleSignIn}
                  />
                </>
              )}

              <p className={styles.switchFooterRow}>
                <span>{t('auth.hasAccount')}</span>{' '}
                <button
                  type="button"
                  tabIndex={!isLogin ? 0 : -1}
                  className={styles.switchFooterLink}
                  onClick={() => switchMode('login')}
                >
                  {t('auth.switchToLogin')}
                </button>
              </p>
            </div>
          </section>
        </div>

        {/* Desktop Sliding Inset LiquidChrome Visual Panel */}
        <aside className={styles.overlayContainer} aria-label={t('auth.brandPanelAria')}>
          <div className={styles.liquidCanvasLayer}>
            {isMobileViewport === false && (
              <LiquidChrome
                amplitude={0.3}
                color="#0284c7"
                detail={4}
                interactive={true}
                maxDevicePixelRatio={1.25}
                speed={0.1}
                thickness={1}
              />
            )}
          </div>
          <div className={styles.overlayReadabilityGradient} aria-hidden="true" />

          <div className={styles.overlayContent}>
            <div className={styles.overlayTopRow}>
              <Link href="/" className={styles.brandHeaderLink}>
                <img
                  src="/images/logo-uin.png"
                  alt=""
                  width={24}
                  height={24}
                  className={styles.brandEmblem}
                />
                <div className={styles.brandText}>
                  <span className={styles.brandTitle}>{t('auth.brandName')}</span>
                  <span className={styles.brandSubtitle}>{t('auth.brandInstitution')}</span>
                </div>
              </Link>

              <div
                className={styles.overlayLangSwitcher}
                role="group"
                aria-label={t('nav.switchLanguage')}
              >
                <button
                  type="button"
                  lang="id"
                  aria-label="Bahasa Indonesia"
                  aria-pressed={currentLang === 'id'}
                  onClick={() => handleLanguageChange('id')}
                  className={`${styles.overlayLangBtn} ${
                    currentLang === 'id' ? styles.overlayLangBtnActive : ''
                  }`}
                >
                  ID
                </button>
                <button
                  type="button"
                  lang="en"
                  aria-label="English"
                  aria-pressed={currentLang === 'en'}
                  onClick={() => handleLanguageChange('en')}
                  className={`${styles.overlayLangBtn} ${
                    currentLang === 'en' ? styles.overlayLangBtnActive : ''
                  }`}
                >
                  EN
                </button>
              </div>
            </div>

            <div className={styles.overlayBottom}>
              <h2 className={styles.overlayHeading}>
                {t('auth.brandHeadlineLogin')}
              </h2>
              <p className={styles.overlaySubheading}>
                {t('auth.brandPanelSubtitle')}
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
