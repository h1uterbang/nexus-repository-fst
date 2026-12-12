'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { Button, Card, Input, Select } from '@/components/ui';
import { useAuth } from '@/features/auth';
import { catalogService } from '@/features/catalog/catalogService';
import { CATEGORIES, DOCUMENT_STATUSES, isMockUiEnabled, type SupportedLang } from '@/lib/constants';
import type { DocumentCategory, DocumentRow, DocumentStatus, StudyProgram } from '@/types';
import { documentService } from './documentService';
import { validatePdf } from './storageService';

const documentSchema = z.object({
  title: z.string().trim().min(3).max(200),
  abstract: z.string().max(2000).optional(),
  authors: z.string().trim().min(1),
  year: z.coerce.number().int().min(1900).max(new Date().getFullYear() + 1),
  keywords: z.string().optional(),
  category: z.enum(['Jurnal', 'Skripsi', 'Penelitian', 'Artikel', 'Laporan']),
  study_program: z.string().min(1),
  status: z.enum(['draft', 'published', 'archived','pending','rejected']),
});

export interface DocumentFormProps {
  initialDoc?: DocumentRow | null;
}

export function DocumentForm({ initialDoc }: DocumentFormProps) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const { user } = useAuth();
  const lang = (i18n.language?.slice(0, 2) || 'id') as SupportedLang;

  const [programs, setPrograms] = React.useState<StudyProgram[]>([]);
  const [title, setTitle] = React.useState(initialDoc?.title ?? '');
  const [abstract, setAbstract] = React.useState(initialDoc?.abstract ?? '');
  const [authors, setAuthors] = React.useState(initialDoc?.authors.join(', ') ?? '');
  const [year, setYear] = React.useState(String(initialDoc?.year ?? new Date().getFullYear()));
  const [keywords, setKeywords] = React.useState(initialDoc?.keywords.join(', ') ?? '');
  const [category, setCategory] = React.useState<DocumentCategory>(initialDoc?.category ?? 'Jurnal');
  const [studyProgram, setStudyProgram] = React.useState(initialDoc?.study_program ?? 'TI');
  const [status, setStatus] = React.useState<DocumentStatus>(initialDoc?.status ?? 'pending');
  const [file, setFile] = React.useState<File | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);

  React.useEffect(() => {
    catalogService.listStudyPrograms().then(setPrograms).catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg(null);

    const parsed = documentSchema.safeParse({
      title,
      abstract,
      authors,
      year,
      keywords,
      category,
      study_program: studyProgram,
      status,
    });

    if (!parsed.success) {
      const firstPath = parsed.error.issues[0]?.path[0];
      if (firstPath === 'title') {
        setErrorMsg('upload.errors.titleRequired');
      } else if (firstPath === 'authors') {
        setErrorMsg('upload.errors.authorRequired');
      } else {
        setErrorMsg('auth.errors.unknown');
      }
      return;
    }

    if (!initialDoc && !isMockUiEnabled && !file) {
      setErrorMsg('documents.form.pdfHint');
      return;
    }

    if (file) {
      const check = await validatePdf(file);
      if (check !== 'ok') {
        setErrorMsg('documents.form.pdfHint');
        return;
      }
    }

    setSubmitting(true);
    try {
      const payload = {
        title: parsed.data.title,
        abstract: parsed.data.abstract?.trim() || null,
        authors: parsed.data.authors
          .split(',')
          .map((a) => a.trim())
          .filter(Boolean),
        year: parsed.data.year,
        keywords: (parsed.data.keywords ?? '')
          .split(',')
          .map((k) => k.trim().toLowerCase())
          .filter(Boolean)
          .slice(0, 10),
        category: parsed.data.category,
        study_program: parsed.data.study_program,
        status: parsed.data.status,
      };

      if (initialDoc) {
        await documentService.updateDocument(initialDoc.id, payload);
      } else {
        await documentService.createDocument(payload, user?.id ?? '', file);
      }

      router.replace('/admin/moderasi');
    } catch {
      setErrorMsg('auth.errors.unknown');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="measure">
      <form onSubmit={handleSubmit} noValidate>
        <Input
          label={t('documents.form.title')}
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <div className="field">
          <label htmlFor="doc-abstract" className="field-label">
            {t('documents.form.abstract')}
          </label>
          <textarea
            id="doc-abstract"
            className="textarea"
            maxLength={5000}
            value={abstract}
            onChange={(e) => setAbstract(e.target.value)}
          />
        </div>

        <Input
          label={t('documents.form.authors')}
          required
          value={authors}
          onChange={(e) => setAuthors(e.target.value)}
        />

        <Input
          label={t('documents.form.year')}
          type="number"
          min={1900}
          max={2100}
          required
          value={year}
          onChange={(e) => setYear(e.target.value)}
        />

        <Input
          label={t('documents.form.keywords')}
          value={keywords}
          onChange={(e) => setKeywords(e.target.value)}
        />

        <Select
          label={t('documents.form.category')}
          value={category}
          onChange={(e) => setCategory(e.target.value as DocumentCategory)}
          options={CATEGORIES.map((c) => ({ value: c, label: t(`category.${c}`) }))}
        />

        <Select
          label={t('documents.form.program')}
          value={studyProgram}
          onChange={(e) => setStudyProgram(e.target.value)}
          options={programs.map((p) => ({
            value: p.code,
            label: lang === 'en' ? p.name_en : p.name_id,
          }))}
        />

        {initialDoc ? <Select
          label={t('documents.form.status')}
          value={status}
          onChange={(e) => setStatus(e.target.value as DocumentStatus)}
          options={[...DOCUMENT_STATUSES, 'pending', ...(initialDoc.status === 'rejected' ? ['rejected'] : [])].map((s) => ({ value: s, label: t(`status.${s}`) }))}
        /> : <p>{t('documents.form.status')} - {t('status.pending')}</p>}

        {!initialDoc && (
          <div className="field">
            <label htmlFor="doc-pdf" className="field-label">
              {t('documents.form.pdfFile')}
            </label>
            <input
              id="doc-pdf"
              type="file"
              accept="application/pdf,.pdf"
              className="input"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
            <span className="field-hint">{t('documents.form.pdfHint')}</span>
          </div>
        )}

        {errorMsg && (
          <p className="field-error" role="alert">
            {t(errorMsg)}
          </p>
        )}

        <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
          <Button type="submit" loading={submitting}>
            {t('documents.form.saveDoc')}
          </Button>
          <Button
            type="button"
            variant="secondary"
            onClick={() => router.replace('/admin/moderasi')}
          >
            {t('common.cancel')}
          </Button>
        </div>
      </form>
    </Card>
  );
}
