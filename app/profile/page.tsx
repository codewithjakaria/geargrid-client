'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import OwnerWorkspaceLayout from '@/components/owner-workspace-layout';

type UserProfile = {
  id?: string;
  name: string;
  email: string;
  role: string;
  image?: string;
  phone?: string;
  address?: string;
  createdAt?: string;
};

type ProfileResponse = {
  profile?: UserProfile;
  message?: string;
};

export default function ProfilePage() {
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

      const apiUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');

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

        if (!response.ok) {
          setError(result.message || 'Could not load your profile.');
          setIsLoading(false);
          return;
        }

        const loadedProfile = result.profile;
        if (!loadedProfile) {
          setError('The server did not return your profile information.');
          setIsLoading(false);
          return;
        }

        setProfile(loadedProfile);
        setName(loadedProfile.name || '');
        setImage(loadedProfile.image || '');
        setPhone(loadedProfile.phone || '');
        setAddress(loadedProfile.address || '');
        setIsLoading(false);
      } catch {
        setError('Could not connect to GearGrid. Check that the server is running.');
        setIsLoading(false);
      }
    }

    void loadProfile();
  }, [router]);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const token = localStorage.getItem('geargridToken');
    if (!token) {
      router.replace('/login');
      return;
    }

    const apiUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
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

      if (!response.ok || !result.profile) {
        setError(result.message || 'Could not save your profile. Please check the information.');
        return;
      }

      const savedProfile = result.profile;
      setProfile(savedProfile);
      setName(savedProfile.name || '');
      setImage(savedProfile.image || '');
      setPhone(savedProfile.phone || '');
      setAddress(savedProfile.address || '');

      try {
        const savedUser = localStorage.getItem('geargridUser');
        const currentUser = savedUser ? JSON.parse(savedUser) as Record<string, unknown> : {};
        localStorage.setItem('geargridUser', JSON.stringify({
          ...currentUser,
          name: savedProfile.name,
          image: savedProfile.image || '',
          phone: savedProfile.phone || '',
          address: savedProfile.address || '',
          role: savedProfile.role,
          email: savedProfile.email,
          id: savedProfile.id || currentUser.id,
        }));
      } catch {
        // The profile is saved on the server even if local display data cannot be refreshed.
      }

      window.dispatchEvent(new Event('geargrid-profile-updated'));
      setMessage('Your profile has been updated.');
    } catch {
      setError('Could not connect to GearGrid. Check that the server is running.');
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <OwnerWorkspaceLayout>
      <section className="min-w-0">
        <div className="mb-7">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#ffbd3f]">Account settings</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">My Profile</h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#a0aec4]">
            Keep your contact details current so customers can reach you about equipment rentals.
          </p>
        </div>

        {isLoading && (
          <p className="rounded-2xl border border-[#253149] bg-[#111a2e] p-5 text-[#a0aec4]">
            Loading your profile...
          </p>
        )}

        {error && (
          <p role="alert" className="mb-5 rounded-xl border border-red-500/40 bg-[#251522] p-4 text-sm text-red-200">
            {error}
          </p>
        )}

        {!isLoading && profile && (
          <form onSubmit={saveProfile} className="overflow-hidden rounded-3xl border border-[#253149] bg-[#111a2e] shadow-[0_24px_70px_-40px_rgba(0,0,0,0.85)]">
            <div className="flex flex-col gap-4 border-b border-[#253149] bg-[linear-gradient(110deg,#17233a,#111a2e)] p-5 sm:flex-row sm:items-center sm:p-7">
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-[#ffad00] text-xl font-bold text-[#101522]">
                {profile.name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase() || 'O'}
              </span>
              <div className="min-w-0">
                <h2 className="truncate text-xl font-semibold text-white">{profile.name}</h2>
                <p className="mt-1 break-all text-sm text-[#a0aec4]">{profile.email}</p>
              </div>
              <span className="w-fit rounded-full border border-[#ffad00]/30 bg-[#ffad00]/10 px-3 py-1 text-xs font-semibold capitalize text-[#ffca70] sm:ml-auto">
                {profile.role}
              </span>
            </div>

            <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-7">
              <label className="grid gap-2 text-sm font-medium text-[#dce3ee]">
                Full name
                <input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  required
                  className="min-h-12 rounded-xl border border-[#34425a] bg-[#0b1223] px-4 text-white outline-none transition placeholder:text-[#74839d] focus:border-[#ffad00] focus:ring-2 focus:ring-[#ffad00]/15"
                  placeholder="Your name"
                />
              </label>

              <label className="grid gap-2 text-sm font-medium text-[#dce3ee]">
                Email address
                <input
                  value={profile.email}
                  disabled
                  className="min-h-12 rounded-xl border border-[#29364e] bg-[#0e1729] px-4 text-[#8998af] disabled:cursor-not-allowed"
                />
              </label>

              <label className="grid gap-2 text-sm font-medium text-[#dce3ee]">
                Phone number
                <input
                  type="tel"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  className="min-h-12 rounded-xl border border-[#34425a] bg-[#0b1223] px-4 text-white outline-none transition placeholder:text-[#74839d] focus:border-[#ffad00] focus:ring-2 focus:ring-[#ffad00]/15"
                  placeholder="Add a contact number"
                />
              </label>

              <label className="grid gap-2 text-sm font-medium text-[#dce3ee]">
                Profile image URL
                <input
                  type="url"
                  value={image}
                  onChange={(event) => setImage(event.target.value)}
                  className="min-h-12 rounded-xl border border-[#34425a] bg-[#0b1223] px-4 text-white outline-none transition placeholder:text-[#74839d] focus:border-[#ffad00] focus:ring-2 focus:ring-[#ffad00]/15"
                  placeholder="https://example.com/image.jpg"
                />
              </label>

              <label className="grid gap-2 text-sm font-medium text-[#dce3ee] sm:col-span-2">
                Address
                <textarea
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  rows={3}
                  className="resize-y rounded-xl border border-[#34425a] bg-[#0b1223] px-4 py-3 text-white outline-none transition placeholder:text-[#74839d] focus:border-[#ffad00] focus:ring-2 focus:ring-[#ffad00]/15"
                  placeholder="Your address"
                />
              </label>
            </div>

            <div className="flex flex-col gap-4 border-t border-[#253149] px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-7">
              <p role="status" className="text-sm text-emerald-300">{message}</p>
              <button
                type="submit"
                disabled={isSaving}
                className="rounded-xl bg-[#ffad00] px-6 py-3 text-sm font-semibold text-[#101522] transition hover:bg-[#ffc247] disabled:cursor-wait disabled:opacity-60"
              >
                {isSaving ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        )}
      </section>
    </OwnerWorkspaceLayout>
  );
}
