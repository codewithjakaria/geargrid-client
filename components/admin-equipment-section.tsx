'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

type AdminEquipment = {
  _id: string;
  name: string;
  category: string;
  location: string;
  image?: string;
  rentalPrice: number;
  rentalType: string;
  availableQuantity: number;
  status: string;
  owner?: { name?: string; email?: string };
};

type ApiMessage = { message?: string };
type EquipmentStatus = 'All' | 'Pending' | 'Approved' | 'Rejected';

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 0,
  }).format(price);
}

function getStatusStyle(status: string) {
  if (status === 'Approved') {
    return 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300';
  }
  if (status === 'Rejected') {
    return 'border-red-400/30 bg-red-400/10 text-red-300';
  }
  return 'border-[#ffad00]/30 bg-[#ffad00]/10 text-[#ffcf70]';
}

function EquipmentSkeletonList() {
  return (
    <div className="space-y-4 animate-pulse">
      {[0, 1, 2].map(item => (
        <div
          key={item}
          className="grid overflow-hidden rounded-2xl border border-[#202c42] bg-[#111a2e] sm:grid-cols-[220px_1fr]"
        >
          <div className="h-44 bg-[#16213a]" />
          <div className="space-y-4 p-6">
            <div className="h-4 w-28 rounded bg-[#1b2842]" />
            <div className="h-6 w-1/2 rounded bg-[#1b2842]" />
            <div className="h-12 w-full rounded-xl bg-[#16213a]" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function AdminEquipmentSection() {
  const router = useRouter();
  const [equipment, setEquipment] = useState<AdminEquipment[]>([]);
  const [status, setStatus] = useState<EquipmentStatus>('Pending');
  const [searchText, setSearchText] = useState('');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function loadEquipment() {
      const token = localStorage.getItem('geargridToken');
      if (!token) {
        router.replace('/login');
        return;
      }

      const apiUrl = (
        process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
      ).replace(/\/$/, '');
      const params = new URLSearchParams({ status, search });
      setIsLoading(true);
      setError('');

      try {
        const response = await fetch(
          `${apiUrl}/equipment/admin/all?${params.toString()}`,
          {
            headers: { Authorization: `Bearer ${token}` },
            cache: 'no-store',
          },
        );
        const result: AdminEquipment[] | ApiMessage = await response.json();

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
        if (!response.ok || !Array.isArray(result)) {
          setError(
            (result as ApiMessage).message || 'Could not load equipment.',
          );
          setIsLoading(false);
          return;
        }

        setEquipment(result);
        setIsLoading(false);
      } catch {
        setError(
          'Could not connect to GearGrid. Check that the server is running.',
        );
        setIsLoading(false);
      }
    }

    void loadEquipment();
  }, [router, search, status]);

  async function updateStatus(
    item: AdminEquipment,
    nextStatus: 'Approved' | 'Rejected',
  ) {
    const token = localStorage.getItem('geargridToken');
    if (!token) {
      router.replace('/login');
      return;
    }

    const apiUrl = (
      process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
    ).replace(/\/$/, '');
    setUpdatingId(item._id);
    setError('');
    setMessage('');

    try {
      const response = await fetch(`${apiUrl}/equipment/status/${item._id}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: nextStatus }),
      });
      const result: ApiMessage = await response.json();

      if (response.status === 401) {
        localStorage.removeItem('geargridToken');
        localStorage.removeItem('geargridUser');
        router.replace('/login');
        return;
      }
      if (!response.ok) {
        setError(result.message || 'Could not update this listing.');
        return;
      }

      setEquipment(items =>
        items.map(savedItem =>
          savedItem._id === item._id
            ? { ...savedItem, status: nextStatus }
            : savedItem,
        ),
      );
      setMessage(`${item.name} was ${nextStatus.toLowerCase()}.`);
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
    setSearch(searchText.trim());
  }

  return (
    <section className="min-w-0">
      {/* Header */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#ffad00]/30 bg-[#ffad00]/10 px-3 py-1 text-xs font-semibold tracking-wider text-[#ffad00]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ffad00]" />
            MARKETPLACE REVIEW
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            All Equipment
          </h1>
          <p className="mt-2.5 max-w-xl text-sm leading-6 text-[#a0aec4]">
            Review listings and approve or reject equipment submitted by owners.
          </p>
        </div>

        {!isLoading && !error && (
          <div className="w-fit rounded-2xl border border-[#202c42] bg-[#111a2e] px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8391a8]">
              Listings Shown
            </p>
            <p className="mt-0.5 text-2xl font-bold text-[#ffad00]">
              {equipment.length}
            </p>
          </div>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="mb-6 grid gap-3 rounded-2xl border border-[#202c42] bg-[#111a2e] p-4 sm:grid-cols-[minmax(0,1fr)_220px] sm:items-end sm:p-5">
        <form onSubmit={submitSearch} className="flex gap-2.5">
          <label className="sr-only" htmlFor="admin-equipment-search">
            Search equipment or owner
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
              id="admin-equipment-search"
              value={searchText}
              onChange={event => setSearchText(event.target.value)}
              placeholder="Search equipment, location, owner..."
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
          Listing Status
          <select
            value={status}
            onChange={event => setStatus(event.target.value as EquipmentStatus)}
            className="min-h-11 rounded-xl border border-[#2a3852] bg-[#0b1223] px-3.5 text-sm font-normal normal-case tracking-normal text-white outline-none transition focus:border-[#ffad00]"
          >
            <option value="Pending">Pending</option>
            <option value="All">All</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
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
      {isLoading && <EquipmentSkeletonList />}

      {/* Empty State */}
      {!isLoading && !error && equipment.length === 0 && (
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
                d="m4 8 8-4 8 4-8 4-8-4Zm0 0v8l8 4 8-4V8m-8 4v8"
              />
            </svg>
          </span>
          <h2 className="mt-4 text-base font-semibold text-white">
            No {status.toLowerCase()} listings found
          </h2>
          <p className="mt-1.5 max-w-sm text-sm text-[#a0aec4]">
            Try another status filter or search term to review listings.
          </p>
        </div>
      )}

      {/* Equipment List */}
      {!isLoading && equipment.length > 0 && (
        <div className="space-y-4">
          {equipment.map(item => (
            <article
              key={item._id}
              className="group grid overflow-hidden rounded-2xl border border-[#202c42] bg-[#111a2e] transition duration-200 hover:-translate-y-0.5 hover:border-[#ffad00]/40 hover:shadow-[0_20px_50px_-30px_rgba(255,173,0,0.35)] sm:grid-cols-[220px_minmax(0,1fr)]"
            >
              {/* Image */}
              <div className="relative min-h-48 overflow-hidden bg-[#0b1223]">
                {item.image ? (
                  <div
                    role="img"
                    aria-label={item.name}
                    className="absolute inset-0 bg-cover bg-center transition duration-500 group-hover:scale-105"
                    style={{ backgroundImage: `url("${item.image}")` }}
                  />
                ) : (
                  <div className="absolute inset-0 grid place-items-center text-[#33425d]">
                    <svg
                      viewBox="0 0 24 24"
                      className="h-12 w-12"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M9 9.5h.01"
                      />
                    </svg>
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b1223]/65 to-transparent" />
                <span className="absolute left-3 top-3 rounded-full border border-[#ffad00]/40 bg-[#0b1223]/80 px-3 py-1 text-xs font-semibold text-[#ffcf70] backdrop-blur">
                  {item.category}
                </span>
              </div>

              {/* Details */}
              <div className="flex min-w-0 flex-col justify-between p-5 sm:p-6">
                <div>
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <h2 className="truncate text-xl font-semibold text-white">
                        {item.name}
                      </h2>
                      <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-[#a0aec4]">
                        <svg
                          viewBox="0 0 24 24"
                          className="h-4 w-4 shrink-0 text-[#ffad00]"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.8"
                          aria-hidden="true"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z"
                          />
                        </svg>
                        {item.location}
                      </p>
                    </div>

                    <span
                      className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(item.status)}`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {item.status}
                    </span>
                  </div>

                  {/* Metadata */}
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-[#202c42] bg-[#0c1424] px-4 py-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8391a8]">
                        Owner
                      </p>
                      <p className="mt-1 truncate text-sm font-semibold text-white">
                        {item.owner?.name || 'Name unavailable'}
                      </p>
                      {item.owner?.email && (
                        <p className="mt-0.5 truncate text-xs text-[#8391a8]">
                          {item.owner.email}
                        </p>
                      )}
                    </div>

                    <div className="rounded-xl border border-[#202c42] bg-[#0c1424] px-4 py-3">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8391a8]">
                        Rate & Stock
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#ffad00]">
                        {formatPrice(item.rentalPrice)}
                        <span className="font-normal text-[#a0aec4]">
                          {' '}
                          / {item.rentalType.toLowerCase()}
                        </span>
                      </p>
                      <p className="mt-0.5 text-xs text-[#a0aec4]">
                        Available:{' '}
                        <span className="font-semibold text-white">
                          {item.availableQuantity}{' '}
                          {item.availableQuantity === 1 ? 'unit' : 'units'}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                {item.status === 'Pending' && (
                  <div className="mt-5 flex flex-wrap gap-3 border-t border-[#202c42] pt-4">
                    <button
                      type="button"
                      disabled={updatingId === item._id}
                      onClick={() => void updateStatus(item, 'Approved')}
                      className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-[#07150f] shadow-md shadow-emerald-500/15 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {updatingId === item._id
                        ? 'Saving...'
                        : 'Approve Listing'}
                    </button>
                    <button
                      type="button"
                      disabled={updatingId === item._id}
                      onClick={() => void updateStatus(item, 'Rejected')}
                      className="inline-flex items-center gap-2 rounded-xl border border-red-500/40 px-4 py-2 text-sm font-semibold text-red-200 transition hover:bg-red-950/50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
