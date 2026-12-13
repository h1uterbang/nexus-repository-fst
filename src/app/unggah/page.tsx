'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import {
  AlignLeft,
  Check,
  CheckCircle2,
  FileCheck,
  FileText,
  Loader2,
  ShieldCheck,
  UploadCloud,
  Users,
  X,
} from '@/components/animate-ui/icons';
import { Badge, Input, Select, Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui';
import { RequireAuth, useAuth } from '@/features/auth';
import { catalogService } from '@/features/catalog/catalogService';
import { documentService } from '@/features/documents/documentService';
import { validatePdf } from '@/features/documents/storageService';
import { CATEGORIES, type SupportedLang } from '@/lib/constants';
import type { DocumentCategory, DocumentRow, StudyProgram } from '@/types';

const YEARS = [2026, 2025, 2024, 2023, 2022, 2021, 2020];
const MAX_ABSTRACT_CHARS = 2000;

type WizardStep = 1 | 2 | 3;

interface FieldErrors {
  title?: string;
  author?: string;
  abstract?: string;
  pdf?: string;
  declaration?: string;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function UnggahKaryaPage() {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [, startTransition] = React.useTransition();
  const { user, profile, isAdmin } = useAuth();
  const lang = (i18n.language?.slice(0, 2) || 'id') as SupportedLang;

  const [currentStep, setCurrentStep] = React.useState<WizardStep>(1);
  const [programs, setPrograms] = React.useState<StudyProgram[]>([]);
  const [title, setTitle] = React.useState('');
  const [category, setCategory] = React.useState<DocumentCategory>('Skripsi');
  const [studyProgram, setStudyProgram] = React.useState('');
  const [primaryAuthor, setPrimaryAuthor] = React.useState('');
  const [coAuthors, setCoAuthors] = React.useState('');
  const [year, setYear] = React.useState('2025');
  const [abstract, setAbstract] = React.useState('');
  const [keywords, setKeywords] = React.useState('');
  const [pdfFile, setPdfFile] = React.useState<File | null>(null);
  const [declared, setDeclared] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);

  const [fieldErrors, setFieldErrors] = React.useState<FieldErrors>({});
  const [submitError, setSubmitError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [submittedDoc, setSubmittedDoc] = React.useState<DocumentRow | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const abstractInputRef = React.useRef<HTMLTextAreaElement>(null);

  const isDirty =
    !submittedDoc &&
    (Boolean(title.trim()) ||
      Boolean(abstract.trim()) ||
      Boolean(coAuthors.trim()) ||
      Boolean(keywords.trim()) ||
      Boolean(pdfFile));

  React.useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  React.useEffect(() => {
    catalogService
      .listStudyPrograms()
      .then((list) => {
        setPrograms(list);
        if (list.length > 0) {
          setStudyProgram((prev) => prev || list[0].code);
        }
      })
      .catch(() => {});
  }, []);

  React.useEffect(() => {
    if (profile?.full_name && !primaryAuthor) {
      setPrimaryAuthor(profile.full_name);
    }
  }, [profile?.full_name, primaryAuthor]);

  const parsedKeywords = React.useMemo(
    () =>
      keywords
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    [keywords]
  );

  const selectedProgramLabel = React.useMemo(() => {
    const found = programs.find((p) => p.code === studyProgram);
    if (!found) return studyProgram || '-';
    return lang === 'en' ? found.name_en : found.name_id;
  }, [programs, studyProgram, lang]);

  const allAuthors = React.useMemo(() => {
    const extra = coAuthors
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return [primaryAuthor.trim(), ...extra].filter(Boolean);
  }, [primaryAuthor, coAuthors]);

  const handleRemoveKeyword = (indexToRemove: number) => {
    const next = parsedKeywords.filter((_, idx) => idx !== indexToRemove);
    setKeywords(next.join(', '));
  };

  const handleFilePick = async (file: File | null) => {
    setFieldErrors((prev) => ({ ...prev, pdf: undefined }));
    if (!file) {
      setPdfFile(null);
      return;
    }
    const status = await validatePdf(file);
    if (status === 'empty') {
      setFieldErrors((prev) => ({ ...prev, pdf: 'upload.errors.pdfEmpty' }));
      return;
    }
    if (status === 'tooLarge') {
      setFieldErrors((prev) => ({ ...prev, pdf: 'upload.errors.pdfTooLarge' }));
      return;
    }
    if (status === 'notPdf') {
      setFieldErrors((prev) => ({ ...prev, pdf: 'upload.errors.pdfInvalid' }));
      return;
    }
    setPdfFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0] ?? null;
    void handleFilePick(file);
  };

  const validateStep1 = (): boolean => {
    const errors: FieldErrors = {};
    if (!title.trim()) {
      errors.title = 'upload.errors.titleRequired';
    }
    if (!primaryAuthor.trim()) {
      errors.author = 'upload.errors.authorRequired';
    }
    setFieldErrors((prev) => ({ ...prev, title: errors.title, author: errors.author }));
    if (errors.title) {
      document.getElementById('wizard-title-input')?.focus();
      return false;
    }
    if (errors.author) {
      document.getElementById('wizard-author-input')?.focus();
      return false;
    }
    return true;
  };

  const validateStep2 = (): boolean => {
    const errors: FieldErrors = {};
    if (!abstract.trim()) {
      errors.abstract = 'upload.errors.abstractRequired';
    }
    if (!pdfFile) {
      errors.pdf = 'upload.errors.pdfRequired';
    }
    setFieldErrors((prev) => ({ ...prev, abstract: errors.abstract, pdf: errors.pdf }));
    if (errors.abstract) {
      abstractInputRef.current?.focus();
      return false;
    }
    return !errors.pdf;
  };

  const handleNext = () => {
    setSubmitError(null);
    if (currentStep === 1 && validateStep1()) {
      setCurrentStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (currentStep === 2 && validateStep2()) {
      setCurrentStep(3);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    setSubmitError(null);
    if (currentStep === 1) {
      if (isDirty && typeof window !== 'undefined' && !window.confirm(t('upload.unsavedPrompt'))) {
        return;
      }
      startTransition(() => {
        router.push('/koleksi');
      });
      return;
    }
    setCurrentStep((prev) => (prev === 3 ? 2 : 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleReset = () => {
    setTitle('');
    setCategory('Skripsi');
    setStudyProgram(programs[0]?.code || '');
    setPrimaryAuthor(profile?.full_name || '');
    setCoAuthors('');
    setYear('2025');
    setAbstract('');
    setKeywords('');
    setPdfFile(null);
    setDeclared(false);
    setFieldErrors({});
    setSubmitError(null);
    setSubmittedDoc(null);
    setCurrentStep(1);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    if (currentStep !== 3) {
      handleNext();
      return;
    }
    if (!user?.id) return;

    if (!declared) {
      setFieldErrors((prev) => ({
        ...prev,
        declaration: 'upload.wizard.declarationRequired',
      }));
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
    try {
      const created = await documentService.createDocument(
        {
          title: title.trim(),
          abstract: abstract.trim(),
          authors: allAuthors,
          year: Number(year) || 2025,
          keywords: parsedKeywords,
          category,
          study_program: studyProgram || null,
          status: 'pending',
        },
        user.id,
        pdfFile
      );
      setSubmittedDoc(created);
    } catch {
      setSubmitError('auth.errors.unknown');
    } finally {
      setSubmitting(false);
    }
  };

  const steps: Array<{ num: WizardStep; label: string }> = [
    { num: 1, label: t('upload.wizard.step1') },
    { num: 2, label: t('upload.wizard.step2') },
    { num: 3, label: t('upload.wizard.step3') },
  ];

  const activeStepMeta = steps[currentStep - 1];
  const progressPercent = currentStep === 1 ? '33.33%' : currentStep === 2 ? '66.66%' : '100%';

  return (
    <RequireAuth>
      <div className="container wizard-page-shell">
        <header className="wizard-editorial-header">
          <h1 className="dashboard-editorial-title">
            <span>{t('upload.editorialLead')}</span>{' '}
            <em className="dashboard-editorial-accent">{t('upload.editorialAccent')}</em>
          </h1>
          {!submittedDoc && (
            <p className="dashboard-subtitle">{t('upload.subtitle')}</p>
          )}
        </header>

        {submittedDoc ? (
          <div className="wizard-card wizard-card-success">
            <div className="upload-success-state" role="status">
              <div className="upload-success-icon">
                <CheckCircle2 size={32} aria-hidden="true" />
              </div>
              <h2 className="upload-title">{t('upload.successTitle')}</h2>
              <p className="upload-subtitle">{t('upload.successDesc')}</p>

              <div className="upload-receipt-card">
                <div className="upload-receipt-top">
                  <div className="upload-receipt-meta">
                    <span>{t(`category.${submittedDoc.category}`)}</span>
                    <span className="doc-meta-sep" aria-hidden="true">·</span>
                    <span>{selectedProgramLabel}</span>
                    {submittedDoc.year && (
                      <>
                        <span className="doc-meta-sep" aria-hidden="true">·</span>
                        <span className="doc-meta-year">{submittedDoc.year}</span>
                      </>
                    )}
                  </div>
                  <Badge variant="neutral">{t(`status.${submittedDoc.status}`)}</Badge>
                </div>

                <h3 className="upload-receipt-title">{submittedDoc.title}</h3>

                <div className="upload-receipt-bottom">
                  <span>{submittedDoc.authors.join(', ')}</span>
                  {(pdfFile?.name || submittedDoc.pdf_path) && (
                    <>
                      <span className="doc-meta-sep" aria-hidden="true">·</span>
                      <span className="upload-receipt-file">
                        {pdfFile?.name || submittedDoc.pdf_path.split('/').pop()}
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="upload-success-actions">
                <button
                  type="button"
                  className="upload-success-text-btn"
                  onClick={handleReset}
                >
                  {t('upload.uploadAnother')}
                </button>
                <Link href="/koleksi" className="btn btn-primary upload-success-primary-btn">
                  {t('upload.viewCollection')}
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="wizard-layout">
            {/* Desktop Vertical Stepper Rail (> 900px) */}
            <aside className="wizard-sidebar" aria-label={t('pages.uploadTitle')}>
              <nav className="wizard-vertical-stepper" aria-label={t('pages.uploadTitle')}>
                {steps.map((step) => {
                  const isCompleted = currentStep > step.num;
                  const isActive = currentStep === step.num;
                  const stateClass = isCompleted
                    ? 'is-completed'
                    : isActive
                      ? 'is-active'
                      : 'is-upcoming';

                  return (
                    <button
                      key={step.num}
                      type="button"
                      className={`wizard-vstep-item ${stateClass}`}
                      disabled={!isCompleted}
                      aria-current={isActive ? 'step' : undefined}
                      onClick={() => {
                        if (isCompleted) setCurrentStep(step.num);
                      }}
                    >
                      <span className="wizard-step-circle">
                        {isCompleted ? (
                          <Check size={14} aria-hidden="true" />
                        ) : (
                          step.num
                        )}
                      </span>
                      <span className="wizard-vstep-label">{step.label}</span>
                    </button>
                  );
                })}
              </nav>

            </aside>

            {/* Right Main Form Column */}
            <div className="wizard-main-col">
              {/* Mobile Progress Bar (<= 900px) */}
              <div className="wizard-mobile-progress" aria-live="polite">
                <div className="wizard-mobile-progress-row">
                  <span className="wizard-mobile-progress-badge">
                    {t('upload.wizard.stepBadge', { step: currentStep })}
                  </span>
                  <span className="wizard-mobile-progress-label">
                    {activeStepMeta?.label}
                  </span>
                </div>
                <div className="wizard-mobile-progress-track" aria-hidden="true">
                  <div
                    className="wizard-mobile-progress-fill"
                    style={{ width: progressPercent }}
                  />
                </div>
              </div>

              <div className="wizard-card">
                <form onSubmit={handleSubmit} noValidate>

              {/* Active Step Body (Flat Sections Separated by Clean Dividers) */}
              <div className="wizard-body-wrap" key={currentStep}>
                {submitError && (
                  <div className="wizard-error-banner">
                    <div className="alert alert-error" role="alert">
                      {t(submitError)}
                    </div>
                  </div>
                )}

                {currentStep === 1 && (
                  <>
                    <section className="wizard-section">
                      <div className="wizard-section-header">
                        <span className="wizard-section-icon" aria-hidden="true">
                          <FileText size={18} />
                        </span>
                        <div className="wizard-section-text">
                          <h2 className="wizard-section-title">
                            {t('upload.wizard.sub1Title')}
                          </h2>
                          <p className="wizard-section-subtitle">
                            {t('upload.wizard.sub1Helper')}
                          </p>
                        </div>
                      </div>

                      <div className="wizard-fields">
                        <Input
                          id="wizard-title-input"
                          label={t('upload.titleLabel')}
                          placeholder={t('upload.titlePlaceholder')}
                          hint={t('upload.titleHelper')}
                          value={title}
                          error={fieldErrors.title ? t(fieldErrors.title) : undefined}
                          onChange={(e) => {
                            setTitle(e.target.value);
                            if (fieldErrors.title) {
                              setFieldErrors((prev) => ({ ...prev, title: undefined }));
                            }
                          }}
                          required
                        />

                        <div className="field">
                          <span className="field-label">{t('upload.categoryLabel')}</span>
                          <div className="wizard-pill-chips" role="radiogroup">
                            {CATEGORIES.map((cat) => {
                              const selected = category === cat;
                              return (
                                <button
                                  key={cat}
                                  type="button"
                                  role="radio"
                                  aria-checked={selected}
                                  className={`wizard-pill-chip${
                                    selected ? ' is-selected' : ''
                                  }`}
                                  onClick={() => setCategory(cat)}
                                >
                                  {t(`category.${cat}`)}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="wizard-row-program-year">
                          <Select
                            label={t('upload.programLabel')}
                            value={studyProgram}
                            options={[
                              { value: '', label: t('upload.programPlaceholder') },
                              ...programs.map((prog) => ({
                                value: prog.code,
                                label: lang === 'en' ? prog.name_en : prog.name_id,
                              })),
                            ]}
                            onChange={(e) => setStudyProgram(e.target.value)}
                          />

                          <Select
                            label={t('upload.yearLabel')}
                            value={year}
                            options={YEARS.map((y) => ({
                              value: String(y),
                              label: String(y),
                            }))}
                            onChange={(e) => setYear(e.target.value)}
                          />
                        </div>
                      </div>
                    </section>

                    <div className="wizard-section-divider" aria-hidden="true" />

                    <section className="wizard-section">
                      <div className="wizard-section-header">
                        <span className="wizard-section-icon" aria-hidden="true">
                          <Users size={18} />
                        </span>
                        <div className="wizard-section-text">
                          <h2 className="wizard-section-title">
                            {t('upload.wizard.sub1BTitle')}
                          </h2>
                        </div>
                      </div>

                      <div className="wizard-fields">
                        <div className="wizard-row-2">
                          <Input
                            id="wizard-author-input"
                            label={t('upload.authorLabel')}
                            placeholder={t('upload.authorPlaceholder')}
                            value={primaryAuthor}
                            error={fieldErrors.author ? t(fieldErrors.author) : undefined}
                            onChange={(e) => {
                              setPrimaryAuthor(e.target.value);
                              if (fieldErrors.author) {
                                setFieldErrors((prev) => ({
                                  ...prev,
                                  author: undefined,
                                }));
                              }
                            }}
                            required
                          />

                          <Input
                            label={t('upload.advisorLabel')}
                            placeholder={t('upload.advisorPlaceholder')}
                            hint={t('upload.advisorHelper')}
                            value={coAuthors}
                            onChange={(e) => setCoAuthors(e.target.value)}
                          />
                        </div>
                      </div>
                    </section>
                  </>
                )}

                {currentStep === 2 && (
                  <>
                    <section className="wizard-section">
                      <div className="wizard-section-header">
                        <span className="wizard-section-icon" aria-hidden="true">
                          <AlignLeft size={18} />
                        </span>
                        <div className="wizard-section-text">
                          <h2 className="wizard-section-title">
                            {t('upload.wizard.sub2ATitle')}
                          </h2>
                        </div>
                      </div>

                      <div className="wizard-fields">
                        <div className="field">
                          <label htmlFor="wizard-abstract" className="field-label">
                            {t('upload.abstractLabel')}
                          </label>
                          <textarea
                            ref={abstractInputRef}
                            id="wizard-abstract"
                            className={`input wizard-textarea${
                              fieldErrors.abstract ? ' input-error' : ''
                            }`}
                            placeholder={t('upload.abstractPlaceholder')}
                            rows={5}
                            maxLength={MAX_ABSTRACT_CHARS}
                            value={abstract}
                            onChange={(e) => {
                              setAbstract(e.target.value);
                              if (fieldErrors.abstract) {
                                setFieldErrors((prev) => ({
                                  ...prev,
                                  abstract: undefined,
                                }));
                              }
                            }}
                            required
                          />
                          <div className="wizard-textarea-meta">
                            {fieldErrors.abstract ? (
                              <span className="field-error">{t(fieldErrors.abstract)}</span>
                            ) : (
                              <span className="wizard-helper-inline">
                                {t('upload.abstractMinHint')}
                              </span>
                            )}
                            <span className="wizard-char-counter">
                              {t('upload.wizard.charCount', { count: abstract.length })}
                            </span>
                          </div>
                        </div>

                        <div className="field">
                          <Input
                            label={t('upload.keywordsLabel')}
                            placeholder={t('upload.keywordsPlaceholder')}
                            hint={t('upload.keywordsHint')}
                            value={keywords}
                            onChange={(e) => setKeywords(e.target.value)}
                          />
                          {parsedKeywords.length > 0 && (
                            <div className="wizard-keyword-pills">
                              {parsedKeywords.map((kw, i) => (
                                <span key={`${kw}-${i}`} className="wizard-keyword-pill">
                                  <span>{kw}</span>
                                  <Tooltip>
                                    <TooltipTrigger asChild>
                                      <button
                                        type="button"
                                        className="wizard-keyword-remove"
                                        aria-label={`${t('upload.pdfRemove')} ${kw}`}
                                        onClick={() => handleRemoveKeyword(i)}
                                      >
                                        <X size={16} animateOnHover aria-hidden="true" />
                                      </button>
                                    </TooltipTrigger>
                                    <TooltipContent side="top" sideOffset={6}>
                                      {`${t('upload.pdfRemove')} ${kw}`}
                                    </TooltipContent>
                                  </Tooltip>
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </section>

                    <div className="wizard-section-divider" aria-hidden="true" />

                    <section className="wizard-section">
                      <div className="wizard-section-header">
                        <span className="wizard-section-icon" aria-hidden="true">
                          <UploadCloud size={18} />
                        </span>
                        <div className="wizard-section-text">
                          <h2 className="wizard-section-title">
                            {t('upload.wizard.sub2BTitle')}
                          </h2>
                        </div>
                      </div>

                      {pdfFile ? (
                        <div className="wizard-file-card">
                          <div className="upload-file-info">
                            <span className="wizard-file-icon-box" aria-hidden="true">
                              <FileText size={18} />
                            </span>
                            <div className="upload-file-meta">
                              <span className="upload-file-name">{pdfFile.name}</span>
                              <span className="upload-file-size">
                                {formatFileSize(pdfFile.size)}
                              </span>
                            </div>
                          </div>
                          <div className="upload-file-actions">
                            <button
                              type="button"
                              className="wizard-text-btn"
                              onClick={() => fileInputRef.current?.click()}
                            >
                              {t('upload.wizard.changeFile')}
                            </button>
                            <button
                              type="button"
                              className="wizard-text-btn is-danger"
                              onClick={() => {
                                setPdfFile(null);
                                if (fileInputRef.current) fileInputRef.current.value = '';
                              }}
                            >
                              {t('upload.pdfRemove')}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div
                          className={`wizard-dropzone${isDragging ? ' is-dragging' : ''}`}
                          onDragOver={(e) => {
                            e.preventDefault();
                            setIsDragging(true);
                          }}
                          onDragLeave={() => setIsDragging(false)}
                          onDrop={handleDrop}
                          onClick={() => fileInputRef.current?.click()}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              fileInputRef.current?.click();
                            }
                          }}
                        >
                          <span className="wizard-dropzone-circle" aria-hidden="true">
                            <UploadCloud size={18} />
                          </span>
                          <span className="wizard-dropzone-prompt">
                            {t('upload.pdfDropHint')}
                          </span>
                          <span className="wizard-dropzone-caption">
                            {t('upload.pdfConstraint')}
                          </span>
                        </div>
                      )}

                      {fieldErrors.pdf && (
                        <p className="field-error" style={{ marginTop: 'var(--space-2)' }}>
                          {t(fieldErrors.pdf)}
                        </p>
                      )}

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,application/pdf"
                        className="sr-only"
                        onChange={(e) => void handleFilePick(e.target.files?.[0] ?? null)}
                      />
                    </section>
                  </>
                )}

                {currentStep === 3 && (
                  <>
                    <section className="wizard-section">
                      <div className="wizard-section-header-row">
                        <div className="wizard-section-header" style={{ marginBottom: 0 }}>
                          <span className="wizard-section-icon" aria-hidden="true">
                            <CheckCircle2 size={18} />
                          </span>
                          <div className="wizard-section-text">
                            <h2 className="wizard-section-title">
                              {t('upload.wizard.sub3ATitle')}
                            </h2>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="wizard-edit-link"
                          onClick={() => setCurrentStep(1)}
                        >
                          {t('upload.wizard.editStep')}
                        </button>
                      </div>

                      <dl className="wizard-review-list">
                        <div className="wizard-review-item">
                          <dt>{t('upload.titleLabel')}</dt>
                          <dd>{title}</dd>
                        </div>
                        <div className="wizard-review-item">
                          <dt>{t('upload.categoryLabel')}</dt>
                          <dd>{t(`category.${category}`)}</dd>
                        </div>
                        <div className="wizard-review-item">
                          <dt>{t('upload.wizard.programYearLabel')}</dt>
                          <dd>
                            {selectedProgramLabel} · {year}
                          </dd>
                        </div>
                        <div className="wizard-review-item">
                          <dt>{t('upload.wizard.authorsLabel')}</dt>
                          <dd>{allAuthors.join(', ')}</dd>
                        </div>
                        {parsedKeywords.length > 0 && (
                          <div className="wizard-review-item">
                            <dt>{t('upload.keywordsLabel')}</dt>
                            <dd>
                              <div className="wizard-keyword-pills" style={{ marginTop: 4 }}>
                                {parsedKeywords.map((kw, i) => (
                                  <span key={`${kw}-${i}`} className="wizard-keyword-pill">
                                    {kw}
                                  </span>
                                ))}
                              </div>
                            </dd>
                          </div>
                        )}
                      </dl>
                    </section>

                    <div className="wizard-section-divider" aria-hidden="true" />

                    <section className="wizard-section">
                      <div className="wizard-section-header-row">
                        <div className="wizard-section-header" style={{ marginBottom: 0 }}>
                          <span className="wizard-section-icon" aria-hidden="true">
                            <FileCheck size={18} />
                          </span>
                          <div className="wizard-section-text">
                            <h2 className="wizard-section-title">
                              {t('upload.wizard.sub3BTitle')}
                            </h2>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="wizard-edit-link"
                          onClick={() => setCurrentStep(2)}
                        >
                          {t('upload.wizard.editStep')}
                        </button>
                      </div>

                      <dl className="wizard-review-list" style={{ marginBottom: 14 }}>
                        <div className="wizard-review-item">
                          <dt>{t('upload.wizard.abstractSummaryLabel')}</dt>
                          <dd className="wizard-review-abstract">{abstract}</dd>
                        </div>
                      </dl>

                      {pdfFile && (
                        <div className="wizard-file-card">
                          <div className="upload-file-info">
                            <span className="wizard-file-icon-box" aria-hidden="true">
                              <FileText size={18} />
                            </span>
                            <div className="upload-file-meta">
                              <span className="upload-file-name">{pdfFile.name}</span>
                              <span className="upload-file-size">
                                {formatFileSize(pdfFile.size)}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}

                      <label className="wizard-declaration">
                        <input
                          type="checkbox"
                          checked={declared}
                          onChange={(e) => {
                            setDeclared(e.target.checked);
                            if (fieldErrors.declaration) {
                              setFieldErrors((prev) => ({
                                ...prev,
                                declaration: undefined,
                              }));
                            }
                          }}
                        />
                        <span>{t('upload.wizard.declarationLabel')}</span>
                      </label>
                      {fieldErrors.declaration && (
                        <p className="field-error" style={{ marginTop: 'var(--space-2)' }}>
                          {t(fieldErrors.declaration)}
                        </p>
                      )}
                    </section>
                  </>
                )}
              </div>

              {/* Inline Card Action Footer */}
              <footer className="wizard-footer">
                <div className="wizard-reassurance">
                  <ShieldCheck size={15} aria-hidden="true" />
                  <span>{t('upload.wizard.reassurance')}</span>
                </div>

                <div className="wizard-footer-actions">
                  <button
                    type="button"
                    className={`wizard-btn-secondary${currentStep > 1 ? ' is-prev' : ''}`}
                    onClick={handleBack}
                  >
                    <span>{currentStep === 1 ? t('common.cancel') : t('common.previous')}</span>
                  </button>

                  {currentStep < 3 ? (
                    <button
                      type="button"
                      className="wizard-btn-primary"
                      onClick={handleNext}
                    >
                      <span>
                        {currentStep === 1
                          ? t('upload.wizard.nextStep2')
                          : t('upload.wizard.nextStep3')}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="wizard-btn-primary wizard-btn-submit"
                      disabled={submitting}
                      aria-busy={submitting}
                    >
                      {submitting && (
                        <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                      )}
                      <span>
                        {submitting
                          ? t('upload.uploading')
                          : t('upload.submitButton')}
                      </span>
                    </button>
                  )}
                </div>
              </footer>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </RequireAuth>
  );
}
