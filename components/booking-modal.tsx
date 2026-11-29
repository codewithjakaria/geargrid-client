'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

type BookingEquipment = {
  _id: string;
  name: string;
  rentalPrice: number;
  rentalType: string;
  availableQuantity: number;
};

type BookingResult = {
  message?: string;
  booking?: {
    id: string;
    numberOfDays: number;
    requiredQuantity: number;
    totalAmount: number;
  };
};

type CheckoutResult = {
  checkoutUrl?: string;
  message?: string;
};

type BookingModalProps = {
  equipment: BookingEquipment;
};

const DAY_IN_MILLISECONDS = 24 * 60 * 60 * 1000;

function getLocalDateValue() {
  const today = new Date();
  const timezoneOffset = today.getTimezoneOffset() * 60 * 1000;
  return new Date(today.getTime() - timezoneOffset).toISOString().slice(0, 10);
}

function getRentalDays(startDate: string, endDate: string) {
  if (!startDate || !endDate) return 0;

  const start = Date.parse(`${startDate}T00:00:00.000Z`);
  const end = Date.parse(`${endDate}T00:00:00.000Z`);

  if (end < start) return 0;
  return Math.floor((end - start) / DAY_IN_MILLISECONDS) + 1;
}

function formatPrice(price: number) {
  return new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 0,
  }).format(price);
}

