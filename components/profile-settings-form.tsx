'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';

type UserProfile = {
  id?: string;
  name: string;
  email: string;
  role: string;
  image?: string;
  phone?: string;
  address?: string;
};

type ProfileResponse = {
  profile?: UserProfile;
  message?: string;
};

function ProfileSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border border-[#202c42] bg-[#111a2e] animate-pulse">
      <div className="flex flex-col gap-4 border-b border-[#202c42] p-6 sm:flex-row sm:items-center sm:p-7">
        <div className="h-16 w-16 shrink-0 rounded-2xl bg-[#1b2842]" />
        <div className="flex-1 space-y-2.5">
          <div className="h-5 w-44 rounded bg-[#1b2842]" />
          <div className="h-4 w-56 rounded bg-[#16213a]" />
        </div>
        <div className="h-7 w-20 rounded-full bg-[#16213a]" />
      </div>
      <div className="grid gap-5 p-6 sm:grid-cols-2 sm:p-7">
        <div className="h-12 rounded-xl bg-[#16213a]" />
        <div className="h-12 rounded-xl bg-[#16213a]" />
        <div className="h-12 rounded-xl bg-[#16213a]" />
        <div className="h-12 rounded-xl bg-[#16213a]" />
        <div className="h-24 rounded-xl bg-[#16213a] sm:col-span-2" />
      </div>
    </div>
  );
}

