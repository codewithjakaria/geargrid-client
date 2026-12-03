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
  return new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 0,
  }).format(price);
}

function formatDate(date: string) {
  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return 'Date unavailable';
  return parsedDate.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function getBookingStatusStyle(status: string) {
  const value = status.toLowerCase();
  if (value.includes('complete')) {
    return 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300';
  }
  if (value.includes('ongoing') || value.includes('confirm')) {
    return 'border-sky-400/30 bg-sky-400/10 text-sky-300';
  }
  return 'border-[#ffad00]/30 bg-[#ffad00]/10 text-[#ffcf70]';
}

function getPaymentStatusStyle(status: string) {
  return status === 'Paid'
    ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-300'
    : 'border-amber-400/30 bg-amber-400/10 text-amber-200';
}

function BookingSkeletonList() {
  return (
    <div className="space-y-4 animate-pulse">
      {[0, 1, 2].map(item => (
        <div
          key={item}
          className="grid overflow-hidden rounded-2xl border border-[#202c42] bg-[#111a2e] sm:grid-cols-[210px_1fr]"
        >
          <div className="h-44 bg-[#16213a]" />
          <div className="space-y-4 p-6">
            <div className="h-4 w-32 rounded bg-[#1b2842]" />
            <div className="h-6 w-1/2 rounded bg-[#1b2842]" />
            <div className="h-16 w-full rounded-xl bg-[#16213a]" />
          </div>
        </div>
      ))}
    </div>
  );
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

      const apiUrl = (
        process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
      ).replace(/\/$/, '');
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
        setError(
          'Could not connect to GearGrid. Check that the server is running.',
        );
        setIsLoading(false);
      }
    }

    void loadBookings();
  }, [router]);

  const visibleBookings = useMemo(() => {
    const searchValue = search.toLowerCase();
    return bookings.filter(booking => {
      const matchesStatus =
        status === 'All' || booking.bookingStatus === status;
      const searchableValues = [
        booking._id,
        booking.equipment?.name,
        booking.customer?.name,
        booking.customer?.email,
        booking.owner?.name,
      ]
        .join(' ')
        .toLowerCase();
      return matchesStatus && searchableValues.includes(searchValue);
    });
  }, [bookings, search, status]);

  async function updateBooking(
    booking: AdminBooking,
    nextStatus: 'Ongoing' | 'Completed',
  ) {
    const token = localStorage.getItem('geargridToken');
    if (!token) {
      router.replace('/login');
      return;
    }

    const apiUrl = (
      process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
    ).replace(/\/$/, '');
    setUpdatingId(booking._id);
    setError('');
    setMessage('');

    try {
      const response = await fetch(
        `${apiUrl}/bookings/admin/${booking._id}/status`,
        {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ bookingStatus: nextStatus }),
        },
      );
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

      setBookings(items =>
        items.map(item =>
          item._id === booking._id
            ? { ...item, bookingStatus: nextStatus }
            : item,
        ),
      );
      setMessage(
        `Booking #${booking._id.slice(-6)} is now ${nextStatus.toLowerCase()}.`,
      );
    } catch {
      setError(
        'Could not connect to GearGrid. Check that the server is running.',
      );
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
      {/* Header */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#ffad00]/30 bg-[#ffad00]/10 px-3 py-1 text-xs font-semibold tracking-wider text-[#ffad00]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ffad00]" />
            RENTAL ACTIVITY
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
            All Rentals
          </h1>
          <p className="mt-2.5 max-w-xl text-sm leading-6 text-[#a0aec4]">
            Monitor payments, rental schedules, and order progress across the
            platform.
          </p>
        </div>

        {!isLoading && !error && (
          <div className="w-fit rounded-2xl border border-[#202c42] bg-[#111a2e] px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#8391a8]">
              Rentals Shown
            </p>
            <p className="mt-0.5 text-2xl font-bold text-[#ffad00]">
              {visibleBookings.length}
            </p>
          </div>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="mb-6 grid gap-3 rounded-2xl border border-[#202c42] bg-[#111a2e] p-4 sm:grid-cols-[minmax(0,1fr)_220px] sm:items-end sm:p-5">
        <form onSubmit={submitSearch} className="flex gap-2.5">
          <label className="sr-only" htmlFor="admin-booking-search">
            Search rentals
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
              id="admin-booking-search"
              value={searchText}
              onChange={event => setSearchText(event.target.value)}
              placeholder="Search equipment, customer, or booking ID..."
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
          Booking Status
          <select
            value={status}
            onChange={event => setStatus(event.target.value)}
            className="min-h-11 rounded-xl border border-[#2a3852] bg-[#0b1223] px-3.5 text-sm font-normal normal-case tracking-normal text-white outline-none transition focus:border-[#ffad00]"
          >
            <option value="All">All Statuses</option>
            <option value="Payment Pending">Payment Pending</option>
            <option value="Confirmed">Confirmed</option>
            <option value="Ongoing">Ongoing</option>
            <option value="Completed">Completed</option>
          </select>
        </label>
      </div>

      {/* Feedback Alerts */}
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

      {/* Loading State */}
      {isLoading && <BookingSkeletonList />}

      {/* Empty State */}
      {!isLoading && !error && visibleBookings.length === 0 && (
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
                d="M7 3h10v18H7zM9 7h6m-6 4h6m-6 4h4"
              />
            </svg>
          </span>
          <h2 className="mt-4 text-base font-semibold text-white">
            No matching rentals found
          </h2>
          <p className="mt-1.5 max-w-sm text-sm text-[#a0aec4]">
            Try changing the booking status filter or clearing your search term.
          </p>
        </div>
      )}

      {/* Bookings List */}
      {!isLoading && visibleBookings.length > 0 && (
        <div className="space-y-4">
          {visibleBookings.map(booking => (
            <article
              key={booking._id}
              className="group grid overflow-hidden rounded-2xl border border-[#202c42] bg-[#111a2e] transition duration-200 hover:-translate-y-0.5 hover:border-[#ffad00]/40 hover:shadow-[0_20px_50px_-30px_rgba(255,173,0,0.35)] sm:grid-cols-[210px_minmax(0,1fr)]"
            >
              {/* Equipment Thumbnail */}
              <div className="relative min-h-44 overflow-hidden bg-[#0b1223]">
                {booking.equipment?.image ? (
                  <div
                    role="img"
                    aria-label={booking.equipment.name || 'Rented equipment'}
                    className="absolute inset-0 bg-cover bg-center transition duration-500 group-hover:scale-105"
                    style={{
                      backgroundImage: `url("${booking.equipment.image}")`,
                    }}
                  />
                ) : (
                  <div className="absolute inset-0 grid place-items-center text-[#33425d]">
                    <svg
                      viewBox="0 0 24 24"
                      className="h-11 w-11"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      aria-hidden="true"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="m4 8 8-4 8 4-8 4-8-4Zm0 0v8l8 4 8-4V8m-8 4v8"
                      />
                    </svg>
                  </div>
                )}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b1223]/65 to-transparent" />
                <span className="absolute left-3 top-3 rounded-full border border-[#2a3852] bg-[#0b1223]/85 px-2.5 py-1 text-[11px] font-semibold text-[#c7cfdd] backdrop-blur">
                  #{booking._id.slice(-8)}
                </span>
              </div>

              {/* Booking Details */}
              <div className="flex min-w-0 flex-col justify-between p-5 sm:p-6">
                <div>
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <h2 className="truncate text-xl font-semibold text-white">
                        {booking.equipment?.name || 'GearGrid equipment'}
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
                        {booking.equipment?.location || 'Location unavailable'}
                      </p>
                    </div>

                    <span
                      className={`inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${getBookingStatusStyle(booking.bookingStatus)}`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-current" />
                      {booking.bookingStatus}
                    </span>
                  </div>

                  {/* Info Grid */}
                  <dl className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                    <div className="rounded-xl border border-[#202c42] bg-[#0c1424] px-3.5 py-2.5">
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#8391a8]">
                        Customer
                      </dt>
                      <dd className="mt-1 truncate text-sm font-medium text-white">
                        {booking.customer?.name || 'Name unavailable'}
                      </dd>
                      {booking.customer?.email && (
                        <dd className="truncate text-xs text-[#8391a8]">
                          {booking.customer.email}
                        </dd>
                      )}
                    </div>

                    <div className="rounded-xl border border-[#202c42] bg-[#0c1424] px-3.5 py-2.5">
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#8391a8]">
                        Owner
                      </dt>
                      <dd className="mt-1 truncate text-sm font-medium text-white">
                        {booking.owner?.name || 'Name unavailable'}
                      </dd>
                    </div>

                    <div className="rounded-xl border border-[#202c42] bg-[#0c1424] px-3.5 py-2.5">
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#8391a8]">
                        Rental Dates
                      </dt>
                      <dd className="mt-1 text-sm font-medium text-white">
                        {formatDate(booking.rentalStartDate)} –{' '}
                        {formatDate(booking.rentalEndDate)}
                      </dd>
                    </div>

                    <div className="rounded-xl border border-[#202c42] bg-[#0c1424] px-3.5 py-2.5">
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#8391a8]">
                        Quantity
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-white">
                        {booking.requiredQuantity}{' '}
                        {booking.requiredQuantity === 1 ? 'unit' : 'units'}
                      </dd>
                    </div>

                    <div className="rounded-xl border border-[#202c42] bg-[#0c1424] px-3.5 py-2.5">
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#8391a8]">
                        Payment
                      </dt>
                      <dd className="mt-1">
                        <span
                          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getPaymentStatusStyle(booking.paymentStatus)}`}
                        >
                          {booking.paymentStatus}
                        </span>
                      </dd>
                    </div>

                    <div className="rounded-xl border border-[#202c42] bg-[#0c1424] px-3.5 py-2.5">
                      <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#8391a8]">
                        Rental Total
                      </dt>
                      <dd className="mt-1 text-sm font-bold text-[#ffad00]">
                        {formatPrice(booking.totalAmount)}
                      </dd>
                    </div>
                  </dl>
                </div>

                {/* Action Button */}
                {booking.paymentStatus === 'Paid' &&
                  (booking.bookingStatus === 'Confirmed' ||
                    booking.bookingStatus === 'Ongoing') && (
                    <div className="mt-5 flex flex-wrap gap-3 border-t border-[#202c42] pt-4">
                      <button
                        type="button"
                        disabled={updatingId === booking._id}
                        onClick={() =>
                          void updateBooking(
                            booking,
                            booking.bookingStatus === 'Confirmed'
                              ? 'Ongoing'
                              : 'Completed',
                          )
                        }
                        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#ffc83d] to-[#ffad00] px-4 py-2 text-sm font-semibold text-[#101522] shadow-md shadow-[#ffad00]/15 transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {updatingId === booking._id
                          ? 'Saving...'
                          : booking.bookingStatus === 'Confirmed'
                            ? 'Mark as Ongoing'
                            : 'Mark as Completed'}
                      </button>
                    </div>
                  )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
