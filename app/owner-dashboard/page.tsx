'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

type MonthlyEarning = {
  month: string;
  earnings: number;
};

type OwnerAnalytics = {
  totalListedEquipment: number;
  completedRentals: number;
  totalEarnings: number;
  monthlyEarnings: MonthlyEarning[];
};

type AnalyticsResponse = {
  analytics?: OwnerAnalytics;
  message?: string;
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
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export default function OwnerDashboardPage() {
  const router = useRouter();
  const [analytics, setAnalytics] = useState<OwnerAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadAnalytics() {
      const token = localStorage.getItem('geargridToken');

      if (!token) {
        router.replace('/login');
        return;
      }

      const apiUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

      try {
        const response = await fetch(`${apiUrl}/bookings/owner-analytics`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store',
        });
        const result: AnalyticsResponse = await response.json();

        if (response.status === 401) {
          localStorage.removeItem('geargridToken');
          localStorage.removeItem('geargridUser');
          router.replace('/login');
          return;
        }

        if (!response.ok || !result.analytics) {
          setError(result.message || 'Could not load owner analytics. Check that your account has the Owner role.');
          setIsLoading(false);
          return;
        }

        setAnalytics(result.analytics);
        setIsLoading(false);
      } catch {
        setError('Could not connect to GearGrid. Check that the server is running.');
        setIsLoading(false);
      }
    }

    void loadAnalytics();
  }, [router]);

  const summaryCards = analytics
    ? [
        { label: 'Listed equipment', value: analytics.totalListedEquipment },
        { label: 'Completed rentals', value: analytics.completedRentals },
        { label: 'Total earnings', value: formatPrice(analytics.totalEarnings) },
      ]
    : [];

  const highestEarning = analytics
    ? Math.max(...analytics.monthlyEarnings.map((month) => month.earnings), 0)
    : 0;

  return (
    <main className="min-h-[70vh] bg-[#0b1020] px-5 py-14 text-white sm:py-16 lg:px-16">
      <section className="mx-auto max-w-[1100px]">
        <p className="text-sm font-semibold text-[#ffad00]">OWNER ACCOUNT</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Owner Dashboard</h1>
        <p className="mt-3 text-sm leading-6 text-[#a0aec4]">
          See your equipment totals, completed rentals, and earnings.
        </p>
        <Link
          href="/owner-equipment"
          className="mt-5 inline-block rounded-lg border border-[#34425a] px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-[#ffad00] hover:text-[#ffcf70]"
        >
          View my equipment
        </Link>

        {isLoading && (
          <p className="mt-8 rounded-xl border border-[#202c42] bg-[#111a2e] p-5 text-[#a0aec4]">
            Loading your dashboard...
          </p>
        )}

        {error && (
          <p role="alert" className="mt-8 rounded-xl border border-red-500/40 bg-[#251522] p-5 text-red-200">
            {error}
          </p>
        )}

        {!isLoading && !error && analytics && (
          <>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {summaryCards.map((card) => (
                <article key={card.label} className="rounded-xl border border-[#202c42] bg-[#111a2e] p-5 sm:p-6">
                  <p className="text-sm text-[#a0aec4]">{card.label}</p>
                  <p className="mt-3 text-2xl font-bold text-white">{card.value}</p>
                </article>
              ))}
            </div>

            <section className="mt-8 rounded-xl border border-[#202c42] bg-[#111a2e] p-5 sm:p-6">
              <h2 className="text-xl font-semibold">Monthly earnings</h2>
              <p className="mt-2 text-sm text-[#a0aec4]">Earnings from paid rentals over the last 12 months.</p>

              <div className="mt-6 space-y-4">
                {analytics.monthlyEarnings.map((month) => {
                  const barWidth = highestEarning > 0
                    ? (month.earnings / highestEarning) * 100
                    : 0;

                  return (
                    <div key={month.month}>
                      <div className="mb-2 flex items-center justify-between gap-4 text-sm">
                        <span className="text-[#c7cfdd]">{formatMonth(month.month)}</span>
                        <span className="font-medium text-white">{formatPrice(month.earnings)}</span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-[#202c42]">
                        <div
                          className="h-full rounded-full bg-[#ff9d00]"
                          style={{ width: `${barWidth}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </section>
    </main>
  );
}
