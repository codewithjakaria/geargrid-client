'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { FavoriteButton } from '@/components/favorite-button';
import { BookingModal } from '@/components/booking-modal';

type Equipment = {
  _id: string;
  name: string;
  description: string;
  category: string;
  location: string;
  rentalPrice: number;
  rentalType: string;
  availableQuantity: number;
  condition?: string;
  brand?: string;
  model?: string;
  image: string;
  terms?: string;
  owner?: {
    name?: string;
    email?: string;
  };
};

type ApiMessage = {
  message?: string;
};

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 0,
  }).format(price);
}

export default function EquipmentDetailsPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(true);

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
        const response = await fetch(`${apiUrl}/equipment/${params.id}`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store',
        });

        if (response.status === 401) {
          localStorage.removeItem('geargridToken');
          router.replace('/login');
          return;
        }

        if (!response.ok) {
          const result: ApiMessage = await response.json();
          setError(result.message || 'This equipment could not be found.');
          setIsLoading(false);
          return;
        }

        const item: Equipment = await response.json();
        setEquipment(item);
        setIsLoading(false);
      } catch {
        setError(
          'Could not connect to GearGrid. Check that the server is running.',
        );
        setIsLoading(false);
      }
    }

    void loadEquipment();
  }, [params.id, router]);

  if (isLoading) {
    return (
      <main className="min-h-[80vh] bg-[#060b16] px-4 py-10 text-white sm:px-6 lg:px-12">
        <div className="mx-auto grid max-w-[1408px] gap-6 animate-pulse lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-6">
            <div className="h-[360px] rounded-2xl border border-[#1a2438] bg-[#0b1221] sm:h-[440px]" />
            <div className="h-48 rounded-2xl border border-[#1a2438] bg-[#0b1221]" />
          </div>
          <div className="h-[520px] rounded-2xl border border-[#1a2438] bg-[#0b1221]" />
        </div>
      </main>
    );
  }

  if (error || !equipment) {
    return (
      <main className="min-h-[80vh] bg-[#060b16] px-4 py-14 text-white sm:px-6 lg:px-12">
        <section className="mx-auto max-w-[1100px] rounded-2xl border border-red-500/35 bg-[#191220] p-7 sm:p-8">
          <h1 className="text-2xl font-bold text-white">
            Equipment details unavailable
          </h1>
          <p className="mt-2.5 text-sm text-[#cbd5e1]">
            {error || 'This equipment could not be found.'}
          </p>
          <Link
            href="/equipment"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#ffad00] px-5 py-2.5 text-sm font-semibold text-[#101522] transition hover:bg-[#ffc247]"
          >
            <span aria-hidden="true">←</span>
            <span>Back to all equipment</span>
          </Link>
        </section>
      </main>
    );
  }

  const isAvailable = equipment.availableQuantity > 0;

  return (
    <main className="min-h-[80vh] bg-[#060b16] px-4 py-8 text-white sm:px-6 sm:py-10 lg:px-12">
      <div className="mx-auto max-w-[1408px]">
        {/* Top Back Link */}
        <div className="mb-6">
          <Link
            href="/equipment"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#9aa9c0] transition hover:text-[#ffad00]"
          >
            <span aria-hidden="true">←</span>
            <span>Back to all equipment</span>
          </Link>
        </div>

        <section className="grid items-start gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Left Column: Image + Overview + Rental Terms */}
          <div className="min-w-0 space-y-6">
            <div className="relative overflow-hidden rounded-2xl border border-[#1a2438] bg-[#0b1221]">
              <div
                role="img"
                aria-label={equipment.name}
                className="h-[320px] w-full bg-cover bg-center sm:h-[440px]"
                style={{ backgroundImage: `url("${equipment.image}")` }}
              />
              <span
                className={`absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold backdrop-blur ${
                  isAvailable
                    ? 'border border-emerald-400/30 bg-[#071414]/85 text-emerald-300'
                    : 'border border-amber-400/30 bg-[#191408]/85 text-amber-300'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isAvailable ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
                {isAvailable
                  ? `${equipment.availableQuantity} units available`
                  : 'Currently booked'}
              </span>
            </div>

            <div className="rounded-2xl border border-[#1a2438] bg-[#0b1221] p-6 sm:p-7">
              <h2 className="text-lg font-bold text-white sm:text-xl">
                Overview & Specifications
              </h2>
              <p className="mt-3 text-sm leading-7 text-[#cbd5e1]">
                {equipment.description}
              </p>

              {(equipment.brand || equipment.model || equipment.condition) && (
                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  {equipment.brand && (
                    <div className="rounded-xl border border-[#1a2438] bg-[#070d1a] px-4 py-3">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-[#7c8ba4]">
                        Brand
                      </p>
                      <p className="mt-1 text-sm font-semibold text-white">
                        {equipment.brand}
                      </p>
                    </div>
                  )}
                  {equipment.model && (
                    <div className="rounded-xl border border-[#1a2438] bg-[#070d1a] px-4 py-3">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-[#7c8ba4]">
                        Model
                      </p>
                      <p className="mt-1 text-sm font-semibold text-white">
                        {equipment.model}
                      </p>
                    </div>
                  )}
                  {equipment.condition && (
                    <div className="rounded-xl border border-[#1a2438] bg-[#070d1a] px-4 py-3">
                      <p className="text-[11px] font-medium uppercase tracking-wider text-[#7c8ba4]">
                        Condition
                      </p>
                      <p className="mt-1 text-sm font-semibold text-white">
                        {equipment.condition}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {equipment.terms && (
                <div className="mt-6 border-t border-[#172136] pt-5">
                  <h3 className="text-sm font-bold text-white">Rental Terms</h3>
                  <p className="mt-2 text-sm leading-6 text-[#9aa9c0]">
                    {equipment.terms}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Pricing, Details, Favorite & Booking */}
          <aside className="min-w-0 rounded-2xl border border-[#1a2438] bg-[#0b1221] p-6 sm:p-7 lg:sticky lg:top-24">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ffad00]/30 bg-[#ffad00]/10 px-3 py-1 text-xs font-semibold text-[#ffad00]">
              {equipment.category}
            </span>

            <h1 className="mt-3 text-2xl font-bold leading-snug text-white sm:text-3xl">
              {equipment.name}
            </h1>

            <div className="mt-4 flex flex-wrap items-baseline justify-between gap-3 border-b border-[#172136] pb-5">
              <p className="m-0 font-mono text-2xl font-bold text-white sm:text-3xl">
                {formatPrice(equipment.rentalPrice)}
                <span className="ml-1.5 font-sans text-sm font-normal text-[#8b9ab2]">
                  / {equipment.rentalType.toLowerCase()}
                </span>
              </p>
              <span className="text-xs font-medium text-[#9aa9c0]">
                Fleet: {equipment.availableQuantity}
              </span>
            </div>

            <dl className="mt-5 space-y-3 border-b border-[#172136] pb-5 text-sm">
              <div className="flex items-center justify-between gap-4">
                <dt className="text-[#8b9ab2]">Depot Location</dt>
                <dd className="font-medium text-white">{equipment.location}</dd>
              </div>
              {equipment.condition && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#8b9ab2]">Condition Grade</dt>
                  <dd className="font-medium text-white">
                    {equipment.condition}
                  </dd>
                </div>
              )}
              {equipment.owner && (
                <div className="flex items-center justify-between gap-4">
                  <dt className="text-[#8b9ab2]">Fleet Owner</dt>
                  <dd className="truncate font-medium text-white">
                    {equipment.owner.name || 'GearGrid owner'}
                  </dd>
                </div>
              )}
            </dl>

            {/* Booking & Favorite Actions */}
            <div className="mt-6 space-y-3">
              <BookingModal equipment={equipment} />
              <FavoriteButton equipmentId={equipment._id} />
            </div>

            {equipment.owner?.email && (
              <div className="mt-6 border-t border-[#172136] pt-4 text-xs text-[#8b9ab2]">
                Owner contact:{' '}
                <span className="font-medium text-[#cbd5e1]">
                  {equipment.owner.email}
                </span>
              </div>
            )}
          </aside>
        </section>
      </div>
    </main>
  );
}
