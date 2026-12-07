'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

type AdminEquipment = {
  _id: string;
  name: string;
  description?: string;
  category: string;
  location: string;
  condition?: string;
  brand?: string;
  model?: string;
  image?: string;
  rentalPrice: number;
  rentalType: string;
  availableQuantity: number;
  terms?: string;
  status: string;
  owner?: { name?: string; email?: string };
};

type EditFormState = {
  name: string;
  description: string;
  category: string;
  location: string;
  condition: string;
  brand: string;
  model: string;
  image: string;
  rentalPrice: string;
  rentalType: string;
  availableQuantity: string;
  terms: string;
};

type ApiMessage = {
  message?: string;
  errors?: Record<string, string>;
};

type EquipmentStatus = 'All' | 'Pending' | 'Approved' | 'Rejected';

const categories = [
  'Construction Equipment',
  'Photography Equipment',
  'Vehicles & Transportation',
  'Agriculture Equipment',
  'Electronics',
  'Event Equipment',
];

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

function makeEditState(item: AdminEquipment): EditFormState {
  return {
    name: item.name || '',
    description: item.description || '',
    category: item.category || 'Construction Equipment',
    location: item.location || '',
    condition: item.condition || 'Good',
    brand: item.brand || '',
    model: item.model || '',
    image: item.image || '',
    rentalPrice: String(item.rentalPrice ?? ''),
    rentalType: item.rentalType || 'Daily',
    availableQuantity: String(item.availableQuantity ?? '1'),
    terms: item.terms || '',
  };
}

