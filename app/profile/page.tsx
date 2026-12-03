'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import CustomerWorkspaceLayout from '@/components/customer-workspace-layout';
import OwnerWorkspaceLayout from '@/components/owner-workspace-layout';
import ProfileSettingsForm from '@/components/profile-settings-form';

export default function ProfilePage() {
  const router = useRouter();
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    try {
      const token = localStorage.getItem('geargridToken');
      const savedUser = localStorage.getItem('geargridUser');
      const user = savedUser
        ? (JSON.parse(savedUser) as { role?: string })
        : null;

      if (!token || !user) {
        router.replace('/login');
        return;
      }

      setRole((user.role || 'Customer').toLowerCase());
    } catch {
      router.replace('/login');
    }
  }, [router]);

  if (!role) {
    return (
      <main className="min-h-[70vh] bg-[#060b16] p-8 text-sm text-[#a0aec4]">
        Loading profile...
      </main>
    );
  }

  if (role === 'owner') {
    return (
      <OwnerWorkspaceLayout activeItem="My Profile">
        <ProfileSettingsForm />
      </OwnerWorkspaceLayout>
    );
  }

  return (
    <CustomerWorkspaceLayout activeItem="My Profile">
      <ProfileSettingsForm />
    </CustomerWorkspaceLayout>
  );
}
