import SupportDesk from '@/components/support/SupportDesk';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Support Desk & Ops Hub | Novakorax',
  description: 'Centre opérationnel et support assisté par IA',
};

export default function SupportCenterPage() {
  return (
    <main className="h-screen w-full bg-[#030B1C]">
      <SupportDesk />
    </main>
  );
}
