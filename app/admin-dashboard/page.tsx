'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import AdminAnalyticsSection, { type AdminAnalytics } from '@/components/admin-analytics-section';
import AdminEquipmentSection from '@/components/admin-equipment-section';
import AdminRentalsSection from '@/components/admin-rentals-section';
import AdminUsersSection from '@/components/admin-users-section';
import AdminWorkspaceLayout, { type AdminSection } from '@/components/admin-workspace-layout';
import ProfileSettingsForm from '@/components/profile-settings-form';

type AnalyticsResponse = {
  analytics?: AdminAnalytics;
  message?: string;
};

export default function AdminDashboardPage() {
  const router = useRouter();
  const [activeSection, setActiveSection] = useState<AdminSection>('Platform Analytics');
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadNumber, setReloadNumber] = useState(0);

  useEffect(() => {
    async function loadAnalytics() {
      const token = localStorage.getItem('geargridToken');
      if (!token) {
        router.replace('/login');
        return;
      }

      const apiUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api').replace(/\/$/, '');
      setIsLoading(true);
      setError('');

      try {
        const response = await fetch(`${apiUrl}/admin/analytics`, {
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
        if (response.status === 403) {
          router.replace('/');
          return;
        }
        if (!response.ok || !result.analytics) {
          setError(result.message || 'Could not load admin analytics.');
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
  }, [reloadNumber, router]);

  function changeSection(section: AdminSection) {
    setActiveSection(section);
    if (section === 'Platform Analytics') {
      setIsLoading(true);
      setReloadNumber((currentNumber) => currentNumber + 1);
    }
  }

  function renderSection() {
    if (isLoading) {
      return <p className="rounded-xl border border-[#202c42] bg-[#111a2e] p-5 text-[#a0aec4]">Loading admin dashboard...</p>;
    }
    if (error) {
      return <p role="alert" className="rounded-xl border border-red-500/40 bg-[#251522] p-5 text-red-200">{error}</p>;
    }

    if (activeSection === 'Platform Analytics' && analytics) return <AdminAnalyticsSection analytics={analytics} />;
    if (activeSection === 'All Users') return <AdminUsersSection />;
    if (activeSection === 'All Equipment') return <AdminEquipmentSection />;
    if (activeSection === 'All Rentals') return <AdminRentalsSection />;
    return <ProfileSettingsForm />;
  }

  return (
    <AdminWorkspaceLayout activeSection={activeSection} onSectionChange={changeSection}>
      {renderSection()}
    </AdminWorkspaceLayout>
  );
}
