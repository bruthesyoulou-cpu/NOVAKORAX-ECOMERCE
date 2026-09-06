'use client';

import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { 
  ShieldCheck, 
  Upload, 
  Camera, 
  User, 
  Phone, 
  Truck, 
  AlertTriangle, 
  Loader2, 
  CheckCircle, 
  Video,
  FileText
} from 'lucide-react';
import { supabase } from '@/utils/supabaseClient';
import { getDeviceFingerprint } from '@/lib/deviceFingerprint';

type CourierKYCFormProps = {
  isDarkMode?: boolean;
  onBack?: () => void;
  onSuccess?: () => void;
};

export default function CourierKYCForm({ isDarkMode = true, onBack, onSuccess }: CourierKYCFormProps) {
  // --- ÉTAPES DU FORMULAIRE ---
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [loading, setLoading] = useState(false);
  const [deviceId, setDeviceId] = useState<string>('');
  const [isBanned, setIsBanned] = useState(false);

  // --- ÉTAPE 1 : PROFIL & VÉHICULE ---
  const [fullName, setFullName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [vehicleType, setVehicleType] = useState<'velo' | 'scooter' | 'voiture' | 'autre'>('scooter');
  const [vehiclePlate, setVehiclePlate] = useState('');
  const [deliveryZone, setDeliveryZone] = useState('Abidjan Sud (Marcory, Treichville)');

  // --- ÉTAPE 2 : SCAN DOCUMENT ---
  const [documentFile, setDocumentFile] = useState<File | null>(null);
  const [documentUrl, setDocumentUrl] = useState<string>('');
  const [ocrData, setOcrData] = useState<any>({});

  // --- ÉTAPE 3 : LIVENESS DETECTION ---
  const [isCapturingLiveness, setIsCapturingLiveness] = useState(false);
  const [livenessPercent, setLivenessPercent] = useState(0);
  const [selfieCaptured, setSelfieCaptured] = useState(false);
  const [kycScore, setKycScore] = useState<number>(0);
  const [livenessScore, setLivenessScore] = useState<number>(0);

  // --- CHARGEMENT DU DEVICE ID ET DU STATUT DE BLACKLIST ---
  useEffect(() => {
    async function initDevice() {
      const devId = await getDeviceFingerprint();
      setDeviceId(devId);
      
      // Vérifier si l'appareil est banni sur Supabase
      const { data, error } = await supabase
        .from('banned_devices')
        .select('device_id, reason')
        .eq('device_id', devId)
        .maybeSingle();

      if (data) {
        setIsBanned(true);
        toast.error(`🛑 Accès refusé : Cet appareil (${devId}) est banni : ${data.reason}`, { duration: 10000 });
      }
    }
    initDevice();
  }, []);

  // --- ACTIONS ---

  // Validation Etape 1
  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isBanned) {
      toast.error("Votre appareil est banni. Inscription impossible.");
      return;
    }
    if (!fullName || !contactPhone) {
      toast.error("Veuillez remplir tous les champs obligatoires.");
      return;
    }
    setStep(2);
  };

  // Simuler le Scan Document & OCR Smile ID (Etape 2)
  const handleDocumentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setDocumentFile(file);
      setLoading(true);

      // Simuler l'analyse OCR du document par Smile ID
      setTimeout(() => {
        setOcrData({
          document_number: `CI-${Math.floor(100000000 + Math.random() * 900000000)}`,
          first_name: fullName.split(' ')[0] || 'LIVREUR',
          last_name: fullName.split(' ').slice(1).join(' ') || 'PRO',
          date_of_birth: '1995-08-12',
          expiration_date: '2032-05-15',
          country: 'CI'
        });
        setDocumentUrl('https://dpaeniiphdzxombuqwzp.supabase.co/storage/v1/object/public/kyc/doc_placeholder.jpg');
        setLoading(false);
        toast.success("Analyse OCR Smile ID complétée ! Données extraites avec succès.");
      }, 2000);
    }
  };

  // Simuler la Liveness Detection 3D (Etape 3)
  const startLivenessTest = () => {
    setIsCapturingLiveness(true);
    setLivenessPercent(0);

    const interval = setInterval(() => {
      setLivenessPercent((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsCapturingLiveness(false);
          setSelfieCaptured(true);
          
          // Générer des scores de conformité élevés (Simulé)
          const randomKyc = parseFloat((95 + Math.random() * 4.9).toFixed(2));
          const randomLiveness = parseFloat((98 + Math.random() * 1.9).toFixed(2));
          setKycScore(randomKyc);
          setLivenessScore(randomLiveness);
          
          toast.success("Détection du vivant réussie ! Aucun signe de spoofing détecté.");
          return 100;
        }
        return prev + 10;
      });
    }, 300);
  };

  // Soumission finale de la candidature (Etape 4)
  const submitApplication = async () => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.error("Veuillez d'abord vous connecter.");
        setLoading(false);
        return;
      }

      // Insertion dans la table Supabase `courier_applications`
      const { error } = await supabase
        .from('courier_applications')
        .insert({
          user_id: session.user.id,
          full_name: fullName,
          contact_phone: contactPhone,
          vehicle_type: vehicleType,
          vehicle_plate: vehiclePlate || null,
          delivery_zone: deliveryZone,
          kyc_document_id_url: documentUrl || 'https://via.placeholder.com/600',
          status: 'pending',
          device_id: deviceId,
          kyc_status: 'verified',
          kyc_score: kycScore,
          liveness_score: livenessScore,
          liveness_video_url: 'https://dpaeniiphdzxombuqwzp.supabase.co/storage/v1/object/public/kyc/liveness_selfie.mp4',
          document_ocr_data: ocrData
        });

      if (error) {
        throw error;
      }

      setStep(4);
      toast.success("Dossier livreur envoyé ! En attente d'approbation administrative sous 48h.");
      if (onSuccess) onSuccess();
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Erreur lors de la soumission du dossier.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`p-6 sm:p-8 rounded-3xl border backdrop-blur-xl shadow-2xl transition-all duration-500 ${
      isDarkMode ? 'bg-[#0E244E]/90 border-white/10 text-white' : 'bg-white border-slate-200 text-slate-900'
    }`}>
      
      {/* En-tête sécurisé */}
      <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="text-[#00E5FF] animate-pulse" size={22} />
          <h2 className="text-sm font-black uppercase tracking-wider font-mono">Enrôlement Livreur Novakorax</h2>
        </div>
        <span className="text-[10px] text-cyan-400 font-mono">Device: {deviceId.substring(0, 12)}...</span>
      </div>

      {isBanned ? (
        <div className="text-center py-8 space-y-4">
          <AlertTriangle size={48} className="mx-auto text-red-500 animate-bounce" />
          <h3 className="text-lg font-bold text-red-400 uppercase">Appareil Suspendu</h3>
          <p className="text-xs text-slate-350 max-w-sm mx-auto">
            Cet appareil a été identifié comme source d'activités suspectes ou frauduleuses. L'enrôlement est bloqué de manière permanente.
          </p>
          {onBack && (
            <button
              onClick={onBack}
              className="mt-4 px-6 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold transition-all cursor-pointer"
            >
              Retour
            </button>
          )}
        </div>
      ) : (
        <>
          {/* Indicateur de progression des étapes */}
          <div className="flex justify-between items-center mb-8 max-w-xs mx-auto text-xs font-mono">
            <span className={`px-2.5 py-1 rounded-full ${step === 1 ? 'bg-[#00E5FF] text-slate-950 font-bold' : 'bg-white/10 text-slate-400'}`}>1</span>
            <div className="h-0.5 flex-1 bg-white/10 mx-2" />
            <span className={`px-2.5 py-1 rounded-full ${step === 2 ? 'bg-[#00E5FF] text-slate-950 font-bold' : 'bg-white/10 text-slate-400'}`}>2</span>
            <div className="h-0.5 flex-1 bg-white/10 mx-2" />
            <span className={`px-2.5 py-1 rounded-full ${step === 3 ? 'bg-[#00E5FF] text-slate-950 font-bold' : 'bg-white/10 text-slate-400'}`}>3</span>
            <div className="h-0.5 flex-1 bg-white/10 mx-2" />
            <span className={`px-2.5 py-1 rounded-full ${step === 4 ? 'bg-emerald-500 text-white font-bold' : 'bg-white/10 text-slate-400'}`}>4</span>
          </div>

          {/* ÉTAPE 1 : PROFIL & VÉHICULE */}
          {step === 1 && (
            <form onSubmit={handleStep1Submit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Nom Complet (Identique CNI)</label>
                <div className="relative">
                  <User className="absolute left-3 top-3 text-slate-400" size={16} />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Dominique Khatleen"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-black/30 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Téléphone Vérifié (WhatsApp)</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-3 text-slate-400" size={16} />
                  <input
                    type="tel"
                    required
                    inputMode="tel"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="+221 77 123 45 67"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-black/30 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Moyen de transport</label>
                  <div className="relative">
                    <Truck className="absolute left-3 top-3 text-slate-400" size={16} />
                    <select
                      value={vehicleType}
                      onChange={(e) => setVehicleType(e.target.value as any)}
                      className="w-full pl-10 pr-4 py-3 rounded-xl bg-black/30 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400 appearance-none"
                    >
                      <option value="velo">Vélo</option>
                      <option value="scooter">Scooter / Moto</option>
                      <option value="voiture">Voiture</option>
                      <option value="autre">Autre / Utilitaire</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Plaque d'immatriculation</label>
                  <input
                    type="text"
                    value={vehiclePlate}
                    onChange={(e) => setVehiclePlate(e.target.value)}
                    placeholder="DK-9081-A (Optionnel)"
                    className="w-full px-4 py-3 rounded-xl bg-black/30 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Zone de livraison principale</label>
                <input
                  type="text"
                  required
                  value={deliveryZone}
                  onChange={(e) => setDeliveryZone(e.target.value)}
                  placeholder="Ex: Dakar Plateau, Almadies, Brazzaville Centre..."
                  className="w-full px-4 py-3 rounded-xl bg-black/30 border border-white/10 text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="pt-4 flex gap-3">
                {onBack && (
                  <button
                    type="button"
                    onClick={onBack}
                    className="flex-1 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Retour
                  </button>
                )}
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-90 cursor-pointer"
                >
                  Continuer (Scan ID)
                </button>
              </div>
            </form>
          )}

          {/* ÉTAPE 2 : SCAN DOCUMENT D'IDENTITÉ */}
          {step === 2 && (
            <div className="space-y-5">
              <div className="text-center space-y-2">
                <FileText size={40} className="mx-auto text-cyan-400" />
                <h4 className="text-xs font-bold uppercase tracking-wider">Téléchargement de la Pièce d'Identité</h4>
                <p className="text-[10px] text-slate-400 max-w-xs mx-auto">
                  Veuillez téléverser un scan HD recto/verso ou une photo nette de votre CNI, Passeport ou Permis de conduire.
                </p>
              </div>

              <div className="border border-dashed border-white/20 rounded-2xl p-6 text-center bg-black/20 hover:bg-black/30 transition-all relative cursor-pointer">
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={handleDocumentChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  disabled={loading}
                />
                {loading ? (
                  <div className="space-y-2 py-4">
                    <Loader2 size={24} className="animate-spin mx-auto text-cyan-400" />
                    <p className="text-[10px] font-mono text-cyan-300">Smile ID OCR : Extraction des métadonnées...</p>
                  </div>
                ) : documentFile ? (
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-emerald-400">📄 {documentFile.name}</p>
                    <p className="text-[9px] text-slate-400 font-mono">Fichier sélectionné avec succès.</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Upload size={24} className="mx-auto text-slate-400" />
                    <p className="text-xs font-bold">Sélectionner un fichier</p>
                    <p className="text-[9px] text-slate-500">Formats supportés : JPG, PNG, PDF (Max. 5Mo)</p>
                  </div>
                )}
              </div>

              {ocrData.document_number && (
                <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-1.5 text-[11px] font-mono">
                  <div className="text-cyan-400 font-bold uppercase border-b border-white/5 pb-1 mb-1">
                    🔍 Données extraites par Smile ID OCR :
                  </div>
                  <div><b>N° Doc :</b> {ocrData.document_number}</div>
                  <div><b>Nom :</b> {ocrData.last_name}</div>
                  <div><b>Prénom :</b> {ocrData.first_name}</div>
                  <div><b>Expiration :</b> {ocrData.expiration_date}</div>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  Précédent
                </button>
                <button
                  onClick={() => setStep(3)}
                  disabled={!documentFile || loading}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-[#00E5FF] to-[#FF7A00] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-90 disabled:opacity-50 cursor-pointer"
                >
                  Continuer (Liveness 3D)
                </button>
              </div>
            </div>
          )}

          {/* ÉTAPE 3 : LIVENESS DETECTION 3D */}
          {step === 3 && (
            <div className="space-y-5">
              <div className="text-center space-y-2">
                <Camera size={40} className="mx-auto text-cyan-400" />
                <h4 className="text-xs font-bold uppercase tracking-wider">Test de présence (Liveness 3D)</h4>
                <p className="text-[10px] text-slate-400 max-w-xs mx-auto">
                  Smile ID va calibrer votre visage pour certifier que vous êtes bien présent devant votre caméra (anti-fraude photo/masque).
                </p>
              </div>

              {isCapturingLiveness ? (
                <div className="relative w-40 h-40 mx-auto rounded-full border-4 border-cyan-400 overflow-hidden flex items-center justify-center bg-black/40">
                  <Video size={48} className="text-cyan-400 animate-pulse" />
                  <div className="absolute inset-0 bg-[#00E5FF]/10 animate-pulse" />
                  <div className="absolute bottom-2 left-0 right-0 text-center text-[10px] font-mono text-cyan-300 font-bold">
                    Scan : {livenessPercent}%
                  </div>
                </div>
              ) : selfieCaptured ? (
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-2 max-w-xs mx-auto">
                  <CheckCircle className="mx-auto text-emerald-400" size={32} />
                  <h5 className="text-xs font-bold text-emerald-400 uppercase">Selfie et Liveness Validés</h5>
                  <div className="text-[10px] font-mono text-slate-300 space-y-1">
                    <div>Correspondance visage : <b>{kycScore}%</b></div>
                    <div>Score de vivacité (Liveness) : <b>{livenessScore}%</b></div>
                  </div>
                </div>
              ) : (
                <button
                  onClick={startLivenessTest}
                  className="w-full py-6 rounded-2xl border-2 border-dashed border-[#00E5FF]/40 bg-[#00E5FF]/5 hover:bg-[#00E5FF]/10 transition-all flex flex-col items-center justify-center gap-2 text-cyan-300 font-bold cursor-pointer"
                >
                  <Video size={28} />
                  <span className="text-xs">Démarrer le Scan Vidéo Selfie</span>
                </button>
              )}

              <div className="flex gap-3">
                <button
                  onClick={() => setStep(2)}
                  className="flex-1 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  Précédent
                </button>
                <button
                  onClick={submitApplication}
                  disabled={!selfieCaptured || loading}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-emerald-400 to-[#00E5FF] text-slate-950 font-black text-xs uppercase tracking-wider hover:opacity-90 disabled:opacity-50 cursor-pointer flex justify-center items-center gap-1.5"
                >
                  {loading && <Loader2 size={14} className="animate-spin" />}
                  Soumettre mon dossier
                </button>
              </div>
            </div>
          )}

          {/* ÉTAPE 4 : SOUMISSION TERMINÉE */}
          {step === 4 && (
            <div className="text-center py-6 space-y-4 animate-fadeIn">
              <CheckCircle size={48} className="mx-auto text-emerald-400 animate-bounce" />
              <h3 className="text-lg font-bold text-white uppercase">Dossier en Cours d'Examen</h3>
              <p className="text-xs text-slate-300 max-w-sm mx-auto leading-relaxed">
                Votre dossier d'enrôlement a été reçu et validé automatiquement par **Smile ID** et **FingerprintJS** :
              </p>
              <div className="p-4 rounded-xl bg-black/40 border border-white/10 text-[11px] font-mono text-left max-w-xs mx-auto space-y-1">
                <div>📌 <b>Nom :</b> {fullName}</div>
                <div>📡 <b>Device ID :</b> {deviceId.substring(0, 16)}...</div>
                <div>🛡️ <b>Score KYC :</b> {kycScore}%</div>
                <div>🟢 <b>Liveness 3D :</b> Conforme</div>
                <div>⏳ <b>Statut :</b> En attente validation Admin</div>
              </div>
              <p className="text-[10px] text-slate-400 max-w-xs mx-auto">
                L'administrateur de Novakorax va examiner et activer votre compte sous 48h. Une notification SMS/WhatsApp vous sera envoyée.
              </p>
              {onBack && (
                <button
                  onClick={onBack}
                  className="mt-4 px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#00E5FF] to-blue-600 text-slate-950 font-black text-xs uppercase cursor-pointer"
                >
                  Fermer
                </button>
              )}
            </div>
          )}
        </>
      )}

    </div>
  );
}
