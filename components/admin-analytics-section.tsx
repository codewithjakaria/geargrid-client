'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';

type MonthlyBooking = {
  month: string;
  bookings: number;
};

type AdminAnalytics = {
  totalUsers: number;
  totalEquipment: number;
  totalBookings: number;
  pendingApprovals: number;
  completedRentals: number;
  totalRevenue: number;
  monthlyBookingStats: MonthlyBooking[];
};

type AdminBooking = {
  totalAmount: number;
  paymentStatus: string;
  createdAt?: string;
  paidAt?: string;
};

type BookingsResponse = {
  bookings?: AdminBooking[];
  message?: string;
};

type AdminAnalyticsSectionProps = {
  analytics: AdminAnalytics;
};

function formatPrice(amount: number) {
  return new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 0,
  }).format(amount);
}

function formatMonth(month: string) {
  return new Date(`${month}-01T00:00:00.000Z`).toLocaleDateString('en-BD', {
    month: 'short',
    timeZone: 'UTC',
  });
}

export default function AdminAnalyticsSection({ analytics }: AdminAnalyticsSectionProps) {
  const router = useRouter();
  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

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
        const result: BookingsResponse = await response.json();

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
          setError(result.message || 'Could not load monthly revenue.');
          setIsLoading(false);
          return;
        }

        setBookings(result.bookings || []);
        setIsLoading(false);
      } catch {
        setError('Could not load monthly revenue from the server.');
        setIsLoading(false);
      }
    }

    void loadBookings();
  }, [router]);

  const monthlyRevenue = useMemo(() => {
    const amountsByMonth = new Map<string, number>();
    for (const booking of bookings) {
      if (booking.paymentStatus !== 'Paid') continue;
      const paidDate = booking.paidAt || booking.createdAt;
      if (!paidDate) continue;

      const parsedDate = new Date(paidDate);
      if (Number.isNaN(parsedDate.getTime())) continue;
      const month = parsedDate.toISOString().slice(0, 7);
      amountsByMonth.set(month, (amountsByMonth.get(month) || 0) + booking.totalAmount);
    }

    return analytics.monthlyBookingStats.map((month) => ({
      month: month.month,
      amount: amountsByMonth.get(month.month) || 0,
    }));
  }, [analytics.monthlyBookingStats, bookings]);

  const highestRevenue = Math.max(...monthlyRevenue.map((month) => month.amount), 0);
  const highestBookingCount = Math.max(...analytics.monthlyBookingStats.map((month) => month.bookings), 0);
  const revenuePoints = monthlyRevenue.map((month, index) => {
    const x = monthlyRevenue.length > 1 ? (index / (monthlyRevenue.length - 1)) * 100 : 50;
    const y = highestRevenue > 0 ? 88 - (month.amount / highestRevenue) * 72 : 88;
    return `${x},${y}`;
  });
  const revenueLine = revenuePoints.length ? `M ${revenuePoints.join(' L ')}` : '';
  const revenueArea = revenuePoints.length ? `M 0 100 L ${revenuePoints.join(' L ')} L 100 100 Z` : '';

  const cards = [
    { label: 'Total Users', value: analytics.totalUsers, color: 'text-white' },
    { label: 'Total Equipment', value: analytics.totalEquipment, color: 'text-white' },
    { label: 'Pending Approvals', value: analytics.pendingApprovals, color: 'text-[#ffad00]' },
    { label: 'Total Bookings', value: analytics.totalBookings, color: 'text-white' },
    { label: 'Completed Rentals', value: analytics.completedRentals, color: 'text-white' },
    { label: 'Platform Revenue', value: formatPrice(analytics.totalRevenue), color: 'text-emerald-400' },
  ];

  return (
    <section className="min-w-0">
      <div className="mb-7">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#ffbd3f]">Platform overview</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Platform Analytics</h1>
        <p className="mt-3 text-sm leading-6 text-[#a0aec4]">Review GearGrid activity, equipment approvals, and paid rental revenue.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
        {cards.map((card) => (
          <article key={card.label} className="rounded-2xl border border-[#202c42] bg-[#111a2e] p-5 shadow-[0_18px_45px_-36px_rgba(0,0,0,0.9)] sm:p-6">
            <p className="text-sm text-[#a0aec4]">{card.label}</p>
            <p className={`mt-3 text-2xl font-bold sm:text-3xl ${card.color}`}>{card.value}</p>
          </article>
        ))}
      </div>

      {error && <p role="status" className="mt-5 rounded-xl border border-amber-400/30 bg-amber-500/10 p-4 text-sm text-amber-100">{error}</p>}

      <div className="mt-6 grid gap-5 2xl:grid-cols-2">
        <section className="min-w-0 rounded-2xl border border-[#202c42] bg-[#111a2e] p-5 sm:p-7">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold sm:text-xl">Monthly Revenue (BDT)</h2>
              <p className="mt-1 text-sm text-[#8f9eb5]">Paid bookings over the last 12 months.</p>
            </div>
            <span className="text-xs text-[#8f9eb5]">Peak: {formatPrice(highestRevenue)}</span>
          </div>

          <div className="mt-6 grid grid-cols-[auto_1fr] gap-3">
            <div className="flex h-52 flex-col justify-between pb-5 text-[10px] text-[#8391a8] sm:h-60 sm:text-xs">
              <span>{formatPrice(highestRevenue)}</span>
              <span>{formatPrice(highestRevenue / 2)}</span>
              <span>{formatPrice(0)}</span>
            </div>
            <div className="min-w-0">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-52 w-full overflow-visible sm:h-60" role="img" aria-label="Monthly revenue chart">
                <line x1="0" y1="16" x2="100" y2="16" stroke="#26334b" strokeDasharray="1 2" />
                <line x1="0" y1="52" x2="100" y2="52" stroke="#26334b" strokeDasharray="1 2" />
                <line x1="0" y1="88" x2="100" y2="88" stroke="#26334b" strokeDasharray="1 2" />
                <path d={revenueArea} fill="#ffad00" fillOpacity="0.14" />
                <path d={revenueLine} fill="none" stroke="#ffad00" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
              </svg>
              <div className="mt-2 grid grid-cols-6 text-center text-[10px] text-[#8391a8] sm:grid-cols-12 sm:text-xs">
                {monthlyRevenue.map((month) => <span key={month.month}>{formatMonth(month.month)}</span>)}
              </div>
            </div>
          </div>
          {isLoading && <p className="mt-3 text-xs text-[#8391a8]">Loading paid booking details...</p>}
        </section>

        <section className="min-w-0 rounded-2xl border border-[#202c42] bg-[#111a2e] p-5 sm:p-7">
          <div>
            <h2 className="text-lg font-semibold sm:text-xl">Monthly Booking Volume</h2>
            <p className="mt-1 text-sm text-[#8f9eb5]">New booking requests each month.</p>
          </div>
          <div className="mt-6">
            <div className="grid h-52 grid-cols-6 items-end gap-2 border-b border-l border-[#38445b] px-2 sm:grid-cols-12">
              {analytics.monthlyBookingStats.map((month) => {
                const barHeight = highestBookingCount > 0 ? (month.bookings / highestBookingCount) * 100 : 0;
                return (
                  <div key={month.month} className="flex h-full flex-col items-center justify-end gap-1">
                    <span className="text-[10px] text-[#8f9eb5]">{month.bookings || ''}</span>
                    <div className="w-full rounded-t-md bg-[#ffad00] transition-[height]" style={{ height: `${Math.max(barHeight, month.bookings > 0 ? 8 : 0)}%` }} />
                  </div>
                );
              })}
            </div>
            <div className="mt-2 grid grid-cols-6 gap-2 text-center text-[9px] text-[#8391a8] sm:grid-cols-12 sm:text-[10px]">
              {analytics.monthlyBookingStats.map((month) => <span key={month.month}>{formatMonth(month.month)}</span>)}
            </div>
          </div>
        </section>
      </div>
    </section>
  );
}

export type { AdminAnalytics };
