// 'use client';

// import { useRouter } from 'next/navigation';
// import { useMemo, useState } from 'react';

// type EquipmentForBooking = {
//   _id: string;
//   name: string;
//   rentalPrice: number;
//   rentalType: string;
//   availableQuantity: number;
//   location?: string;
// };

// function formatPrice(price: number) {
//   return new Intl.NumberFormat('en-BD', {
//     style: 'currency',
//     currency: 'BDT',
//     maximumFractionDigits: 0,
//   }).format(price);
// }

// function toIsoDate(date: Date) {
//   const y = date.getFullYear();
//   const m = String(date.getMonth() + 1).padStart(2, '0');
//   const d = String(date.getDate()).padStart(2, '0');
//   return `${y}-${m}-${d}`;
// }

// export function BookingModal({
//   equipment,
// }: {
//   equipment: EquipmentForBooking;
// }) {
//   const router = useRouter();
//   const [isOpen, setIsOpen] = useState(false);

//   const [startDate, setStartDate] = useState(() => toIsoDate(new Date()));
//   const [endDate, setEndDate] = useState(() => {
//     const d = new Date();
//     d.setDate(d.getDate() + 4);
//     return toIsoDate(d);
//   });

//   const [calendarMonth, setCalendarMonth] = useState(() => {
//     const now = new Date();
//     return new Date(now.getFullYear(), now.getMonth(), 1);
//   });

//   const [quantity, setQuantity] = useState(1);
//   const [phone, setPhone] = useState('');
//   const [address, setAddress] = useState(equipment.location || '');
//   const [notes, setNotes] = useState('');

//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [error, setError] = useState('');

//   const maxQty = Math.max(equipment.availableQuantity || 1, 1);

//   const durationDays = useMemo(() => {
//     const s = new Date(startDate);
//     const e = new Date(endDate);
//     if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 1;
//     const diff =
//       Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1;
//     return Math.max(diff, 1);
//   }, [startDate, endDate]);

//   const billingUnits = useMemo(() => {
//     const type = (equipment.rentalType || 'Daily').toLowerCase();
//     if (type === 'weekly') return Math.ceil(durationDays / 7);
//     if (type === 'monthly') return Math.max(1, Math.ceil(durationDays / 30));
//     return durationDays;
//   }, [equipment.rentalType, durationDays]);

//   const totalAmount = equipment.rentalPrice * billingUnits * quantity;

//   const daysGrid = useMemo(() => {
//     const year = calendarMonth.getFullYear();
//     const month = calendarMonth.getMonth();
//     const firstDay = new Date(year, month, 1).getDay();
//     const totalDays = new Date(year, month + 1, 0).getDate();

//     const list: { day: number | null; iso: string }[] = [];
//     for (let i = 0; i < firstDay; i += 1) {
//       list.push({ day: null, iso: `pad-${i}` });
//     }
//     for (let d = 1; d <= totalDays; d += 1) {
//       const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
//       list.push({ day: d, iso });
//     }
//     return list;
//   }, [calendarMonth]);

//   function handleDaySelect(iso: string) {
//     if (!startDate || (startDate && endDate && startDate !== endDate)) {
//       setStartDate(iso);
//       setEndDate(iso);
//       return;
//     }
//     if (iso < startDate) {
//       setEndDate(startDate);
//       setStartDate(iso);
//     } else {
//       setEndDate(iso);
//     }
//   }

//   async function handleSubmit(e: React.FormEvent) {
//     e.preventDefault();
//     const token = localStorage.getItem('geargridToken');
//     if (!token) {
//       router.replace('/login');
//       return;
//     }

//     setIsSubmitting(true);
//     setError('');

//     const apiUrl = (
//       process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
//     ).replace(/\/$/, '');

