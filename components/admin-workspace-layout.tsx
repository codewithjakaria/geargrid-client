'use client';

import { useEffect, useState, type ReactNode } from 'react';

type AdminSection =
  | 'Platform Analytics'
  | 'All Users'
  | 'All Equipment'
  | 'All Rentals'
  | 'My Profile';

type AdminWorkspaceLayoutProps = {
  activeSection: AdminSection;
  onSectionChange: (section: AdminSection) => void;
  children: ReactNode;
};

const sections: { title: AdminSection; icon: string }[] = [
  { title: 'Platform Analytics', icon: 'chart' },
  { title: 'All Users', icon: 'users' },
  { title: 'All Equipment', icon: 'equipment' },
  { title: 'All Rentals', icon: 'rentals' },
  { title: 'My Profile', icon: 'profile' },
];

function getInitials(name: string) {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0])
      .join('')
      .toUpperCase() || 'A'
  );
}

function SectionIcon({ name }: { name: string }) {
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
      {name === 'users' && (
        <>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"
          />
          <circle cx="10" cy="7" r="4" />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"
          />
        </>
      )}
      {name === 'equipment' && (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="m4 8 8-4 8 4-8 4-8-4Zm0 0v8l8 4 8-4V8m-8 4v8"
        />
      )}
      {name === 'rentals' && (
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

export default function AdminWorkspaceLayout({
  activeSection,
  onSectionChange,
  children,
}: AdminWorkspaceLayoutProps) {
  const [adminName, setAdminName] = useState('GearGrid Admin');

  useEffect(() => {
    function updateAdminName() {
      try {
        const savedUser = localStorage.getItem('geargridUser');
        const user = savedUser
          ? (JSON.parse(savedUser) as { name?: string })
          : null;
        setAdminName(user?.name || 'GearGrid Admin');
      } catch {
        setAdminName('GearGrid Admin');
      }
    }

    updateAdminName();
    window.addEventListener('geargrid-profile-updated', updateAdminName);
    return () =>
      window.removeEventListener('geargrid-profile-updated', updateAdminName);
  }, []);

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
                Admin
              </span>
            </div>

            <div className="relative mt-5 flex min-w-0 items-center gap-3">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#ffc83d] to-[#ff9500] text-xl font-bold text-[#101522] shadow-lg shadow-[#ffad00]/20 ring-2 ring-[#ffad00]/20 ring-offset-2 ring-offset-[#0d1628]">
                {getInitials(adminName)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-base font-semibold text-white">
                  {adminName}
                </p>
                <p className="mt-1 text-sm text-[#9aa9c0]">Admin Workspace</p>
              </div>
            </div>
          </div>

          <div className="relative mt-6 space-y-5">
            <div>
              <p className="mb-2 flex items-center gap-3 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#74839d]">
                Management
                <span className="h-px flex-1 bg-[#222f48]" />
              </p>

              <nav
                aria-label="Admin workspace"
                className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1"
              >
                {sections.map(section => {
                  const isActive = activeSection === section.title;
                  return (
                    <button
                      key={section.title}
                      type="button"
                      aria-current={isActive ? 'page' : undefined}
                      onClick={() => onSectionChange(section.title)}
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
                        <SectionIcon name={section.icon} />
                      </span>

                      <span className="flex-1 leading-4">{section.title}</span>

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
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>
        </aside>

        <div className="min-w-0">{children}</div>
      </section>
    </main>
  );
}

export type { AdminSection };
