'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Award,
  CreditCard,
  User,
  IdCard,
  HelpCircle,
  BriefcaseBusiness,
  Users,
  Linkedin,
  ChevronDown,
  Menu,
  X,
  LogOut,
} from 'lucide-react';
import { Logo } from '@/components/common/Logo';
import { useAuth } from '@/lib/authContext';

export const DashboardNavbar: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { user: authUser, logout, isLoading } = useAuth();
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentUser = authUser;

  const navItems = [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { label: 'Share with Friends', href: '/dashboard/share', icon: Users },
    { label: 'Certificate', href: '/dashboard/certifications', icon: Award },
    { label: 'Payments', href: '/dashboard/payments', icon: CreditCard },
    { label: 'Help', href: '/help', icon: HelpCircle },
    { label: 'ID Card', href: '/dashboard/id-card', icon: IdCard },
  ];

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="mx-auto max-w-none px-[3vw]">
        <div className="flex h-20 items-center gap-6 xl:gap-8">
          
          {/* Left: Brand Logo */}
          <div className="flex-shrink-0 flex items-center gap-6">
            <Logo href="/dashboard" />
          </div>

          {/* Center: Top Navigation Links (Desktop) */}
          <nav className="hidden flex-1 items-center justify-center gap-1.5 2xl:flex">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
              const isCertificateItem = item.href === '/dashboard/certifications';
              
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex min-h-11 items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-extrabold transition-all duration-200 ${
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
                      className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-indigo-600"
                      onClick={() => setUserDropdownOpen(false)}
                    >
                      <BriefcaseBusiness className="w-4 h-4 text-slate-400" />
                      My Internships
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
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-xl bg-blue-50 p-2.5 text-blue-700 transition hover:bg-blue-100 focus:outline-none"
              aria-label="Toggle Navigation"
              aria-expanded={mobileMenuOpen}
              aria-controls="student-mobile-navigation"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        <div id="student-mobile-navigation" hidden={!mobileMenuOpen} className="border-t border-slate-200/80 py-4 space-y-2 animate-in slide-in-from-top duration-200 2xl:hidden">
            <div className="grid grid-cols-2 gap-2 mb-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = item.href === '/dashboard'
                  ? pathname === item.href
                  : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex min-h-12 items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-extrabold transition-colors ${
                      isActive ? 'bg-blue-50 text-blue-700' : 'bg-slate-50 text-slate-600'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
            <div className="grid grid-cols-2 gap-2 px-0.5">
              <a
                href="https://www.linkedin.com/company/internjourneys/"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileMenuOpen(false)}
                className="col-span-2 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#0A66C2] px-3 py-2.5 text-sm font-extrabold text-white transition-colors hover:bg-[#084f96]"
              >
                <Linkedin className="h-4 w-4 fill-current" />
                Follow us on LinkedIn
              </a>
              <Link
                href="/dashboard/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-11 items-center rounded-xl bg-slate-50 px-3 py-2.5 text-xs font-extrabold text-slate-600 transition-colors hover:bg-blue-50 hover:text-blue-700"
              >
                View Profile
              </Link>
              <Link
                href="/dashboard/internships"
                onClick={() => setMobileMenuOpen(false)}
                className="flex min-h-11 items-center rounded-xl bg-slate-50 px-3 py-2.5 text-xs font-extrabold text-slate-600 transition-colors hover:bg-blue-50 hover:text-blue-700"
              >
                My Internships
              </Link>
            </div>
            {isLoading ? (
              <div aria-label="Loading profile" className="mx-2 h-10 animate-pulse rounded-xl bg-slate-100" />
            ) : currentUser && (
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between px-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-xs">
                    {currentUser.initials}
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-800">{currentUser.name}</div>
                    <div className="text-[10px] text-slate-500">{currentUser.internId}</div>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="text-xs font-semibold text-rose-600 px-3 py-1.5 rounded-lg hover:bg-rose-50"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>
      </div>
    </header>
  );
};
