'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import OwnerEquipmentForm, { type OwnerEquipmentFormValues } from '@/components/owner-equipment-form';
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

export default function OwnerEquipmentPage() {
  const router = useRouter();
  const [equipment, setEquipment] = useState<OwnerEquipment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingEquipment, setEditingEquipment] = useState<OwnerEquipment | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deletingId, setDeletingId] = useState('');

  useEffect(() => {
    async function loadEquipment() {
      const token = localStorage.getItem('geargridToken');

      if (!token) {
        router.replace('/login');
        return;
      }

      if (new URLSearchParams(window.location.search).get('add') === 'true') {
        setShowForm(true);
      }

      const apiUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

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
        setError('Could not connect to GearGrid. Check that the server is running.');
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

    const apiUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
    const equipmentData = {
      ...values,
      rentalPrice: Number(values.rentalPrice),
      availableQuantity: Number(values.availableQuantity),
    };
    const isEditing = Boolean(editingEquipment);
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
        body: JSON.stringify(equipmentData),
      });
      const result: EquipmentResponse = await response.json();

      if (response.status === 401) {
        localStorage.removeItem('geargridToken');
        localStorage.removeItem('geargridUser');
        router.replace('/login');
        return;
      }

      if (!response.ok) {
        setFormError(result.message || 'Could not save equipment. Please check the information.');
        return;
      }

      if (editingEquipment) {
        setEquipment((items) => items.map((item) => (
          item._id === editingEquipment._id ? { ...item, ...equipmentData } : item
        )));
      } else if (result.equipment) {
        setEquipment((items) => [result.equipment, ...items]);
      }

      setShowForm(false);
      setEditingEquipment(null);
      if (new URLSearchParams(window.location.search).get('add') === 'true') {
        router.replace('/owner-equipment');
      }
    } catch {
      setFormError('Could not connect to GearGrid. Check that the server is running.');
    } finally {
      setIsSaving(false);
    }
  }

  async function deleteEquipment(item: OwnerEquipment) {
    const shouldDelete = window.confirm(`Delete ${item.name}? This cannot be undone.`);
    if (!shouldDelete) return;

    const token = localStorage.getItem('geargridToken');
    if (!token) {
      router.replace('/login');
      return;
    }

    const apiUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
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

      setEquipment((items) => items.filter((savedItem) => savedItem._id !== item._id));
    } catch {
      setError('Could not connect to GearGrid. Check that the server is running.');
    } finally {
      setDeletingId('');
    }
  }

  return (
    <OwnerWorkspaceLayout activeItem={showForm && !editingEquipment ? 'Add Equipment' : 'My Equipment'}>
      <section className="min-w-0">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-sm font-semibold text-[#ffad00]">OWNER ACCOUNT</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">My Equipment</h1>
            <p className="mt-3 text-sm leading-6 text-[#a0aec4]">
              Add a listing, update its details, or remove equipment you no longer rent.
            </p>
          </div>

          {!showForm && (
            <button onClick={openAddForm} className="w-fit rounded-lg bg-[#ffad00] px-5 py-3 font-semibold text-[#101522] transition hover:bg-[#ffc247]">
              Add Equipment
            </button>
          )}
        </div>

        {showForm && (
          <OwnerEquipmentForm
            key={editingEquipment?._id || 'new-equipment'}
            initialValues={editingEquipment ? makeEditForm(editingEquipment) : makeEmptyForm()}
            isSaving={isSaving}
            submitLabel={editingEquipment ? 'Save Changes' : 'Add Equipment'}
            errorMessage={formError}
            onCancel={() => {
              setShowForm(false);
              setEditingEquipment(null);
              if (new URLSearchParams(window.location.search).get('add') === 'true') {
                router.replace('/owner-equipment');
              }
            }}
            onSubmit={saveEquipment}
          />
        )}

        {error && (
          <p role="alert" className="mt-8 rounded-xl border border-red-500/40 bg-[#251522] p-5 text-red-200">
            {error}
          </p>
        )}

        {isLoading && (
          <p className="mt-8 rounded-xl border border-[#202c42] bg-[#111a2e] p-5 text-[#a0aec4]">
            Loading your equipment...
          </p>
        )}

        {!isLoading && !error && equipment.length === 0 && (
          <div className="mt-8 rounded-xl border border-[#202c42] bg-[#111a2e] p-6">
            <h2 className="text-lg font-semibold">No equipment listed yet</h2>
            <p className="mt-2 text-sm text-[#a0aec4]">
              Add your first listing and it will appear here for you to manage.
            </p>
          </div>
        )}

        {!isLoading && equipment.length > 0 && (
          <div className="mt-8 space-y-4">
            {equipment.map((item) => (
              <article key={item._id} className="grid gap-5 rounded-xl border border-[#202c42] bg-[#111a2e] p-5 sm:grid-cols-[180px_1fr] sm:p-6">
                <div
                  role="img"
                  aria-label={item.name}
                  className="min-h-36 rounded-lg bg-[#0b1223] bg-cover bg-center"
                  style={item.image ? { backgroundImage: `url("${item.image}")` } : undefined}
                />

                <div>
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div>
                      <p className="text-sm font-medium text-[#ffad00]">{item.category}</p>
                      <h2 className="mt-1 text-lg font-semibold">{item.name}</h2>
                      <p className="mt-1 text-sm text-[#a0aec4]">{item.location}</p>
                    </div>
                    <span className="w-fit rounded-full border border-[#ffad00]/40 px-3 py-1 text-sm text-[#ffcf70]">
                      {item.status}
                    </span>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-x-8 gap-y-2 border-t border-[#202c42] pt-4 text-sm">
                    <p>
                      <span className="text-[#8391a8]">Rate: </span>
                      {formatPrice(item.rentalPrice)} / {item.rentalType.toLowerCase()}
                    </p>
                    <p>
                      <span className="text-[#8391a8]">Available: </span>
                      {item.availableQuantity}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-3">
                    <button onClick={() => openEditForm(item)} className="rounded-lg border border-[#34425a] px-4 py-2 text-sm font-semibold hover:border-[#ffad00] hover:text-[#ffcf70]">
                      Edit
                    </button>
                    <button onClick={() => void deleteEquipment(item)} disabled={deletingId === item._id} className="rounded-lg border border-red-500/50 px-4 py-2 text-sm font-semibold text-red-200 hover:bg-red-950/50 disabled:opacity-60">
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
