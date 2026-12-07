'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Logo } from '@/components/common/Logo';
import { Lock, Eye, EyeOff, ArrowLeft, ArrowRight, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/supabase/client';
import { errorMessage } from '@/lib/errorMessage';

type RecoveryState = 'checking' | 'ready' | 'invalid' | 'updated';

export default function ResetPasswordPage() {
  const router = useRouter();
  const [recoveryState, setRecoveryState] = useState<RecoveryState>('checking');
  const [linkError, setLinkError] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    let active = true;

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'PASSWORD_RECOVERY' || (event === 'SIGNED_IN' && session)) {
        setRecoveryState('ready');
      }
    });

    const verifyRecoveryLink = async () => {
      try {
        const searchParams = new URLSearchParams(window.location.search);
        const hashString = window.location.hash.startsWith('#')
          ? window.location.hash.slice(1)
          : window.location.hash;
        const hashParams = new URLSearchParams(hashString);

        const urlError =
          searchParams.get('error_description') ||
          hashParams.get('error_description') ||
          searchParams.get('error') ||
          hashParams.get('error');

        if (urlError) {
          if (active) {
            setLinkError(urlError.replace(/\+/g, ' '));
            setRecoveryState('invalid');
          }
          return;
        }

        const tokenHash = searchParams.get('token_hash');
        const type = searchParams.get('type');
        if (tokenHash && type === 'recovery') {
          const { error: otpError } = await supabase.auth.verifyOtp({
            token_hash: tokenHash,
            type: 'recovery',
          });
          if (otpError) throw otpError;
          if (active) setRecoveryState('ready');
          return;
        }

        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');
        const hashType = hashParams.get('type');
        if (accessToken && refreshToken && hashType === 'recovery') {
          const { error: sessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });
          if (sessionError) throw sessionError;
          if (active) setRecoveryState('ready');
          return;
        }

        const { data: sessionData } = await supabase.auth.getSession();
        if (sessionData.session) {
          if (active) setRecoveryState('ready');
          return;
        }

        // Wait briefly for Supabase URL hash detection if applicable
        window.setTimeout(async () => {
          if (!active) return;
          const { data: retrySession } = await supabase.auth.getSession();
          if (!active) return;
          if (retrySession.session) {
            setRecoveryState('ready');
          } else {
            setRecoveryState((prev) => (prev === 'checking' ? 'invalid' : prev));
          }
        }, 600);
      } catch (err: unknown) {
        if (active) {
          setLinkError(errorMessage(err, 'This password reset link is invalid or has expired.'));
          setRecoveryState('invalid');
        }
      }
    };

    void verifyRecoveryLink();

    return () => {
      active = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (password.length < 8) {
      setFormError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setFormError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;

      await supabase.auth.signOut();
      setRecoveryState('updated');
      window.setTimeout(() => {
        router.replace('/login?reset=success');
      }, 1500);
    } catch (err: unknown) {
      setFormError(errorMessage(err, 'Could not update password. Please request a new reset link.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main
      id="main-content"
      className="min-h-screen flex flex-col items-center justify-center antialiased relative overflow-hidden px-4 py-10"
      style={{
        background: 'linear-gradient(135deg, #0f0e38 0%, #17164b 40%, #1a2a6c 70%, #1d61ff22 100%)',
      }}
    >
      <div className="relative z-10 w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <Logo href="/" className="text-white" />
        </div>

        <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-2xl border border-white/20 p-7 sm:p-9 space-y-6">
          {(recoveryState === 'checking' || recoveryState === 'ready') && (
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-slate-500 transition-colors hover:border-blue-200 hover:text-[#1D61FF] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D61FF]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Sign In
            </Link>
          )}

          {recoveryState === 'checking' && (
            <div className="py-8 text-center space-y-3">
              <Loader2 className="w-8 h-8 text-[#1D61FF] animate-spin mx-auto" />
              <h1 className="text-lg font-bold text-slate-900">Verifying reset link...</h1>
              <p className="text-xs text-slate-500">Please wait a moment while we confirm your recovery session.</p>
            </div>
          )}

          {recoveryState === 'invalid' && (
            <div className="space-y-4 text-center py-2">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-xl font-bold text-slate-900">Reset link expired or invalid</h1>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {linkError || 'This password reset link may have expired or already been used. Request a fresh link to continue.'}
                </p>
              </div>
              <div className="flex flex-col gap-2 pt-2">
                <Link
                  href="/forgot-password"
                  className="w-full py-3 px-4 rounded-xl bg-[#1D61FF] hover:bg-[#1650D4] text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors"
                >
                  <span>Request New Reset Link</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link href="/login" className="text-xs font-bold text-slate-500 hover:text-slate-800 py-2">
                  Back to Sign In
                </Link>
              </div>
            </div>
          )}

          {recoveryState === 'updated' && (
            <div className="space-y-4 text-center py-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h1 className="text-xl font-bold text-slate-900">Password updated!</h1>
                <p className="text-xs text-slate-600">
                  Redirecting you to Sign In with your new password...
                </p>
              </div>
              <Link
                href="/login?reset=success"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D61FF] text-white text-xs font-bold"
              >
                <span>Go to Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          )}

          {recoveryState === 'ready' && (
            <>
              <div className="space-y-1">
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                  Set a new password
                </h1>
                <p className="text-xs text-slate-500 font-medium">
                  Choose a strong password with at least 8 characters.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label htmlFor="new-password" className="block text-xs font-semibold text-slate-700">
                    New Password
                  </label>
                  <div className="relative group">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 transition-colors group-focus-within:text-[#1D61FF]" />
                    <input
                      id="new-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      placeholder="At least 8 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 focus:border-[#1D61FF] focus:ring-2 focus:ring-[#1D61FF]/15 text-xs font-medium text-slate-900 outline-none transition-all bg-slate-50 focus:bg-white"
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <label htmlFor="confirm-password" className="block text-xs font-semibold text-slate-700">
                    Confirm New Password
                  </label>
                  <div className="relative group">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3 transition-colors group-focus-within:text-[#1D61FF]" />
                    <input
                      id="confirm-password"
                      type={showConfirm ? 'text' : 'password'}
                      required
                      minLength={8}
                      placeholder="Re-enter your new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 focus:border-[#1D61FF] focus:ring-2 focus:ring-[#1D61FF]/15 text-xs font-medium text-slate-900 outline-none transition-all bg-slate-50 focus:bg-white"
                    />
                    <button
                      type="button"
                      aria-label={showConfirm ? 'Hide password' : 'Show password'}
                      onClick={() => setShowConfirm((prev) => !prev)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600"
                    >
                      {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {formError && (
                  <div role="alert" className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
                    {formError}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 px-4 rounded-xl bg-[#1D61FF] hover:bg-[#1650D4] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25 transition-colors disabled:opacity-50"
                >
                  <span>{isSubmitting ? 'Updating password...' : 'Update Password'}</span>
                  {!isSubmitting && <ArrowRight className="w-4 h-4" />}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