//     try {
//       const response = await fetch(`${apiUrl}/bookings`, {
//         method: 'POST',
//         headers: {
//           Authorization: `Bearer ${token}`,
//           'Content-Type': 'application/json',
//         },
//         body: JSON.stringify({
//           equipmentId: equipment._id,
//           rentalStartDate: startDate,
//           rentalEndDate: endDate,
//           requiredQuantity: quantity,
//           contactNumber: phone,
//           deliveryAddress: address,
//           dispatchNotes: notes,
//           totalAmount,
//         }),
//       });
//       const result = await response.json();

//       if (response.status === 401) {
//         localStorage.removeItem('geargridToken');
//         router.replace('/login');
//         return;
//       }

//       if (!response.ok) {
//         setError(result?.message || 'Could not create reservation.');
//         setIsSubmitting(false);
//         return;
//       }

//       const bookingId = result?.booking?._id || result?._id;
//       setIsOpen(false);
//       if (bookingId) {
//         router.push(`/payment/${bookingId}`);
//       } else {
//         router.push('/my-rentals');
//       }
//     } catch {
//       setError('Could not connect to GearGrid server.');
//       setIsSubmitting(false);
//     }
//   }

//   const monthTitle = calendarMonth.toLocaleDateString('en-US', {
//     month: 'long',
//     year: 'numeric',
//   });

//   return (
//     <>
//       <button
//         type="button"
//         disabled={equipment.availableQuantity < 1}
//         onClick={() => setIsOpen(true)}
//         className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#ff9d00] px-5 py-3.5 text-sm font-bold text-[#101522] transition hover:bg-[#ffc247] disabled:cursor-not-allowed disabled:opacity-50"
//       >
//         <span>Book Now</span>
//       </button>

//       {isOpen && (
//         <div
//           role="dialog"
//           aria-modal="true"
//           aria-label="Reserve Equipment"
//           className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
//         >
//           <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#24324c] bg-[#0b1221] p-6 text-white shadow-2xl sm:p-7">
//             {/* Modal Header */}
//             <div className="flex items-start justify-between gap-4 border-b border-[#1a2438] pb-4">
//               <div>
//                 <h2 className="text-xl font-bold text-white">
//                   Reserve Equipment
//                 </h2>
//                 <p className="mt-1 text-xs text-[#8b9ab2]">
//                   {equipment.name} · {formatPrice(equipment.rentalPrice)} /{' '}
//                   {equipment.rentalType}
//                 </p>
//               </div>
//               <button
//                 type="button"
//                 aria-label="Close modal"
//                 onClick={() => setIsOpen(false)}
//                 className="rounded-lg border border-[#24324c] px-2.5 py-1 text-sm text-[#9aa9c0] hover:text-white"
//               >
//                 ✕
//               </button>
//             </div>

//             <form
//               onSubmit={e => void handleSubmit(e)}
//               className="mt-5 space-y-5"
//             >
//               {/* Availability Calendar */}
//               <div className="rounded-xl border border-[#1a2438] bg-[#070d1a] p-4">
//                 <div className="flex items-center justify-between gap-2">
//                   <div>
//                     <p className="text-xs font-semibold text-white">
//                       Availability Calendar
//                     </p>
//                     <p className="mt-0.5 text-[11px] text-[#7c8ba4]">
//                       Select your rental start and end dates
//                     </p>
//                   </div>
//                   <div className="flex items-center gap-1.5">
//                     <span className="rounded-md border border-[#1e2a40] px-2.5 py-1 text-xs text-[#cbd5e1]">
//                       {monthTitle}
//                     </span>
//                     <button
//                       type="button"
//                       onClick={() =>
//                         setCalendarMonth(
//                           p => new Date(p.getFullYear(), p.getMonth() - 1, 1),
//                         )
//                       }
//                       className="rounded-md border border-[#1e2a40] px-2 py-1 text-xs text-[#9aa9c0] hover:text-white"
//                     >
//                       ‹
//                     </button>
//                     <button
//                       type="button"
//                       onClick={() =>
//                         setCalendarMonth(
//                           p => new Date(p.getFullYear(), p.getMonth() + 1, 1),
//                         )
//                       }
//                       className="rounded-md border border-[#1e2a40] px-2 py-1 text-xs text-[#9aa9c0] hover:text-white"
//                     >
//                       ›
//                     </button>
//                   </div>
//                 </div>