export function BookingModal({ equipment }: BookingModalProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [contactNumber, setContactNumber] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');
  const [booking, setBooking] = useState<BookingResult['booking'] | null>(null);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isStartingPayment, setIsStartingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState('');

  const rentalDays = getRentalDays(startDate, endDate);
  let rentalUnits = rentalDays;

  if (equipment.rentalType === 'Weekly') {
    rentalUnits = Math.ceil(rentalDays / 7);
  } else if (equipment.rentalType === 'Monthly') {
    rentalUnits = Math.ceil(rentalDays / 30);
  }

  const estimatedTotal = rentalUnits * equipment.rentalPrice * Number(quantity);

  function closeModal() {
    setIsOpen(false);
    setBooking(null);
    setMessage('');
    setError('');
    setPaymentError('');
  }

  async function handleBooking(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const token = localStorage.getItem('geargridToken');
    if (!token) {
      router.replace('/login');
      return;
    }

    setError('');
    setMessage('');
    setIsSaving(true);

    const apiUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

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
          requiredQuantity: Number(quantity),
          contactNumber,
          deliveryAddress,
          additionalNotes,
        }),
      });

      const result: BookingResult = await response.json();

      if (response.status === 401) {
        localStorage.removeItem('geargridToken');
        router.replace('/login');
        return;
      }

      if (!response.ok || !result.booking) {
        setError(result.message || 'Could not create your booking. Please check the details.');
        setIsSaving(false);
        return;
      }

      setBooking(result.booking);
      setMessage(result.message || 'Your booking was created.');
      setIsSaving(false);
    } catch {
      setError('Could not connect to GearGrid. Check that the server is running.');
      setIsSaving(false);
    }
  }

  async function handlePayment() {
    if (!booking) return;

    const token = localStorage.getItem('geargridToken');
    if (!token) {
      router.replace('/login');
      return;
    }

    setPaymentError('');
    setIsStartingPayment(true);

    const apiUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

    try {
      const response = await fetch(`${apiUrl}/payments/checkout`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ bookingId: booking.id }),
      });

      const result: CheckoutResult = await response.json();

      if (response.status === 401) {
        localStorage.removeItem('geargridToken');
        router.replace('/login');
        return;
      }

      if (!response.ok || !result.checkoutUrl) {
        setPaymentError(result.message || 'Could not open Stripe Checkout. Please try again.');
        setIsStartingPayment(false);
        return;
      }

      window.location.href = result.checkoutUrl;
    } catch {
      setPaymentError('Could not connect to GearGrid. Check that the server is running.');
      setIsStartingPayment(false);
    }
  }

  return (
    <>
      <button
        type="button"
        disabled={equipment.availableQuantity < 1}
        onClick={() => setIsOpen(true)}
        className="mt-5 rounded-lg bg-[#ff9d00] px-5 py-3 text-sm font-semibold text-[#111827] transition-colors hover:bg-[#ffb52e] disabled:cursor-not-allowed disabled:opacity-60"
      >
        {equipment.availableQuantity > 0 ? 'Book Now' : 'Currently unavailable'}
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-black/70 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-title"
            className="my-8 w-full max-w-xl rounded-2xl border border-[#34425a] bg-[#111a2e] p-6 text-white shadow-2xl sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#ffad00]">RENT THIS EQUIPMENT</p>
                <h2 id="booking-title" className="mt-2 text-2xl font-bold">{equipment.name}</h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close booking form"
                className="rounded-md px-2 text-2xl leading-none text-[#a0aec4] hover:text-white"
              >
                ×
              </button>
            </div>

            {booking ? (
              <div className="mt-6">
                <p role="status" className="text-emerald-300">{message}</p>
                <dl className="mt-5 space-y-3 rounded-xl border border-[#34425a] bg-[#0b1223] p-4 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#a0aec4]">Rental days</dt>
                    <dd>{booking.numberOfDays}</dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#a0aec4]">Quantity</dt>
                    <dd>{booking.requiredQuantity}</dd>
                  </div>
                  <div className="flex justify-between gap-4 border-t border-[#34425a] pt-3 font-semibold">
                    <dt>Total amount</dt>
                    <dd>{formatPrice(booking.totalAmount)}</dd>
                  </div>
                </dl>
                <p className="mt-4 text-sm text-[#a0aec4]">
                  Your selected dates and equipment availability were checked by GearGrid.
                </p>
                {paymentError && <p role="alert" className="mt-4 text-sm text-red-300">{paymentError}</p>}
                <button
                  type="button"
                  onClick={handlePayment}
                  disabled={isStartingPayment}
                  className="mt-6 w-full rounded-lg bg-[#ff9d00] px-5 py-3 text-sm font-semibold text-[#111827] transition-colors hover:bg-[#ffb52e] disabled:cursor-wait disabled:opacity-70"
                >
                  {isStartingPayment ? 'Opening Stripe...' : 'Continue to secure payment'}
                </button>
              </div>
            ) : (
              <form onSubmit={handleBooking} className="mt-6 space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="rentalStartDate" className="mb-2 block text-sm font-medium">Rental start date</label>
                    <input
                      id="rentalStartDate"
                      type="date"
                      min={getLocalDateValue()}
                      required
                      value={startDate}
                      onChange={(event) => setStartDate(event.target.value)}
                      className="w-full rounded-lg border border-[#34425a] bg-[#0b1223] px-3 py-3 text-sm text-white outline-none focus:border-[#ffad00]"
                    />
                  </div>
                  <div>
                    <label htmlFor="rentalEndDate" className="mb-2 block text-sm font-medium">Rental end date</label>
                    <input
                      id="rentalEndDate"
                      type="date"
                      min={startDate || getLocalDateValue()}
                      required
                      value={endDate}
                      onChange={(event) => setEndDate(event.target.value)}
                      className="w-full rounded-lg border border-[#34425a] bg-[#0b1223] px-3 py-3 text-sm text-white outline-none focus:border-[#ffad00]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="requiredQuantity" className="mb-2 block text-sm font-medium">
                    Required quantity (up to {equipment.availableQuantity})
                  </label>
                  <input
                    id="requiredQuantity"
                    type="number"
                    min="1"
                    max={equipment.availableQuantity}
                    required
                    value={quantity}
                    onChange={(event) => setQuantity(event.target.value)}
                    className="w-full rounded-lg border border-[#34425a] bg-[#0b1223] px-3 py-3 text-sm text-white outline-none focus:border-[#ffad00]"
                  />
                </div>

                <div>
                  <label htmlFor="contactNumber" className="mb-2 block text-sm font-medium">Contact number</label>
                  <input
                    id="contactNumber"
                    type="tel"
                    minLength={5}
                    required
                    value={contactNumber}
                    onChange={(event) => setContactNumber(event.target.value)}
                    className="w-full rounded-lg border border-[#34425a] bg-[#0b1223] px-3 py-3 text-sm text-white outline-none focus:border-[#ffad00]"
                  />
                </div>

                <div>
                  <label htmlFor="deliveryAddress" className="mb-2 block text-sm font-medium">Delivery address</label>
                  <textarea
                    id="deliveryAddress"
                    minLength={5}
                    required
                    rows={2}
                    value={deliveryAddress}
                    onChange={(event) => setDeliveryAddress(event.target.value)}
                    className="w-full rounded-lg border border-[#34425a] bg-[#0b1223] px-3 py-3 text-sm text-white outline-none focus:border-[#ffad00]"
                  />
                </div>

                <div>
                  <label htmlFor="additionalNotes" className="mb-2 block text-sm font-medium">
                    Additional notes <span className="font-normal text-[#8391a8]">(optional)</span>
                  </label>
                  <textarea
                    id="additionalNotes"
                    rows={2}
                    value={additionalNotes}
                    onChange={(event) => setAdditionalNotes(event.target.value)}
                    className="w-full rounded-lg border border-[#34425a] bg-[#0b1223] px-3 py-3 text-sm text-white outline-none focus:border-[#ffad00]"
                  />
                </div>

                {rentalDays > 0 && Number(quantity) > 0 && (
                  <p className="rounded-lg bg-[#0b1223] p-3 text-sm">
                    Estimated total: <strong>{formatPrice(estimatedTotal)}</strong>
                    <span className="ml-1 text-[#a0aec4]">({rentalDays} day(s), {equipment.rentalType.toLowerCase()} rate)</span>
                  </p>
                )}

                {error && <p role="alert" className="text-sm text-red-300">{error}</p>}

                <button
                  type="submit"
                  disabled={isSaving}
                  className="w-full rounded-lg bg-[#ff9d00] px-5 py-3 text-sm font-semibold text-[#111827] transition-colors hover:bg-[#ffb52e] disabled:cursor-wait disabled:opacity-70"
                >
                  {isSaving ? 'Checking availability...' : 'Confirm booking'}
                </button>
              </form>
            )}
          </section>
        </div>
      )}
    </>
  );
}
