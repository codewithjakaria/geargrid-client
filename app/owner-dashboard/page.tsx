// 'use client';

// import { useRouter } from 'next/navigation';
// import { useEffect, useState } from 'react';
// import OwnerWorkspaceLayout from '@/components/owner-workspace-layout';

// type MonthlyEarning = {
//   month: string;
//   earnings: number;
// };

// type OwnerAnalytics = {
//   totalListedEquipment: number;
//   completedRentals: number;
//   totalEarnings: number;
//   monthlyEarnings: MonthlyEarning[];
// };

// type OwnerRental = {
//   bookingStatus: string;
// };

// type AnalyticsResponse = {
//   analytics?: OwnerAnalytics;
//   message?: string;
// };

// type RentalsResponse = {
//   bookings?: OwnerRental[];
//   message?: string;
// };

// function formatPrice(amount: number) {
//   return new Intl.NumberFormat('en-BD', {
//     style: 'currency',
//     currency: 'BDT',
//     maximumFractionDigits: 0,
//   }).format(amount);
// }

// function formatMonth(month: string) {
//   return new Date(`${month}-01T00:00:00.000Z`).toLocaleDateString('en-BD', {
//     month: 'short',
//     year: 'numeric',
//     timeZone: 'UTC',
//   });
// }

// function getChartPoints(monthlyEarnings: MonthlyEarning[]) {
//   const highestEarning = Math.max(...monthlyEarnings.map((month) => month.earnings), 0);

//   const points = monthlyEarnings.map((month, index) => {
//     const x = monthlyEarnings.length > 1
//       ? (index / (monthlyEarnings.length - 1)) * 100
//       : 50;
//     const y = highestEarning > 0
//       ? 88 - (month.earnings / highestEarning) * 72
//       : 88;

//     return `${x},${y}`;
//   });

//   return {
//     highestEarning,
//     linePath: points.length ? `M ${points.join(' L ')}` : '',
//     areaPath: points.length ? `M 0 100 L ${points.join(' L ')} L 100 100 Z` : '',
//   };
// }

// export default function OwnerDashboardPage() {
//   const router = useRouter();
//   const [analytics, setAnalytics] = useState<OwnerAnalytics | null>(null);
//   const [activeRentals, setActiveRentals] = useState(0);
//   const [isLoading, setIsLoading] = useState(true);
//   const [error, setError] = useState('');

//   useEffect(() => {
//     async function loadDashboard() {
//       const token = localStorage.getItem('geargridToken');

//       if (!token) {
//         router.replace('/login');
//         return;
//       }

//       const apiUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

//       try {
//         const [analyticsResponse, rentalsResponse] = await Promise.all([
//           fetch(`${apiUrl}/bookings/owner-analytics`, {
//             headers: { Authorization: `Bearer ${token}` },
//             cache: 'no-store',
//           }),
//           fetch(`${apiUrl}/bookings/owner-rentals`, {
//             headers: { Authorization: `Bearer ${token}` },
//             cache: 'no-store',
//           }),
//         ]);

//         const analyticsResult: AnalyticsResponse = await analyticsResponse.json();
//         const rentalsResult: RentalsResponse = await rentalsResponse.json();

//         if (analyticsResponse.status === 401 || rentalsResponse.status === 401) {
//           localStorage.removeItem('geargridToken');
//           localStorage.removeItem('geargridUser');
//           router.replace('/login');
//           return;
//         }

//         if (!analyticsResponse.ok || !analyticsResult.analytics) {
//           setError(analyticsResult.message || 'Could not load your owner dashboard. Check that your account has the Owner role.');
//           setIsLoading(false);
//           return;
//         }

//         if (!rentalsResponse.ok) {
//           setError(rentalsResult.message || 'Could not load your rental totals.');
//           setIsLoading(false);
//           return;
//         }

//         const activeBookingCount = (rentalsResult.bookings || []).filter((booking) => (
//           booking.bookingStatus === 'Confirmed' || booking.bookingStatus === 'Ongoing'
//         )).length;

//         setAnalytics(analyticsResult.analytics);
//         setActiveRentals(activeBookingCount);
//         setIsLoading(false);
//       } catch {
//         setError('Could not connect to GearGrid. Check that the server is running.');
//         setIsLoading(false);
//       }
//     }

//     void loadDashboard();
//   }, [router]);

//   const monthlyEarnings = analytics?.monthlyEarnings || [];
//   const chart = getChartPoints(monthlyEarnings);