//                 <div className="mt-3 grid grid-cols-7 gap-1.5 text-center text-[11px] text-[#7c8ba4]">
//                   {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
//                     <span key={d}>{d}</span>
//                   ))}
//                 </div>

//                 <div className="mt-1.5 grid grid-cols-7 gap-1.5 text-center text-xs">
//                   {daysGrid.map(cell => {
//                     if (!cell.day)
//                       return <span key={cell.iso} className="h-8" />;
//                     const active = cell.iso >= startDate && cell.iso <= endDate;
//                     return (
//                       <button
//                         key={cell.iso}
//                         type="button"
//                         onClick={() => handleDaySelect(cell.iso)}
//                         className={`h-8 rounded-md font-medium transition ${
//                           active
//                             ? 'bg-[#ffad00] font-bold text-[#0b1020]'
//                             : 'bg-[#0e1628] text-[#cbd5e1] hover:bg-[#17233d]'
//                         }`}
//                       >
//                         {cell.day}
//                       </button>
//                     );
//                   })}
//                 </div>
//               </div>

//               {/* Quantity & Contact */}
//               <div className="grid gap-4 sm:grid-cols-2">
//                 <label className="grid gap-1.5 text-xs font-medium text-[#cbd5e1]">
//                   <span>Required Quantity (Max {maxQty})</span>
//                   <input
//                     type="number"
//                     min={1}
//                     max={maxQty}
//                     value={quantity}
//                     onChange={e =>
//                       setQuantity(
//                         Math.min(
//                           Math.max(Number(e.target.value) || 1, 1),
//                           maxQty,
//                         ),
//                       )
//                     }
//                     className="rounded-xl border border-[#24324c] bg-[#070d1a] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#ffad00]"
//                   />
//                 </label>

//                 <label className="grid gap-1.5 text-xs font-medium text-[#cbd5e1]">
//                   <span>Contact Number</span>
//                   <input
//                     type="tel"
//                     value={phone}
//                     onChange={e => setPhone(e.target.value)}
//                     placeholder="+880 1XXX-XXXXXX"
//                     className="rounded-xl border border-[#24324c] bg-[#070d1a] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#ffad00]"
//                   />
//                 </label>
//               </div>

//               {/* Delivery Address */}
//               <label className="grid gap-1.5 text-xs font-medium text-[#cbd5e1]">
//                 <span>Site / Delivery Address</span>
//                 <input
//                   type="text"
//                   required
//                   value={address}
//                   onChange={e => setAddress(e.target.value)}
//                   placeholder="Enter delivery or jobsite address"
//                   className="rounded-xl border border-[#24324c] bg-[#070d1a] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#ffad00]"
//                 />
//               </label>

//               {/* Dispatch Notes */}
//               <label className="grid gap-1.5 text-xs font-medium text-[#cbd5e1]">
//                 <span>Dispatch Notes (Optional)</span>
//                 <textarea
//                   rows={2}
//                   value={notes}
//                   onChange={e => setNotes(e.target.value)}
//                   placeholder="Loading dock hours, site access, or special instructions"
//                   className="rounded-xl border border-[#24324c] bg-[#070d1a] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#ffad00]"
//                 />
//               </label>

//               {/* Summary Box */}
//               <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1a2438] bg-[#070d1a] px-4 py-3.5 text-xs sm:text-sm">
//                 <div className="space-y-0.5 text-[#8b9ab2]">
//                   <p>
//                     Selected Window:{' '}
//                     <span className="font-medium text-white">
//                       {startDate} → {endDate}
//                     </span>{' '}
//                     ({durationDays}d)
//                   </p>
//                   <p>
//                     Calculated Billing Units:{' '}
//                     <span className="font-medium text-white">
//                       {billingUnits} {equipment.rentalType}
//                     </span>{' '}
//                     × {quantity} unit
//                   </p>
//                 </div>
//                 <div className="text-right">
//                   <p className="text-[11px] text-[#8b9ab2]">Total Due</p>
//                   <p className="font-mono text-lg font-bold text-[#ffad00]">
//                     {formatPrice(totalAmount)}
//                   </p>
//                 </div>
//               </div>