export default function ProfileSettingsForm() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [name, setName] = useState('');
  const [image, setImage] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function loadProfile() {
      const token = localStorage.getItem('geargridToken');
      if (!token) {
        router.replace('/login');
        return;
      }

      const apiUrl = (
        process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
      ).replace(/\/$/, '');

      try {
        const response = await fetch(`${apiUrl}/profile`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: 'no-store',
        });
        const result: ProfileResponse = await response.json();

        if (response.status === 401) {
          localStorage.removeItem('geargridToken');
          localStorage.removeItem('geargridUser');
          router.replace('/login');
          return;
        }
        if (!response.ok || !result.profile) {
          setError(result.message || 'Could not load your profile.');
          setIsLoading(false);
          return;
        }

        setProfile(result.profile);
        setName(result.profile.name || '');
        setImage(result.profile.image || '');
        setPhone(result.profile.phone || '');
        setAddress(result.profile.address || '');
        setIsLoading(false);
      } catch {
        setError(
          'Could not connect to GearGrid. Check that the server is running.',
        );
        setIsLoading(false);
      }
    }

    void loadProfile();
  }, [router]);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const token = localStorage.getItem('geargridToken');
    if (!token || !profile) {
      router.replace('/login');
      return;
    }

    const apiUrl = (
      process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'
    ).replace(/\/$/, '');
    setIsSaving(true);
    setError('');
    setMessage('');

    try {
      const response = await fetch(`${apiUrl}/profile`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name, image, phone, address }),
      });
      const result: ProfileResponse = await response.json();

      if (response.status === 401) {
        localStorage.removeItem('geargridToken');
        localStorage.removeItem('geargridUser');
        router.replace('/login');
        return;
      }
      if (!response.ok) {
        setError(
          result.message ||
            'Could not save your profile. Please check the information.',
        );
        return;
      }

      const savedProfile = {
        ...profile,
        name: name.trim(),
        image: image.trim(),
        phone: phone.trim(),
        address: address.trim(),
      };
      setProfile(savedProfile);

      try {
        const savedUser = localStorage.getItem('geargridUser');
        const currentUser = savedUser
          ? (JSON.parse(savedUser) as Record<string, unknown>)
          : {};
        localStorage.setItem(
          'geargridUser',
          JSON.stringify({
            ...currentUser,
            id: savedProfile.id || currentUser.id,
            name: savedProfile.name,
            image: savedProfile.image,
            phone: savedProfile.phone,
            address: savedProfile.address,
            role: savedProfile.role,
            email: savedProfile.email,
          }),
        );
      } catch {
        // The profile is already saved on the server.
      }

      window.dispatchEvent(new Event('geargrid-profile-updated'));
      setMessage('Your profile has been updated.');
    } catch {
      setError(
        'Could not connect to GearGrid. Check that the server is running.',
      );
    } finally {
      setIsSaving(false);
    }
  }

  const initials =
    profile?.name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(part => part[0])
      .join('')
      .toUpperCase() || 'U';

  return (
    <section className="min-w-0">
      {/* Header */}
      <div className="mb-7">
        <span className="inline-flex items-center gap-2 rounded-full border border-[#ffad00]/30 bg-[#ffad00]/10 px-3 py-1 text-xs font-semibold tracking-wider text-[#ffad00]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#ffad00]" />
          ACCOUNT SETTINGS
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-white sm:text-4xl">
          My Profile
        </h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-6 text-[#a0aec4]">
          Update your contact details, profile photo, and address information.
        </p>
      </div>

      {/* Loading & Error States */}
      {isLoading && <ProfileSkeleton />}
      {error && (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-red-500/40 bg-[#251522] p-4 text-sm text-red-200"
        >
          {error}
        </p>
      )}

      {/* Profile Form Card */}
      {!isLoading && profile && (
        <form
          onSubmit={saveProfile}
          className="overflow-hidden rounded-3xl border border-[#202c42] bg-[#111a2e] shadow-[0_24px_70px_-40px_rgba(0,0,0,0.85)]"
        >
          {/* Banner */}
          <div className="relative flex flex-col gap-4 border-b border-[#202c42] bg-[linear-gradient(115deg,#17233a_0%,#111a2e_65%)] p-5 sm:flex-row sm:items-center sm:p-7">
            <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-[#ffad00]/10 blur-3xl" />

            {image.trim() ? (
              <div
                role="img"
                aria-label={profile.name}
                className="h-16 w-16 shrink-0 rounded-2xl border border-[#ffad00]/35 bg-cover bg-center shadow-lg shadow-[#ffad00]/15"
                style={{ backgroundImage: `url("${image.trim()}")` }}
              />
            ) : (
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#ffc83d] to-[#ffad00] text-xl font-bold text-[#101522] shadow-lg shadow-[#ffad00]/20">
                {initials}
              </span>
            )}

            <div className="min-w-0">
              <h2 className="truncate text-xl font-semibold text-white">
                {profile.name}
              </h2>
              <p className="mt-1 break-all text-sm text-[#a0aec4]">
                {profile.email}
              </p>
            </div>

            <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#ffad00]/30 bg-[#ffad00]/10 px-3.5 py-1 text-xs font-semibold capitalize text-[#ffcf70] sm:ml-auto">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ffad00]" />
              {profile.role}
            </span>
          </div>

          {/* Fields */}
          <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-7">
            <label className="grid gap-2 text-xs font-semibold uppercase tracking-wider text-[#8391a8]">
              Full Name
              <input
                value={name}
                onChange={event => setName(event.target.value)}
                required
                className="min-h-12 rounded-xl border border-[#2a3852] bg-[#0b1223] px-4 text-sm font-normal normal-case tracking-normal text-white outline-none transition placeholder:text-[#74839d] focus:border-[#ffad00] focus:ring-2 focus:ring-[#ffad00]/15"
                placeholder="Your name"
              />
            </label>

            <label className="grid gap-2 text-xs font-semibold uppercase tracking-wider text-[#8391a8]">
              Email Address
              <input
                value={profile.email}
                disabled
                className="min-h-12 rounded-xl border border-[#202c42] bg-[#0c1424] px-4 text-sm font-normal normal-case tracking-normal text-[#8391a8] disabled:cursor-not-allowed"
              />
            </label>

            <label className="grid gap-2 text-xs font-semibold uppercase tracking-wider text-[#8391a8]">
              Phone Number
              <input
                type="tel"
                value={phone}
                onChange={event => setPhone(event.target.value)}
                className="min-h-12 rounded-xl border border-[#2a3852] bg-[#0b1223] px-4 text-sm font-normal normal-case tracking-normal text-white outline-none transition placeholder:text-[#74839d] focus:border-[#ffad00] focus:ring-2 focus:ring-[#ffad00]/15"
                placeholder="Add a contact number"
              />
            </label>

            <label className="grid gap-2 text-xs font-semibold uppercase tracking-wider text-[#8391a8]">
              Profile Image URL
              <input
                type="url"
                value={image}
                onChange={event => setImage(event.target.value)}
                className="min-h-12 rounded-xl border border-[#2a3852] bg-[#0b1223] px-4 text-sm font-normal normal-case tracking-normal text-white outline-none transition placeholder:text-[#74839d] focus:border-[#ffad00] focus:ring-2 focus:ring-[#ffad00]/15"
                placeholder="https://example.com/image.jpg"
              />
            </label>

            <label className="grid gap-2 text-xs font-semibold uppercase tracking-wider text-[#8391a8] sm:col-span-2">
              Address
              <textarea
                value={address}
                onChange={event => setAddress(event.target.value)}
                rows={3}
                className="resize-y rounded-xl border border-[#2a3852] bg-[#0b1223] px-4 py-3 text-sm font-normal normal-case tracking-normal text-white outline-none transition placeholder:text-[#74839d] focus:border-[#ffad00] focus:ring-2 focus:ring-[#ffad00]/15"
                placeholder="Your address"
              />
            </label>
          </div>

          {/* Footer Bar */}
          <div className="flex flex-col gap-4 border-t border-[#202c42] bg-[#0c1424]/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <p role="status" className="text-sm font-medium text-emerald-300">
              {message}
            </p>
            <button
              type="submit"
              disabled={isSaving}
              className="w-full rounded-xl bg-gradient-to-r from-[#ffc83d] to-[#ffad00] px-6 py-3 text-sm font-semibold text-[#101522] shadow-lg shadow-[#ffad00]/20 transition hover:brightness-105 disabled:cursor-wait disabled:opacity-60 sm:w-fit"
            >
              {isSaving ? 'Saving...' : 'Save Profile'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
