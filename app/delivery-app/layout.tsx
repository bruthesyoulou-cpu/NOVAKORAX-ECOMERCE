import type { Metadata } from 'next';
import { Toaster } from 'sonner';

export const metadata: Metadata = {
  title: 'Novakorax Delivery | Espace Livreur',
  description: 'Application mobile dédiée aux livreurs partenaires Novakorax',
};

export default function DeliveryAppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" className="dark">
      <body className="bg-[#060D1A] text-white antialiased min-h-screen selection:bg-[#00E5FF] selection:text-slate-950 font-sans">
        {children}
        <Toaster position="top-center" richColors />
      </body>
    </html>
  );
}