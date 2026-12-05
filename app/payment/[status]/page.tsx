'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Suspense, useState } from 'react';

type CheckoutResponse = {
  checkoutUrl?: string;
  message?: string;
};

function PaymentResultContent() {
  const params = useParams<{ status: string }>();
  const paymentSucceeded = params.status === 'success';
  const paymentWasCanceled = params.status === 'cancel';
  const [isRetrying, setIsRetrying] = useState(false);
  const [error, setError] = useState('');

  async function retryPayment() {
    const bookingId = new URLSearchParams(window.location.search).get(
      'bookingId',
    );
    const token = localStorage.getItem('geargridToken');

    if (!token) {
      window.location.href = '/login';
      return;
    }

    if (!bookingId) {
      setError(
        'We could not find the booking to retry. Please return to equipment.',
      );
      return;
    }

    setError('');
    setIsRetrying(true);
    const apiUrl = (
      process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
    ).replace(/\/$/, '');

    try {
      const response = await fetch(`${apiUrl}/payments/checkout`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ bookingId }),
      });

      const result: CheckoutResponse = await response.json();

      if (response.status === 401) {
        localStorage.removeItem('geargridToken');
        window.location.href = '/login';
        return;
      }

      if (!response.ok || !result.checkoutUrl) {
        setError(
          result.message ||
            'Could not restart Stripe Checkout. Please try again.',
        );
        setIsRetrying(false);
        return;
      }

      window.location.href = result.checkoutUrl;
    } catch {
      setError(
        'Could not connect to GearGrid. Check that the server is running.',
      );
      setIsRetrying(false);
    }
  }

  if (!paymentSucceeded && !paymentWasCanceled) {
    return (
      <main className="grid min-h-[70vh] place-items-center bg-[#0b1020] px-5 py-14 text-white">
        <section className="w-full max-w-xl rounded-2xl border border-[#202c42] bg-[#111a2e] p-8 text-center">
          <h1 className="text-2xl font-bold">Payment page not found</h1>
          <Link
            href="/equipment"
            className="mt-6 inline-block font-semibold text-[#ffad00] hover:text-[#ffc04d]"
          >
            Browse equipment
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="grid min-h-[70vh] place-items-center bg-[#0b1020] px-5 py-14 text-white">
      <section className="w-full max-w-xl rounded-2xl border border-[#202c42] bg-[#111a2e] p-8 text-center sm:p-10">
        <p
          className={`text-sm font-semibold ${paymentSucceeded ? 'text-emerald-300' : 'text-[#ffad00]'}`}
        >
          {paymentSucceeded ? 'PAYMENT CONFIRMED' : 'CHECKOUT CANCELED'}
        </p>
        <h1 className="mt-3 text-3xl font-bold">
          {paymentSucceeded
            ? 'Your rental is confirmed'
            : 'Your payment was not completed'}
        </h1>
        <p className="mt-4 leading-7 text-[#a0aec4]">
          {paymentSucceeded
            ? 'Stripe confirmed your payment. You can continue browsing GearGrid.'
            : 'Your booking stays reserved for up to 30 minutes. You can retry payment for this booking below.'}
        </p>
        {paymentWasCanceled && (
          <>
            {error && (
              <p role="alert" className="mt-5 text-sm text-red-300">
                {error}
              </p>
            )}
            <button
              type="button"
              onClick={retryPayment}
              disabled={isRetrying}
              className="mt-7 rounded-lg bg-[#ff9d00] px-5 py-3 text-sm font-semibold text-[#111827] transition-colors hover:bg-[#ffb52e] disabled:cursor-wait disabled:opacity-70"
            >
              {isRetrying ? 'Opening Stripe...' : 'Try payment again'}
            </button>
          </>
        )}
        <Link
          href="/equipment"
          className={`${paymentWasCanceled ? 'ml-3' : ''} mt-7 inline-block rounded-lg border border-[#34425a] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#18243a]`}
        >
          Browse equipment
        </Link>
      </section>
    </main>
  );
}

export default function PaymentResultPage() {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-[70vh] place-items-center bg-[#0b1020] px-5 py-14 text-white">
          <p className="text-sm text-[#a0aec4]">Loading payment status...</p>
        </main>
      }
    >
      <PaymentResultContent />
    </Suspense>
  );
}
