'use client';

import OwnerWorkspaceLayout from '@/components/owner-workspace-layout';
import ProfileSettingsForm from '@/components/profile-settings-form';

export default function ProfilePage() {
  return (
    <OwnerWorkspaceLayout>
      <ProfileSettingsForm />
    </OwnerWorkspaceLayout>
  );
}