function formatError(result: ApiMessage, fallback: string) {
  if (result.errors && typeof result.errors === 'object') {
    const details = Object.values(result.errors).filter(Boolean).join(', ');
    if (details) {
      return `${result.message || fallback}: ${details}`;
    }
  }
  return result.message || fallback;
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
  const [deletingId, setDeletingId] = useState('');
  const [editingItem, setEditingItem] = useState<AdminEquipment | null>(null);
  const [editForm, setEditForm] = useState<EditFormState | null>(null);
  const [isSavingEdit, setIsSavingEdit] = useState(false);
  const [editError, setEditError] = useState('');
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

  function startEdit(item: AdminEquipment) {
    setEditingItem(item);
    setEditForm(makeEditState(item));
    setEditError('');
    setMessage('');
  }

  function closeEdit() {
    setEditingItem(null);
    setEditForm(null);
    setEditError('');
  }

  async function handleEditSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingItem || !editForm) return;

    const token = localStorage.getItem('geargridToken');
    if (!token) {
      router.replace('/login');
      return;
    }

    const apiUrl = (
      process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
    ).replace(/\/$/, '');

    const initial = makeEditState(editingItem);
    const payload: Record<string, string | number> = {};

    const trimmed = {
      name: editForm.name.trim(),
      description: editForm.description.trim(),
      category: editForm.category.trim(),
      location: editForm.location.trim(),
      condition: editForm.condition.trim(),
      brand: editForm.brand.trim(),
      model: editForm.model.trim(),
      image: editForm.image.trim(),
      rentalType: editForm.rentalType.trim(),
      terms: editForm.terms.trim(),
      rentalPrice: Number(editForm.rentalPrice),
      availableQuantity: Number(editForm.availableQuantity),
    };

    if (trimmed.name !== initial.name.trim()) payload.name = trimmed.name;
    if (trimmed.description !== initial.description.trim())
      payload.description = trimmed.description;
    if (trimmed.category !== initial.category.trim())
      payload.category = trimmed.category;
    if (trimmed.location !== initial.location.trim())
      payload.location = trimmed.location;
    if (trimmed.condition !== initial.condition.trim())
      payload.condition = trimmed.condition;
    if (trimmed.brand !== initial.brand.trim()) payload.brand = trimmed.brand;
    if (trimmed.model !== initial.model.trim()) payload.model = trimmed.model;
    if (trimmed.image !== initial.image.trim()) payload.image = trimmed.image;
    if (trimmed.rentalType !== initial.rentalType.trim())
      payload.rentalType = trimmed.rentalType;
    if (trimmed.terms !== initial.terms.trim()) payload.terms = trimmed.terms;
    if (trimmed.rentalPrice !== Number(initial.rentalPrice))
      payload.rentalPrice = trimmed.rentalPrice;
    if (trimmed.availableQuantity !== Number(initial.availableQuantity))
      payload.availableQuantity = trimmed.availableQuantity;

    if (Object.keys(payload).length === 0) {
      closeEdit();
      return;
    }

    setIsSavingEdit(true);
    setEditError('');
    setError('');
    setMessage('');

    try {
      const response = await fetch(`${apiUrl}/equipment/${editingItem._id}`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      const result: ApiMessage = await response.json();

      if (response.status === 401) {
        localStorage.removeItem('geargridToken');
        localStorage.removeItem('geargridUser');
        router.replace('/login');
        return;
      }
      if (!response.ok) {
        setEditError(formatError(result, 'Could not update equipment'));
        return;
      }

      setEquipment(items =>
        items.map(item =>
          item._id === editingItem._id ? { ...item, ...payload } : item,
        ),
      );
      setMessage(`${trimmed.name || editingItem.name} was updated.`);
      closeEdit();
    } catch {
      setEditError(
        'Could not connect to GearGrid. Check that the server is running.',
      );
    } finally {
      setIsSavingEdit(false);
    }
  }

  async function handleDelete(item: AdminEquipment) {
    const confirmed = window.confirm(
      `Delete "${item.name}"? This cannot be undone.`,
    );
    if (!confirmed) return;

    const token = localStorage.getItem('geargridToken');
    if (!token) {
      router.replace('/login');
      return;
    }

    const apiUrl = (
      process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
    ).replace(/\/$/, '');
    setDeletingId(item._id);
    setError('');
    setMessage('');

    try {
      const response = await fetch(`${apiUrl}/equipment/${item._id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const result: ApiMessage = await response.json();

      if (response.status === 401) {
        localStorage.removeItem('geargridToken');
        localStorage.removeItem('geargridUser');
        router.replace('/login');
        return;
      }
      if (!response.ok) {
        setError(result.message || 'Could not delete this equipment.');
        return;
      }

      setEquipment(items => items.filter(saved => saved._id !== item._id));
      if (editingItem?._id === item._id) {
        closeEdit();
      }
      setMessage(`${item.name} was deleted.`);
    } catch {
      setError(
        'Could not connect to GearGrid. Check that the server is running.',
      );
    } finally {
      setDeletingId('');
    }
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSearch(searchText.trim());
  }

  return (
    <section className="min-w-0">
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
            Review, approve, reject, update, or remove equipment listings across
            the platform.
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

      {editingItem && editForm && (
        <form
          onSubmit={handleEditSubmit}
          className="mb-6 rounded-2xl border border-[#ffad00]/40 bg-[#111a2e] p-5 shadow-xl sm:p-6"
        >
          <div className="mb-5 flex items-center justify-between gap-3 border-b border-[#202c42] pb-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#ffad00]">
                Update Equipment
              </p>
              <h2 className="mt-1 text-lg font-semibold text-white">
                {editingItem.name}
              </h2>
            </div>
            <button
              type="button"
              onClick={closeEdit}
              className="rounded-lg border border-[#2a3852] px-3 py-1.5 text-xs font-semibold text-[#c7cfdd] transition hover:bg-[#1a2740] hover:text-white"
            >
              Close
            </button>
          </div>

          {editError && (
            <p
              role="alert"
              className="mb-4 rounded-xl border border-red-500/40 bg-[#251522] p-3.5 text-sm text-red-200"
            >
              {editError}
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8391a8]">
              Equipment Name
              <input
                value={editForm.name}
                onChange={e =>
                  setEditForm({ ...editForm, name: e.target.value })
                }
                className="min-h-11 rounded-xl border border-[#2a3852] bg-[#0b1223] px-3.5 text-sm font-normal normal-case text-white outline-none focus:border-[#ffad00]"
                required
              />
            </label>

            <label className="grid gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8391a8]">
              Category
              <select
                value={editForm.category}
                onChange={e =>
                  setEditForm({ ...editForm, category: e.target.value })
                }
                className="min-h-11 rounded-xl border border-[#2a3852] bg-[#0b1223] px-3.5 text-sm font-normal normal-case text-white outline-none focus:border-[#ffad00]"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>

            <label className="grid gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8391a8]">
              Location
              <input
                value={editForm.location}
                onChange={e =>
                  setEditForm({ ...editForm, location: e.target.value })
                }
                className="min-h-11 rounded-xl border border-[#2a3852] bg-[#0b1223] px-3.5 text-sm font-normal normal-case text-white outline-none focus:border-[#ffad00]"
                required
              />
            </label>

            <label className="grid gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8391a8]">
              Image URL
              <input
                value={editForm.image}
                onChange={e =>
                  setEditForm({ ...editForm, image: e.target.value })
                }
                className="min-h-11 rounded-xl border border-[#2a3852] bg-[#0b1223] px-3.5 text-sm font-normal normal-case text-white outline-none focus:border-[#ffad00]"
                required
              />
            </label>

            <label className="grid gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8391a8]">
              Rental Price (BDT)
              <input
                type="number"
                min="1"
                value={editForm.rentalPrice}
                onChange={e =>
                  setEditForm({ ...editForm, rentalPrice: e.target.value })
                }
                className="min-h-11 rounded-xl border border-[#2a3852] bg-[#0b1223] px-3.5 text-sm font-normal normal-case text-white outline-none focus:border-[#ffad00]"
                required
              />
            </label>

            <label className="grid gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8391a8]">
              Rental Type
              <select
                value={editForm.rentalType}
                onChange={e =>
                  setEditForm({ ...editForm, rentalType: e.target.value })
                }
                className="min-h-11 rounded-xl border border-[#2a3852] bg-[#0b1223] px-3.5 text-sm font-normal normal-case text-white outline-none focus:border-[#ffad00]"
              >
                <option value="Daily">Daily</option>
                <option value="Weekly">Weekly</option>
                <option value="Monthly">Monthly</option>
              </select>
            </label>

            <label className="grid gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8391a8]">
              Available Quantity
              <input
                type="number"
                min="0"
                value={editForm.availableQuantity}
                onChange={e =>
                  setEditForm({
                    ...editForm,
                    availableQuantity: e.target.value,
                  })
                }
                className="min-h-11 rounded-xl border border-[#2a3852] bg-[#0b1223] px-3.5 text-sm font-normal normal-case text-white outline-none focus:border-[#ffad00]"
                required
              />
            </label>

            <label className="grid gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8391a8]">
              Condition
              <input
                value={editForm.condition}
                onChange={e =>
                  setEditForm({ ...editForm, condition: e.target.value })
                }
                className="min-h-11 rounded-xl border border-[#2a3852] bg-[#0b1223] px-3.5 text-sm font-normal normal-case text-white outline-none focus:border-[#ffad00]"
              />
            </label>

            <label className="grid gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8391a8]">
              Brand
              <input
                value={editForm.brand}
                onChange={e =>
                  setEditForm({ ...editForm, brand: e.target.value })
                }
                className="min-h-11 rounded-xl border border-[#2a3852] bg-[#0b1223] px-3.5 text-sm font-normal normal-case text-white outline-none focus:border-[#ffad00]"
              />
            </label>

            <label className="grid gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8391a8]">
              Model
              <input
                value={editForm.model}
                onChange={e =>
                  setEditForm({ ...editForm, model: e.target.value })
                }
                className="min-h-11 rounded-xl border border-[#2a3852] bg-[#0b1223] px-3.5 text-sm font-normal normal-case text-white outline-none focus:border-[#ffad00]"
              />
            </label>

            <label className="grid gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8391a8] sm:col-span-2">
              Description
              <textarea
                rows={3}
                value={editForm.description}
                onChange={e =>
                  setEditForm({ ...editForm, description: e.target.value })
                }
                className="rounded-xl border border-[#2a3852] bg-[#0b1223] p-3.5 text-sm font-normal normal-case text-white outline-none focus:border-[#ffad00]"
                required
              />
            </label>

            <label className="grid gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#8391a8] sm:col-span-2">
              Rental Terms
              <textarea
                rows={2}
                value={editForm.terms}
                onChange={e =>
                  setEditForm({ ...editForm, terms: e.target.value })
                }
                className="rounded-xl border border-[#2a3852] bg-[#0b1223] p-3.5 text-sm font-normal normal-case text-white outline-none focus:border-[#ffad00]"
              />
            </label>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={isSavingEdit}
              className="rounded-xl bg-gradient-to-r from-[#ffc83d] to-[#ffad00] px-5 py-2.5 text-sm font-semibold text-[#101522] shadow-md shadow-[#ffad00]/15 transition hover:brightness-105 disabled:opacity-50"
            >
              {isSavingEdit ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              type="button"
              onClick={closeEdit}
              className="rounded-xl border border-[#2a3852] px-5 py-2.5 text-sm font-semibold text-[#c7cfdd] transition hover:bg-[#1a2740] hover:text-white"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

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

      {isLoading && <EquipmentSkeletonList />}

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

      {!isLoading && equipment.length > 0 && (
        <div className="space-y-4">
          {equipment.map(item => (
            <article
              key={item._id}
              className="group grid overflow-hidden rounded-2xl border border-[#202c42] bg-[#111a2e] transition duration-200 hover:-translate-y-0.5 hover:border-[#ffad00]/40 hover:shadow-[0_20px_50px_-30px_rgba(255,173,0,0.35)] sm:grid-cols-[220px_minmax(0,1fr)]"
            >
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

                <div className="mt-5 flex flex-wrap gap-3 border-t border-[#202c42] pt-4">
                  {item.status === 'Pending' && (
                    <>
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
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#34425a] px-4 py-2 text-sm font-semibold text-white transition hover:border-[#ffad00] hover:bg-[#ffad00]/10 hover:text-[#ffcf70]"
                  >
                    Update
                  </button>

                  <button
                    type="button"
                    disabled={deletingId === item._id}
                    onClick={() => void handleDelete(item)}
                    className="inline-flex items-center gap-2 rounded-xl border border-red-500/40 px-4 py-2 text-sm font-semibold text-red-200 transition hover:bg-red-950/50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {deletingId === item._id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
