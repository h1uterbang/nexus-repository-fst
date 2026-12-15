'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { AlertCircle, FileText, UploadCloud, X } from '@/components/animate-ui/icons';
import { Button, CustomSelect, Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui';
import { validatePdf } from '@/features/documents/storageService';
import { useRubberBand } from '@/hooks/useRubberBand';
import { CATEGORIES, type SupportedLang } from '@/lib/constants';
import { computeRelativeTransformOrigin, type PopupOrigin } from '@/lib/motion/origin';
import { MAX_ABSTRACT_LENGTH, MAX_TITLE_LENGTH } from '@/lib/security';
import type { DocumentCategory, DocumentRow, StudyProgram } from '@/types';
import styles from './EditPublicationModal.module.css';

export interface EditPublicationSavePayload {
  title: string;
  category: DocumentCategory;
  study_program: string | null;
  year: number | null;
  authors: string[];
  abstract: string | null;
  replacementFile: File | null;
}

export interface EditPublicationModalProps {
  open: boolean;
  mode: 'admin' | 'student';
  doc: DocumentRow | null;
  programs: StudyProgram[];
  busy?: boolean;
  origin?: PopupOrigin | null;
  onClose: () => void;
  onSave: (payload: EditPublicationSavePayload) => Promise<void>;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function EditPublicationModal({
  open,
  mode,
  doc,
  programs,
  busy = false,
  origin = null,
  onClose,
  onSave,
}: EditPublicationModalProps) {
  const { t, i18n } = useTranslation();
  const lang = (i18n.language?.slice(0, 2) || 'id') as SupportedLang;
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const panelRef = React.useRef<HTMLDivElement>(null);
  const bodyRef = React.useRef<HTMLDivElement>(null);

  useRubberBand(bodyRef, 'y');

  React.useLayoutEffect(() => {
    if (!open || !panelRef.current) return;
    panelRef.current.style.transformOrigin = computeRelativeTransformOrigin(panelRef.current, origin);
  }, [open, origin]);

  const [title, setTitle] = React.useState('');
  const [category, setCategory] = React.useState<DocumentCategory>('Jurnal');
  const [studyProgram, setStudyProgram] = React.useState('TI');
  const [year, setYear] = React.useState(String(new Date().getFullYear()));
  const [authors, setAuthors] = React.useState('');
  const [abstract, setAbstract] = React.useState('');
  const [replacementFile, setReplacementFile] = React.useState<File | null>(null);
  const [dragActive, setDragActive] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [pdfError, setPdfError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open || !doc) return;
    setTitle(doc.title);
    setCategory(doc.category);
    setStudyProgram(doc.study_program ?? programs[0]?.code ?? 'TI');
    setYear(doc.year ? String(doc.year) : String(new Date().getFullYear()));
    setAuthors(doc.authors.join(', '));
    setAbstract(doc.abstract ?? '');
    setReplacementFile(null);
    setDragActive(false);
    setFormError(null);
    setPdfError(null);
  }, [open, doc, programs]);

  React.useEffect(() => {
    if (!open) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !e.defaultPrevented && !busy) onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, busy, onClose]);

  if (!open || !doc) return null;

  const currentFileName = doc.pdf_path.split('/').pop() || 'dokumen.pdf';
  const isResubmit = mode === 'student' && doc.status === 'rejected';
  const showFeedbackBanner = doc.status === 'rejected' && Boolean(doc.rejection_reason);

  const handleSelectFile = async (file: File | null) => {
    setPdfError(null);
    if (!file) {
      setReplacementFile(null);
      return;
    }
    const status = await validatePdf(file);
    if (status === 'empty') {
      setPdfError('upload.errors.pdfEmpty');
      return;
    }
    if (status === 'tooLarge') {
      setPdfError('upload.errors.pdfTooLarge');
      return;
    }
    if (status === 'notPdf') {
      setPdfError('upload.errors.pdfInvalid');
      return;
    }
    setReplacementFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const trimmedTitle = title.trim();
    const parsedAuthors = authors
      .split(',')
      .map((a) => a.trim())
      .filter(Boolean);

    if (!trimmedTitle || parsedAuthors.length === 0) {
      setFormError('admin.editRequiredError');
      return;
    }

    const parsedYear = Number.parseInt(year, 10);
    const validYear =
      Number.isFinite(parsedYear) && parsedYear >= 1900 && parsedYear <= new Date().getFullYear() + 1
        ? parsedYear
        : doc.year;

    setFormError(null);
    await onSave({
      title: trimmedTitle,
      category,
      study_program: studyProgram || null,
      year: validYear,
      authors: parsedAuthors,
      abstract: abstract.trim() || null,
      replacementFile,
    });
  };

  return (
    <div
      className={styles.backdrop}
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-pub-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <div ref={panelRef} className={styles.panel}>
        <header className={styles.header}>
          <div className={styles.headerCopy}>
            <h2 id="edit-pub-modal-title" className={styles.title}>
              <span>{t(mode === 'admin' ? 'admin.editModalLead' : 'admin.reviseModalLead')}</span>{' '}
              <span className={styles.titleAccent}>
                {t(mode === 'admin' ? 'admin.editModalAccent' : 'admin.reviseModalAccent')}
              </span>
            </h2>
            <p className={styles.subtitle}>
              {t(mode === 'admin' ? 'admin.editModalSubtitle' : 'admin.reviseModalSubtitle')}
            </p>
          </div>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                className={styles.closeBtn}
                aria-label={t('common.close')}
                disabled={busy}
                onClick={onClose}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="left" sideOffset={6}>
              {t('common.close')}
            </TooltipContent>
          </Tooltip>
        </header>

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <div ref={bodyRef} className={styles.body}>
            {showFeedbackBanner && (
              <div className={styles.feedbackBanner} role="note">
                <AlertCircle size={18} className={styles.feedbackIcon} aria-hidden="true" />
                <div className={styles.feedbackContent}>
                  <p className={styles.feedbackTitle}>{t('admin.adminFeedbackBannerTitle')}</p>
                  <p className={styles.feedbackText}>{doc.rejection_reason}</p>
                </div>
              </div>
            )}

            <div className={styles.fieldGroup}>
              <label htmlFor="edit-pub-title" className={styles.label}>
                {t('documents.form.title')}
              </label>
              <input
                id="edit-pub-title"
                type="text"
                required
                maxLength={MAX_TITLE_LENGTH}
                className={styles.input}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (formError) setFormError(null);
                }}
              />
            </div>

            <div className={styles.gridTwo}>
              <CustomSelect
                id="edit-pub-category"
                label={t('documents.form.category')}
                labelClassName={styles.label}
                value={category}
                options={CATEGORIES.map((c) => ({
                  value: c,
                  label: t(`category.${c}`),
                }))}
                onChange={(val) => setCategory(val as DocumentCategory)}
              />

              <CustomSelect
                id="edit-pub-program"
                label={t('documents.form.program')}
                labelClassName={styles.label}
                value={studyProgram}
                options={programs.map((p) => ({
                  value: p.code,
                  label: lang === 'en' ? p.name_en : p.name_id,
                }))}
                onChange={setStudyProgram}
              />
            </div>

            <div className={styles.gridTwo}>
              <div className={styles.fieldGroup}>
                <label htmlFor="edit-pub-year" className={styles.label}>
                  {t('documents.form.year')}
                </label>
                <input
                  id="edit-pub-year"
                  type="number"
                  min={1900}
                  max={new Date().getFullYear() + 1}
                  className={styles.input}
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                />
              </div>

              <div className={styles.fieldGroup}>
                <label htmlFor="edit-pub-authors" className={styles.label}>
                  {t('documents.form.authors')}
                </label>
                <input
                  id="edit-pub-authors"
                  type="text"
                  required
                  className={styles.input}
                  value={authors}
                  onChange={(e) => {
                    setAuthors(e.target.value);
                    if (formError) setFormError(null);
                  }}
                />
              </div>
            </div>

            <div className={styles.fieldGroup}>
              <label htmlFor="edit-pub-abstract" className={styles.label}>
                {t('documents.form.abstract')}
              </label>
              <textarea
                id="edit-pub-abstract"
                className={styles.textarea}
                rows={4}
                maxLength={MAX_ABSTRACT_LENGTH}
                value={abstract}
                onChange={(e) => setAbstract(e.target.value)}
              />
            </div>

            <div className={styles.fieldGroup}>
              <span className={styles.label}>{t('admin.replacementPdfLabel')}</span>
              <span className={styles.currentFileMeta}>
                <FileText size={13} aria-hidden="true" />
                <span>
                  {t('admin.currentPdfLabel')}: {currentFileName}
                </span>
              </span>

              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                className={styles.hiddenInput}
                onChange={(e) => void handleSelectFile(e.target.files?.[0] ?? null)}
              />

              {replacementFile ? (
                <div className={styles.selectedFileCard}>
                  <div className={styles.selectedFileInfo}>
                    <FileText size={18} className={styles.selectedFileIcon} aria-hidden="true" />
                    <div className={styles.selectedFileText}>
                      <div className={styles.selectedFileName}>{replacementFile.name}</div>
                      <div className={styles.selectedFileSize}>
                        {formatFileSize(replacementFile.size)}
                      </div>
                    </div>
                  </div>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <button
                        type="button"
                        className={styles.closeBtn}
                        aria-label={t('upload.pdfRemove')}
                        onClick={() => {
                          setReplacementFile(null);
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                      >
                        <X size={16} aria-hidden="true" />
                      </button>
                    </TooltipTrigger>
                    <TooltipContent side="top" sideOffset={6}>
                      {t('upload.pdfRemove')}
                    </TooltipContent>
                  </Tooltip>
                </div>
              ) : (
                <div
                  role="button"
                  tabIndex={0}
                  className={`${styles.dropzone}${dragActive ? ` ${styles.dropzoneActive}` : ''}`}
                  onClick={() => fileInputRef.current?.click()}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragActive(false);
                    void handleSelectFile(e.dataTransfer.files?.[0] ?? null);
                  }}
                >
                  <UploadCloud size={22} className={styles.dropzoneIcon} aria-hidden="true" />
                  <span className={styles.dropzoneTitle}>{t('upload.pdfDropHint')}</span>
                  <span className={styles.dropzoneHint}>{t('admin.replacementPdfHint')}</span>
                </div>
              )}

              {pdfError && (
                <p className={styles.errorMsg} role="alert">
                  {t(pdfError)}
                </p>
              )}
            </div>

            {formError && (
              <p className={styles.errorMsg} role="alert">
                {t(formError)}
              </p>
            )}
          </div>

          <footer className={styles.footer}>
            <Button type="button" variant="ghost" disabled={busy} onClick={onClose}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" variant="primary" className={styles.submitBtn} loading={busy}>
              {t(isResubmit ? 'admin.saveAndResubmit' : 'admin.saveChanges')}
            </Button>
          </footer>
        </form>
      </div>
    </div>
  );
}