//   const summaryCards = analytics
//     ? [
//         { label: 'Total Listed Gear', value: analytics.totalListedEquipment, color: 'text-white' },
//         { label: 'Active Rentals', value: activeRentals, color: 'text-[#ffad00]' },
//         { label: 'Completed Rentals', value: analytics.completedRentals, color: 'text-white' },
//         { label: 'Total Earnings', value: formatPrice(analytics.totalEarnings), color: 'text-emerald-400' },
//       ]
//     : [];

//   return (
//     <OwnerWorkspaceLayout>
//         <div className="min-w-0">
//           <div className="mb-7">
//             <p className="text-sm font-semibold text-[#ffad00]">OWNER ACCOUNT</p>
//             <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">Analytics Overview</h1>
//             <p className="mt-3 text-sm leading-6 text-[#a0aec4]">
//               Keep track of your listed equipment, rentals, and earnings.
//             </p>
//           </div>

//           {isLoading && (
//             <p className="rounded-xl border border-[#202c42] bg-[#111a2e] p-5 text-[#a0aec4]">
//               Loading your dashboard...
//             </p>
//           )}

//           {error && (
//             <p role="alert" className="rounded-xl border border-red-500/40 bg-[#251522] p-5 text-red-200">
//               {error}
//             </p>
//           )}

//           {!isLoading && !error && analytics && (
//             <>
//               <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
//                 {summaryCards.map((card) => (
//                   <article key={card.label} className="rounded-2xl border border-[#202c42] bg-[#111a2e] p-5 sm:p-6">
//                     <p className="text-sm text-[#a0aec4]">{card.label}</p>
//                     <p className={`mt-3 text-2xl font-bold sm:text-3xl ${card.color}`}>{card.value}</p>
//                   </article>
//                 ))}
//               </div>

//               <section className="mt-6 rounded-2xl border border-[#202c42] bg-[#111a2e] p-5 sm:p-7">
//                 <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
//                   <div>
//                     <h2 className="text-xl font-semibold">Monthly Fleet Earnings (BDT)</h2>
//                     <p className="mt-2 text-sm text-[#a0aec4]">Paid rental earnings across the last 12 months.</p>
//                   </div>
//                   <p className="text-sm text-[#a0aec4]">Highest month: {formatPrice(chart.highestEarning)}</p>
//                 </div>

//                 <div className="mt-7 grid grid-cols-[auto_1fr] gap-3">
//                   <div className="flex h-56 flex-col justify-between pb-2 text-xs text-[#8391a8] sm:h-72">
//                     <span>{formatPrice(chart.highestEarning)}</span>
//                     <span>{formatPrice(chart.highestEarning / 2)}</span>
//                     <span>{formatPrice(0)}</span>
//                   </div>
//                   <div className="min-w-0">
//                     <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="h-56 w-full overflow-visible sm:h-72" role="img" aria-label="Monthly earnings chart">
//                       <line x1="0" y1="16" x2="100" y2="16" stroke="#26334b" strokeDasharray="1 2" />
//                       <line x1="0" y1="52" x2="100" y2="52" stroke="#26334b" strokeDasharray="1 2" />
//                       <line x1="0" y1="88" x2="100" y2="88" stroke="#26334b" strokeDasharray="1 2" />
//                       <path d={chart.areaPath} fill="#ffad00" fillOpacity="0.14" />
//                       <path d={chart.linePath} fill="none" stroke="#ffad00" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
//                     </svg>

//                     <div className="mt-3 grid grid-cols-6 gap-y-2 text-center text-[10px] text-[#8391a8] sm:grid-cols-12 sm:text-xs">
//                       {monthlyEarnings.map((month) => (
//                         <span key={month.month}>{formatMonth(month.month).split(' ')[0]}</span>
//                       ))}
//                     </div>
//                   </div>
//                 </div>
//               </section>
//             </>
//           )}
//         </div>
//     </OwnerWorkspaceLayout>
//   );
// }
'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import OwnerWorkspaceLayout from '@/components/owner-workspace-layout';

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

type OwnerRental = {
  bookingStatus: string;
};

type AnalyticsResponse = {
  analytics?: OwnerAnalytics;
  message?: string;
};

