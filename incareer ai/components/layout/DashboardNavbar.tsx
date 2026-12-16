'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  LayoutDashboard,
  Award,
  CreditCard,
  User,
  IdCard,
  HelpCircle,
  ArrowRight,
  BriefcaseBusiness,
  Users,
  Linkedin,
  ChevronDown,
  Menu,
  X,
  LogOut,
  MessageSquareHeart,
} from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { useAuth } from '@/lib/authContext';

export const DashboardNavbar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { user: authUser, logout, isLoading } = useAuth();
  const shouldReduceMotion = useReducedMotion();
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentUser = authUser;

  useEffect(() => {
    const handleTourMenuEvent = (event: Event) => {
      const custom = event as CustomEvent<{ open?: boolean }>;
      if (typeof custom.detail?.open === 'boolean') {
        setMobileMenuOpen(custom.detail.open);
      }
    };
    const handleTourProfileEvent = (event: Event) => {
      const custom = event as CustomEvent<{ open?: boolean }>;
      if (typeof custom.detail?.open === 'boolean') {
        setUserDropdownOpen(custom.detail.open);
      }
    };
    window.addEventListener('internjourneys:tour-menu', handleTourMenuEvent);
    window.addEventListener('internjourneys:tour-profile', handleTourProfileEvent);
    return () => {
      window.removeEventListener('internjourneys:tour-menu', handleTourMenuEvent);
      window.removeEventListener('internjourneys:tour-profile', handleTourProfileEvent);
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', closeOnEscape);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', closeOnEscape);
    };
  }, [mobileMenuOpen]);

  const navItems = [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, tourId: 'nav-dashboard' },
    { label: 'Share with Friends', href: '/dashboard/share', icon: Users, tourId: 'nav-share' },
    { label: 'Certificate', href: '/dashboard/certifications', icon: Award, tourId: 'nav-certificate' },
    { label: 'Payments', href: '/dashboard/payments', icon: CreditCard, tourId: 'nav-payments' },
    { label: 'Feedback', href: '/dashboard/feedback', icon: MessageSquareHeart, tourId: 'nav-feedback' },
    { label: 'Help', href: '/help', icon: HelpCircle, tourId: 'nav-help' },
    { label: 'ID Card', href: '/dashboard/id-card', icon: IdCard, tourId: 'nav-id-card' },
  ];

  const handleLogout = () => {
    setMobileMenuOpen(false);
    setUserDropdownOpen(false);
    logout();
    router.push('/');
  };

  return (
    <>
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="mx-auto max-w-none px-[3vw]">
        <div className="flex h-20 items-center gap-6 xl:gap-8">

          {/* Left: Brand Logo */}
          <div className="flex-shrink-0 flex items-center gap-6">
            <Logo href="/dashboard" />
          </div>

          {/* Center: Top Navigation Links (Desktop) */}
          <nav data-tour="desktop-nav" className="hidden flex-1 items-center justify-center gap-1 2xl:flex">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
              const isCertificateItem = item.href === '/dashboard/certifications';

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  data-tour={item.tourId}
                  className={`flex min-h-11 items-center gap-1.5 rounded-xl px-3 py-2.5 text-sm font-extrabold whitespace-nowrap transition-all duration-200 ${
                    isCertificateItem
                      ? isActive
                        ? 'bg-violet-50 text-violet-800 shadow-xs'
                        : 'text-violet-700 hover:bg-violet-50'
                      : isActive
                        ? 'bg-blue-50 text-blue-700 shadow-xs'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`h-4 w-4 ${isCertificateItem ? 'text-violet-600' : isActive ? 'text-blue-600' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right: Actions, Help & Profile Dropdown */}
          <div className="ml-auto hidden shrink-0 items-center gap-3 2xl:flex">
            <a
              href="https://www.linkedin.com/company/internjourneys/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#0A66C2] px-4 py-2.5 text-sm font-extrabold text-white shadow-sm transition hover:bg-[#084f96] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A66C2]"
            >
              <Linkedin className="h-4 w-4 fill-current" />
              <span>Follow us</span>
            </a>
            {/* Profile Dropdown Trigger */}
            {isLoading ? (
              <div aria-label="Loading profile" className="h-11 w-28 animate-pulse rounded-xl bg-slate-100" />
            ) : currentUser && (
              <div className="relative">
                <button
                  data-tour="profile-menu-trigger"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  aria-label={`Open ${currentUser.name} account menu`}
                  aria-expanded={userDropdownOpen}
                  aria-controls="student-account-menu"
                  className="flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-extrabold text-slate-700 transition-all duration-200 hover:border-blue-200 hover:bg-blue-50"
                >
                  <User className="h-4 w-4 text-blue-600" />
                  <span>Profile</span>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                </button>

                <div id="student-account-menu" hidden={!userDropdownOpen} className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="text-sm font-bold text-slate-900">{currentUser.name}</p>
                    <p className="text-xs text-slate-500 font-medium truncate">{currentUser.domain}</p>
                    <span className="inline-block mt-1 text-[10px] font-semibold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                      ID: {currentUser.internId}
                    </span>
                  </div>
                  <div className="py-1">
                    <Link
                      href="/dashboard/profile"
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-indigo-600"
                      onClick={() => setUserDropdownOpen(false)}
                    >
                      <User className="w-4 h-4 text-slate-400" />
                      View Profile
                    </Link>
                    <Link
                      href="/dashboard/internships"
                      data-tour="nav-my-internships"
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-indigo-600"
                      onClick={() => setUserDropdownOpen(false)}
                    >
                      <BriefcaseBusiness className="w-4 h-4 text-slate-400" />
                      My Internships
                    </Link>
                    <Link
                      href="/dashboard/feedback"
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-indigo-600"
                      onClick={() => setUserDropdownOpen(false)}
                    >
                      <MessageSquareHeart className="w-4 h-4 text-slate-400" />
                      Send Feedback
                    </Link>
                  </div>
                  <div className="border-t border-slate-100 pt-1">
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 text-left transition-colors"
                    >
                      <LogOut className="w-4 h-4 text-rose-500" />
                      Sign Out
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Mobile Hamburger Toggle */}
          <div className="ml-auto flex items-center gap-2 2xl:hidden">
            <button
              data-tour="menu-toggle"
              onClick={() => setMobileMenuOpen((isOpen) => !isOpen)}
              className="rounded-xl bg-blue-50 p-2.5 text-blue-700 transition hover:bg-blue-100 focus:outline-none"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="student-mobile-navigation"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

      </div>
    </header>

    <AnimatePresence>
      {mobileMenuOpen && (
        <>
          <motion.button
            type="button"
            aria-label="Close navigation menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0.01 : 0.2 }}
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 z-[60] cursor-default bg-slate-950/40 backdrop-blur-[2px] 2xl:hidden"
          />
          <motion.div
            id="student-mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Student navigation"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: '100%' }}
            animate={shouldReduceMotion ? { opacity: 1 } : { opacity: 1, x: 0 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, x: '100%' }}
            transition={shouldReduceMotion ? { duration: 0.01 } : { type: 'spring', damping: 28, stiffness: 280 }}
            className="fixed inset-y-0 right-0 z-[70] flex h-[100dvh] w-full max-w-xs flex-col border-l border-slate-200 bg-white shadow-2xl 2xl:hidden"
          >
            <div className="flex h-20 shrink-0 items-center justify-between border-b border-slate-100 px-6">
              <Logo href="/dashboard" subtitle={false} />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-blue-700 transition-colors hover:bg-blue-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6">
              <nav aria-label="Student navigation links" className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
                  const isCertificateItem = item.href === '/dashboard/certifications';
                  const linkClasses = isCertificateItem
                    ? 'bg-gradient-to-r from-violet-50 via-fuchsia-50 to-white text-violet-900 ring-1 ring-violet-200 shadow-[0_0_20px_rgba(139,92,246,0.2)] hover:shadow-[0_0_24px_rgba(139,92,246,0.3)]'
                    : isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-700 hover:bg-blue-50/80 hover:text-blue-700';

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      data-tour={`mobile-${item.tourId}`}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex min-h-12 items-center justify-between gap-3 rounded-xl px-3 py-3 text-sm font-bold transition-all duration-200 ${linkClasses}`}
                    >
                      <span className="flex min-w-0 items-center gap-3">
                        <Icon className={`h-4 w-4 shrink-0 ${isCertificateItem ? 'text-violet-600' : isActive ? 'text-blue-600' : 'text-slate-500'}`} />
                        <span className="truncate">{item.label}</span>
                        {isCertificateItem && (
                          <span className="shrink-0 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-2 py-0.5 text-[9px] font-black uppercase tracking-wide text-white shadow-[0_0_12px_rgba(139,92,246,0.4)]">
                            Premium
                          </span>
                        )}
                      </span>
                      <ArrowRight className={`h-4 w-4 shrink-0 ${isCertificateItem ? 'text-violet-500' : 'text-blue-400'}`} />
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-4 space-y-1 border-t border-slate-100 pt-3">
                <a
                  href="https://www.linkedin.com/company/internjourneys/"
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileMenuOpen(false)}
                  className="mb-2 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#0A66C2] px-3 py-2.5 text-sm font-extrabold text-white shadow-sm transition-colors hover:bg-[#084f96]"
                >
                  <Linkedin className="h-4 w-4 fill-current" />
                  Follow us on LinkedIn
                </a>
                <Link
                  href="/dashboard/profile"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-11 items-center justify-between rounded-xl px-3 py-2.5 text-sm font-bold text-slate-700 transition-colors hover:bg-blue-50/80 hover:text-blue-700"
                >
                  <span className="flex items-center gap-3"><User className="h-4 w-4 text-slate-500" />View Profile</span>
                  <ArrowRight className="h-4 w-4 text-blue-400" />
                </Link>
                <Link
                  href="/dashboard/internships"
                  data-tour="mobile-nav-my-internships"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex min-h-11 items-center justify-between rounded-xl px-3 py-2.5 text-sm font-bold text-slate-700 transition-colors hover:bg-blue-50/80 hover:text-blue-700"
                >
                  <span className="flex items-center gap-3"><BriefcaseBusiness className="h-4 w-4 text-slate-500" />My Internships</span>
                  <ArrowRight className="h-4 w-4 text-blue-400" />
                </Link>
              </div>
            </div>

            <footer className="shrink-0 border-t border-slate-100 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              {isLoading ? (
                <div aria-label="Loading profile" className="h-10 animate-pulse rounded-xl bg-slate-100" />
              ) : currentUser ? (
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-xs font-bold text-white">
                      {currentUser.initials}
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-slate-800">{currentUser.name}</p>
                      <p className="truncate text-[10px] text-slate-500">{currentUser.internId}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="shrink-0 rounded-lg px-3 py-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50"
                  >
                    Sign Out
                  </button>
                </div>
              ) : null}
            </footer>
          </motion.div>
        </>
      )}
    </AnimatePresence>
    </>
  );
};
