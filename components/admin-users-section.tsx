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
  return parsedDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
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

      const apiUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
      const params = new URLSearchParams({ page: String(page), limit: '10', search, role });
      setIsLoading(true);
      setError('');

      try {
        const response = await fetch(`${apiUrl}/admin/users?${params.toString()}`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store',
        });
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
        setError('Could not connect to GearGrid. Check that the server is running.');
        setIsLoading(false);
      }
    }

    void loadUsers();
  }, [page, role, router, search]);

  async function updateRole(user: AdminUser, nextRole: UserRole) {
    if (nextRole === user.role) return;
    if (!window.confirm(`Change ${user.name || user.email}'s role to ${nextRole}?`)) return;

    const token = localStorage.getItem('geargridToken');
    if (!token) {
      router.replace('/login');
      return;
    }

    const apiUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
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

      setUsers((savedUsers) => savedUsers.map((savedUser) => (
        savedUser.id === user.id ? { ...savedUser, role: nextRole } : savedUser
      )));
      setMessage(`${user.name || user.email}'s role is now ${nextRole}.`);
    } catch {
      setError('Could not connect to GearGrid. Check that the server is running.');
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
      <div className="mb-7">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#ffbd3f]">Account directory</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">All Users</h1>
        <p className="mt-3 text-sm leading-6 text-[#a0aec4]">Search accounts, filter by role, and update access when needed.</p>
      </div>

      <div className="mb-5 grid gap-3 rounded-2xl border border-[#202c42] bg-[#111a2e] p-4 sm:grid-cols-[minmax(0,1fr)_200px] sm:p-5">
        <form onSubmit={submitSearch} className="flex gap-2">
          <label className="sr-only" htmlFor="admin-user-search">Search users</label>
          <input id="admin-user-search" value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Search by name or email..." className="min-h-11 min-w-0 flex-1 rounded-xl border border-[#34425a] bg-[#0b1223] px-4 text-sm text-white outline-none placeholder:text-[#74839d] focus:border-[#ffad00]" />
          <button type="submit" className="rounded-xl bg-[#ffad00] px-4 text-sm font-semibold text-[#101522] transition hover:bg-[#ffc247]">Search</button>
        </form>
        <label className="grid gap-1 text-xs font-medium text-[#a0aec4]">
          Account role
          <select value={role} onChange={(event) => { setRole(event.target.value); setPage(1); }} className="min-h-11 rounded-xl border border-[#34425a] bg-[#0b1223] px-3 text-sm text-white outline-none focus:border-[#ffad00]">
            <option>All</option>
            <option>Customer</option>
            <option>Owner</option>
            <option>Admin</option>
          </select>
        </label>
      </div>

      {error && <p role="alert" className="mb-5 rounded-xl border border-red-500/40 bg-[#251522] p-4 text-sm text-red-200">{error}</p>}
      {message && <p role="status" className="mb-5 rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-4 text-sm text-emerald-200">{message}</p>}
      {isLoading && <p className="rounded-xl border border-[#202c42] bg-[#111a2e] p-5 text-[#a0aec4]">Loading users...</p>}
      {!isLoading && !error && users.length === 0 && <p className="rounded-xl border border-[#202c42] bg-[#111a2e] p-6 text-[#a0aec4]">No users match this search.</p>}

      {!isLoading && users.length > 0 && (
        <div className="space-y-3">
          {users.map((user) => (
            <article key={user.id} className="flex flex-col gap-4 rounded-2xl border border-[#202c42] bg-[#111a2e] p-4 sm:flex-row sm:items-center sm:p-5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#1b2941] font-semibold text-[#ffbd3f]">
                {user.name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || user.email[0]?.toUpperCase() || 'U'}
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="truncate font-semibold text-white">{user.name || 'Unnamed account'}</h2>
                <p className="mt-1 break-all text-sm text-[#a0aec4]">{user.email}</p>
                <p className="mt-1 text-xs text-[#8391a8]">Joined {formatDate(user.createdAt)}</p>
              </div>
              <label className="grid gap-1 text-xs font-medium text-[#8391a8] sm:w-44">
                Role
                <select value={user.role} disabled={updatingId === user.id} onChange={(event) => void updateRole(user, event.target.value as UserRole)} className="min-h-10 rounded-lg border border-[#34425a] bg-[#0b1223] px-3 text-sm text-white outline-none focus:border-[#ffad00] disabled:opacity-50">
                  <option>Customer</option>
                  <option>Owner</option>
                  <option>Admin</option>
                </select>
              </label>
            </article>
          ))}
        </div>
      )}

      {!isLoading && total > 0 && (
        <div className="mt-5 flex flex-col gap-3 rounded-xl border border-[#202c42] bg-[#111a2e] p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[#a0aec4]">{total} account{total === 1 ? '' : 's'} · Page {page} of {totalPages}</p>
          <div className="flex gap-2">
            <button type="button" disabled={page <= 1} onClick={() => setPage((currentPage) => currentPage - 1)} className="rounded-lg border border-[#34425a] px-4 py-2 text-white hover:border-[#ffad00] disabled:cursor-not-allowed disabled:opacity-40">Previous</button>
            <button type="button" disabled={page >= totalPages} onClick={() => setPage((currentPage) => currentPage + 1)} className="rounded-lg border border-[#34425a] px-4 py-2 text-white hover:border-[#ffad00] disabled:cursor-not-allowed disabled:opacity-40">Next</button>
          </div>
        </div>
      )}
    </section>
  );
}
