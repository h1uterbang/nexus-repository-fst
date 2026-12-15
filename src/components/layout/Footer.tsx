'use client';

import React from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import { ShimmeringText } from '@animate-ui/react/primitives/texts/shimmering';
import { Globe, Instagram, Mail } from '@/components/animate-ui/icons';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui';

export function Footer() {
  const { t } = useTranslation();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer" aria-label={t('app.name')}>
      <div className="footer-inner">
        <div className="footer-top">
          <div className="footer-brand-block">
            <Link href="/" className="footer-brand-header">
              <img
                src="/images/logo-uin.png"
                alt=""
                className="footer-brand-logo"
              />
              <span className="footer-brand-title">
                <ShimmeringText
                  text={t('app.name')}
                  duration={2.8}
                  wave={false}
                  color="var(--color-navy-950)"
                  shimmeringColor="var(--color-sky-600)"
                />
              </span>
            </Link>

            <p className="footer-description">{t('footer.description')}</p>

            <div className="footer-channels">
              <Tooltip>
                <TooltipTrigger asChild>
                  <a
                    href="https://layanan-fst.uinjakarta.id/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t('footer.channelWebsiteAria')}
                    className="footer-channel-btn"
                  >
                    <Globe size={18} animateOnHover aria-hidden="true" />
                  </a>
                </TooltipTrigger>
                <TooltipContent side="top" sideOffset={6}>
                  {t('footer.channelWebsiteTitle')}
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <a
                    href="https://www.instagram.com/fst.uinjkt?bqrl=Y2Y5bnUwOG55cHdi"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={t('footer.channelInstagramAria')}
                    className="footer-channel-btn"
                  >
                    <Instagram size={18} animateOnHover aria-hidden="true" />
                  </a>
                </TooltipTrigger>
                <TooltipContent side="top" sideOffset={6}>
                  {t('footer.channelInstagramTitle')}
                </TooltipContent>
              </Tooltip>

              <Tooltip>
                <TooltipTrigger asChild>
                  <span
                    role="img"
                    aria-label={t('footer.channelMailAria')}
                    className="footer-channel-btn footer-channel-btn--static"
                  >
                    <Mail size={18} aria-hidden="true" />
                  </span>
                </TooltipTrigger>
                <TooltipContent side="top" sideOffset={6}>
                  {t('footer.channelMailTitle')}
                </TooltipContent>
              </Tooltip>
            </div>
          </div>

          <nav className="footer-mobile-links" aria-label={t('app.name')}>
            <div className="footer-mobile-col">
              <h3 className="footer-mobile-col-title">{t('footer.colRepo')}</h3>
              <ul className="footer-mobile-col-list">
                <li>
                  <Link href="/" className="footer-mobile-link">
                    {t('footer.linkHome')}
                  </Link>
                </li>
                <li>
                  <Link href="/publikasi" className="footer-mobile-link">
                    {t('footer.linkCatalog')}
                  </Link>
                </li>
                <li>
                  <Link href="/metrik" className="footer-mobile-link">
                    {t('footer.linkMetrics')}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="footer-mobile-col">
              <h3 className="footer-mobile-col-title">{t('footer.colAcademic')}</h3>
              <ul className="footer-mobile-col-list">
                <li>
                  <Link href="/unggah" className="footer-mobile-link">
                    {t('footer.linkUpload')}
                  </Link>
                </li>
                <li>
                  <Link href="/koleksi" className="footer-mobile-link">
                    {t('footer.linkBookmarks')}
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="footer-mobile-link">
                    {t('footer.linkAuth')}
                  </Link>
                </li>
              </ul>
            </div>
          </nav>

          <nav className="footer-columns" aria-label={t('app.name')}>
            <div className="footer-column">
              <h3 className="footer-column-title">{t('footer.colRepo')}</h3>
              <ul className="footer-column-list">
                <li>
                  <Link href="/" className="footer-link">
                    {t('footer.linkHome')}
                  </Link>
                </li>
                <li>
                  <Link href="/publikasi" className="footer-link">
                    {t('footer.linkCatalog')}
                  </Link>
                </li>
                <li>
                  <Link href="/metrik" className="footer-link">
                    {t('footer.linkMetrics')}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="footer-column">
              <h3 className="footer-column-title">{t('footer.colTypes')}</h3>
              <ul className="footer-column-list">
                <li>
                  <Link href="/publikasi" className="footer-link">
                    {t('footer.linkThesis')}
                  </Link>
                </li>
                <li>
                  <Link href="/publikasi" className="footer-link">
                    {t('footer.linkMasterThesis')}
                  </Link>
                </li>
                <li>
                  <Link href="/publikasi" className="footer-link">
                    {t('footer.linkJournal')}
                  </Link>
                </li>
              </ul>
            </div>

            <div className="footer-column">
              <h3 className="footer-column-title">{t('footer.colAcademic')}</h3>
              <ul className="footer-column-list">
                <li>
                  <Link href="/unggah" className="footer-link">
                    {t('footer.linkUpload')}
                  </Link>
                </li>
                <li>
                  <Link href="/koleksi" className="footer-link">
                    {t('footer.linkBookmarks')}
                  </Link>
                </li>
                <li>
                  <Link href="/login" className="footer-link">
                    {t('footer.linkAuth')}
                  </Link>
                </li>
              </ul>
            </div>
          </nav>
        </div>

        <div className="footer-bottom">
          <span className="footer-copyright">
            <span className="footer-copyright-full">
              {t('footer.copyright', { year: currentYear })}
            </span>
            <span className="footer-copyright-short">
              {t('footer.copyrightShort', { year: currentYear })}
            </span>
          </span>

          <div className="footer-legal-links">
            <Link href="/publikasi" className="footer-legal-link">
              {t('footer.legalAccess')}
            </Link>
            <Link href="/login" className="footer-legal-link">
              {t('footer.legalTerms')}
            </Link>
            <a
              href="https://layanan-fst.uinjakarta.id/"
              target="_blank"
              rel="noopener noreferrer"
              className="footer-legal-link"
            >
              {t('footer.legalHelp')}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
