'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

type OwnerWorkspaceLayoutProps = {
  children: ReactNode;
  activeItem?: string;
};

type MenuItem = {
  label: string;
  href: string;
  icon: string;
};

const menuGroups: { title: string; items: MenuItem[] }[] = [
  {
    title: 'Manage',
    items: [
      { label: 'Analytics Overview', href: '/owner-dashboard', icon: 'chart' },
      {
        label: 'Add Equipment',
        href: '/owner-equipment?add=true',
        icon: 'add',
      },
      { label: 'My Equipment', href: '/owner-equipment', icon: 'equipment' },
      { label: 'My Rentals', href: '/owner-rentals', icon: 'rental' },
    ],
  },
  {
    title: 'Account',
    items: [{ label: 'My Profile', href: '/profile', icon: 'profile' }],
  },
];

function getInitials(name: string) {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0])
      .join('')
      .toUpperCase() || 'O'
  );
}

function MenuIcon({ name }: { name: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      {name === 'chart' && (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4 19V5m0 14h16M8 15v-4m4 4V7m4 8v-6"
        />
      )}
      {name === 'add' && <path strokeLinecap="round" d="M12 5v14M5 12h14" />}
      {name === 'equipment' && (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="m4 8 8-4 8 4-8 4-8-4Zm0 0v8l8 4 8-4V8m-8 4v8"
        />
      )}
      {name === 'rental' && (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M7 3h10v18H7zM9 7h6m-6 4h6m-6 4h4"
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

export default function OwnerWorkspaceLayout({
  children,
  activeItem,
}: OwnerWorkspaceLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [ownerName, setOwnerName] = useState('Equipment Owner');
  const [isAuthorized, setIsAuthorized] = useState(false);

  useEffect(() => {
    function verifyOwnerAndSync() {
      try {
        const token = localStorage.getItem('geargridToken');
        const savedUser = localStorage.getItem('geargridUser');
        const user = savedUser
          ? (JSON.parse(savedUser) as { name?: string; role?: string })
          : null;

        if (!token || !user) {
          router.replace('/login');
          return;
        }

        if (user.role?.toLowerCase() !== 'owner') {
          router.replace(
            user.role?.toLowerCase() === 'admin' ? '/admin' : '/my-rentals',
          );
          return;
        }

        setOwnerName(user.name || 'Equipment Owner');
        setIsAuthorized(true);
      } catch {
        router.replace('/login');
      }
    }

    verifyOwnerAndSync();
    window.addEventListener('geargrid-profile-updated', verifyOwnerAndSync);
    return () => {
      window.removeEventListener(
        'geargrid-profile-updated',
        verifyOwnerAndSync,
      );
    };
  }, [pathname, router]);

  if (!isAuthorized) {
    return (
      <main className="min-h-[70vh] bg-[#0b1020] px-4 py-8 text-white">
        <div className="mx-auto max-w-[1536px] text-sm text-[#a0aec4]">
          Checking workspace access...
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[70vh] bg-[#0b1020] px-4 py-8 text-white sm:px-6 sm:py-10 lg:px-8">
      <section className="mx-auto grid max-w-[1536px] items-start gap-6 lg:grid-cols-[290px_minmax(0,1fr)]">
        <aside className="relative h-fit overflow-hidden rounded-3xl border border-[#253149] bg-[linear-gradient(160deg,#131f36_0%,#0d1527_100%)] p-4 shadow-[0_24px_70px_-40px_rgba(0,0,0,0.85)] sm:p-5 lg:sticky lg:top-28">
          <div className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full bg-[#ffad00]/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -right-16 h-48 w-48 rounded-full bg-sky-400/5 blur-3xl" />

          <div className="relative overflow-hidden rounded-2xl border border-[#2a3852] bg-[#0d1628]/80 p-4 backdrop-blur sm:p-5">
            <div className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-[#ffad00]/15 blur-2xl" />

            <div className="flex items-center justify-between">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#ffbd3f]">
                GearGrid
              </p>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Owner
              </span>
            </div>

            <div className="relative mt-5 flex min-w-0 items-center gap-3">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#ffc83d] to-[#ff9500] text-xl font-bold text-[#101522] shadow-lg shadow-[#ffad00]/20 ring-2 ring-[#ffad00]/20 ring-offset-2 ring-offset-[#0d1628]">
                {getInitials(ownerName)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-white">
                  {ownerName}
                </p>
                <p className="mt-1 text-sm text-[#9aa9c0]">Owner Workspace</p>
              </div>
            </div>
          </div>

          <div className="relative mt-6 space-y-5">
            {menuGroups.map(group => (
              <div key={group.title}>
                <p className="mb-2 flex items-center gap-3 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#74839d]">
                  {group.title}
                  <span className="h-px flex-1 bg-[#222f48]" />
                </p>

                <nav
                  aria-label={`Owner ${group.title}`}
                  className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1"
                >
                  {group.items.map(item => {
                    const isAddEquipmentLink = item.href.includes('add=true');
                    const isMyEquipmentLink = item.href === '/owner-equipment';
                    const isActive = activeItem
                      ? item.label === activeItem
                      : !isAddEquipmentLink && pathname === item.href;

                    return (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={() => {
                          if (isMyEquipmentLink) {
                            window.dispatchEvent(
                              new Event('geargrid-open-equipment-list'),
                            );
                          }
                        }}
                        aria-current={isActive ? 'page' : undefined}
                        className={`group relative flex min-h-12 items-center gap-3 rounded-xl border px-2.5 py-2 text-left text-[13px] font-medium transition duration-200 sm:text-sm ${
                          isActive
                            ? 'border-[#ffad00]/40 bg-gradient-to-r from-[#ffad00]/20 to-[#ffad00]/5 text-white shadow-[0_8px_24px_-12px_rgba(255,173,0,0.5)]'
                            : 'border-transparent text-[#c7cfdd] hover:border-[#2a3852] hover:bg-[#162239] hover:text-white lg:hover:translate-x-1'
                        }`}
                      >
                        {isActive && (
                          <span className="absolute -left-1 top-1/2 hidden h-6 w-1 -translate-y-1/2 rounded-full bg-[#ffad00] shadow-[0_0_12px_rgba(255,173,0,0.8)] lg:block" />
                        )}

                        <span
                          className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg transition ${
                            isActive
                              ? 'bg-[#ffad00] text-[#111827] shadow-md shadow-[#ffad00]/30'
                              : 'bg-[#1a2740] text-[#9aa9c0] group-hover:bg-[#22314d] group-hover:text-[#ffad00]'
                          }`}
                        >
                          <MenuIcon name={item.icon} />
                        </span>

                        <span className="flex-1 leading-4">{item.label}</span>

                        <svg
                          viewBox="0 0 24 24"
                          className={`hidden h-4 w-4 shrink-0 transition lg:block ${
                            isActive
                              ? 'text-[#ffad00]'
                              : 'text-transparent group-hover:text-[#74839d]'
                          }`}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          aria-hidden="true"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="m9 6 6 6-6 6"
                          />
                        </svg>
                      </Link>
                    );
                  })}
                </nav>
              </div>
            ))}
          </div>
        </aside>

        <div className="min-w-0">{children}</div>
      </section>
    </main>
  );
}
