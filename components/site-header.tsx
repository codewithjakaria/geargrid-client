'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

type RoleType = 'customer' | 'owner' | 'admin';
type ThemeMode = 'dark' | 'light';

type NavItem = {
  id: string;
  label: string;
  href: string;
};

const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', href: '/#home' },
  { id: 'equipment', label: 'All Equipment', href: '/#equipment' },
  { id: 'how-it-works', label: 'How It Works', href: '/#how-it-works' },
  { id: 'about', label: 'About Us', href: '/#about' },
  { id: 'contact', label: 'Contact Us', href: '/#contact' },
];

function getDashboardHref(role: RoleType) {
  if (role === 'admin') return '/admin-dashboard';
  if (role === 'owner') return '/owner-dashboard';
  return '/my-rentals';
}

function isDashboardActive(pathname: string, role: RoleType) {
  if (role === 'admin') return pathname.startsWith('/admin-dashboard');
  if (role === 'owner') {
    return (
      pathname.startsWith('/owner-dashboard') ||
      pathname.startsWith('/owner-equipment') ||
      pathname.startsWith('/owner-rentals')
    );
  }
  return (
    pathname.startsWith('/my-rentals') ||
    pathname.startsWith('/favorites') ||
    pathname.startsWith('/profile')
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [role, setRole] = useState<RoleType>('customer');
  const [activeTab, setActiveTab] = useState<string>('home');
  const [theme, setTheme] = useState<ThemeMode>('dark');

  useEffect(() => {
    const savedTheme = localStorage.getItem('geargridTheme');
    const initialTheme: ThemeMode = savedTheme === 'light' ? 'light' : 'dark';
    setTheme(initialTheme);
    document.documentElement.dataset.theme = initialTheme;
    document.documentElement.classList.toggle('dark', initialTheme === 'dark');
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('geargridToken');
    const savedUser = localStorage.getItem('geargridUser');

    if (!token) {
      setIsLoggedIn(false);
      setRole('customer');
      return;
    }

    setIsLoggedIn(true);

    if (!savedUser) {
      setRole('customer');
      return;
    }

    try {
      const user = JSON.parse(savedUser) as { role?: string };
      const normalized = (user.role || 'customer').toLowerCase();
      if (normalized === 'admin' || normalized === 'owner') {
        setRole(normalized);
      } else {
        setRole('customer');
      }
    } catch {
      setRole('customer');
    }
  }, [pathname]);

  useEffect(() => {
    if (pathname === '/') {
      const hash = window.location.hash.replace('#', '');
      setActiveTab(
        hash && NAV_ITEMS.some(item => item.id === hash) ? hash : 'home',
      );
    } else if (pathname.startsWith('/equipment')) {
      setActiveTab('equipment');
    } else {
      setActiveTab('');
    }
  }, [pathname]);

  function handleToggleTheme() {
    const nextTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('geargridTheme', nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    document.documentElement.classList.toggle('dark', nextTheme === 'dark');
  }

  async function handleLogout() {
    const apiUrl = (
      process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
    ).replace(/\/$/, '');

    try {
      await fetch(`${apiUrl}/auth/sign-out`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch {
      // Clear local session even if server is offline.
    }

    localStorage.removeItem('geargridToken');
    localStorage.removeItem('geargridUser');
    setIsLoggedIn(false);
    setRole('customer');
    window.location.assign('/');
  }

  const dashboardHref = getDashboardHref(role);
  const dashboardActive = isDashboardActive(pathname, role);
  const isLight = theme === 'light';

  return (
    <header
      className={`sticky top-0 z-50 border-b backdrop-blur transition-colors ${
        isLight
          ? 'border-slate-200 bg-white/95 text-slate-900'
          : 'border-[#192234] bg-[#070c17]/95 text-white'
      }`}
    >
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-10">
        {/* Brand Logo */}
        <Link
          href="/"
          onClick={() => setActiveTab('home')}
          className="flex shrink-0 items-center gap-2.5"
          aria-label="GearGrid home"
        >
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-[#ff9d00] text-[#070c17] shadow-sm shadow-[#ff9d00]/25">
            <svg
              viewBox="0 0 32 32"
              className="h-5 w-5"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M5 5h12v5H10v7H5zM13 13h14v14H13zM20 5h7v7h-5V10h-2z" />
            </svg>
          </span>
          <span
            className={`text-lg font-bold tracking-tight ${
              isLight ? 'text-slate-900' : 'text-white'
            }`}
          >
            GearGrid
          </span>
        </Link>

        {/* Center Nav Tabs (Selected vs Hover) */}
        <nav
          aria-label="Main navigation"
          className={`hidden items-center gap-1 rounded-xl border p-1 md:flex ${
            isLight
              ? 'border-slate-200 bg-slate-100/90'
              : 'border-[#1a2438] bg-[#0b1221]'
          }`}
        >
          {NAV_ITEMS.map(item => {
            const isSelected = activeTab === item.id;

            return (
              <Link
                key={item.id}
                href={item.href}
                data-active={isSelected ? 'true' : 'false'}
                onClick={() => setActiveTab(item.id)}
                className={`rounded-lg px-3.5 py-1.5 text-sm transition-all ${
                  isSelected
                    ? isLight
                      ? '!bg-[#0f172a] font-semibold !text-white shadow-xs'
                      : '!bg-[#ffad00] font-semibold !text-[#070c17] shadow-xs'
                    : isLight
                      ? 'font-medium text-slate-600 hover:bg-white hover:text-slate-900'
                      : 'font-medium text-[#9aa8be] hover:bg-[#131e35] hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions + Theme Toggle */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={handleToggleTheme}
            aria-label={
              isLight ? 'Switch to dark theme' : 'Switch to light theme'
            }
            title={isLight ? 'Dark mode' : 'Light mode'}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition ${
              isLight
                ? 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200'
                : 'border-[#233049] bg-[#0d1526] text-[#ffad00] hover:border-[#ffad00]/50 hover:bg-[#142038]'
            }`}
          >
            {isLight ? (
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79Z"
                />
              </svg>
            ) : (
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="4" />
                <path
                  strokeLinecap="round"
                  d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41"
                />
              </svg>
            )}
          </button>

          {isLoggedIn ? (
            <>
              <Link
                href={dashboardHref}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                  dashboardActive
                    ? 'bg-[#ffad00] text-[#070c17] ring-2 ring-[#ffad00]/40'
                    : 'bg-[#ff9d00] text-[#070c17] hover:bg-[#ffb52e]'
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="7" height="7" rx="1.5" />
                  <rect x="14" y="3" width="7" height="7" rx="1.5" />
                  <rect x="3" y="14" width="7" height="7" rx="1.5" />
                  <rect x="14" y="14" width="7" height="7" rx="1.5" />
                </svg>
                <span>Dashboard</span>
              </Link>

              <button
                type="button"
                onClick={() => void handleLogout()}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-medium transition sm:text-sm ${
                  isLight
                    ? 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200'
                    : 'border-[#233049] bg-[#0d1526] text-[#cbd5e1] hover:border-[#364869] hover:text-white'
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  className="h-4 w-4 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5m5 5H3"
                  />
                </svg>
                <span>Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/register"
                className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition sm:text-sm ${
                  isLight
                    ? 'border-slate-200 bg-slate-100 text-slate-700 hover:bg-slate-200'
                    : 'border-[#233049] bg-[#0d1526] text-[#cbd5e1] hover:border-[#364869] hover:text-white'
                }`}
              >
                Register
              </Link>
              <Link
                href="/login"
                className="rounded-lg bg-[#ff9d00] px-4 py-2 text-xs font-semibold text-[#070c17] shadow-sm shadow-[#ff9d00]/20 transition hover:bg-[#ffb52e] sm:text-sm"
              >
                Login
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Mobile Nav Tabs */}
      <nav
        aria-label="Mobile navigation"
        className={`flex items-center gap-2 overflow-x-auto border-t px-4 py-2 text-xs font-medium md:hidden ${
          isLight
            ? 'border-slate-200 bg-slate-50 text-slate-600'
            : 'border-[#141c2c] bg-[#060a13] text-[#9aa8be]'
        }`}
      >
        {NAV_ITEMS.map(item => {
          const isSelected = activeTab === item.id;
          return (
            <Link
              key={item.id}
              href={item.href}
              data-active={isSelected ? 'true' : 'false'}
              onClick={() => setActiveTab(item.id)}
              className={`shrink-0 rounded-lg px-3 py-1.5 transition ${
                isSelected
                  ? '!bg-[#ffad00] font-semibold !text-[#070c17]'
                  : isLight
                    ? 'hover:bg-slate-200/70 hover:text-slate-900'
                    : 'hover:bg-[#131e35] hover:text-white'
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
