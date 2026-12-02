'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

type OwnerWorkspaceLayoutProps = {
  children: ReactNode;
  activeItem?: string;
};

const menuItems = [
  { label: 'Analytics Overview', href: '/owner-dashboard', icon: 'chart' },
  { label: 'Add Equipment', href: '/owner-equipment?add=true', icon: 'add' },
  { label: 'My Equipment', href: '/owner-equipment', icon: 'equipment' },
  { label: 'My Rentals', href: '/owner-rentals', icon: 'rental' },
  { label: 'My Profile', href: '/profile', icon: 'profile' },
];

function getInitials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase() || 'O';
}

function MenuIcon({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      {name === 'chart' && <path strokeLinecap="round" strokeLinejoin="round" d="M4 19V5m0 14h16M8 15v-4m4 4V7m4 8v-6" />}
      {name === 'add' && <path strokeLinecap="round" d="M12 5v14M5 12h14" />}
      {name === 'equipment' && <path strokeLinecap="round" strokeLinejoin="round" d="m4 8 8-4 8 4-8 4-8-4Zm0 0v8l8 4 8-4V8m-8 4v8" />}
      {name === 'rental' && <path strokeLinecap="round" strokeLinejoin="round" d="M7 3h10v18H7zM9 7h6m-6 4h6m-6 4h4" />}
      {name === 'profile' && <path strokeLinecap="round" strokeLinejoin="round" d="M20 21a8 8 0 0 0-16 0m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />}
    </svg>
  );
}

export default function OwnerWorkspaceLayout({ children, activeItem }: OwnerWorkspaceLayoutProps) {
  const pathname = usePathname();
  const [ownerName, setOwnerName] = useState('Equipment Owner');

  useEffect(() => {
    function updateOwnerName() {
      try {
        const savedUser = localStorage.getItem('geargridUser');
        const user = savedUser ? JSON.parse(savedUser) as { name?: string } : null;
        setOwnerName(user?.name || 'Equipment Owner');
      } catch {
        setOwnerName('Equipment Owner');
      }
    }

    updateOwnerName();
    window.addEventListener('geargrid-profile-updated', updateOwnerName);
    return () => {
      window.removeEventListener('geargrid-profile-updated', updateOwnerName);
    };
  }, [pathname]);

  return (
    <main className="min-h-[70vh] bg-[#0b1020] px-4 py-8 text-white sm:px-6 sm:py-10 lg:px-8">
      <section className="mx-auto grid max-w-[1536px] items-start gap-6 lg:grid-cols-[290px_minmax(0,1fr)]">
        <aside className="h-fit rounded-3xl border border-[#253149] bg-[linear-gradient(145deg,#121d32_0%,#0e1729_100%)] p-4 shadow-[0_24px_70px_-40px_rgba(0,0,0,0.85)] sm:p-5 lg:sticky lg:top-28">
          <div className="relative overflow-hidden rounded-2xl border border-[#2a3852] bg-[#0d1628] p-4 sm:p-5">
            <div className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-[#ffad00]/10 blur-2xl" />
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#ffbd3f]">GearGrid</p>
            <div className="mt-4 flex min-w-0 items-center gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#ffad00] text-lg font-bold text-[#101522] shadow-lg shadow-[#ffad00]/10">
                {getInitials(ownerName)}
              </span>
              <div className="min-w-0">
                <p className="truncate font-semibold text-white">{ownerName}</p>
                <p className="mt-1 text-sm text-[#9aa9c0]">Owner Workspace</p>
              </div>
            </div>
          </div>

          <p className="mb-2 mt-5 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#74839d]">Workspace</p>
          <nav aria-label="Owner workspace" className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1">
            {menuItems.map((item) => {
              const isAddEquipmentLink = item.href.includes('add=true');
              const isActive = activeItem
                ? item.label === activeItem
                : !isAddEquipmentLink && pathname === item.href;

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-11 items-center gap-2.5 rounded-xl px-3 py-3 text-left text-[13px] font-medium transition duration-200 sm:px-4 sm:text-sm ${
                    isActive
                      ? 'bg-[#ffad00] text-[#111827] shadow-lg shadow-[#ffad00]/10'
                      : 'text-[#c7cfdd] hover:bg-[#1a2740] hover:text-white'
                  }`}
                >
                  <MenuIcon name={item.icon} />
                  <span className="leading-4">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <div className="min-w-0">{children}</div>
      </section>
    </main>
  );
}