//               {error && (
//                 <p
//                   role="alert"
//                   className="rounded-xl border border-red-500/40 bg-[#251522] px-4 py-2.5 text-xs text-red-200"
//                 >
//                   {error}
//                 </p>
//               )}

//               {/* Actions */}
//               <div className="flex items-center justify-end gap-3 pt-1">
//                 <button
//                   type="button"
//                   onClick={() => setIsOpen(false)}
//                   className="rounded-xl border border-[#24324c] px-4 py-2.5 text-sm font-medium text-[#cbd5e1] hover:text-white"
//                 >
//                   Cancel
//                 </button>
//                 <button
//                   type="submit"
//                   disabled={isSubmitting}
//                   className="rounded-xl bg-[#ffad00] px-5 py-2.5 text-sm font-bold text-[#101522] transition hover:bg-[#ffc247] disabled:opacity-50"
//                 >
//                   {isSubmitting ? 'Processing...' : 'Proceed to Checkout'}
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}
//     </>
//   );
// }
'use client';

import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';

type EquipmentForBooking = {
  _id: string;
  name: string;
  rentalPrice: number;
  rentalType: string;
  availableQuantity: number;
  location?: string;
};

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 0,
  }).format(price);
}

function toIsoDate(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function BookingModal({
  equipment,
}: {
  equipment: EquipmentForBooking;
}) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  const [startDate, setStartDate] = useState(() => toIsoDate(new Date()));
  const [endDate, setEndDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 4);
    return toIsoDate(d);
  });

  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const [quantity, setQuantity] = useState(1);
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState(equipment.location || '');
  const [notes, setNotes] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const maxQty = Math.max(equipment.availableQuantity || 1, 1);

  const durationDays = useMemo(() => {
    const s = new Date(startDate);
    const e = new Date(endDate);
    if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 1;
    const diff =
      Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1;
    return Math.max(diff, 1);
  }, [startDate, endDate]);

  const billingUnits = useMemo(() => {
    const type = (equipment.rentalType || 'Daily').toLowerCase();
    if (type === 'weekly') return Math.ceil(durationDays / 7);
    if (type === 'monthly') return Math.max(1, Math.ceil(durationDays / 30));
    return durationDays;
  }, [equipment.rentalType, durationDays]);

  const totalAmount = equipment.rentalPrice * billingUnits * quantity;

  const daysGrid = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const list: { day: number | null; iso: string }[] = [];
    for (let i = 0; i < firstDay; i += 1) {
      list.push({ day: null, iso: `pad-${i}` });
    }
    for (let d = 1; d <= totalDays; d += 1) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      list.push({ day: d, iso });
    }
    return list;
  }, [calendarMonth]);

  function handleDaySelect(iso: string) {
    if (!startDate || (startDate && endDate && startDate !== endDate)) {
      setStartDate(iso);
      setEndDate(iso);
      return;
    }
    if (iso < startDate) {
      setEndDate(startDate);
      setStartDate(iso);
    } else {
      setEndDate(iso);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const token = localStorage.getItem('geargridToken');
    if (!token) {
      router.replace('/login');
      return;
    }

    setIsSubmitting(true);
    setError('');

    const apiUrl = (
      process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
    ).replace(/\/$/, '');

    try {
      const response = await fetch(`${apiUrl}/bookings`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          equipmentId: equipment._id,
          rentalStartDate: startDate,
          rentalEndDate: endDate,
          requiredQuantity: quantity,
          contactNumber: phone,
          deliveryAddress: address,
          dispatchNotes: notes,
          totalAmount,
        }),
      });
      const result = await response.json();

      if (response.status === 401) {
        localStorage.removeItem('geargridToken');
        router.replace('/login');
        return;
      }

      if (!response.ok) {
        setError(result?.message || 'Could not create reservation.');
        setIsSubmitting(false);
        return;
      }

      let bookingId =
        result?.booking?._id ||
        result?.booking?.id ||
        result?.data?._id ||
        result?.data?.id ||
        result?.newBooking?._id ||
        result?.result?.insertedId ||
        result?.insertedId ||
        result?.bookingId ||
        result?._id ||
        result?.id;

      if (!bookingId) {
        const listEndpoints = [
          `${apiUrl}/bookings/my-bookings`,
          `${apiUrl}/bookings/my-rentals`,
          `${apiUrl}/bookings`,
        ];

        for (const endpoint of listEndpoints) {
          const listRes = await fetch(endpoint, {
            headers: { Authorization: `Bearer ${token}` },
          }).catch(() => null);

          if (listRes && listRes.ok) {
            const listData = await listRes.json();
            const bookings = Array.isArray(listData)
              ? listData
              : Array.isArray(listData?.bookings)
                ? listData.bookings
                : Array.isArray(listData?.data)
                  ? listData.data
                  : [];

            if (bookings.length > 0) {
              const latest = bookings[0]?._id
                ? bookings[0]
                : bookings[bookings.length - 1];
              bookingId = latest?._id || latest?.id;
              if (bookingId) break;
            }
          }
        }
      }

      if (!bookingId) {
        console.log('Server booking response:', result);
        setError(
          'Booking created, but booking ID was not returned from server.',
        );
        setIsSubmitting(false);
        return;
      }

      const checkoutResponse = await fetch(`${apiUrl}/payments/checkout`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ bookingId }),
      });

      const checkoutResult = await checkoutResponse.json();
      const stripeUrl = checkoutResult?.checkoutUrl || checkoutResult?.url;

      if (!checkoutResponse.ok || !stripeUrl) {
        setError(
          checkoutResult?.message ||
            'Booking saved, but failed to start Stripe payment session.',
        );
        setIsSubmitting(false);
        return;
      }

      window.location.href = stripeUrl;
    } catch {
      setError('Could not connect to GearGrid server.');
      setIsSubmitting(false);
    }
  }

  const monthTitle = calendarMonth.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <>
      <button
        type="button"
        disabled={equipment.availableQuantity < 1}
        onClick={() => setIsOpen(true)}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#ff9d00] px-5 py-3.5 text-sm font-bold text-[#101522] transition hover:bg-[#ffc247] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span>Book Now</span>
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Reserve Equipment"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[#24324c] bg-[#0b1221] p-6 text-white shadow-2xl sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-[#1a2438] pb-4">
              <div>
                <h2 className="text-xl font-bold text-white">
                  Reserve Equipment
                </h2>
                <p className="mt-1 text-xs text-[#8b9ab2]">
                  {equipment.name} · {formatPrice(equipment.rentalPrice)} /{' '}
                  {equipment.rentalType}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setIsOpen(false)}
                className="rounded-lg border border-[#24324c] px-2.5 py-1 text-sm text-[#9aa9c0] hover:text-white"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={e => void handleSubmit(e)}
              className="mt-5 space-y-5"
            >
              <div className="rounded-xl border border-[#1a2438] bg-[#070d1a] p-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-white">
                      Availability Calendar
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#7c8ba4]">
                      Select your rental start and end dates
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="rounded-md border border-[#1e2a40] px-2.5 py-1 text-xs text-[#cbd5e1]">
                      {monthTitle}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setCalendarMonth(
                          p => new Date(p.getFullYear(), p.getMonth() - 1, 1),
                        )
                      }
                      className="rounded-md border border-[#1e2a40] px-2 py-1 text-xs text-[#9aa9c0] hover:text-white"
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setCalendarMonth(
                          p => new Date(p.getFullYear(), p.getMonth() + 1, 1),
                        )
                      }
                      className="rounded-md border border-[#1e2a40] px-2 py-1 text-xs text-[#9aa9c0] hover:text-white"
                    >
                      ›
                    </button>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-7 gap-1.5 text-center text-[11px] text-[#7c8ba4]">
                  {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map(d => (
                    <span key={d}>{d}</span>
                  ))}
                </div>

                <div className="mt-1.5 grid grid-cols-7 gap-1.5 text-center text-xs">
                  {daysGrid.map(cell => {
                    if (!cell.day)
                      return <span key={cell.iso} className="h-8" />;
                    const active = cell.iso >= startDate && cell.iso <= endDate;
                    return (
                      <button
                        key={cell.iso}
                        type="button"
                        onClick={() => handleDaySelect(cell.iso)}
                        className={`h-8 rounded-md font-medium transition ${
                          active
                            ? 'bg-[#ffad00] font-bold text-[#0b1020]'
                            : 'bg-[#0e1628] text-[#cbd5e1] hover:bg-[#17233d]'
                        }`}
                      >
                        {cell.day}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5 text-xs font-medium text-[#cbd5e1]">
                  <span>Required Quantity (Max {maxQty})</span>
                  <input
                    type="number"
                    min={1}
                    max={maxQty}
                    value={quantity}
                    onChange={e =>
                      setQuantity(
                        Math.min(
                          Math.max(Number(e.target.value) || 1, 1),
                          maxQty,
                        ),
                      )
                    }
                    className="rounded-xl border border-[#24324c] bg-[#070d1a] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#ffad00]"
                  />
                </label>

                <label className="grid gap-1.5 text-xs font-medium text-[#cbd5e1]">
                  <span>Contact Number</span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                    placeholder="+880 1XXX-XXXXXX"
                    className="rounded-xl border border-[#24324c] bg-[#070d1a] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#ffad00]"
                  />
                </label>
              </div>

              <label className="grid gap-1.5 text-xs font-medium text-[#cbd5e1]">
                <span>Site / Delivery Address</span>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  placeholder="Enter delivery or jobsite address"
                  className="rounded-xl border border-[#24324c] bg-[#070d1a] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#ffad00]"
                />
              </label>

              <label className="grid gap-1.5 text-xs font-medium text-[#cbd5e1]">
                <span>Dispatch Notes (Optional)</span>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Loading dock hours, site access, or special instructions"
                  className="rounded-xl border border-[#24324c] bg-[#070d1a] px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#ffad00]"
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#1a2438] bg-[#070d1a] px-4 py-3.5 text-xs sm:text-sm">
                <div className="space-y-0.5 text-[#8b9ab2]">
                  <p>
                    Selected Window:{' '}
                    <span className="font-medium text-white">
                      {startDate} → {endDate}
                    </span>{' '}
                    ({durationDays}d)
                  </p>
                  <p>
                    Calculated Billing Units:{' '}
                    <span className="font-medium text-white">
                      {billingUnits} {equipment.rentalType}
                    </span>{' '}
                    × {quantity} unit
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] text-[#8b9ab2]">Total Due</p>
                  <p className="font-mono text-lg font-bold text-[#ffad00]">
                    {formatPrice(totalAmount)}
                  </p>
                </div>
              </div>

              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-500/40 bg-[#251522] px-4 py-2.5 text-xs text-red-200"
                >
                  {error}
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="rounded-xl border border-[#24324c] px-4 py-2.5 text-sm font-medium text-[#cbd5e1] hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-xl bg-[#ffad00] px-5 py-2.5 text-sm font-bold text-[#101522] transition hover:bg-[#ffc247] disabled:opacity-50"
                >
                  {isSubmitting
                    ? 'Redirecting to Stripe...'
                    : 'Proceed to Checkout'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}