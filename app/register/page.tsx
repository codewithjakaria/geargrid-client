'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

type RegisterResponse = {
  user?: {
    id: string;
    name: string;
    email: string;
    role: string;
    image?: string;
  };
  message?: string;
};

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [image, setImage] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /\d/.test(password);

  const trimmedImage = image.trim();
  const initials = name.trim()
    ? name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(part => part[0]?.toUpperCase() || '')
        .join('')
    : 'GG';

  async function handleGoogleRegister() {
    setError('');
    setMessage('');
    setIsGoogleLoading(true);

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
          callbackURL: `${window.location.origin}/auth/google-callback`,
        }),
      });

      const result: { url?: string; message?: string } = await response.json();

      if (!response.ok || !result.url) {
        setError(
          result.message ||
            'Could not start Google sign-in. Check Google OAuth settings on server.',
        );
        setIsGoogleLoading(false);
        return;
      }

      window.location.href = result.url;
    } catch {
      setError(
        'Could not connect to GearGrid. Check that the server is running.',
      );
      setIsGoogleLoading(false);
    }
  }

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setMessage('');
    setIsLoading(true);

    const apiUrl = (
      process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
    ).replace(/\/$/, '');

    const payload: {
      name: string;
      email: string;
      password: string;
      image?: string;
    } = {
      name: name.trim(),
      email: email.trim(),
      password,
    };

    if (trimmedImage) {
      payload.image = trimmedImage;
    }

    try {
      const response = await fetch(`${apiUrl}/auth/sign-up/email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload),
      });

      const result: RegisterResponse = await response.json();

      if (!response.ok) {
        setError(
          result.message || 'Could not create your account. Please try again.',
        );
        setIsLoading(false);
        return;
      }

      const tokenResponse = await fetch(`${apiUrl}/auth/token`, {
        method: 'GET',
        credentials: 'include',
      });
      const tokenResult: { token?: string } = await tokenResponse.json();

      if (!tokenResponse.ok || !tokenResult.token) {
        setError(
          'Account created, but GearGrid could not get your access token. Please log in.',
        );
        setIsLoading(false);
        return;
      }

      localStorage.setItem('geargridToken', tokenResult.token);
      if (result.user) {
        const userToStore =
          trimmedImage && !result.user.image
            ? { ...result.user, image: trimmedImage }
            : result.user;
        localStorage.setItem('geargridUser', JSON.stringify(userToStore));
      }

      setMessage('Account created. Opening the equipment catalog...');
      window.setTimeout(() => {
        router.push('/equipment');
      }, 700);
    } catch {
      setError(
        'Could not connect to GearGrid. Check that the server is running.',
      );
      setIsLoading(false);
    }
  }

  return (
    <main className="flex min-h-[82vh] items-center justify-center bg-[#060b16] px-4 py-14 text-white sm:px-6">
      <section className="w-full max-w-md rounded-2xl border border-[#1a2438] bg-[#0b1221] p-6 shadow-2xl sm:p-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#ffad00]/30 bg-[#ffad00]/10 px-3 py-1 text-xs font-semibold tracking-wider text-[#ffad00]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#ffad00]" />
          JOIN GEARGRID
        </span>

        <h1 className="mt-4 text-3xl font-bold tracking-tight text-white">
          Create your account
        </h1>
        <p className="mt-2.5 text-sm leading-6 text-[#9aa9c0]">
          Create an account to view equipment details and book a rental.
        </p>

        {/* Live Avatar Preview */}
        <div className="mt-5 flex items-center gap-3.5 rounded-xl border border-[#1a2438] bg-[#070d1a] p-3.5">
          {trimmedImage ? (
            <div
              role="img"
              aria-label={name || 'Profile avatar preview'}
              className="h-12 w-12 shrink-0 rounded-full border border-[#ffad00]/40 bg-[#0d1628] bg-cover bg-center"
              style={{ backgroundImage: `url("${trimmedImage}")` }}
            />
          ) : (
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-[#24324c] bg-[#111b30] font-mono text-sm font-bold text-[#ffad00]">
              {initials}
            </div>
          )}
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">
              {name.trim() || 'Your Full Name'}
            </p>
            <p className="truncate text-xs text-[#8b9ab2]">
              {trimmedImage
                ? 'Custom profile photo linked'
                : 'Optional profile photo URL below'}
            </p>
          </div>
        </div>

        <form onSubmit={handleRegister} className="mt-6 space-y-5">
          <div>
            <label
              htmlFor="name"
              className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#cbd5e1]"
            >
              Full Name
            </label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              required
              value={name}
              onChange={event => setName(event.target.value)}
              placeholder="Enter your full name"
              className="w-full rounded-xl border border-[#24324c] bg-[#070d1a] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#6e7d96] focus:border-[#ffad00]"
            />
          </div>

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
            <label
              htmlFor="image"
              className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#cbd5e1]"
            >
              Profile Image URL{' '}
              <span className="font-normal normal-case text-[#7c8ba4]">
                (Optional)
              </span>
            </label>
            <input
              id="image"
              name="image"
              type="url"
              value={image}
              onChange={event => setImage(event.target.value)}
              placeholder="https://example.com/your-photo.jpg"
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
              autoComplete="new-password"
              minLength={8}
              required
              value={password}
              onChange={event => setPassword(event.target.value)}
              placeholder="Create a strong password"
              className="w-full rounded-xl border border-[#24324c] bg-[#070d1a] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#6e7d96] focus:border-[#ffad00]"
            />

            <div className="mt-2.5 flex flex-wrap gap-2 text-[11px]">
              <span
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 ${
                  hasMinLength
                    ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                    : 'border-[#1d283e] bg-[#070d1a] text-[#7c8ba4]'
                }`}
              >
                <span>{hasMinLength ? '✓' : '•'}</span>
                <span>8+ chars</span>
              </span>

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
            disabled={isLoading || isGoogleLoading}
            className="w-full rounded-xl bg-[#ffad00] px-5 py-3 text-sm font-bold text-[#101522] transition hover:bg-[#ffc247] disabled:cursor-wait disabled:opacity-70"
          >
            {isLoading ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        {/* Divider */}
        <div className="my-5 flex items-center gap-3 text-xs text-[#6e7d96]">
          <span className="h-px flex-1 bg-[#1a2438]" />
          <span>OR</span>
          <span className="h-px flex-1 bg-[#1a2438]" />
        </div>

        {/* Google Register / Sign-In Button */}
        <button
          type="button"
          onClick={handleGoogleRegister}
          disabled={isLoading || isGoogleLoading}
          className="flex w-full items-center justify-center gap-3 rounded-xl border border-[#24324c] bg-[#070d1a] px-5 py-3 text-sm font-semibold text-white transition hover:border-[#ffad00]/60 hover:bg-[#0e172a] disabled:cursor-wait disabled:opacity-70"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#EA4335"
              d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"
            />
            <path
              fill="#4285F4"
              d="M23.5 12.3c0-.8-.1-1.7-.2-2.5H12v4.8h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"
            />
            <path
              fill="#FBBC05"
              d="M5.3 14.8c-.2-.7-.4-1.5-.4-2.3s.2-1.6.4-2.3L1.6 7.4C.6 9.4 0 11.6 0 14s.6 4.6 1.6 6.6l3.7-2.8z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 21.4 7.4 24 12 24z"
            />
          </svg>
          <span>
            {isGoogleLoading
              ? 'Connecting to Google...'
              : 'Continue with Google'}
          </span>
        </button>

        <p className="mt-6 text-center text-sm text-[#9aa9c0]">
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-semibold text-[#ffad00] transition hover:text-[#ffc247]"
          >
            Log in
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
