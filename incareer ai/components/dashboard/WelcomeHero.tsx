'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import Image from 'next/image';
import { FileText, CreditCard, Calendar, Download, Loader2, X } from 'lucide-react';
import { UserProfile } from '@/lib/types';
import { jsPDF } from 'jspdf';
import { errorMessage } from '@/lib/errorMessage';

interface WelcomeHeroProps {
  user: UserProfile;
  progressPercent?: number;
}

async function imageToDataUrl(path: string): Promise<string> {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Could not load ${path}`);
  const blob = await response.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function drawRichParagraph(
  doc: jsPDF,
  segments: { text: string; bold?: boolean }[],
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
) {
  const words = segments.flatMap((segment) =>
    segment.text.split(/(\s+)/).filter(Boolean).map((text) => ({ text, bold: segment.bold }))
  );
  let line: { text: string; bold?: boolean }[] = [];
  let lineWidth = 0;

  const drawLine = () => {
    let cursor = x;
    line.forEach((word) => {
      doc.setFont('helvetica', word.bold ? 'bold' : 'normal');
      doc.text(word.text, cursor, y);
      cursor += doc.getTextWidth(word.text);
    });
    y += lineHeight;
    line = [];
    lineWidth = 0;
  };

  words.forEach((word) => {
    doc.setFont('helvetica', word.bold ? 'bold' : 'normal');
    const wordWidth = doc.getTextWidth(word.text);
    if (line.length > 0 && lineWidth + wordWidth > maxWidth) drawLine();
    line.push(word);
    lineWidth += wordWidth;
  });
  if (line.length > 0) drawLine();
  return y;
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
      const doc = new jsPDF({ unit: 'pt', format: 'a4' });
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const navy = '#092957';
      const blue = '#1769D1';
      const ink = '#14284A';
      const muted = '#6A7890';
      const footerHeight = 88;
      const today = new Date().toISOString().slice(0, 10);
      const letterId = `IJAS/INT/${today.replace(/-/g, '')}/${user.internId.replace(/[^A-Z0-9]/gi, '').slice(-6)}`;
      const [topMarginImage, bottomMarginImage, signatureImage, stampImage, msmeImage] = await Promise.all([
        imageToDataUrl('/assets/topmargin.png'),
        imageToDataUrl('/assets/bottom-margin.png'),
        imageToDataUrl('/assets/signature-founder.png'),
        imageToDataUrl('/assets/stamp.png'),
        imageToDataUrl('/assets/image.jpg'),
      ]);

      doc.setFillColor(255, 255, 255);
      doc.rect(0, 0, pageWidth, pageHeight, 'F');
      doc.addImage(topMarginImage, 'PNG', 0, 0, pageWidth, 127, undefined, 'FAST');
      doc.addImage(bottomMarginImage, 'PNG', 0, pageHeight - footerHeight, pageWidth, footerHeight, undefined, 'FAST');

      doc.setTextColor(muted);
      doc.setFontSize(7);
      doc.text('EMPOWERING', 36, 160);
      doc.text('THE NEXT', 36, 175);
      doc.text('GENERATION', 36, 190);
      doc.setTextColor(ink);
      doc.setFont('helvetica', 'bold');
      doc.text(`Date: ${today}`, pageWidth - 164, 160);
      doc.text(`Offer ID: ${letterId}`, pageWidth - 164, 177);

      doc.setFontSize(17);
      doc.setTextColor(navy);
      doc.text('INTERNSHIP OFFER LETTER', pageWidth / 2, 225, { align: 'center' });
      doc.setDrawColor(blue);
      doc.setLineWidth(1.5);
      doc.line(pageWidth / 2 - 96, 234, pageWidth / 2 + 96, 234);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      doc.setTextColor(ink);
      let y = 275;
      const left = 36;
      const maxWidth = pageWidth - 72;
      const paragraphs: { text: string; bold?: boolean }[][] = [
        [{ text: `Dear ${user.name},`, bold: true }],
        [
          { text: 'We are pleased to offer you the position of ' },
          { text: `${user.domain} Intern`, bold: true },
          { text: ' at ' },
          { text: 'InternJourneys AI Solutions', bold: true },
          { text: '. We are excited to welcome you to our virtual internship program and look forward to supporting your learning and professional development.' },
        ],
        [
          { text: 'This internship is designed to provide practical, hands-on learning experience, real-world projects, and industry-relevant skills to help you build a strong foundation in the field of ' },
          { text: user.domain, bold: true },
          { text: '. Through this program, you will gain access to structured learning materials, guided tasks, and projects to enhance your technical and problem-solving abilities.' },
        ],
        [{ text: 'You are required to log in to the InternJourneys platform, complete all assigned tasks, submit your work, and track your progress through the internship dashboard. We encourage you to actively participate, maintain professionalism, and make the most of this learning opportunity.' }],
        [{ text: 'Upon successful completion of all internship requirements, you will be awarded an Internship Completion Certificate in recognition of your dedication and achievements.' }],
        [{ text: 'We are confident that this internship will be a valuable step in your career journey and we look forward to seeing your growth and success with ' }, { text: 'InternJourneys AI Solutions', bold: true }, { text: '.' }],
        [{ text: 'Welcome to the InternJourneys community!' }],
      ];
      paragraphs.forEach((paragraph, index) => {
        y = drawRichParagraph(doc, paragraph, left, y, maxWidth, 15);
        y += index === 0 ? 18 : 12;
      });

      doc.setTextColor(ink);
      doc.setFontSize(10);
      doc.text('Best Regards,', left, 630);
      doc.addImage(signatureImage, 'PNG', left, 638, 112, 40, undefined, 'FAST');
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.text('Founder & Program Coordinator', left, 688);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(muted);
      doc.text('InternJourneys AI Solutions', left, 701);
      doc.addImage(stampImage, 'PNG', pageWidth - 222, 620, 82, 82, undefined, 'FAST');
      doc.addImage(msmeImage, 'PNG', pageWidth - 122, 626, 82, 76, undefined, 'FAST');
      doc.save(`InternJourneys_Offer_Letter_${user.internId}.pdf`);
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
              src="/assets/Gemini_Generated_Image_h6okw0h6okw0h6ok.png"
              alt="Welcome back. Download your offer letter for free, complete as many tasks as you can, and pay ₹199 to unlock your certificate."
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
