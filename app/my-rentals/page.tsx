'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import CustomerWorkspaceLayout from '@/components/customer-workspace-layout';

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
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return date;
  return parsedDate.toISOString().split('T')[0];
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

      const apiUrl = (
        process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
      ).replace(/\/$/, '');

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
        setError(
          'Could not connect to GearGrid. Check that the server is running.',
        );
        setIsLoading(false);
      }
    }

    void loadRentals();
  }, [router]);

  return (
    <CustomerWorkspaceLayout activeItem="My Rentals">
      <section className="rounded-2xl border border-[#1a2438] bg-[#0b1221] p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1a2438] pb-5">
          <div>
            <h1 className="text-xl font-bold text-white sm:text-2xl">
              My Rentals
            </h1>
            <p className="mt-1 text-xs text-[#7c8ba4]">
              Check your rental dates, booking status, and payment status here.
            </p>
          </div>

          <Link
            href="/equipment"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#ffad00] transition hover:text-[#ffc84d]"
          >
            Book New Gear
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        {isLoading && (
          <div className="mt-6 space-y-3 animate-pulse">
            {[0, 1, 2, 3].map(row => (
              <div key={row} className="h-14 rounded-xl bg-[#111b30]" />
            ))}
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="mt-6 rounded-xl border border-red-500/40 bg-[#251522] p-4 text-sm text-red-200"
          >
            {error}
          </p>
        )}

        {!isLoading && !error && rentals.length === 0 && (
          <div className="py-14 text-center">
            <h2 className="text-lg font-semibold text-white">No rentals yet</h2>
            <p className="mt-2 text-sm text-[#8b9ab2]">
              When you book equipment, it will appear here.
            </p>
            <Link
              href="/equipment"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#ffad00] px-5 py-2.5 text-sm font-semibold text-[#101522] transition hover:bg-[#ffc247]"
            >
              Browse equipment
            </Link>
          </div>
        )}

        {!isLoading && !error && rentals.length > 0 && (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#1a2438] text-xs font-medium text-[#7c8ba4]">
                  <th className="py-3.5 pr-4 font-medium">Equipment</th>
                  <th className="px-4 py-3.5 font-medium">Dates</th>
                  <th className="px-4 py-3.5 font-medium">Amount</th>
                  <th className="px-4 py-3.5 font-medium">Payment</th>
                  <th className="py-3.5 pl-4 text-right font-medium">
                    Booking Status
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#151f33] text-sm">
                {rentals.map(rental => (
                  <tr
                    key={rental._id}
                    className="transition hover:bg-[#101a2e]/70"
                  >
                    <td className="py-4 pr-4">
                      <p className="font-semibold text-white">
                        {rental.equipment?.name || 'GearGrid equipment'}
                      </p>
                      <p className="mt-0.5 text-xs text-[#7c8ba4]">
                        Qty: {rental.requiredQuantity}
                        {rental.equipment?.location
                          ? ` · ${rental.equipment.location}`
                          : ''}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-xs text-[#b8c4d8]">
                      <span>{formatDate(rental.rentalStartDate)}</span>
                      <span className="mx-1.5 text-[#64748b]">→</span>
                      <span>{formatDate(rental.rentalEndDate)}</span>
                    </td>

                    <td className="px-4 py-4 font-semibold text-white">
                      {formatPrice(rental.totalAmount)}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex rounded-md px-2.5 py-1 text-xs font-semibold ${
                          rental.paymentStatus === 'Paid'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {rental.paymentStatus}
                      </span>
                    </td>

                    <td className="py-4 pl-4 text-right">
                      <span
                        className={`inline-flex rounded-md px-2.5 py-1 text-xs font-semibold ${
                          rental.bookingStatus === 'Completed'
                            ? 'bg-slate-500/15 text-slate-300'
                            : 'bg-sky-500/15 text-sky-300'
                        }`}
                      >
                        {rental.bookingStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </CustomerWorkspaceLayout>
  );
}
