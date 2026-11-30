'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

type Rental = {
  _id: string;
  equipment?: {
    name?: string;
    location?: string;
  };
  rentalStartDate: string;
  rentalEndDate: string;
  requiredQuantity: number;
  totalAmount: number;
  paymentStatus: string;
  bookingStatus: string;
};

type RentalsResponse = {
  bookings?: Rental[];
  message?: string;
};

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 0,
  }).format(price);
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function MyRentalsPage() {
  const router = useRouter();
  const [rentals, setRentals] = useState<Rental[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadRentals() {
      const token = localStorage.getItem('geargridToken');

      if (!token) {
        router.replace('/login');
        return;
      }

      const apiUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

      try {
        const response = await fetch(`${apiUrl}/bookings/my-rentals`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store',
        });
        const result: RentalsResponse = await response.json();

        if (response.status === 401) {
          localStorage.removeItem('geargridToken');
          localStorage.removeItem('geargridUser');
          router.replace('/login');
          return;
        }

        if (!response.ok) {
          setError(result.message || 'Could not load your rentals.');
          setIsLoading(false);
          return;
        }

        setRentals(result.bookings || []);
        setIsLoading(false);
      } catch {
        setError('Could not connect to GearGrid. Check that the server is running.');
        setIsLoading(false);
      }
    }

    void loadRentals();
  }, [router]);

  return (
    <main className="min-h-[70vh] bg-[#0b1020] px-5 py-14 text-white sm:py-16 lg:px-16">
      <section className="mx-auto max-w-[1100px]">
        <p className="text-sm font-semibold text-[#ffad00]">CUSTOMER ACCOUNT</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">My Rentals</h1>
        <p className="mt-3 text-sm leading-6 text-[#a0aec4]">
          Check your rental dates, booking status, and payment status here.
        </p>

        {isLoading && (
          <p className="mt-8 rounded-xl border border-[#202c42] bg-[#111a2e] p-5 text-[#a0aec4]">
            Loading your rentals...
          </p>
        )}

        {error && (
          <p role="alert" className="mt-8 rounded-xl border border-red-500/40 bg-[#251522] p-5 text-red-200">
            {error}
          </p>
        )}

        {!isLoading && !error && rentals.length === 0 && (
          <div className="mt-8 rounded-xl border border-[#202c42] bg-[#111a2e] p-6">
            <h2 className="text-lg font-semibold">No rentals yet</h2>
            <p className="mt-2 text-sm text-[#a0aec4]">
              When you book equipment, it will appear here.
            </p>
            <Link
              href="/equipment"
              className="mt-5 inline-block rounded-lg bg-[#ff9d00] px-5 py-3 text-sm font-semibold text-[#111827] hover:bg-[#ffb52e]"
            >
              Browse equipment
            </Link>
          </div>
        )}

        {!isLoading && !error && rentals.length > 0 && (
          <div className="mt-8 space-y-4">
            {rentals.map((rental) => (
              <article key={rental._id} className="rounded-xl border border-[#202c42] bg-[#111a2e] p-5 sm:p-6">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                  <div>
                    <h2 className="text-lg font-semibold">
                      {rental.equipment?.name || 'GearGrid equipment'}
                    </h2>
                    {rental.equipment?.location && (
                      <p className="mt-1 text-sm text-[#a0aec4]">{rental.equipment.location}</p>
                    )}
                  </div>
                  <span className="w-fit rounded-full border border-[#ffad00]/40 px-3 py-1 text-sm text-[#ffcf70]">
                    {rental.bookingStatus}
                  </span>
                </div>

                <dl className="mt-5 grid gap-4 border-t border-[#202c42] pt-5 text-sm sm:grid-cols-2 lg:grid-cols-4">
                  <div>
                    <dt className="text-[#8391a8]">Rental dates</dt>
                    <dd className="mt-1">{formatDate(rental.rentalStartDate)} – {formatDate(rental.rentalEndDate)}</dd>
                  </div>
                  <div>
                    <dt className="text-[#8391a8]">Quantity</dt>
                    <dd className="mt-1">{rental.requiredQuantity}</dd>
                  </div>
                  <div>
                    <dt className="text-[#8391a8]">Total</dt>
                    <dd className="mt-1">{formatPrice(rental.totalAmount)}</dd>
                  </div>
                  <div>
                    <dt className="text-[#8391a8]">Payment</dt>
                    <dd className="mt-1">{rental.paymentStatus}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
