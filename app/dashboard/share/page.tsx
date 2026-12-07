'use client';

import { useState } from 'react';
import { DashboardNavbar } from '@/components/layout/DashboardNavbar';
import { ArrowUpRight, Check, Instagram, Linkedin, MessageCircle, Share2, Twitter } from 'lucide-react';

const SHARE_URL = 'https://internjourneys.in/';
const SHARE_TEXT = 'Join me on InternJourneys and kickstart your career with a virtual internship!';

export default function ShareWithFriendsPage() {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const copyShareLink = async () => {
    setError('');
    try {
      await navigator.clipboard.writeText(SHARE_URL);
      setMessage('Link copied! Share it with your friends.');
      return true;
    } catch (copyError) {
      console.error('Could not copy the internship share link:', copyError);
      setMessage('');
      setError('Could not copy the link. Select and copy the address above.');
      return false;
    }
  };

  const shareInvite = async () => {
    setError('');
    if (!navigator.share) {
      await copyShareLink();
      return;
    }

    try {
      await navigator.share({ title: 'InternJourneys', text: SHARE_TEXT, url: SHARE_URL });
      setMessage('Thanks for sharing InternJourneys!');
      setError('');
    } catch (shareError) {
      if (shareError instanceof DOMException && shareError.name === 'AbortError') return;
      console.error('Could not share the internship link:', shareError);
      setMessage('');
      setError('Could not open sharing. Copy the link and share it directly.');
    }
  };

  const shareToInstagram = async () => {
    const copied = await copyShareLink();
    if (copied) window.open('https://www.instagram.com/', '_blank', 'noopener,noreferrer');
  };

  const socialOptions = [
    {
      label: 'WhatsApp',
      detail: 'Send a message',
      icon: MessageCircle,
      className: 'text-emerald-600 bg-emerald-50',
      href: `https://wa.me/?text=${encodeURIComponent(`${SHARE_TEXT} ${SHARE_URL}`)}`,
    },
    {
      label: 'Twitter',
      detail: 'Post an update',
      icon: Twitter,
      className: 'text-sky-500 bg-sky-50',
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(SHARE_TEXT)}&url=${encodeURIComponent(SHARE_URL)}`,
    },
    {
      label: 'LinkedIn',
      detail: 'Share with your network',
      icon: Linkedin,
      className: 'text-blue-700 bg-blue-50',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(SHARE_URL)}`,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <DashboardNavbar />
      <main id="main-content" className="mx-auto flex w-full max-w-7xl flex-1 items-start justify-center px-4 py-8 sm:px-6 lg:py-12">
        <section className="w-full max-w-4xl rounded-3xl border border-slate-200 bg-white p-5 shadow-card sm:p-8 lg:p-10">
          <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-600">
              <Share2 className="h-8 w-8" />
            </div>
            <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Share with Friends
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Enjoying your internship? Spread the word and help your friends kickstart their careers too!
            </p>
          </div>

          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 sm:p-6">
            <h2 className="text-center text-sm font-bold text-slate-700">Share InternJourneys with your friends</h2>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <label htmlFor="internjourneys-share-link" className="sr-only">InternJourneys share link</label>
              <input
                id="internjourneys-share-link"
                readOnly
                value={SHARE_URL}
                onFocus={(event) => event.currentTarget.select()}
                className="min-h-11 min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-4 font-mono text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
              <button
                type="button"
                onClick={shareInvite}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-extrabold text-white shadow-sm transition hover:bg-blue-700"
              >
                {message.startsWith('Link copied') ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
                Share
              </button>
            </div>
            <p aria-live="polite" className="mt-3 min-h-5 text-center text-xs text-slate-500">
              {error || message || 'Share this link so your friends can register too.'}
            </p>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {socialOptions.map(({ label, detail, icon: Icon, className, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex min-h-28 flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
              >
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${className}`}>
                  <Icon className="h-6 w-6" />
                </span>
                <span className="text-xs font-extrabold text-slate-800">{label}</span>
                <span className="text-[10px] text-slate-500">{detail}</span>
              </a>
            ))}
            <button
              type="button"
              onClick={shareToInstagram}
              className="group flex min-h-28 flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-pink-200 hover:shadow-md"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-pink-50 text-pink-600">
                <Instagram className="h-6 w-6" />
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-extrabold text-slate-800">
                Instagram <ArrowUpRight className="h-3 w-3" />
              </span>
              <span className="text-[10px] text-slate-500">Copy link and open Instagram</span>
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
