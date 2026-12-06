'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';

type LoginResponse = {
  user?: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  message?: string;
};

type GoogleLoginResponse = {
  url?: string;
  message?: string;
};

type AuthTokenResponse = {
  token?: string;
};

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const isGoogleReturn = params.get('google') === 'success';
    if (!isGoogleReturn) return;

    async function finishGoogleLogin() {
      setIsLoading(true);
      setError('');

      const apiUrl = (
        process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
      ).replace(/\/$/, '');

      try {
        // ১. সেশন থেকে টোকেন আনা
        const response = await fetch(`${apiUrl}/auth/token`, {
          method: 'GET',
          credentials: 'include',
        });

        const result: AuthTokenResponse = await response.json();

        if (!response.ok || !result.token) {
          setError(
            'Google login failed to retrieve token. Please disable third-party cookie blocking or try again.',
          );
          setIsLoading(false);
          return;
        }

        // ২. টোকেন সেভ করা
        localStorage.setItem('geargridToken', result.token);

        // ৩. ইউজার ইনফো এনে সেভ করা (ইমেইল লগইনের মতো)
        const meResponse = await fetch(`${apiUrl}/me`, {
          headers: { Authorization: `Bearer ${result.token}` },
        });
        if (meResponse.ok) {
          const meData = await meResponse.json();
          if (meData.user) {
            localStorage.setItem('geargridUser', JSON.stringify(meData.user));
          }
        }

        window.history.replaceState({}, '', '/login');
        setMessage('Google login successful! Redirecting...');
        window.setTimeout(() => {
          window.location.assign('/dashboard');
        }, 300);
      } catch {
        setError('Could not connect to server after Google login.');
        setIsLoading(false);
      }
    }

    void finishGoogleLogin();
  }, []);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setMessage('');
    setIsLoading(true);

    const apiUrl = (
      process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
    ).replace(/\/$/, '');

    try {
      const response = await fetch(`${apiUrl}/auth/sign-in/email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });

      const result: LoginResponse = await response.json();

      if (!response.ok) {
        setError(result.message || 'Email or password is incorrect.');
        setIsLoading(false);
        return;
      }

      const tokenResponse = await fetch(`${apiUrl}/auth/token`, {
        method: 'GET',
        credentials: 'include',
      });
      const tokenResult: AuthTokenResponse = await tokenResponse.json();

      if (!tokenResponse.ok || !tokenResult.token) {
        setError('Could not get access token. Please try again.');
        setIsLoading(false);
        return;
      }

      localStorage.setItem('geargridToken', tokenResult.token);
      if (result.user) {
        localStorage.setItem('geargridUser', JSON.stringify(result.user));
      }

      setMessage('Login successful. Opening dashboard...');
      window.setTimeout(() => {
        window.location.assign('/dashboard');
      }, 250);
    } catch {
      setError('Could not connect to GearGrid.');
      setIsLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setError('');
    setMessage('');
    setIsLoading(true);

    const apiUrl = (
      process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
    ).replace(/\/$/, '');

    try {
      const response = await fetch(`${apiUrl}/auth/sign-in/social`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          provider: 'google',
          callbackURL: `${window.location.origin}/login?google=success`,
        }),
      });

      const result: GoogleLoginResponse = await response.json();

      if (!response.ok || !result.url) {
        setError(result.message || 'Google login failed.');
        setIsLoading(false);
        return;
      }

      window.location.href = result.url;
    } catch {
      setError('Could not connect to GearGrid.');
      setIsLoading(false);
    }
  }

  return (
    <main className="flex min-h-[82vh] items-center justify-center bg-[#060b16] px-4 py-14 text-white sm:px-6">
      <section className="w-full max-w-md rounded-2xl border border-[#1a2438] bg-[#0b1221] p-6 shadow-2xl sm:p-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#ffad00]/30 bg-[#ffad00]/10 px-3 py-1 text-xs font-semibold tracking-wider text-[#ffad00]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#ffad00]" />
          WELCOME BACK
        </span>

        <h1 className="mt-4 text-3xl font-bold tracking-tight text-white">
          Log in to GearGrid
        </h1>
        <p className="mt-2.5 text-sm leading-6 text-[#9aa9c0]">
          Sign in to view equipment details, manage bookings, and access your
          workspace.
        </p>

        <form onSubmit={handleLogin} className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#cbd5e1]"
            >
              Email Address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={event => setEmail(event.target.value)}
              placeholder="name@example.com"
              className="w-full rounded-xl border border-[#24324c] bg-[#070d1a] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#6e7d96] focus:border-[#ffad00]"
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between gap-2">
              <label
                htmlFor="password"
                className="block text-xs font-semibold uppercase tracking-wider text-[#cbd5e1]"
              >
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowPassword(prev => !prev)}
                className="text-xs font-medium text-[#9aa9c0] transition hover:text-[#ffad00]"
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              required
              value={password}
              onChange={event => setPassword(event.target.value)}
              placeholder="Enter your password"
              className="w-full rounded-xl border border-[#24324c] bg-[#070d1a] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#6e7d96] focus:border-[#ffad00]"
            />

            <div className="mt-2.5 flex flex-wrap gap-2 text-[11px]">
              <span
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 ${
                  hasUppercase
                    ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                    : 'border-[#1d283e] bg-[#070d1a] text-[#7c8ba4]'
                }`}
              >
                <span>{hasUppercase ? '✓' : '•'}</span>
                <span>Uppercase (A–Z)</span>
              </span>

              <span
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 ${
                  hasLowercase
                    ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                    : 'border-[#1d283e] bg-[#070d1a] text-[#7c8ba4]'
                }`}
              >
                <span>{hasLowercase ? '✓' : '•'}</span>
                <span>Lowercase (a–z)</span>
              </span>

              <span
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 ${
                  hasNumber
                    ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                    : 'border-[#1d283e] bg-[#070d1a] text-[#7c8ba4]'
                }`}
              >
                <span>{hasNumber ? '✓' : '•'}</span>
                <span>Number (0–9)</span>
              </span>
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

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-xl bg-[#ffad00] px-5 py-3 text-sm font-bold text-[#101522] transition hover:bg-[#ffc247] disabled:cursor-wait disabled:opacity-70"
          >
            {isLoading ? 'Logging in...' : 'Log in'}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3 text-xs text-[#7c8ba4]">
          <span className="h-px flex-1 bg-[#1a2438]" />
          <span>OR</span>
          <span className="h-px flex-1 bg-[#1a2438]" />
        </div>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={isLoading}
          className="flex w-full items-center justify-center gap-3 rounded-xl border border-[#24324c] bg-[#070d1a] px-5 py-3 text-sm font-semibold text-white transition hover:border-[#364869] hover:bg-[#0e172a] disabled:cursor-wait disabled:opacity-70"
        >
          <span className="text-lg font-bold text-[#4285f4]" aria-hidden="true">
            G
          </span>
          <span>{isLoading ? 'Please wait...' : 'Continue with Google'}</span>
        </button>

        <p className="mt-6 text-center text-sm text-[#9aa9c0]">
          New to GearGrid?{' '}
          <Link
            href="/register"
            className="font-semibold text-[#ffad00] transition hover:text-[#ffc247]"
          >
            Create an account
          </Link>
        </p>
      </section>

      {message && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 rounded-xl border border-emerald-500/40 bg-[#0d241c] px-5 py-3 text-sm text-emerald-200 shadow-xl"
        >
          {message}
        </div>
      )}
    </main>
  );
}
