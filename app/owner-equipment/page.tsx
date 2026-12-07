'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import OwnerEquipmentForm, {
  type OwnerEquipmentFormValues,
} from '@/components/owner-equipment-form';
import OwnerWorkspaceLayout from '@/components/owner-workspace-layout';

type OwnerEquipment = {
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
};

type EquipmentResponse = {
  message?: string;
  equipment?: OwnerEquipment;
};

function makeEmptyForm(): OwnerEquipmentFormValues {
  return {
    name: '',
    description: '',
    category: 'Construction Equipment',
    location: '',
    condition: 'Good',
    brand: '',
    model: '',
    image: '',
    rentalPrice: '',
    rentalType: 'Daily',
    availableQuantity: '1',
    terms: '',
  };
}

function makeEditForm(item: OwnerEquipment): OwnerEquipmentFormValues {
  return {
    name: item.name,
    description: item.description || '',
    category: item.category,
    location: item.location,
    condition: item.condition || 'Good',
    brand: item.brand || '',
    model: item.model || '',
    image: item.image || '',
    rentalPrice: String(item.rentalPrice),
    rentalType: item.rentalType,
    availableQuantity: String(item.availableQuantity),
    terms: item.terms || '',
  };
}

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 0,
  }).format(price);
}

function getStatusStyle(status: string) {
  const value = status.toLowerCase();

  if (
    value.includes('available') ||
    value.includes('active') ||
    value.includes('approved')
  ) {
    return 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300';
  }
  if (value.includes('rent') || value.includes('book')) {
    return 'border-sky-400/30 bg-sky-400/10 text-sky-300';
  }
  if (value.includes('reject')) {
    return 'border-red-400/30 bg-red-400/10 text-red-300';
  }
  return 'border-[#ffad00]/30 bg-[#ffad00]/10 text-[#ffcf70]';
}

function Icon({
  name,
}: {
  name: 'plus' | 'pin' | 'edit' | 'trash' | 'box' | 'eye';
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      {name === 'plus' && <path strokeLinecap="round" d="M12 5v14M5 12h14" />}
      {name === 'pin' && (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z"
        />
      )}
      {name === 'edit' && (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="m4 20 4-1 11-11a2.1 2.1 0 0 0-3-3L5 16l-1 4Z"
        />
      )}
      {name === 'trash' && (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3"
        />
      )}
      {name === 'box' && (
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="m4 8 8-4 8 4-8 4-8-4Zm0 0v8l8 4 8-4V8m-8 4v8"
        />
      )}
      {name === 'eye' && (
        <>
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7Z"
          />
          <circle cx="12" cy="12" r="3" />
        </>
      )}
    </svg>
  );
}

function SkeletonList() {
  return (
    <div className="mt-8 space-y-4 animate-pulse">
      {[0, 1, 2].map(item => (
        <div
          key={item}
          className="grid overflow-hidden rounded-2xl border border-[#202c42] bg-[#111a2e] sm:grid-cols-[220px_1fr]"
        >
          <div className="h-44 bg-[#16213a]" />
          <div className="space-y-4 p-6">
            <div className="h-4 w-1/4 rounded bg-[#1b2842]" />
            <div className="h-6 w-1/2 rounded bg-[#1b2842]" />
            <div className="h-4 w-1/3 rounded bg-[#1b2842]" />
            <div className="h-10 w-1/2 rounded bg-[#1b2842]" />
          </div>
        </div>
      ))}
    </div>
  );
}

function OwnerEquipmentContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isAddQuery = searchParams.get('add') === 'true';

  const [equipment, setEquipment] = useState<OwnerEquipment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingEquipment, setEditingEquipment] =
    useState<OwnerEquipment | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deletingId, setDeletingId] = useState('');

  useEffect(() => {
    setEditingEquipment(null);
    setFormError('');
    setShowForm(isAddQuery);
  }, [pathname, isAddQuery]);

  useEffect(() => {
    function handleOpenList() {
      setEditingEquipment(null);
      setFormError('');
      setShowForm(false);
    }

    window.addEventListener('geargrid-open-equipment-list', handleOpenList);
    return () => {
      window.removeEventListener(
        'geargrid-open-equipment-list',
        handleOpenList,
      );
    };
  }, []);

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

      try {
        const response = await fetch(`${apiUrl}/equipment/owner/mine`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store',
        });

        if (response.status === 401) {
          localStorage.removeItem('geargridToken');
          localStorage.removeItem('geargridUser');
          router.replace('/login');
          return;
        }

        if (!response.ok) {
          const result: EquipmentResponse = await response.json();
          setError(result.message || 'Could not load your equipment.');
          setIsLoading(false);
          return;
        }

        const result: OwnerEquipment[] = await response.json();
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
  }, [router]);

  function openAddForm() {
    setEditingEquipment(null);
    setFormError('');
    setShowForm(true);
  }

  function openEditForm(item: OwnerEquipment) {
    setEditingEquipment(item);
    setFormError('');
    setShowForm(true);
  }

  async function saveEquipment(values: OwnerEquipmentFormValues) {
    const token = localStorage.getItem('geargridToken');

    if (!token) {
      router.replace('/login');
      return;
    }

    const apiUrl = (
      process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
    ).replace(/\/$/, '');

    const normalizedValues = {
      ...values,
      name: values.name.trim(),
      description: values.description.trim(),
      category: values.category.trim(),
      location: values.location.trim(),
      condition: values.condition.trim(),
      brand: values.brand.trim(),
      model: values.model.trim(),
      image: values.image.trim(),
      terms: values.terms.trim(),
      rentalPrice: Number(values.rentalPrice),
      availableQuantity: Number(values.availableQuantity),
    };

    const isEditing = Boolean(editingEquipment);

    let payload: Record<string, string | number> = normalizedValues;

    if (isEditing && editingEquipment) {
      const initial = makeEditForm(editingEquipment);
      const changedFields: Record<string, string | number> = {};

      if (normalizedValues.name !== initial.name.trim()) {
        changedFields.name = normalizedValues.name;
      }
      if (normalizedValues.description !== initial.description.trim()) {
        changedFields.description = normalizedValues.description;
      }
      if (normalizedValues.category !== initial.category.trim()) {
        changedFields.category = normalizedValues.category;
      }
      if (normalizedValues.location !== initial.location.trim()) {
        changedFields.location = normalizedValues.location;
      }
      if (normalizedValues.condition !== initial.condition.trim()) {
        changedFields.condition = normalizedValues.condition;
      }
      if (normalizedValues.brand !== initial.brand.trim()) {
        changedFields.brand = normalizedValues.brand;
      }
      if (normalizedValues.model !== initial.model.trim()) {
        changedFields.model = normalizedValues.model;
      }
      if (normalizedValues.image !== initial.image.trim()) {
        changedFields.image = normalizedValues.image;
      }
      if (normalizedValues.terms !== initial.terms.trim()) {
        changedFields.terms = normalizedValues.terms;
      }
      if (normalizedValues.rentalPrice !== Number(initial.rentalPrice)) {
        changedFields.rentalPrice = normalizedValues.rentalPrice;
      }
      if (normalizedValues.rentalType !== initial.rentalType) {
        changedFields.rentalType = normalizedValues.rentalType;
      }
      if (
        normalizedValues.availableQuantity !== Number(initial.availableQuantity)
      ) {
        changedFields.availableQuantity = normalizedValues.availableQuantity;
      }

      if (Object.keys(changedFields).length === 0) {
        setShowForm(false);
        setEditingEquipment(null);
        return;
      }

      payload = changedFields;
    }

    const url = isEditing
      ? `${apiUrl}/equipment/${editingEquipment?._id}`
      : `${apiUrl}/equipment`;

    setIsSaving(true);
    setFormError('');

    try {
      const response = await fetch(url, {
        method: isEditing ? 'PATCH' : 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      const result: EquipmentResponse = await response.json();

      if (response.status === 401) {
        localStorage.removeItem('geargridToken');
        localStorage.removeItem('geargridUser');
        router.replace('/login');
        return;
      }

      if (!response.ok) {
        setFormError(
          result.message ||
            'Could not save equipment. Please check the information.',
        );
        return;
      }

      const newEquipment = result.equipment;

      if (editingEquipment) {
        setEquipment(items =>
          items.map(item =>
            item._id === editingEquipment._id
              ? { ...item, ...payload, ...(newEquipment || {}) }
              : item,
          ),
        );
      } else if (newEquipment) {
        setEquipment(items => [newEquipment, ...items]);
      }

      setShowForm(false);
      setEditingEquipment(null);
      if (isAddQuery) {
        router.replace('/owner-equipment');
      }
    } catch {
      setFormError(
        'Could not connect to GearGrid. Check that the server is running.',
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteEquipment(item: OwnerEquipment) {
    const shouldDelete = window.confirm(
      `Delete ${item.name}? This cannot be undone.`,
    );
    if (!shouldDelete) return;

    const token = localStorage.getItem('geargridToken');
    if (!token) {
      router.replace('/login');
      return;
    }

    const apiUrl = (
      process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
    ).replace(/\/$/, '');
    setError('');
    setDeletingId(item._id);

    try {
      const response = await fetch(`${apiUrl}/equipment/${item._id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const result: EquipmentResponse = await response.json();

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

      setEquipment(items =>
        items.filter(savedItem => savedItem._id !== item._id),
      );
    } catch {
      setError(
        'Could not connect to GearGrid. Check that the server is running.',
      );
    } finally {
      setDeletingId('');
    }
  }

  const totalUnits = equipment.reduce(
    (sum, item) => sum + (Number(item.availableQuantity) || 0),
    0,
  );

  return (
    <OwnerWorkspaceLayout
      activeItem={
        showForm && !editingEquipment ? 'Add Equipment' : 'My Equipment'
      }
    >
      <section className="min-w-0">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#ffad00]/30 bg-[#ffad00]/10 px-3 py-1 text-xs font-semibold tracking-wider text-[#ffad00]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ffad00]" />
              OWNER ACCOUNT
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              My Equipment
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#a0aec4]">
              Add a listing, update its details, or remove equipment you no
              longer rent.
            </p>
          </div>

          {!showForm && (
            <button
              onClick={openAddForm}
              className="inline-flex w-fit items-center gap-2 rounded-xl bg-gradient-to-r from-[#ffc83d] to-[#ffad00] px-5 py-3 text-sm font-semibold text-[#101522] shadow-lg shadow-[#ffad00]/20 transition duration-200 hover:-translate-y-0.5 hover:shadow-[#ffad00]/40"
            >
              <Icon name="plus" />
              Add Equipment
            </button>
          )}
        </div>

        {!isLoading && !error && equipment.length > 0 && !showForm && (
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="relative overflow-hidden rounded-2xl border border-[#202c42] bg-[#111a2e] p-4">
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#ffad00]/15 to-transparent opacity-70" />
              <p className="relative text-xs font-semibold uppercase tracking-wider text-[#8391a8]">
                Total Listings
              </p>
              <p className="relative mt-2 text-2xl font-bold text-[#ffad00]">
                {equipment.length}
              </p>
            </div>
            <div className="relative overflow-hidden rounded-2xl border border-[#202c42] bg-[#111a2e] p-4">
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-400/15 to-transparent opacity-70" />
              <p className="relative text-xs font-semibold uppercase tracking-wider text-[#8391a8]">
                Units Available
              </p>
              <p className="relative mt-2 text-2xl font-bold text-emerald-400">
                {totalUnits}
              </p>
            </div>
          </div>
        )}

        {showForm && (
          <OwnerEquipmentForm
            key={editingEquipment?._id || 'new-equipment'}
            initialValues={
              editingEquipment
                ? makeEditForm(editingEquipment)
                : makeEmptyForm()
            }
            isSaving={isSaving}
            submitLabel={editingEquipment ? 'Save Changes' : 'Add Equipment'}
            errorMessage={formError}
            onCancel={() => {
              setShowForm(false);
              setEditingEquipment(null);
              if (isAddQuery) {
                router.replace('/owner-equipment');
              }
            }}
            onSubmit={saveEquipment}
          />
        )}

        {error && (
          <p
            role="alert"
            className="mt-8 rounded-xl border border-red-500/40 bg-[#251522] p-5 text-red-200"
          >
            {error}
          </p>
        )}

        {isLoading && !showForm && <SkeletonList />}

        {!isLoading && !error && equipment.length === 0 && !showForm && (
          <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-[#2a3852] bg-[#111a2e] px-6 py-14 text-center">
            <span className="grid h-16 w-16 place-items-center rounded-2xl bg-[#ffad00]/10 text-[#ffad00]">
              <svg
                viewBox="0 0 24 24"
                className="h-8 w-8"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m4 8 8-4 8 4-8 4-8-4Zm0 0v8l8 4 8-4V8m-8 4v8"
                />
              </svg>
            </span>
            <h2 className="mt-5 text-lg font-semibold">
              No equipment listed yet
            </h2>
            <p className="mt-2 max-w-sm text-sm leading-6 text-[#a0aec4]">
              Add your first listing and it will appear here for you to manage.
            </p>
            <button
              onClick={openAddForm}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#ffad00] px-5 py-3 text-sm font-semibold text-[#101522] transition hover:bg-[#ffc247]"
            >
              <Icon name="plus" />
              Add your first equipment
            </button>
          </div>
        )}

        {!isLoading && equipment.length > 0 && !showForm && (
          <div className="mt-8 space-y-5">
            {equipment.map(item => (
              <article
                key={item._id}
                className="group grid overflow-hidden rounded-2xl border border-[#202c42] bg-[#111a2e] transition duration-200 hover:-translate-y-0.5 hover:border-[#ffad00]/40 hover:shadow-[0_20px_50px_-30px_rgba(255,173,0,0.35)] sm:grid-cols-[230px_1fr]"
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
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b1223]/60 to-transparent" />
                  <span className="absolute left-3 top-3 rounded-full border border-[#ffad00]/40 bg-[#0b1223]/80 px-3 py-1 text-xs font-semibold text-[#ffcf70] backdrop-blur">
                    {item.category}
                  </span>
                </div>

                <div className="flex min-w-0 flex-col p-5 sm:p-6">
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <h2 className="truncate text-xl font-semibold">
                        {item.name}
                      </h2>
                      <p className="mt-2 inline-flex items-center gap-1.5 text-sm text-[#a0aec4]">
                        <Icon name="pin" />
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

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-[#202c42] bg-[#0c1424] px-4 py-3">
                      <p className="text-[11px] uppercase tracking-wider text-[#8391a8]">
                        Rate
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#ffad00]">
                        {formatPrice(item.rentalPrice)}
                        <span className="font-normal text-[#a0aec4]">
                          {' '}
                          / {item.rentalType.toLowerCase()}
                        </span>
                      </p>
                    </div>
                    <div className="rounded-xl border border-[#202c42] bg-[#0c1424] px-4 py-3">
                      <p className="text-[11px] uppercase tracking-wider text-[#8391a8]">
                        Available
                      </p>
                      <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-white">
                        <Icon name="box" />
                        {item.availableQuantity}{' '}
                        {item.availableQuantity === 1 ? 'unit' : 'units'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-3 border-t border-[#202c42] pt-4">
                    <Link
                      href={`/equipment/${item._id}`}
                      className="inline-flex items-center gap-2 rounded-lg border border-sky-400/40 bg-sky-400/10 px-4 py-2 text-sm font-semibold text-sky-300 transition hover:bg-sky-400/20"
                    >
                      <Icon name="eye" />
                      View Details
                    </Link>
                    <button
                      onClick={() => openEditForm(item)}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#34425a] px-4 py-2 text-sm font-semibold transition hover:border-[#ffad00] hover:bg-[#ffad00]/10 hover:text-[#ffcf70]"
                    >
                      <Icon name="edit" />
                      Edit
                    </button>
                    <button
                      onClick={() => void deleteEquipment(item)}
                      disabled={deletingId === item._id}
                      className="inline-flex items-center gap-2 rounded-lg border border-red-500/40 px-4 py-2 text-sm font-semibold text-red-200 transition hover:bg-red-950/50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Icon name="trash" />
                      {deletingId === item._id ? 'Deleting...' : 'Delete'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </OwnerWorkspaceLayout>
  );
}

export default function OwnerEquipmentPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] bg-[#0b1020] p-8 text-white">
          Loading...
        </div>
      }
    >
      <OwnerEquipmentContent />
    </Suspense>
  );
}
