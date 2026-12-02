'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import OwnerWorkspaceLayout from '@/components/owner-workspace-layout';

type OwnerRental = {
  _id: string;
  equipment?: {
    name?: string;
    location?: string;
    image?: string;
  };
  customer?: {
    name?: string;
    email?: string;
  };
  rentalStartDate: string;
  rentalEndDate: string;
  requiredQuantity: number;
  totalAmount: number;
  paymentStatus: string;
  bookingStatus: string;
  contactNumber?: string;
  deliveryAddress?: string;
};

type RentalsResponse = {
  bookings?: OwnerRental[];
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

export default function OwnerRentalsPage() {
  const router = useRouter();
  const [rentals, setRentals] = useState<OwnerRental[]>([]);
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
        const response = await fetch(`${apiUrl}/bookings/owner-rentals`, {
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
          setError(result.message || 'Could not load your rental requests.');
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
    <OwnerWorkspaceLayout>
      <section className="min-w-0">
        <p className="text-sm font-semibold text-[#ffad00]">OWNER ACCOUNT</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">My Rentals</h1>
        <p className="mt-3 text-sm leading-6 text-[#a0aec4]">
          See who booked your equipment, rental dates, and payment status.
        </p>

        {isLoading && (
          <p className="mt-8 rounded-xl border border-[#202c42] bg-[#111a2e] p-5 text-[#a0aec4]">
            Loading rental requests...
          </p>
        )}

        {error && (
          <p role="alert" className="mt-8 rounded-xl border border-red-500/40 bg-[#251522] p-5 text-red-200">
            {error}
          </p>
        )}

        {!isLoading && !error && rentals.length === 0 && (
          <div className="mt-8 rounded-xl border border-[#202c42] bg-[#111a2e] p-6">
            <h2 className="text-lg font-semibold">No rental requests yet</h2>
            <p className="mt-2 text-sm text-[#a0aec4]">
              Customer bookings for your equipment will show here.
            </p>
          </div>
        )}

        {!isLoading && !error && rentals.length > 0 && (
          <div className="mt-8 space-y-4">
            {rentals.map((rental) => (
              <article key={rental._id} className="rounded-xl border border-[#202c42] bg-[#111a2e] p-5 sm:p-6">
                <div className="flex flex-col gap-5 sm:flex-row">
                  {rental.equipment?.image && (
                    <div
                      role="img"
                      aria-label={rental.equipment.name || 'Booked equipment'}
                      className="h-40 w-full shrink-0 rounded-lg bg-[#0b1223] bg-cover bg-center sm:w-52"
                      style={{ backgroundImage: `url("${rental.equipment.image}")` }}
                    />
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div>
                        <p className="text-sm font-medium text-[#ffad00]">{rental.equipment?.location || 'Equipment location unavailable'}</p>
                        <h2 className="mt-1 text-lg font-semibold">{rental.equipment?.name || 'GearGrid equipment'}</h2>
                      </div>
                      <span className="w-fit rounded-full border border-[#ffad00]/40 px-3 py-1 text-sm text-[#ffcf70]">
                        {rental.bookingStatus}
                      </span>
                    </div>

                    <dl className="mt-5 grid gap-4 border-t border-[#202c42] pt-5 text-sm sm:grid-cols-2 lg:grid-cols-3">
                      <div>
                        <dt className="text-[#8391a8]">Customer</dt>
                        <dd className="mt-1">{rental.customer?.name || 'Name not provided'}</dd>
                        {rental.customer?.email && <dd className="mt-1 break-all text-[#a0aec4]">{rental.customer.email}</dd>}
                      </div>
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
                      {rental.contactNumber && (
                        <div>
                          <dt className="text-[#8391a8]">Contact number</dt>
                          <dd className="mt-1">{rental.contactNumber}</dd>
                        </div>
                      )}
                      {rental.deliveryAddress && (
                        <div className="sm:col-span-2 lg:col-span-3">
                          <dt className="text-[#8391a8]">Delivery address</dt>
                          <dd className="mt-1">{rental.deliveryAddress}</dd>
                        </div>
                      )}
                    </dl>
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
