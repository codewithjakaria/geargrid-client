'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

type UserRole = 'Customer' | 'Owner' | 'Admin';

type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  image?: string;
  createdAt?: string | null;
};

type UserListResponse = {
  users?: AdminUser[];
  pagination?: { page: number; total: number; totalPages: number };
  message?: string;
};

type ApiMessage = { message?: string };

function formatDate(date?: string | null) {
  if (!date) return '—';
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return '—';
  return parsedDate.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getRoleBadgeStyle(role: UserRole) {
  if (role === 'Admin') {
    return 'border-rose-400/30 bg-rose-400/10 text-rose-300';
  }
  if (role === 'Owner') {
    return 'border-[#ffad00]/30 bg-[#ffad00]/10 text-[#ffcf70]';
  }
  return 'border-sky-400/30 bg-sky-400/10 text-sky-300';
}

function getInitials(name: string, email: string) {
  const letters = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0])
    .join('')
    .toUpperCase();
  return letters || email[0]?.toUpperCase() || 'U';
}

function UserSkeletonList() {
  return (
    <div className="space-y-3 animate-pulse">
      {[0, 1, 2, 3].map(item => (
        <div
          key={item}
          className="flex flex-col gap-4 rounded-2xl border border-[#202c42] bg-[#111a2e] p-5 sm:flex-row sm:items-center"
        >
          <div className="h-12 w-12 shrink-0 rounded-2xl bg-[#1b2842]" />
          <div className="flex-1 space-y-2.5">
            <div className="h-4 w-40 rounded bg-[#1b2842]" />
            <div className="h-3.5 w-56 rounded bg-[#16213a]" />
          </div>
          <div className="h-10 w-full rounded-xl bg-[#16213a] sm:w-44" />
        </div>
      ))}
    </div>
  );
}