type RentalsResponse = {
  bookings?: OwnerRental[];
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

function getChartPoints(monthlyEarnings: MonthlyEarning[]) {
  const highestEarning = Math.max(
    ...monthlyEarnings.map(month => month.earnings),
    0,
  );
  const count = monthlyEarnings.length;

  const coords = monthlyEarnings.map((month, index) => {
    const x = ((index + 0.5) / count) * 100;
    const y =
      highestEarning > 0 ? 88 - (month.earnings / highestEarning) * 72 : 88;
    return { x, y };
  });

  const points = coords.map(point => `${point.x},${point.y}`);

  return {
    highestEarning,
    coords,
    linePath: points.length ? `M ${points.join(' L ')}` : '',
    areaPath: points.length
      ? `M ${coords[0].x} 100 L ${points.join(' L ')} L ${coords[coords.length - 1].x} 100 Z`
      : '',
  };
}

function SkeletonDashboard() {
  return (
    <div className="animate-pulse">
      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {[0, 1, 2, 3].map(item => (
          <div
            key={item}
            className="h-32 rounded-2xl border border-[#202c42] bg-[#111a2e]"
          />
        ))}
      </div>
      <div className="mt-6 h-96 rounded-2xl border border-[#202c42] bg-[#111a2e]" />
    </div>
  );
}

export default function OwnerDashboardPage() {
  const router = useRouter();
  const [analytics, setAnalytics] = useState<OwnerAnalytics | null>(null);
  const [activeRentals, setActiveRentals] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadDashboard() {
      const token = localStorage.getItem('geargridToken');

      if (!token) {
        router.replace('/login');
        return;
      }

      const apiUrl = (
        process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
      ).replace(/\/$/, '');

      try {
        const [analyticsResponse, rentalsResponse] = await Promise.all([
          fetch(`${apiUrl}/bookings/owner-analytics`, {
            headers: { Authorization: `Bearer ${token}` },
            cache: 'no-store',
          }),
          fetch(`${apiUrl}/bookings/owner-rentals`, {
            headers: { Authorization: `Bearer ${token}` },
            cache: 'no-store',
          }),
        ]);

        const analyticsResult: AnalyticsResponse =
          await analyticsResponse.json();
        const rentalsResult: RentalsResponse = await rentalsResponse.json();

        if (
          analyticsResponse.status === 401 ||
          rentalsResponse.status === 401
        ) {
          localStorage.removeItem('geargridToken');
          localStorage.removeItem('geargridUser');
          router.replace('/login');
          return;
        }

        if (!analyticsResponse.ok || !analyticsResult.analytics) {
          setError(
            analyticsResult.message ||
              'Could not load your owner dashboard. Check that your account has the Owner role.',
          );
          setIsLoading(false);
          return;
        }

        if (!rentalsResponse.ok) {
          setError(
            rentalsResult.message || 'Could not load your rental totals.',
          );
          setIsLoading(false);
          return;
        }

        const activeBookingCount = (rentalsResult.bookings || []).filter(
          booking =>
            booking.bookingStatus === 'Confirmed' ||
            booking.bookingStatus === 'Ongoing',
        ).length;

        setAnalytics(analyticsResult.analytics);
        setActiveRentals(activeBookingCount);
        setIsLoading(false);
      } catch {
        setError(
          'Could not connect to GearGrid. Check that the server is running.',
        );
        setIsLoading(false);
      }
    }

    void loadDashboard();
  }, [router]);

  const monthlyEarnings = analytics?.monthlyEarnings || [];
  const chart = getChartPoints(monthlyEarnings);

  const summaryCards = analytics
    ? [
        {
          label: 'Total Listed Gear',
          value: analytics.totalListedEquipment,
          color: 'text-white',
          glow: 'from-white/10',
        },
        {
          label: 'Active Rentals',
          value: activeRentals,
          color: 'text-[#ffad00]',
          glow: 'from-[#ffad00]/15',
        },
        {
          label: 'Completed Rentals',
          value: analytics.completedRentals,
          color: 'text-sky-300',
          glow: 'from-sky-400/15',
        },
        {
          label: 'Total Earnings',
          value: formatPrice(analytics.totalEarnings),
          color: 'text-emerald-400',
          glow: 'from-emerald-400/15',
        },
      ]
    : [];

  return (
    <OwnerWorkspaceLayout>
      <div className="min-w-0">
        {/* Header */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#ffad00]/30 bg-[#ffad00]/10 px-3 py-1 text-xs font-semibold tracking-wider text-[#ffad00]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ffad00]" />
              OWNER ACCOUNT
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              Analytics Overview
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-[#a0aec4]">
              Keep track of your listed equipment, rentals, and earnings.
            </p>
          </div>
        </div>

        {isLoading && <SkeletonDashboard />}

        {error && (
          <p
            role="alert"
            className="rounded-xl border border-red-500/40 bg-[#251522] p-5 text-red-200"
          >
            {error}
          </p>
        )}

        {!isLoading && !error && analytics && (
          <>
            {/* Summary cards */}
            <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
              {summaryCards.map(card => (
                <article
                  key={card.label}
                  className="group relative overflow-hidden rounded-2xl border border-[#202c42] bg-[#111a2e] p-5 transition duration-200 hover:-translate-y-1 hover:border-[#ffad00]/40 sm:p-6"
                >
                  <div
                    className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${card.glow} to-transparent opacity-70`}
                  />
                  <div className="relative">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#8391a8]">
                      {card.label}
                    </p>
                    <p
                      className={`mt-4 text-3xl font-bold sm:text-4xl ${card.color}`}
                    >
                      {card.value}
                    </p>
                  </div>
                </article>
              ))}
            </div>

            {/* Chart */}
            <section className="mt-6 rounded-2xl border border-[#202c42] bg-[#111a2e] p-5 sm:p-7">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div>
                  <h2 className="text-xl font-semibold">
                    Monthly Fleet Earnings (BDT)
                  </h2>
                  <p className="mt-2 text-sm text-[#a0aec4]">
                    Paid rental earnings across the last 12 months.
                  </p>
                </div>
                <div className="rounded-xl border border-[#202c42] bg-[#0c1424] px-4 py-2">
                  <p className="text-[11px] uppercase tracking-wider text-[#8391a8]">
                    Highest month
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#ffad00]">
                    {formatPrice(chart.highestEarning)}
                  </p>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-[auto_1fr] gap-3">
                <div className="flex h-56 flex-col justify-between pb-2 text-xs text-[#8391a8] sm:h-72">
                  <span>{formatPrice(chart.highestEarning)}</span>
                  <span>{formatPrice(chart.highestEarning / 2)}</span>
                  <span>{formatPrice(0)}</span>
                </div>

                <div className="min-w-0">
                  <div className="relative h-56 w-full sm:h-72">
                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      className="absolute inset-0 h-full w-full overflow-visible"
                      role="img"
                      aria-label="Monthly earnings chart"
                    >
                      <defs>
                        <linearGradient
                          id="earningsFill"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#ffad00"
                            stopOpacity="0.35"
                          />
                          <stop
                            offset="100%"
                            stopColor="#ffad00"
                            stopOpacity="0"
                          />
                        </linearGradient>
                      </defs>
                      <line
                        x1="0"
                        y1="16"
                        x2="100"
                        y2="16"
                        stroke="#26334b"
                        strokeDasharray="1 2"
                        vectorEffect="non-scaling-stroke"
                      />
                      <line
                        x1="0"
                        y1="52"
                        x2="100"
                        y2="52"
                        stroke="#26334b"
                        strokeDasharray="1 2"
                        vectorEffect="non-scaling-stroke"
                      />
                      <line
                        x1="0"
                        y1="88"
                        x2="100"
                        y2="88"
                        stroke="#26334b"
                        strokeDasharray="1 2"
                        vectorEffect="non-scaling-stroke"
                      />
                      <path d={chart.areaPath} fill="url(#earningsFill)" />
                      <path
                        d={chart.linePath}
                        fill="none"
                        stroke="#ffad00"
                        strokeWidth="2.5"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                      />
                    </svg>

                    {/* Hover columns: dot + tooltip */}
                    <div
                      className="absolute inset-0 grid"
                      style={{
                        gridTemplateColumns: `repeat(${monthlyEarnings.length || 1}, minmax(0, 1fr))`,
                      }}
                    >
                      {monthlyEarnings.map((month, index) => (
                        <div
                          key={month.month}
                          className="group relative h-full"
                        >
                          <div className="absolute inset-y-0 left-1/2 w-px bg-[#ffad00]/0 transition group-hover:bg-[#ffad00]/30" />
                          <span
                            className="absolute left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#ffad00] bg-[#111a2e] transition group-hover:scale-125 group-hover:bg-[#ffad00]"
                            style={{ top: `${chart.coords[index].y}%` }}
                          />
                          <div
                            className="pointer-events-none absolute left-1/2 z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-lg border border-[#2c3a56] bg-[#0c1424] px-3 py-2 text-center opacity-0 shadow-lg transition group-hover:opacity-100"
                            style={{
                              top: `calc(${chart.coords[index].y}% - 14px)`,
                            }}
                          >
                            <p className="text-[11px] text-[#8391a8]">
                              {formatMonth(month.month)}
                            </p>
                            <p className="text-sm font-semibold text-white">
                              {formatPrice(month.earnings)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div
                    className="mt-3 grid text-center text-[10px] text-[#8391a8] sm:text-xs"
                    style={{
                      gridTemplateColumns: `repeat(${monthlyEarnings.length || 1}, minmax(0, 1fr))`,
                    }}
                  >
                    {monthlyEarnings.map(month => (
                      <span key={month.month}>
                        {formatMonth(month.month).split(' ')[0]}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </div>
    </OwnerWorkspaceLayout>
  );
}