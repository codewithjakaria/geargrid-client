'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import CustomerWorkspaceLayout from '@/components/customer-workspace-layout';

type CustomerBooking = {
  _id: string;
  equipment?: { name?: string };
  rentalStartDate: string;
  rentalEndDate: string;
  requiredQuantity: number;
  totalAmount: number;
  paymentStatus: string;
  bookingStatus: string;
};

type BookingsResponse = {
  bookings?: CustomerBooking[];
  message?: string;
};

function formatDate(dateString: string) {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toISOString().split('T')[0];
}

function formatPrice(amount: number) {
  return new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function CustomerDashboardPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState<CustomerBooking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadBookings() {
      const token = localStorage.getItem('geargridToken');
      if (!token) {
        router.replace('/login');
        return;
      }

      // Owner ও Admin-কে নিজেদের ড্যাশবোর্ডে পাঠানো
      try {
        const savedUser = localStorage.getItem('geargridUser');
        const role = (
          (JSON.parse(savedUser || '{}') as { role?: string }).role ||
          'customer'
        ).toLowerCase();

        if (role === 'admin') {
          router.replace('/admin-dashboard');
          return;
        }
        if (role === 'owner') {
          router.replace('/owner-dashboard');
          return;
        }
      } catch {
        // সংরক্ষিত ইউজার পড়া না গেলে customer ধরে এগোবে
      }

      const apiUrl = (
        process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
      ).replace(/\/$/, '');

      try {
        const response = await fetch(`${apiUrl}/bookings/my-rentals`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store',
        });

        if (response.status === 401) {
          localStorage.removeItem('geargridToken');
          localStorage.removeItem('geargridUser');
          router.replace('/login');
          return;
        }

        const result: BookingsResponse | CustomerBooking[] =
          await response.json();

        if (!response.ok) {
          setError(
            (result as BookingsResponse).message ||
              'Could not load your rentals.',
          );
          setIsLoading(false);
          return;
        }

        const list = Array.isArray(result) ? result : result.bookings || [];
        setBookings(list);
        setIsLoading(false);
      } catch {
        setError(
          'Could not connect to GearGrid. Check that the server is running.',
        );
        setIsLoading(false);
      }
    }

    void loadBookings();
  }, [router]);

  return (
    <CustomerWorkspaceLayout activeItem="My Rentals">
      <section className="rounded-2xl border border-[#1a2438] bg-[#0b1221] p-5 sm:p-7">
        {/* Card Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1a2438] pb-5">
          <h1 className="text-xl font-bold text-white sm:text-2xl">
            My Rentals
          </h1>
          <Link
            href="/equipment"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#ffad00] transition hover:text-[#ffc84d]"
          >
            Book New Gear
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        {/* Error */}
        {error && (
          <p
            role="alert"
            className="mt-5 rounded-xl border border-red-500/40 bg-[#251522] p-4 text-sm text-red-200"
          >
            {error}
          </p>
        )}

        {/* Loading */}
        {isLoading && (
          <div className="mt-6 space-y-3 animate-pulse">
            {[0, 1, 2, 3].map(row => (
              <div key={row} className="h-14 rounded-xl bg-[#111b30]" />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && bookings.length === 0 && (
          <div className="py-14 text-center">
            <p className="text-base font-semibold text-white">No rentals yet</p>
            <p className="mt-1.5 text-sm text-[#8b9ab2]">
              Browse available equipment and book your first rental.
            </p>
            <Link
              href="/equipment"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#ffad00] px-5 py-2.5 text-sm font-semibold text-[#101522] transition hover:bg-[#ffc247]"
            >
              Browse Equipment
            </Link>
          </div>
        )}

        {/* Rentals Table */}
        {!isLoading && bookings.length > 0 && (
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
                {bookings.map(item => (
                  <tr
                    key={item._id}
                    className="transition hover:bg-[#101a2e]/70"
                  >
                    <td className="py-4 pr-4">
                      <p className="font-semibold text-white">
                        {item.equipment?.name || 'GearGrid Equipment'}
                      </p>
                      <p className="mt-0.5 text-xs text-[#7c8ba4]">
                        Qty: {item.requiredQuantity}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-xs text-[#b8c4d8]">
                      <span>{formatDate(item.rentalStartDate)}</span>
                      <span className="mx-1.5 text-[#64748b]">→</span>
                      <span>{formatDate(item.rentalEndDate)}</span>
                    </td>

                    <td className="px-4 py-4 font-semibold text-white">
                      {formatPrice(item.totalAmount)}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex rounded-md px-2.5 py-1 text-xs font-semibold ${
                          item.paymentStatus === 'Paid'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {item.paymentStatus}
                      </span>
                    </td>

                    <td className="py-4 pl-4 text-right">
                      <span
                        className={`inline-flex rounded-md px-2.5 py-1 text-xs font-semibold ${
                          item.bookingStatus === 'Completed'
                            ? 'bg-slate-500/15 text-slate-300'
                            : 'bg-sky-500/15 text-sky-300'
                        }`}
                      >
                        {item.bookingStatus}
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
