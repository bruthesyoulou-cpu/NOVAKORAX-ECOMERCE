'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { ShieldAlert, Award, FileText, ArrowRight, ArrowLeft, Bike, Truck, ShieldCheck, Mail, Phone, MapPin, User } from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';

type CourierFormData = {
  fullName: string;
  contactPhone: string;
  vehicleType: 'velo' | 'scooter' | 'voiture' | 'autre';
  vehiclePlate?: string;
  deliveryZone: string;
};

export default function CourierRegistrationForm({ onBack }: { onBack: () => void }) {
  const [step, setStep] = useState(1);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Type de véhicule sélectionné
  const [vehicle, setVehicle] = useState<'velo' | 'scooter' | 'voiture' | 'autre'>('velo');

  // Fichiers KYC
  const [idFile, setIdFile] = useState<File | null>(null);
  const [licenseFile, setLicenseFile] = useState<File | null>(null);
  const [insuranceFile, setInsuranceFile] = useState<File | null>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<CourierFormData>();

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setUserId(user.id);
      } else {
        toast.error("Veuillez d'abord vous connecter ou créer un compte client de base.");
        onBack();
      }
    };
    checkUser();
  }, [onBack]);

  const onSubmit = async (data: CourierFormData) => {
    if (!userId) {
      toast.error("Utilisateur non authentifié.");
      return;
    }
    if (!idFile) {
      toast.error("Veuillez charger votre pièce d'identité.");
      return;
    }
    const isMotorized = vehicle !== 'velo';
    if (isMotorized && (!licenseFile || !insuranceFile)) {
      toast.error("Veuillez charger tous les documents requis pour un véhicule motorisé (Permis et Assurance).");
      return;
    }

    setLoading(true);
    try {
      // Simuler l'upload des fichiers
      const idUrl = `https://supabase.novakorax.storage/kyc/courier_id_${userId}_${idFile.name}`;
      const licenseUrl = licenseFile ? `https://supabase.novakorax.storage/kyc/courier_license_${userId}_${licenseFile.name}` : null;
      const insuranceUrl = insuranceFile ? `https://supabase.novakorax.storage/kyc/courier_insurance_${userId}_${insuranceFile.name}` : null;

      const { error } = await supabase.from('courier_applications').insert({
        user_id: userId,
        full_name: data.fullName,
        contact_phone: data.contactPhone,
        vehicle_type: vehicle,
        vehicle_plate: data.vehiclePlate || null,
        delivery_zone: data.deliveryZone,
        kyc_document_id_url: idUrl,
        kyc_document_license_url: licenseUrl,
        kyc_document_insurance_url: insuranceUrl,
        status: 'pending'
      });

      if (error) {
        throw new Error(error.message);
      }

      setSubmitted(true);
      toast.success("🚀 Votre dossier de coursier a été soumis avec succès !");
    } catch (err: any) {
      console.error(err);
      toast.error(`❌ Erreur de soumission : ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const isMotorized = vehicle !== 'velo';

  if (submitted) {
    return (
      <div className="w-full max-w-xl mx-auto p-6 sm:p-8 rounded-3xl border border-emerald-500/30 bg-[#0A1F44]/90 text-white shadow-2xl text-center space-y-6">
        <div className="inline-flex p-4 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 mb-2 animate-bounce">
          <Award size={48} />
        </div>
        <h2 className="text-3xl font-black tracking-wider uppercase text-emerald-400">Dossier de Coursier Reçu !</h2>
        <p className="text-slate-300 text-sm leading-relaxed">
          Votre candidature pour devenir coursier partenaire **Novakorax Delivery** a été enregistrée avec succès.
        </p>
        <div className="p-5 rounded-2xl bg-black/30 border border-white/5 text-left text-xs space-y-2">
          <p className="font-mono text-[#00E5FF] font-bold">⏱️ Statut : EN ATTENTE DE VALIDATION</p>
          <p className="text-slate-400">Nos équipes étudient votre zone de livraison et vos pièces justificatives sous **48 heures**.</p>
          <p className="text-slate-400">Dès approbation, vous pourrez vous connecter sur le hub coursier et commencer à livrer.</p>
        </div>
        <button
          onClick={onBack}
          className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-90 transition-all cursor-pointer"
        >
          Retour à l&apos;accueil
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl mx-auto p-6 sm:p-8 rounded-3xl border border-white/10 bg-[#0A1F44]/90 text-white shadow-2xl space-y-6">
      
      {/* En-tête */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4">
        <div className="flex items-center gap-2">
          <Bike className="text-[#00E5FF]" size={24} />
          <h2 className="text-xl sm:text-2xl font-black uppercase tracking-wider">
            Devenir Coursier
          </h2>
        </div>
        <span className="text-xs text-slate-400 font-mono">Étape {step} sur 2</span>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        
        {/* Étape 1 : Profil et véhicule */}
        {step === 1 && (
          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#00E5FF]">1. Profil et zone de livraison</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider font-semibold text-slate-300 mb-2">
                  Nom Complet
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 text-slate-400" size={16} />
                  <input
                    type="text"
                    placeholder="Jean-Paul Belmondo"
                    {...register('fullName', { required: "Le nom est requis" })}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-white/10 bg-black/30 text-sm focus:outline-none focus:border-[#00E5FF] transition-all text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider font-semibold text-slate-300 mb-2">
                  Téléphone de contact
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 text-slate-400" size={16} />
                  <input
                    type="text"
                    placeholder="+33 6 12 34 56 78"
                    {...register('contactPhone', { required: "Le téléphone est requis" })}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-white/10 bg-black/30 text-sm focus:outline-none focus:border-[#00E5FF] transition-all text-white"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider font-semibold text-slate-300 mb-2">
                  Zone de livraison souhaitée (Ville / Secteur)
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 text-slate-400" size={16} />
                  <input
                    type="text"
                    placeholder="Paris Centre, Villeurbanne..."
                    {...register('deliveryZone', { required: "La zone de livraison est requise" })}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-white/10 bg-black/30 text-sm focus:outline-none focus:border-[#00E5FF] transition-all text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-wider font-semibold text-slate-300 mb-2">
                  Type de véhicule
                </label>
                <select
                  value={vehicle}
                  onChange={(e) => setVehicle(e.target.value as any)}
                  className="w-full px-3 py-2.5 rounded-xl border border-white/10 bg-black/40 text-sm focus:outline-none focus:border-[#00E5FF] transition-all text-white"
                >
                  <option value="velo">Vélo / Vélo Électrique 🚲</option>
                  <option value="scooter">Scooter / Moto 🛵</option>
                  <option value="voiture">Voiture 🚗</option>
                  <option value="autre">Autre moyen / Trottinette 🛹</option>
                </select>
              </div>
            </div>

            {isMotorized && (
              <div className="animate-fadeIn">
                <label className="block text-[11px] uppercase tracking-wider font-semibold text-slate-300 mb-2">
                  Plaque d&apos;immatriculation
                </label>
                <div className="relative">
                  <Truck className="absolute left-3 top-3 text-slate-400" size={16} />
                  <input
                    type="text"
                    placeholder="AB-123-CD"
                    {...register('vehiclePlate', { required: isMotorized ? "La plaque est requise pour les véhicules motorisés" : false })}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-white/10 bg-black/30 text-sm focus:outline-none focus:border-[#00E5FF] transition-all text-white uppercase"
                  />
                </div>
              </div>
            )}

            <div className="flex justify-between mt-6">
              <button
                type="button"
                onClick={onBack}
                className="px-5 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 transition-all text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-5 py-2.5 rounded-xl bg-[#00E5FF] text-slate-950 hover:bg-[#00c4db] transition-all text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
              >
                Suivant <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}

        {/* Étape 2 : Documents justificatifs */}
        {step === 2 && (
          <div className="space-y-4 animate-fadeIn">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#00E5FF]">2. Pièces justificatives KYC</h3>
            
            <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex gap-3 text-[#00E5FF] text-xs">
              <ShieldAlert size={20} className="shrink-0" />
              <p className="leading-relaxed text-slate-300">
                Veuillez charger vos documents KYC originaux. Si vous utilisez un véhicule motorisé, le permis de conduire et l&apos;attestation d&apos;assurance en cours de validité sont légalement obligatoires.
              </p>
            </div>

            <div className="space-y-4">
              {/* Pièce d'identité */}
              <div className="border border-white/10 rounded-2xl p-4 bg-black/20">
                <label className="block text-xs uppercase tracking-wider font-bold text-slate-300 mb-2">
                  Pièce d&apos;identité officielle (Recto/Verso ou Passeport)
                </label>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={(e) => setIdFile(e.target.files?.[0] || null)}
                  className="hidden"
                  id="courier-id-upload"
                />
                <label
                  htmlFor="courier-id-upload"
                  className="flex flex-col items-center justify-center p-5 border-2 border-dashed border-white/20 rounded-xl cursor-pointer hover:border-[#00E5FF] hover:bg-[#00E5FF]/5 transition-all"
                >
                  <FileText className="text-slate-400 mb-2" size={24} />
                  <span className="text-xs text-slate-300 font-semibold">
                    {idFile ? idFile.name : "Sélectionner la pièce d'identité"}
                  </span>
                  <span className="text-[10px] text-slate-500 mt-1">Formats autorisés : PDF, PNG, JPG (Max 5Mo)</span>
                </label>
              </div>

              {/* Permis de conduire (Conditionnel) */}
              {isMotorized && (
                <div className="border border-white/10 rounded-2xl p-4 bg-black/20 animate-fadeIn">
                  <label className="block text-xs uppercase tracking-wider font-bold text-slate-300 mb-2">
                    Permis de conduire valide
                  </label>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg"
                    onChange={(e) => setLicenseFile(e.target.files?.[0] || null)}
                    className="hidden"
                    id="courier-license-upload"
                  />
                  <label
                    htmlFor="courier-license-upload"
                    className="flex flex-col items-center justify-center p-5 border-2 border-dashed border-white/20 rounded-xl cursor-pointer hover:border-[#00E5FF] hover:bg-[#00E5FF]/5 transition-all"
                  >
                    <FileText className="text-slate-400 mb-2" size={24} />
                    <span className="text-xs text-slate-300 font-semibold">
                      {licenseFile ? licenseFile.name : "Sélectionner le permis de conduire"}
                    </span>
                  </label>
                </div>
              )}

              {/* Assurance véhicule (Conditionnel) */}
              {isMotorized && (
                <div className="border border-white/10 rounded-2xl p-4 bg-black/20 animate-fadeIn">
                  <label className="block text-xs uppercase tracking-wider font-bold text-slate-300 mb-2">
                    Attestation d&apos;assurance du véhicule
                  </label>
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg"
                    onChange={(e) => setInsuranceFile(e.target.files?.[0] || null)}
                    className="hidden"
                    id="courier-insurance-upload"
                  />
                  <label
                    htmlFor="courier-insurance-upload"
                    className="flex flex-col items-center justify-center p-5 border-2 border-dashed border-white/20 rounded-xl cursor-pointer hover:border-[#00E5FF] hover:bg-[#00E5FF]/5 transition-all"
                  >
                    <FileText className="text-slate-400 mb-2" size={24} />
                    <span className="text-xs text-slate-300 font-semibold">
                      {insuranceFile ? insuranceFile.name : "Sélectionner l'attestation d'assurance"}
                    </span>
                  </label>
                </div>
              )}
            </div>

            <div className="flex justify-between mt-6">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-5 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 transition-all text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft size={14} /> Retour
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#FF7A00] to-[#00E5FF] text-white hover:opacity-90 transition-all text-xs font-black uppercase tracking-wider disabled:opacity-50 flex items-center gap-2 cursor-pointer shadow-[0_0_15px_rgba(0,229,255,0.3)]"
              >
                {loading ? "Soumission..." : "Soumettre la candidature"}
              </button>
            </div>
          </div>
        )}

      </form>
    </div>
  );
}
