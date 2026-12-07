'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, useReducedMotion } from 'framer-motion';
import { Logo } from '@/components/common/Logo';
import { Mail, ArrowRight, ArrowLeft, CheckCircle2, ShieldCheck, KeyRound } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { errorMessage } from '@/lib/errorMessage';

const FEATURES = [
  { icon: ShieldCheck, text: 'Secure one-time password recovery link' },
  { icon: KeyRound, text: 'Reset your password in under a minute' },
  { icon: CheckCircle2, text: 'Keep all your internship progress safe' },
];

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [sentToEmail, setSentToEmail] = useState('');
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const prefill = new URLSearchParams(window.location.search).get('email');
    if (prefill) setEmail(prefill);
  }, []);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setTimeout(() => {
      setCooldownSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [cooldownSeconds]);

  const sendResetEmail = async (targetEmail: string) => {
    const cleanEmail = targetEmail.trim();
    if (!cleanEmail) {
      setError('Please enter your registered email address.');
      return;
    }

    setIsLoading(true);
    setError('');
    try {
      const redirectTo = `${window.location.origin}/reset-password`;
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo,
      });

      if (resetError) {
        const lower = resetError.message.toLowerCase();
        if (lower.includes('rate limit') || lower.includes('security purposes')) {
          throw new Error('Too many reset emails requested recently. Please wait a minute and check your inbox or spam folder.');
        }
        throw resetError;
      }

      setSentToEmail(cleanEmail);
      setCooldownSeconds(60);
    } catch (err: unknown) {
      setError(errorMessage(err, 'Could not send reset link. Please try again.'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await sendResetEmail(email);
  };

  const fadeUp = (delay = 0) =>
    shouldReduceMotion
      ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.3 } }
      : {
          initial: { opacity: 0, y: 20 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.5, delay, ease: 'easeOut' },
        };

  return (
    <main
      id="main-content"
      className="min-h-screen flex flex-col items-center justify-center antialiased relative overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, #0f0e38 0%, #17164b 40%, #1a2a6c 70%, #1d61ff22 100%)',
      }}
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div
          className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #1d61ff 0%, transparent 70%)', animation: 'blob-spin 18s ease-in-out infinite' }}
        />
        <div
          className="absolute -bottom-40 -right-40 w-[600px] h-[600px] rounded-full opacity-15"
          style={{ background: 'radial-gradient(circle, #7c3aed 0%, transparent 70%)', animation: 'blob-spin 24s ease-in-out infinite reverse' }}
        />
      </div>

      <div className="relative z-10 w-full max-w-5xl mx-auto px-4 py-8 sm:py-12">
        <motion.div {...fadeUp(0)} className="flex justify-center mb-6 lg:hidden">
          <Logo href="/" className="text-white" />
        </motion.div>

        <motion.div
          {...(shouldReduceMotion
            ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.3 } }
            : { initial: { opacity: 0, scale: 0.97 }, animate: { opacity: 1, scale: 1 }, transition: { duration: 0.5, ease: 'easeOut' } }
          )}
          className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden shadow-2xl border border-white/10"
          style={{ backdropFilter: 'blur(2px)' }}
        >
          <div className="hidden lg:flex lg:col-span-5 bg-gradient-to-br from-[#0F0E38]/90 via-[#17164B]/90 to-[#1E1B4B]/90 text-white p-10 flex-col justify-between relative overflow-hidden">
            <div className="relative z-10 space-y-8">
              <Logo href="/" className="text-white" />

              <div className="space-y-3">
                <h2 className="text-2xl xl:text-3xl font-bold text-white leading-snug">
                  Recover Your<br />Account Access.
                </h2>
                <p className="text-xs text-indigo-200/80 leading-relaxed">
                  Enter your registered email and we will send a secure link to create a brand-new password.
                </p>
              </div>

              <div className="space-y-3 pt-4 border-t border-white/10">
                {FEATURES.map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-center gap-3 text-xs text-indigo-100">
                    <div className="w-7 h-7 rounded-lg bg-indigo-500/30 flex items-center justify-center shrink-0">
                      <Icon className="w-3.5 h-3.5 text-emerald-400" />
                    </div>
                    <span>{text}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative z-10 text-[10px] text-indigo-300/60">
              © 2026 InternJourneys · Pudukkottai, Tamil Nadu
            </div>
          </div>

          <div className="lg:col-span-7 bg-white/95 backdrop-blur-md p-7 sm:p-10 flex flex-col justify-center space-y-6">
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center gap-2 self-start rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-500 transition-colors hover:border-blue-200 hover:text-[#1D61FF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D61FF]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Sign In</span>
            </Link>

            {sentToEmail ? (
              <motion.div {...fadeUp(0.05)} className="space-y-5">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>

                <div className="space-y-2">
                  <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                    Check your inbox
                  </h1>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    If an account exists for <strong className="text-slate-900">{sentToEmail}</strong>, we&apos;ve sent a password reset link. Click the link in that email to choose a new password.
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Tip: Didn&apos;t see it? Check your Spam or Promotions folder.
                  </p>
                </div>

                {error && (
                  <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                    {error}
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    type="button"
                    disabled={isLoading || cooldownSeconds > 0}
                    onClick={() => sendResetEmail(sentToEmail)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-bold transition-colors disabled:opacity-50"
                  >
                    {isLoading
                      ? 'Sending...'
                      : cooldownSeconds > 0
                        ? `Resend email in ${cooldownSeconds}s`
                        : 'Resend reset link'}
                  </button>

                  <Link
                    href="/login"
                    className="px-5 py-2.5 rounded-xl bg-[#1D61FF] hover:bg-[#1650D4] text-white text-xs font-bold text-center transition-colors"
                  >
                    Return to Sign In
                  </Link>
                </div>
              </motion.div>
            ) : (
              <>
                <motion.div {...fadeUp(0.05)} className="space-y-1">
                  <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                    Forgot password?
                  </h1>
                  <p className="text-xs text-slate-500 font-medium">
                    Enter your email address and we&apos;ll send you a link to reset your password.
                  </p>
                </motion.div>

                <motion.form {...fadeUp(0.1)} onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <label htmlFor="forgot-email" className="block text-xs font-semibold text-slate-700">
                      Registered Email Address
                    </label>
                    <div className="relative group">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 transition-colors group-focus-within:text-[#1D61FF]" />
                      <input
                        id="forgot-email"
                        type="email"
                        required
                        placeholder="you@gmail.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:border-[#1D61FF] focus:ring-2 focus:ring-[#1D61FF]/15 text-xs font-medium text-slate-900 outline-none transition-all placeholder:text-slate-400 bg-slate-50 focus:bg-white"
                      />
                    </div>
                  </div>

                  {error && (
                    <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full py-3 px-4 rounded-xl bg-[#1D61FF] hover:bg-[#1650D4] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 transition-colors disabled:opacity-50"
                  >
                    <span>{isLoading ? 'Sending reset link...' : 'Send Reset Link'}</span>
                    {!isLoading && <ArrowRight className="w-4 h-4" />}
                  </button>
                </motion.form>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </main>
  );
}

