'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

type OwnerEquipment = {
  _id: string;
  name: string;
  category: string;
  location: string;
  rentalPrice: number;
  rentalType: string;
  availableQuantity: number;
  status: string;
  image?: string;
};

type EquipmentResponse = {
  message?: string;
};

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

  useEffect(() => {
    async function loadEquipment() {
      const token = localStorage.getItem('geargridToken');

      if (!token) {
        router.replace('/login');
        return;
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

  return (
    <main className="min-h-[70vh] bg-[#0b1020] px-5 py-14 text-white sm:py-16 lg:px-16">
      <section className="mx-auto max-w-[1100px]">
        <p className="text-sm font-semibold text-[#ffad00]">OWNER ACCOUNT</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">My Equipment</h1>
        <p className="mt-3 text-sm leading-6 text-[#a0aec4]">
          Check your listings and see whether each one is approved.
        </p>

        {isLoading && (
          <p className="mt-8 rounded-xl border border-[#202c42] bg-[#111a2e] p-5 text-[#a0aec4]">
            Loading your equipment...
          </p>
        )}

        {error && (
          <p role="alert" className="mt-8 rounded-xl border border-red-500/40 bg-[#251522] p-5 text-red-200">
            {error}
          </p>
        )}

        {!isLoading && !error && equipment.length === 0 && (
          <div className="mt-8 rounded-xl border border-[#202c42] bg-[#111a2e] p-6">
            <h2 className="text-lg font-semibold">No equipment listed yet</h2>
            <p className="mt-2 text-sm text-[#a0aec4]">
              Your equipment listings will appear here after you add them.
            </p>
          </div>
        )}

        {!isLoading && !error && equipment.length > 0 && (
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
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
