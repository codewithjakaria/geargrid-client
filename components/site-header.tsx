'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

type RoleType = 'customer' | 'owner' | 'admin';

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
  const isHomePage = pathname === '/';

  return (
    <header className="sticky top-0 z-50 border-b border-[#192234] bg-[#070c17]/95 text-white backdrop-blur">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-10">
        {/* Brand Logo */}
        <Link
          href="/"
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
          <span className="text-lg font-bold tracking-tight text-white">
            GearGrid
          </span>
        </Link>

        {/* Center Nav Links */}
        <nav
          aria-label="Main navigation"
          className="hidden items-center gap-7 text-sm font-medium text-[#9aa8be] md:flex"
        >
          <Link
            href="/#home"
            className={`border-b-2 py-1 transition-colors ${
              isHomePage
                ? 'border-[#ff9d00] text-[#ffad00]'
                : 'border-transparent hover:text-white'
            }`}
          >
            Home
          </Link>
          <Link
            href="/#equipment"
            className="border-b-2 border-transparent py-1 transition-colors hover:text-white"
          >
            All Equipment
          </Link>
          <Link
            href="/#how-it-works"
            className="border-b-2 border-transparent py-1 transition-colors hover:text-white"
          >
            How It Works
          </Link>
          <Link
            href="/#about"
            className="border-b-2 border-transparent py-1 transition-colors hover:text-white"
          >
            About Us
          </Link>
          <Link
            href="/#contact"
            className="border-b-2 border-transparent py-1 transition-colors hover:text-white"
          >
            Contact Us
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-2.5 sm:gap-3">
          {isLoggedIn ? (
            <>
              <Link
                href={dashboardHref}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                  dashboardActive
                    ? 'bg-[#ffad00] text-[#070c17] ring-2 ring-[#ffad00]/35'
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
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#233049] bg-[#0d1526] px-3.5 py-2 text-xs font-medium text-[#cbd5e1] transition hover:border-[#364869] hover:text-white sm:text-sm"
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
                className="rounded-lg px-3.5 py-2 text-xs font-medium text-[#cbd5e1] transition hover:text-white sm:text-sm"
              >
                Register
              </Link>
              <Link
                href="/login"
                className="rounded-lg bg-[#ff9d00] px-4 py-2 text-xs font-semibold text-[#070c17] transition hover:bg-[#ffb52e] sm:text-sm"
              >
                Login
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Mobile Nav Links */}
      <nav
        aria-label="Mobile navigation"
        className="flex items-center gap-5 overflow-x-auto border-t border-[#141c2c] px-4 py-2.5 text-xs font-medium text-[#9aa8be] md:hidden"
      >
        <Link href="/#home" className="shrink-0 hover:text-[#ffad00]">
          Home
        </Link>
        <Link href="/#equipment" className="shrink-0 hover:text-[#ffad00]">
          All Equipment
        </Link>
        <Link href="/#how-it-works" className="shrink-0 hover:text-[#ffad00]">
          How It Works
        </Link>
        <Link href="/#about" className="shrink-0 hover:text-[#ffad00]">
          About Us
        </Link>
        <Link href="/#contact" className="shrink-0 hover:text-[#ffad00]">
          Contact Us
        </Link>
      </nav>
    </header>
  );
}
