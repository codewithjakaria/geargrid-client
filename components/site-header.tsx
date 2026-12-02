'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export function SiteHeader() {
  const pathname = usePathname();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isCustomer, setIsCustomer] = useState(false);
  const [isOwner, setIsOwner] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('geargridToken');
    const savedUser = localStorage.getItem('geargridUser');

    setIsLoggedIn(Boolean(token));

    if (!token) {
      setIsCustomer(false);
      setIsOwner(false);
      setIsAdmin(false);
      return;
    }

    if (!savedUser) {
      // Google login saves the JWT first; Google accounts use the customer role.
      setIsCustomer(true);
      setIsOwner(false);
      setIsAdmin(false);
      return;
    }

    try {
      const user = JSON.parse(savedUser) as { role?: string };
      setIsCustomer(!user.role || user.role.toLowerCase() === 'customer');
      setIsOwner(user.role?.toLowerCase() === 'owner');
      setIsAdmin(user.role?.toLowerCase() === 'admin');
    } catch {
      setIsCustomer(false);
      setIsOwner(false);
      setIsAdmin(false);
    }
  }, [pathname]);

  async function handleLogout() {
    const apiUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

    try {
      await fetch(`${apiUrl}/auth/sign-out`, {
        method: 'POST',
        credentials: 'include',
      });
    } catch {
      // Clear the local login either way, even if the server is offline.
    }

    localStorage.removeItem('geargridToken');
    localStorage.removeItem('geargridUser');
    setIsLoggedIn(false);
    setIsCustomer(false);
    setIsOwner(false);
    setIsAdmin(false);
    window.location.assign('/');
  }

  return (
    <header className="sticky top-0 z-50 border-b border-[#20283a] bg-[#0b1020] text-white">
      <div className="mx-auto flex max-w-[1536px] flex-wrap items-center justify-between gap-x-8 gap-y-4 px-5 py-4 lg:px-16">
        <Link href="/" className="flex items-center gap-3" aria-label="GearGrid home">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-[#ff9d00] text-[#0b1020]">
            <svg viewBox="0 0 32 32" className="h-7 w-7" fill="currentColor" aria-hidden="true">
              <path d="M5 5h12v5H10v7H5zM13 13h14v14H13zM20 5h7v7h-5V10h-2z" />
            </svg>
          </span>
          <span className="text-2xl font-bold tracking-tight">GearGrid</span>
        </Link>

        <nav className="order-3 flex w-full items-center justify-center gap-6 overflow-x-auto whitespace-nowrap text-sm text-[#c7cfdd] md:order-none md:w-auto md:gap-7 lg:text-base">
          <Link href="/#home" className="border-b-2 border-[#ff9d00] py-2 text-[#ffb000]">
            Home
          </Link>
          <Link href="/#equipment" className="transition-colors hover:text-[#ffb000]">
            All Equipment
          </Link>
          <Link href="/#how-it-works" className="transition-colors hover:text-[#ffb000]">
            How It Works
          </Link>
          <Link href="/#about" className="transition-colors hover:text-[#ffb000]">
            About Us
          </Link>
          <Link href="/#contact" className="transition-colors hover:text-[#ffb000]">
            Contact Us
          </Link>
          {isAdmin && (
            <Link
              href="/admin-dashboard"
              className={pathname.startsWith('/admin-dashboard') ? 'border-b-2 border-[#ff9d00] py-2 text-[#ffb000]' : 'transition-colors hover:text-[#ffb000]'}
            >
              Admin Dashboard
            </Link>
          )}
        </nav>

        <div className="ml-auto flex items-center gap-4 md:ml-0 md:gap-6">
          <span className="grid h-12 w-12 place-items-center rounded-xl border border-[#20283a] text-[#d6deea]" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8">
              <circle cx="12" cy="12" r="4" />
              <path strokeLinecap="round" d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
            </svg>
          </span>
          {isLoggedIn ? (
            <>
              {isCustomer && (
                <Link href="/my-rentals" className="text-sm text-[#d6deea] hover:text-[#ffb000] lg:text-base">
                  My Rentals
                </Link>
              )}
              {isOwner && (
                <>
                  <Link href="/owner-dashboard" className="text-sm text-[#d6deea] hover:text-[#ffb000] lg:text-base">
                    Owner Dashboard
                  </Link>
                  <Link href="/owner-rentals" className="text-sm text-[#d6deea] hover:text-[#ffb000] lg:text-base">
                    Rental Requests
                  </Link>
                </>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-xl bg-[#ff9d00] px-5 py-3 text-sm font-semibold text-[#111827] hover:bg-[#ffb52e] lg:text-base"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link href="/register" className="text-sm text-[#d6deea] hover:text-[#ffb000] lg:text-base">
                Register
              </Link>
              <Link href="/login" className="rounded-xl bg-[#ff9d00] px-5 py-3 text-sm font-semibold text-[#111827] hover:bg-[#ffb52e] lg:text-base">
                Login
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
