'use client';

import { useEffect, useState, type ReactNode } from 'react';

type AdminSection = 'Platform Analytics' | 'All Users' | 'All Equipment' | 'All Rentals' | 'My Profile';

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
  return name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'A';
}

function SectionIcon({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      {name === 'chart' && <path strokeLinecap="round" strokeLinejoin="round" d="M4 19V5m0 14h16M8 15v-4m4 4V7m4 8v-6" />}
      {name === 'users' && <><path strokeLinecap="round" strokeLinejoin="round" d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path strokeLinecap="round" strokeLinejoin="round" d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>}
      {name === 'equipment' && <path strokeLinecap="round" strokeLinejoin="round" d="m4 8 8-4 8 4-8 4-8-4Zm0 0v8l8 4 8-4V8m-8 4v8" />}
      {name === 'rentals' && <path strokeLinecap="round" strokeLinejoin="round" d="M7 3h10v18H7zM9 7h6m-6 4h6m-6 4h4" />}
      {name === 'profile' && <path strokeLinecap="round" strokeLinejoin="round" d="M20 21a8 8 0 0 0-16 0m8-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />}
    </svg>
  );
}

export default function AdminWorkspaceLayout({ activeSection, onSectionChange, children }: AdminWorkspaceLayoutProps) {
  const [adminName, setAdminName] = useState('GearGrid Admin');

  useEffect(() => {
    function updateAdminName() {
      try {
        const savedUser = localStorage.getItem('geargridUser');
        const user = savedUser ? JSON.parse(savedUser) as { name?: string } : null;
        setAdminName(user?.name || 'GearGrid Admin');
      } catch {
        setAdminName('GearGrid Admin');
      }
    }

    updateAdminName();
    window.addEventListener('geargrid-profile-updated', updateAdminName);
    return () => window.removeEventListener('geargrid-profile-updated', updateAdminName);
  }, []);

  return (
    <main className="min-h-[70vh] bg-[#0b1020] px-4 py-8 text-white sm:px-6 sm:py-10 lg:px-8">
      <section className="mx-auto grid max-w-[1536px] items-start gap-6 lg:grid-cols-[290px_minmax(0,1fr)]">
        <aside className="h-fit rounded-3xl border border-[#253149] bg-[linear-gradient(145deg,#121d32_0%,#0e1729_100%)] p-4 shadow-[0_24px_70px_-40px_rgba(0,0,0,0.85)] sm:p-5 lg:sticky lg:top-28">
          <div className="relative overflow-hidden rounded-2xl border border-[#2a3852] bg-[#0d1628] p-4 sm:p-5">
            <div className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-[#ffad00]/10 blur-2xl" />
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#ffbd3f]">GearGrid</p>
            <div className="mt-4 flex min-w-0 items-center gap-3">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-[#ffad00] text-lg font-bold text-[#101522] shadow-lg shadow-[#ffad00]/10">{getInitials(adminName)}</span>
              <div className="min-w-0">
                <p className="truncate font-semibold text-white">{adminName}</p>
                <p className="mt-1 text-sm text-[#9aa9c0]">Admin Workspace</p>
              </div>
            </div>
          </div>

          <p className="mb-2 mt-5 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#74839d]">Management</p>
          <nav aria-label="Admin workspace" className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-1">
            {sections.map((section) => {
              const isActive = activeSection === section.title;
              return (
                <button
                  key={section.title}
                  type="button"
                  aria-current={isActive ? 'page' : undefined}
                  onClick={() => onSectionChange(section.title)}
                  className={`flex min-h-11 items-center gap-2.5 rounded-xl px-3 py-3 text-left text-[13px] font-medium transition duration-200 sm:px-4 sm:text-sm ${
                    isActive
                      ? 'bg-[#ffad00] text-[#111827] shadow-lg shadow-[#ffad00]/10'
                      : 'text-[#c7cfdd] hover:bg-[#1a2740] hover:text-white'
                  }`}
                >
                  <SectionIcon name={section.icon} />
                  <span className="leading-4">{section.title}</span>
                </button>
              );
            })}
          </nav>
        </aside>
        <div className="min-w-0">{children}</div>
      </section>
    </main>
  );
}

export type { AdminSection };