export default function AdminUsersSection() {
  const router = useRouter();
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [searchText, setSearchText] = useState('');
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('All');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function loadUsers() {
      const token = localStorage.getItem('geargridToken');
      if (!token) {
        router.replace('/login');
        return;
      }

      const apiUrl = (
        process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
      ).replace(/\/$/, '');
      const params = new URLSearchParams({
        page: String(page),
        limit: '10',
        search,
        role,
      });
      setIsLoading(true);
      setError('');

      try {
        const response = await fetch(
          `${apiUrl}/admin/users?${params.toString()}`,
          {
            headers: { Authorization: `Bearer ${token}` },
            cache: 'no-store',
          },
        );
        const result: UserListResponse = await response.json();

        if (response.status === 401) {
          localStorage.removeItem('geargridToken');
          localStorage.removeItem('geargridUser');
          router.replace('/login');
          return;
        }
        if (response.status === 403) {
          router.replace('/');
          return;
        }
        if (!response.ok) {
          setError(result.message || 'Could not load users.');
          setIsLoading(false);
          return;
        }

        setUsers(result.users || []);
        setTotal(result.pagination?.total || 0);
        setTotalPages(Math.max(result.pagination?.totalPages || 1, 1));
        setIsLoading(false);
      } catch {
        setError(
          'Could not connect to GearGrid. Check that the server is running.',
        );
        setIsLoading(false);
      }
    }

    void loadUsers();
  }, [page, role, router, search]);

  async function updateRole(user: AdminUser, nextRole: UserRole) {
    if (nextRole === user.role) return;
    if (
      !window.confirm(
        `Change ${user.name || user.email}'s role to ${nextRole}?`,
      )
    ) {
      return;
    }

    const token = localStorage.getItem('geargridToken');
    if (!token) {
      router.replace('/login');
      return;
    }

    const apiUrl = (
      process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
    ).replace(/\/$/, '');
    setUpdatingId(user.id);
    setError('');
    setMessage('');

    try {
      const response = await fetch(`${apiUrl}/admin/users/${user.id}/role`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ role: nextRole }),
      });
      const result: ApiMessage = await response.json();

      if (response.status === 401) {
        localStorage.removeItem('geargridToken');
        localStorage.removeItem('geargridUser');
        router.replace('/login');
        return;
      }
      if (!response.ok) {
        setError(result.message || 'Could not update this account role.');
        return;
      }

      setUsers(savedUsers =>
        savedUsers.map(savedUser =>
          savedUser.id === user.id
            ? { ...savedUser, role: nextRole }
            : savedUser,
        ),
      );
      setMessage(`${user.name || user.email}'s role is now ${nextRole}.`);
    } catch {
      setError(
        'Could not connect to GearGrid. Check that the server is running.',
      );
    } finally {
      setUpdatingId('');
    }
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(searchText.trim());
  }

  return (
    <section className="min-w-0">
      {/* Header */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#ffad00]/30 bg-[#ffad00]/10 px-3 py-1 text-xs font-semibold tracking-wider text-[#ffad00]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ffad00]" />
            ACCOUNT DIRECTORY
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            All Users
          </h1>
          <p className="mt-2.5 max-w-xl text-sm leading-6 text-[#a0aec4]">
            Search registered accounts, filter by role, and manage platform
            permissions.
          </p>
        </div>

        {!isLoading && !error && (
          <div className="w-fit rounded-2xl border border-[#202c42] bg-[#111a2e] px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8391a8]">
              Total Accounts
            </p>
            <p className="mt-0.5 text-2xl font-bold text-[#ffad00]">{total}</p>
          </div>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="mb-6 grid gap-3 rounded-2xl border border-[#202c42] bg-[#111a2e] p-4 sm:grid-cols-[minmax(0,1fr)_210px] sm:items-end sm:p-5">
        <form onSubmit={submitSearch} className="flex gap-2.5">
          <label className="sr-only" htmlFor="admin-user-search">
            Search users
          </label>
          <div className="relative min-w-0 flex-1">
            <svg
              viewBox="0 0 24 24"
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#74839d]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path strokeLinecap="round" d="m20 20-3.5-3.5" />
            </svg>
            <input
              id="admin-user-search"
              value={searchText}
              onChange={event => setSearchText(event.target.value)}
              placeholder="Search by name or email..."
              className="min-h-11 w-full rounded-xl border border-[#2a3852] bg-[#0b1223] pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-[#74839d] focus:border-[#ffad00]"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-gradient-to-r from-[#ffc83d] to-[#ffad00] px-5 text-sm font-semibold text-[#101522] shadow-md shadow-[#ffad00]/15 transition hover:brightness-105"
          >
            Search
          </button>
        </form>

        <label className="grid gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8391a8]">
          Filter by Role
          <select
            value={role}
            onChange={event => {
              setRole(event.target.value);
              setPage(1);
            }}
            className="min-h-11 rounded-xl border border-[#2a3852] bg-[#0b1223] px-3.5 text-sm font-normal normal-case tracking-normal text-white outline-none transition focus:border-[#ffad00]"
          >
            <option value="All">All Roles</option>
            <option value="Customer">Customer</option>
            <option value="Owner">Owner</option>
            <option value="Admin">Admin</option>
          </select>
        </label>
      </div>

      {/* Feedback Alerts */}
      {error && (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-red-500/40 bg-[#251522] p-4 text-sm text-red-200"
        >
          {error}
        </p>
      )}
      {message && (
        <p
          role="status"
          className="mb-5 rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-4 text-sm text-emerald-200"
        >
          {message}
        </p>
      )}

      {/* Loading State */}
      {isLoading && <UserSkeletonList />}

      {/* Empty State */}
      {!isLoading && !error && users.length === 0 && (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-[#2a3852] bg-[#111a2e] px-6 py-12 text-center">
          <span className="grid h-14 w-14 place-items-center rounded-2xl bg-[#ffad00]/10 text-[#ffad00]">
            <svg
              viewBox="0 0 24 24"
              className="h-7 w-7"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M17 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2m13-10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm5 10v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"
              />
            </svg>
          </span>
          <h2 className="mt-4 text-base font-semibold text-white">
            No matching users found
          </h2>
          <p className="mt-1.5 max-w-sm text-sm text-[#a0aec4]">
            Try adjusting your search query or clearing the role filter.
          </p>
        </div>
      )}

      {/* Users List */}
      {!isLoading && users.length > 0 && (
        <div className="space-y-3">
          {users.map(user => (
            <article
              key={user.id}
              className="group flex flex-col justify-between gap-4 rounded-2xl border border-[#202c42] bg-[#111a2e] p-4 transition duration-200 hover:-translate-y-0.5 hover:border-[#ffad00]/40 hover:shadow-[0_18px_40px_-28px_rgba(255,173,0,0.35)] sm:flex-row sm:items-center sm:p-5"
            >
              <div className="flex min-w-0 items-center gap-4">
                {user.image ? (
                  <div
                    role="img"
                    aria-label={user.name || user.email}
                    className="h-12 w-12 shrink-0 rounded-2xl border border-[#2a3852] bg-cover bg-center"
                    style={{ backgroundImage: `url("${user.image}")` }}
                  />
                ) : (
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-[#ffad00]/25 bg-gradient-to-br from-[#1d2b47] to-[#131d33] text-sm font-bold text-[#ffbd3f]">
                    {getInitials(user.name, user.email)}
                  </span>
                )}

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="truncate text-base font-semibold text-white">
                      {user.name || 'Unnamed account'}
                    </h2>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${getRoleBadgeStyle(user.role)}`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {user.role}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-sm text-[#a0aec4]">
                    {user.email}
                  </p>
                  <p className="mt-1 text-xs text-[#74839d]">
                    Joined {formatDate(user.createdAt)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 border-t border-[#202c42] pt-3 sm:justify-end sm:border-t-0 sm:pt-0">
                <label
                  htmlFor={`role-${user.id}`}
                  className="text-xs font-medium text-[#8391a8] sm:sr-only"
                >
                  Change Role
                </label>
                <select
                  id={`role-${user.id}`}
                  value={user.role}
                  disabled={updatingId === user.id}
                  onChange={event =>
                    void updateRole(user, event.target.value as UserRole)
                  }
                  className="min-h-10 w-40 rounded-xl border border-[#2a3852] bg-[#0b1223] px-3 text-sm font-medium text-white outline-none transition focus:border-[#ffad00] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <option value="Customer">Customer</option>
                  <option value="Owner">Owner</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Pagination */}
      {!isLoading && total > 0 && (
        <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#202c42] bg-[#111a2e] p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[#a0aec4]">
            Showing{' '}
            <span className="font-semibold text-white">{users.length}</span> of{' '}
            <span className="font-semibold text-white">{total}</span> account
            {total === 1 ? '' : 's'} · Page{' '}
            <span className="font-semibold text-[#ffad00]">{page}</span> of{' '}
            {totalPages}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage(currentPage => currentPage - 1)}
              className="rounded-xl border border-[#2a3852] bg-[#0b1223] px-4 py-2 font-medium text-white transition hover:border-[#ffad00] hover:text-[#ffcf70] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage(currentPage => currentPage + 1)}
              className="rounded-xl border border-[#2a3852] bg-[#0b1223] px-4 py-2 font-medium text-white transition hover:border-[#ffad00] hover:text-[#ffcf70] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
