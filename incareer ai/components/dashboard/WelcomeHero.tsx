'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import Image from 'next/image';
import { FileText, CreditCard, Calendar, Download, Loader2, X } from 'lucide-react';
import { UserProfile } from '@/lib/types';
import { errorMessage } from '@/lib/errorMessage';
import { createOfferLetterPdf, offerLetterFileName } from '@/utils/offerLetterGenerator';

interface WelcomeHeroProps {
  user: UserProfile;
  progressPercent?: number;
}

export const WelcomeHero: React.FC<WelcomeHeroProps> = ({ user, progressPercent = 0 }) => {
  const [downloading, setDownloading] = useState(false);
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  const clampedProgress = Math.max(0, Math.min(100, progressPercent));

  useEffect(() => {
    const timer = window.setTimeout(() => setShowWelcomeModal(true), 2000);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!showWelcomeModal) return;

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowWelcomeModal(false);
    };
    document.addEventListener('keydown', closeOnEscape);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.body.style.overflow = '';
    };
  }, [showWelcomeModal]);

  const handleDownloadInternJourneysOfferLetter = async () => {
    try {
      setDownloading(true);
      const doc = await createOfferLetterPdf({
        name: user.name,
        domain: user.domain,
        internId: user.internId,
      });
      doc.save(offerLetterFileName(user.internId));
    } catch (err: unknown) {
      alert(errorMessage(err, 'Error downloading offer letter PDF.'));
    } finally {
      setDownloading(false);
    }
  };

  return (
    <>
    <div className="relative min-h-[430px] w-full overflow-hidden rounded-3xl border border-blue-500/30 bg-gradient-to-br from-blue-800 to-blue-950 p-5 text-white shadow-hero md:min-h-0 md:aspect-video md:border-indigo-900/50 md:bg-none md:p-6 lg:aspect-auto lg:p-10">

      {/* Dashboard hero background */}
      <div className="pointer-events-none absolute inset-0 hidden overflow-hidden md:block">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/bagr.png"
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-slate-950/35" />
      </div>

      {/* Grid Layout */}
      <div className="relative z-10 grid h-full grid-cols-1 items-center gap-5 md:grid-cols-12 md:gap-5 lg:gap-8">

        {/* Left Column: Student Welcome */}
        <div className="space-y-3 text-center md:col-span-5 md:space-y-6 md:text-left lg:col-span-7">

          {/* Welcome Label */}
          <div className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-semibold tracking-wide text-blue-100 backdrop-blur-md sm:text-xs">
            <span>Welcome Intern</span>
            <span className="hidden sm:inline animate-bounce">👋</span>
          </div>

          {/* Student Name & Domain Pill */}
          <div className="space-y-2 sm:space-y-3">
            <h1 className="font-sans break-words text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-3xl md:text-3xl lg:text-5xl">
              {user.name}
            </h1>
            <div className="inline-block">
              <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wide text-blue-50 shadow-xs backdrop-blur-md sm:text-sm">
                {user.domain}
              </span>
            </div>
          </div>

        </div>

        {/* Right Column: Meta + Actions */}
        <div className="flex w-full justify-center md:col-span-7 md:justify-end lg:col-span-5">
          <div className="relative w-full max-w-[380px] space-y-4 bg-transparent p-0 md:space-y-4 md:rounded-3xl md:border md:border-white/10 md:bg-white/5 md:p-5 md:backdrop-blur-3xl md:shadow-2xl lg:space-y-5 lg:p-7">

            <div className="flex flex-col items-center gap-2 text-center md:hidden">
              <div
                className="flex h-[84px] w-[84px] items-center justify-center rounded-full p-1 shadow-lg"
                style={{
                  background: `conic-gradient(#a855f7 ${clampedProgress * 3.6}deg, rgba(255,255,255,.25) 0deg)`,
                }}
                aria-label={`Internship progress ${clampedProgress}%`}
              >
                <div className="flex h-full w-full items-center justify-center rounded-full bg-slate-950/90 text-xl font-extrabold text-white">
                  {clampedProgress}%
                </div>
              </div>
              <p className="text-sm font-bold text-blue-100">Internship Progress</p>
            </div>

            {/* Metadata Row */}
            <div className="hidden grid-cols-3 gap-3 text-center md:grid">
              {/* Intern ID */}
              <div className="flex flex-col items-center gap-1.5">
                <div className="p-1 sm:p-2 rounded-lg sm:rounded-xl bg-white/10 border border-white/10 text-indigo-200">
                  <FileText className="w-3 h-3 sm:w-4 sm:h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-wide text-indigo-200/80">Intern ID</p>
                  <p className="break-all text-xs font-bold tracking-wide text-white">{user.internId}</p>
                </div>
              </div>

              {/* Joined Date */}
              <div className="flex flex-col items-center gap-1.5">
                <div className="p-1 sm:p-2 rounded-lg sm:rounded-xl bg-white/10 border border-white/10 text-indigo-200">
                  <Calendar className="w-3 h-3 sm:w-4 sm:h-4" />
                </div>
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-wide text-indigo-200/80">Joined On</p>
                  <p className="text-xs font-bold text-white">{user.joinedOn}</p>
                </div>
              </div>

              {/* Status */}
              <div className="flex flex-col items-center gap-1.5">
                <div className="p-1 sm:p-2 rounded-lg sm:rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400">
                  <span className="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-emerald-400 block animate-pulse" />
                </div>
                <div>
                  <p className="text-[10px] font-medium uppercase tracking-wide text-indigo-200/80">Status</p>
                  <p className="text-xs font-bold text-emerald-400">{user.status}</p>
                </div>
              </div>
            </div>

            {/* Vertical Divider */}
            <div className="hidden border-t border-white/10 md:block" />

            {/* Action Buttons */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {/* Download Offer Letter */}
              <button
                id="download-offer-letter"
                onClick={handleDownloadInternJourneysOfferLetter}
                disabled={downloading}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-xs font-extrabold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20 active:translate-y-0 disabled:opacity-50 md:border-0 md:bg-white md:text-slate-900 md:hover:bg-slate-100"
              >
                {downloading ? <Loader2 className="w-4 h-4 animate-spin text-indigo-600" /> : <Download className="w-4 h-4 text-indigo-600" />}
                <span>{downloading ? "Downloading..." : "Download Offer Letter"}</span>
              </button>

              {/* Pay & Request */}
              <Link
                href="/dashboard/payments"
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-xs font-extrabold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-white/20 active:translate-y-0 md:border-0 md:bg-white md:text-slate-900 md:hover:bg-slate-100"
              >
                <CreditCard className="w-4 h-4 text-indigo-600" />
                <span>Pay & Request</span>
              </Link>
            </div>

          </div>
        </div>

      </div>
    </div>
    {showWelcomeModal && typeof document !== 'undefined' && createPortal(
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-2 backdrop-blur-sm sm:p-4"
        onMouseDown={(event) => {
          if (event.target === event.currentTarget) setShowWelcomeModal(false);
        }}
      >
        <section
          role="dialog"
          aria-modal="true"
          aria-label="Welcome to InternJourneys"
          className="relative w-[min(88vw,560px)] max-w-[min(560px,calc(100dvh-2rem))]"
        >
          <div className="relative aspect-square w-full overflow-hidden rounded-2xl shadow-2xl">
            <Image
              src="/assets/Gemini_Generated_Image_zajx28zajx28zajx.png"
              alt="Welcome back. Download your offer letter for free, complete as many tasks as you can, and pay ₹199 for your certificate or ₹99 with a coupon."
              fill
              priority
              sizes="(max-width: 600px) 88vw, 560px"
              className="object-contain"
            />
            <button
              type="button"
              onClick={() => setShowWelcomeModal(false)}
              aria-label="Close welcome popup"
              className="absolute right-[2.5%] top-[2.5%] z-10 rounded-full border border-slate-200 bg-white/95 p-1.5 text-slate-800 shadow-md transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-600 sm:p-2"
            >
              <X className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>

            <button
              type="button"
              onClick={handleDownloadInternJourneysOfferLetter}
              disabled={downloading}
              aria-label={downloading ? 'Preparing your free offer letter download' : 'Download your offer letter for free'}
              aria-busy={downloading}
              className="absolute left-[4.2%] top-[47.5%] z-10 h-[12%] w-[91.5%] rounded-xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-blue-500 disabled:cursor-wait"
            >
            </button>

            <Link
              href="/dashboard/payments"
              onClick={() => setShowWelcomeModal(false)}
              aria-label="Go to certificate payment"
              className="absolute left-[4.2%] top-[75.2%] z-10 h-[12.2%] w-[91.5%] rounded-xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-amber-400"
            >
            </Link>
          </div>
        </section>
      </div>,
      document.body
    )}
    </>
  );
};
