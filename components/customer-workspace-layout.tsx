'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

type CustomerWorkspaceLayoutProps = {
  children: ReactNode;
  activeItem?: 'My Rentals' | 'Favorites' | 'My Profile';
};

const menuItems = [
  { label: 'My Rentals', href: '/my-rentals', icon: 'rentals' },
  { label: 'Favorites', href: '/favorites', icon: 'heart' },
  { label: 'My Profile', href: '/profile', icon: 'profile' },
] as const;

function getInitials(name: string) {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0])
      .join('')
      .toUpperCase() || 'C'
  );
}

function MenuIcon({ name }: { name: 'rentals' | 'heart' | 'profile' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      aria-hidden="true"
    >
      {name === 'rentals' && (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M7 3h10v18H7zM9 7h6m-6 4h6m-6 4h4"
        />
      )}
      {name === 'heart' && (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 20.5s-7-4.6-9-8.8C1.4 8.3 3.7 5 7.2 5c2 0 3.6 1 4.8 2.5C13.2 6 14.8 5 16.8 5c3.5 0 5.8 3.3 4.2 6.7-2 4.2-9 8.8-9 8.8Z"
        />
      )}
      {name === 'profile' && (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M20 21a8 8 0 0 0-16 0m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"
        />
      )}
    </svg>
  );
}

export default function CustomerWorkspaceLayout({
  children,
  activeItem,
}: CustomerWorkspaceLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [userName, setUserName] = useState('Customer');

  useEffect(() => {
    function loadUser() {
      try {
        const token = localStorage.getItem('geargridToken');
        const saved = localStorage.getItem('geargridUser');
        const parsed = saved ? (JSON.parse(saved) as { name?: string }) : null;

        if (!token || !parsed) {
          router.replace('/login');
          return;
        }

        setUserName(parsed.name || 'Customer');
      } catch {
        router.replace('/login');
      }
    }

    loadUser();
    window.addEventListener('geargrid-profile-updated', loadUser);
    return () => {
      window.removeEventListener('geargrid-profile-updated', loadUser);
    };
  }, [pathname, router]);

  return (
    <main className="min-h-[80vh] bg-[#060b16] px-4 py-8 text-white sm:px-6 lg:px-10">
      <div className="mx-auto grid max-w-[1440px] items-start gap-6 lg:grid-cols-[270px_minmax(0,1fr)]">
        <aside className="rounded-2xl border border-[#1a2438] bg-[#0b1221] p-5 lg:sticky lg:top-24">
          <div className="flex items-center gap-3.5 border-b border-[#1a2438] pb-5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#ffad00] text-base font-bold text-[#101522]">
              {getInitials(userName)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {userName}
              </p>
              <p className="mt-0.5 text-xs text-[#7c8ba4]">
                Customer Workspace
              </p>
            </div>
          </div>

          <nav aria-label="Customer Workspace" className="mt-4 space-y-1.5">
            {menuItems.map(item => {
              const isActive = activeItem
                ? item.label === activeItem
                : pathname === item.href;

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#ffad00] font-semibold text-[#101522] shadow-md shadow-[#ffad00]/15'
                      : 'text-[#9aa9c0] hover:bg-[#131d33] hover:text-white'
                  }`}
                >
                  <MenuIcon name={item.icon} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <div className="min-w-0">{children}</div>
      </div>
    </main>
  );
}
