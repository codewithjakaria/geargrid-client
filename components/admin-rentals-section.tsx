'use client';

import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';

type AdminBooking = {
  _id: string;
  equipment?: { name?: string; location?: string; image?: string };
  customer?: { name?: string; email?: string };
  owner?: { name?: string; email?: string };
  rentalStartDate: string;
  rentalEndDate: string;
  requiredQuantity: number;
  totalAmount: number;
  paymentStatus: string;
  bookingStatus: string;
  createdAt?: string;
};
type BookingListResponse = { bookings?: AdminBooking[]; message?: string };
type ApiMessage = { message?: string };

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 0 }).format(price);
}

function formatDate(date: string) {
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return 'Date unavailable';
  return parsedDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function AdminRentalsSection() {
  const router = useRouter();
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [status, setStatus] = useState('All');
  const [searchText, setSearchText] = useState('');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function loadBookings() {
      const token = localStorage.getItem('geargridToken');
      if (!token) {
        router.replace('/login');
        return;
      }

      const apiUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
      try {
        const response = await fetch(`${apiUrl}/bookings/admin/all`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store',
        });
        const result: BookingListResponse = await response.json();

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
        if (!response.ok) {
          setError(result.message || 'Could not load bookings.');
          setIsLoading(false);
          return;
        }

        setBookings(result.bookings || []);
        setIsLoading(false);
      } catch {
        setError('Could not connect to GearGrid. Check that the server is running.');
        setIsLoading(false);
      }
    }

    void loadBookings();
  }, [router]);

  const visibleBookings = useMemo(() => {
    const searchValue = search.toLowerCase();
    return bookings.filter((booking) => {
      const matchesStatus = status === 'All' || booking.bookingStatus === status;
      const searchableValues = [
        booking._id,
        booking.equipment?.name,
        booking.customer?.name,
        booking.customer?.email,
        booking.owner?.name,
      ].join(' ').toLowerCase();
      return matchesStatus && searchableValues.includes(searchValue);
    });
  }, [bookings, search, status]);

  async function updateBooking(booking: AdminBooking, nextStatus: 'Ongoing' | 'Completed') {
    const token = localStorage.getItem('geargridToken');
    if (!token) {
      router.replace('/login');
      return;
    }

    const apiUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
    setUpdatingId(booking._id);
    setError('');
    setMessage('');

    try {
      const response = await fetch(`${apiUrl}/bookings/admin/${booking._id}/status`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ bookingStatus: nextStatus }),
      });
      const result: ApiMessage = await response.json();

      if (response.status === 401) {
        localStorage.removeItem('geargridToken');
        localStorage.removeItem('geargridUser');
        router.replace('/login');
        return;
      }
      if (!response.ok) {
        setError(result.message || 'Could not update this booking.');
        return;
      }

      setBookings((items) => items.map((item) => (
        item._id === booking._id ? { ...item, bookingStatus: nextStatus } : item
      )));
      setMessage(`Booking #${booking._id.slice(-6)} is now ${nextStatus.toLowerCase()}.`);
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
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#ffbd3f]">Rental activity</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">All Rentals</h1>
        <p className="mt-3 text-sm leading-6 text-[#a0aec4]">Monitor payments and rental progress across the platform.</p>
      </div>

      <div className="mb-5 grid gap-3 rounded-2xl border border-[#202c42] bg-[#111a2e] p-4 sm:grid-cols-[minmax(0,1fr)_220px] sm:p-5">
        <form onSubmit={submitSearch} className="flex gap-2">
          <label className="sr-only" htmlFor="admin-booking-search">Search rentals</label>
          <input id="admin-booking-search" value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder="Search equipment, customer, or booking ID..." className="min-h-11 min-w-0 flex-1 rounded-xl border border-[#34425a] bg-[#0b1223] px-4 text-sm text-white outline-none placeholder:text-[#74839d] focus:border-[#ffad00]" />
          <button type="submit" className="rounded-xl bg-[#ffad00] px-4 text-sm font-semibold text-[#101522] transition hover:bg-[#ffc247]">Search</button>
        </form>
        <label className="grid gap-1 text-xs font-medium text-[#a0aec4]">
          Booking status
          <select value={status} onChange={(event) => setStatus(event.target.value)} className="min-h-11 rounded-xl border border-[#34425a] bg-[#0b1223] px-3 text-sm text-white outline-none focus:border-[#ffad00]">
            <option>All</option>
            <option>Payment Pending</option>
            <option>Confirmed</option>
            <option>Ongoing</option>
            <option>Completed</option>
          </select>
        </label>
      </div>

      {error && <p role="alert" className="mb-5 rounded-xl border border-red-500/40 bg-[#251522] p-4 text-sm text-red-200">{error}</p>}
      {message && <p role="status" className="mb-5 rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-4 text-sm text-emerald-200">{message}</p>}
      {isLoading && <p className="rounded-xl border border-[#202c42] bg-[#111a2e] p-5 text-[#a0aec4]">Loading bookings...</p>}
      {!isLoading && !error && visibleBookings.length === 0 && <p className="rounded-xl border border-[#202c42] bg-[#111a2e] p-6 text-[#a0aec4]">No rentals match these filters.</p>}

      {!isLoading && visibleBookings.length > 0 && (
        <div className="space-y-4">
          {visibleBookings.map((booking) => (
            <article key={booking._id} className="rounded-2xl border border-[#202c42] bg-[#111a2e] p-4 sm:p-5">
              <div className="flex flex-col gap-4 sm:flex-row">
                {booking.equipment?.image && <div role="img" aria-label={booking.equipment.name || 'Rented equipment'} className="h-40 w-full shrink-0 rounded-xl bg-[#0b1223] bg-cover bg-center sm:w-48" style={{ backgroundImage: `url("${booking.equipment.image}")` }} />}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs text-[#8391a8]">Booking #{booking._id.slice(-8)}</p>
                      <h2 className="mt-1 text-lg font-semibold text-white">{booking.equipment?.name || 'GearGrid equipment'}</h2>
                      <p className="mt-1 text-sm text-[#a0aec4]">{booking.equipment?.location || 'Location unavailable'}</p>
                    </div>
                    <span className="rounded-full border border-[#ffad00]/30 bg-[#ffad00]/10 px-3 py-1 text-xs font-semibold text-[#ffca70]">{booking.bookingStatus}</span>
                  </div>

                  <dl className="mt-4 grid gap-3 border-t border-[#253149] pt-4 text-sm sm:grid-cols-2 xl:grid-cols-3">
                    <div><dt className="text-xs text-[#8391a8]">Customer</dt><dd className="mt-1 text-white">{booking.customer?.name || 'Name unavailable'}</dd><dd className="break-all text-xs text-[#a0aec4]">{booking.customer?.email}</dd></div>
                    <div><dt className="text-xs text-[#8391a8]">Owner</dt><dd className="mt-1 text-white">{booking.owner?.name || 'Name unavailable'}</dd></div>
                    <div><dt className="text-xs text-[#8391a8]">Rental dates</dt><dd className="mt-1 text-white">{formatDate(booking.rentalStartDate)} – {formatDate(booking.rentalEndDate)}</dd></div>
                    <div><dt className="text-xs text-[#8391a8]">Quantity</dt><dd className="mt-1 text-white">{booking.requiredQuantity}</dd></div>
                    <div><dt className="text-xs text-[#8391a8]">Payment</dt><dd className={`mt-1 ${booking.paymentStatus === 'Paid' ? 'text-emerald-300' : 'text-amber-200'}`}>{booking.paymentStatus}</dd></div>
                    <div><dt className="text-xs text-[#8391a8]">Rental total</dt><dd className="mt-1 font-semibold text-white">{formatPrice(booking.totalAmount)}</dd></div>
                  </dl>

                  {booking.paymentStatus === 'Paid' && (booking.bookingStatus === 'Confirmed' || booking.bookingStatus === 'Ongoing') && (
                    <div className="mt-4">
                      <button type="button" disabled={updatingId === booking._id} onClick={() => void updateBooking(booking, booking.bookingStatus === 'Confirmed' ? 'Ongoing' : 'Completed')} className="rounded-lg bg-[#ffad00] px-4 py-2 text-sm font-semibold text-[#101522] transition hover:bg-[#ffc247] disabled:opacity-50">
                        {updatingId === booking._id ? 'Saving...' : booking.bookingStatus === 'Confirmed' ? 'Mark as Ongoing' : 'Mark as Completed'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
