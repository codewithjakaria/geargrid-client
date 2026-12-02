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
  return new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 0 }).format(price);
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

      const apiUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
      const params = new URLSearchParams({ status, search });
      setIsLoading(true);
      setError('');

      try {
        const response = await fetch(`${apiUrl}/equipment/admin/all?${params.toString()}`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store',
        });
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
          setError((result as ApiMessage).message || 'Could not load equipment.');
          setIsLoading(false);
          return;
        }

        setEquipment(result);
        setIsLoading(false);
      } catch {
        setError('Could not connect to GearGrid. Check that the server is running.');
        setIsLoading(false);
      }
    }

    void loadEquipment();
  }, [router, search, status]);

  async function updateStatus(item: AdminEquipment, nextStatus: 'Approved' | 'Rejected') {
    const token = localStorage.getItem('geargridToken');
    if (!token) {
      router.replace('/login');
      return;
    }

    const apiUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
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

      setEquipment((items) => items.map((savedItem) => (
        savedItem._id === item._id ? { ...savedItem, status: nextStatus } : savedItem
      )));
      setMessage(`${item.name} was ${nextStatus.toLowerCase()}.`);
    } catch {
      setError('Could not connect to GearGrid. Check that the server is running.');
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
      <div className="mb-7">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#ffbd3f]">Marketplace review</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">All Equipment</h1>
        <p className="mt-3 text-sm leading-6 text-[#a0aec4]">Review listings and approve or reject equipment submitted by owners.</p>
      </div>

      <div className="mb-5 grid gap-3 rounded-2xl border border-[#202c42] bg-[#111a2e] p-4 sm:grid-cols-[minmax(0,1fr)_220px] sm:p-5">
        <form onSubmit={submitSearch} className="flex gap-2">
          <label className="sr-only" htmlFor="admin-equipment-search">Search equipment or owner</label>
          <input id="admin-equipment-search" value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Search equipment, location, owner..." className="min-h-11 min-w-0 flex-1 rounded-xl border border-[#34425a] bg-[#0b1223] px-4 text-sm text-white outline-none placeholder:text-[#74839d] focus:border-[#ffad00]" />
          <button type="submit" className="rounded-xl bg-[#ffad00] px-4 text-sm font-semibold text-[#101522] transition hover:bg-[#ffc247]">Search</button>
        </form>
        <label className="grid gap-1 text-xs font-medium text-[#a0aec4]">
          Listing status
          <select value={status} onChange={(event) => setStatus(event.target.value as EquipmentStatus)} className="min-h-11 rounded-xl border border-[#34425a] bg-[#0b1223] px-3 text-sm text-white outline-none focus:border-[#ffad00]">
            <option>Pending</option>
            <option>All</option>
            <option>Approved</option>
            <option>Rejected</option>
          </select>
        </label>
      </div>

      {error && <p role="alert" className="mb-5 rounded-xl border border-red-500/40 bg-[#251522] p-4 text-sm text-red-200">{error}</p>}
      {message && <p role="status" className="mb-5 rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-4 text-sm text-emerald-200">{message}</p>}
      {isLoading && <p className="rounded-xl border border-[#202c42] bg-[#111a2e] p-5 text-[#a0aec4]">Loading equipment...</p>}

      {!isLoading && !error && equipment.length === 0 && (
        <div className="rounded-2xl border border-[#202c42] bg-[#111a2e] p-6">
          <h2 className="font-semibold text-white">No {status.toLowerCase()} listings found</h2>
          <p className="mt-2 text-sm text-[#a0aec4]">Try another status or search term.</p>
        </div>
      )}

      {!isLoading && equipment.length > 0 && (
        <div className="space-y-4">
          {equipment.map((item) => (
            <article key={item._id} className="grid gap-5 rounded-2xl border border-[#202c42] bg-[#111a2e] p-4 sm:grid-cols-[190px_minmax(0,1fr)] sm:p-5">
              <div role="img" aria-label={item.name} className="min-h-40 rounded-xl bg-[#0b1223] bg-cover bg-center" style={item.image ? { backgroundImage: `url("${item.image}")` } : undefined} />
              <div className="min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-[#ffbd3f]">{item.category}</p>
                    <h2 className="mt-1 text-lg font-semibold text-white">{item.name}</h2>
                    <p className="mt-1 text-sm text-[#a0aec4]">{item.location}</p>
                  </div>
                  <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${item.status === 'Approved' ? 'border-emerald-500/30 bg-emerald-950/30 text-emerald-200' : item.status === 'Rejected' ? 'border-red-500/30 bg-red-950/30 text-red-200' : 'border-amber-400/30 bg-amber-500/10 text-amber-100'}`}>
                    {item.status}
                  </span>
                </div>

                <div className="mt-4 grid gap-3 border-t border-[#253149] pt-4 text-sm sm:grid-cols-2">
                  <p><span className="text-[#8391a8]">Owner: </span>{item.owner?.name || 'Name unavailable'}{item.owner?.email ? <span className="block break-all text-xs text-[#8391a8]">{item.owner.email}</span> : null}</p>
                  <p><span className="text-[#8391a8]">Rate: </span>{formatPrice(item.rentalPrice)} / {item.rentalType.toLowerCase()} <span className="ml-2 text-[#8391a8]">Available: {item.availableQuantity}</span></p>
                </div>

                {item.status === 'Pending' && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    <button type="button" disabled={updatingId === item._id} onClick={() => void updateStatus(item, 'Approved')} className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-[#07150f] transition hover:bg-emerald-400 disabled:opacity-50">
                      {updatingId === item._id ? 'Saving...' : 'Approve Listing'}
                    </button>
                    <button type="button" disabled={updatingId === item._id} onClick={() => void updateStatus(item, 'Rejected')} className="rounded-lg border border-red-500/40 px-4 py-2 text-sm font-semibold text-red-200 transition hover:bg-red-950/40 disabled:opacity-50">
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
