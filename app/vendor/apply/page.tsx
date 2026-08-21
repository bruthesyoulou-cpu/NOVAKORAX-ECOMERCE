'use client';

import VendorOnboardingForm from '@/components/auth/VendorOnboardingForm';
import { useRouter } from 'next/navigation';

export default function VendorApplyPage() {
  const router = useRouter();

  return (
    <main className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-6">
      <div className="w-full max-w-4xl">
        <VendorOnboardingForm onBack={() => router.push('/market')} />
      </div>
    </main>
  );
}
