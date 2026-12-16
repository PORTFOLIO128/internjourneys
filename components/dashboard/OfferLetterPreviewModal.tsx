'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Download, Loader2, Sparkles, X, ArrowRight } from 'lucide-react';
import { UserProfile } from '@/lib/types';
import { errorMessage } from '@/lib/errorMessage';
import { createOfferLetterPdf, formatOfferLetterDate, offerLetterFileName } from '@/utils/offerLetterGenerator';

interface OfferLetterPreviewModalProps {
  user: UserProfile;
  isOpen: boolean;
  isFirstSignup: boolean;
  onClose: () => void;
}

export const OfferLetterPreviewModal: React.FC<OfferLetterPreviewModalProps> = ({
  user,
  isOpen,
  isFirstSignup,
  onClose,
}) => {
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [downloadError, setDownloadError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || typeof document === 'undefined') return null;

  const offerDate = formatOfferLetterDate(user.joinedOn);
  const safeInternId = user.internId.replace(/[^A-Z0-9]/gi, '').slice(-6) || 'INTERN';
  const letterId = `IJAS/INT/${offerDate.replace(/-/g, '')}/${safeInternId}`;

  const handleDownload = async () => {
    setDownloadError('');
    try {
      setDownloading(true);
      const doc = await createOfferLetterPdf({
        name: user.name,
        domain: user.domain,
        internId: user.internId,
        joinedOn: user.joinedOn,
      });
      doc.save(offerLetterFileName(user.internId));
      setDownloaded(true);
      onClose();
    } catch (err: unknown) {
      setDownloadError(errorMessage(err, 'Could not download your offer letter PDF.'));
    } finally {
      setDownloading(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/65 p-3 backdrop-blur-sm sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Internship Offer Letter Preview"
        className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-[#092957] to-[#1769D1] px-5 py-4 text-white">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-blue-100">
              <Sparkles className="h-3 w-3" />
              {isFirstSignup ? 'Welcome to InternJourneys' : 'Official Offer Letter'}
            </div>
            <h2 className="mt-1 truncate text-base font-extrabold sm:text-lg">
              Your Internship Offer Letter Preview
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close offer letter preview"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable A4 Preview */}
        <div className="flex-1 overflow-y-auto bg-slate-100 p-3 sm:p-5">
          <div className="mx-auto max-w-[560px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-md">
            {/* Top Margin Banner */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/topmargin.png"
              alt="InternJourneys AI Solutions Letterhead"
              className="block w-full object-cover"
            />

            <div className="space-y-4 px-5 py-4 text-[#14284A] sm:px-7 sm:py-5">
              {/* Meta Row */}
              <div className="flex flex-wrap items-start justify-between gap-2 text-[10px] sm:text-xs">
                <div className="font-semibold uppercase leading-tight tracking-wider text-[#6A7890]">
                  <p>Empowering</p>
                  <p>The Next</p>
                  <p>Generation</p>
                </div>
                <div className="text-right font-bold text-[#14284A]">
                  <p>Date: {offerDate}</p>
                  <p>Offer ID: {letterId}</p>
                </div>
              </div>

              {/* Letter Heading */}
              <div className="text-center">
                <h3 className="text-sm font-extrabold tracking-wide text-[#092957] sm:text-base">
                  INTERNSHIP OFFER LETTER
                </h3>
                <div className="mx-auto mt-1 h-0.5 w-32 bg-[#1769D1]" />
              </div>

              {/* Letter Body */}
              <div className="space-y-2.5 text-[11px] leading-relaxed text-[#14284A] sm:text-xs">
                <p className="font-bold">Dear {user.name},</p>
                <p>
                  We are pleased to offer you the position of{' '}
                  <strong>{user.domain} Intern</strong> at{' '}
                  <strong>InternJourneys AI Solutions</strong>. We are excited to welcome you to our
                  virtual internship program and look forward to supporting your learning and
                  professional development.
                </p>
                <p>
                  This internship is designed to provide practical, hands-on learning experience,
                  real-world projects, and industry-relevant skills to help you build a strong
                  foundation in the field of <strong>{user.domain}</strong>.
                </p>
                <p>
                  You are required to log in to the InternJourneys platform, complete assigned tasks,
                  submit your work, and track your progress through the internship dashboard. Upon
                  successful completion of all requirements, you will receive a verified Internship
                  Completion Certificate.
                </p>
                <p className="font-semibold">Welcome to the InternJourneys community!</p>
              </div>

              {/* Signature & Stamp Row */}
              <div className="flex flex-wrap items-end justify-between gap-4 pt-3">
                <div className="space-y-1">
                  <p className="text-[11px] font-semibold">Best Regards,</p>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/assets/signature-founder.png"
                    alt="Founder Signature"
                    className="h-9 w-auto object-contain"
                  />
                  <p className="text-[11px] font-bold">Founder &amp; Program Coordinator</p>
                  <p className="text-[10px] text-[#6A7890]">InternJourneys AI Solutions</p>
                </div>

                <div className="flex items-center gap-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/assets/stamp.png"
                    alt="InternJourneys Official Stamp"
                    className="h-14 w-14 object-contain sm:h-16 sm:w-16"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/assets/ownmsme.webp"
                    alt="MSME Registered"
                    className="h-12 w-auto object-contain sm:h-14"
                  />
                </div>
              </div>
            </div>

            {/* Bottom Margin Banner */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/bottom-margin.png"
              alt="InternJourneys Footer"
              className="block w-full object-cover"
            />
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="border-t border-slate-100 bg-white px-5 py-4">
          {downloadError && (
            <p role="alert" className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              {downloadError}
            </p>
          )}
          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-5 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
            >
              <span>{isFirstSignup ? 'Continue to Quick Guide' : 'Close'}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#1D61FF] px-5 py-2.5 text-xs font-extrabold text-white shadow-md shadow-blue-500/20 transition hover:bg-[#1650D4] disabled:opacity-60"
            >
              {downloading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Preparing Offer Letter PDF...</span>
                </>
              ) : downloaded ? (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Offer Letter Downloaded! Download Again</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  <span>Download Offer Letter (PDF)</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>
    </div>,
    document.body
  );
};
