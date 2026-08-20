'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';

export interface UserProfile {
  id: string;
  first_name: string | null;
  last_name: string | null;
  nickname: string | null;
  email: string | null;
  phone: string | null;
  status_text: string;
  signature: string;
  cover_type: 'image' | 'video';
  avatar_mode: 'photo' | '3d';
  cover_image: string | null;
  avatar_image: string | null;
  profile_type: 'client' | 'vendeur';
  tiktok_url: string | null;
  instagram_url: string | null;
  security_totp_enabled: boolean;
  security_webauthn_enabled: boolean;
  korax_score?: number;
  karma_solidaire?: number;
  orders_count?: number;
  disputes_count?: number;
  positive_reviews_count?: number;
  total_donations_amount?: number;
  created_at: string;
  updated_at: string;
}

export interface UserAddress {
  id: string;
  user_id: string;
  full_name: string;
  phone: string | null;
  street: string;
  city: string;
  postal_code: string;
  country: string;
  is_primary: boolean;
  gps_coordinates: string | null;
  created_at: string;
}

export interface SupportTicket {
  id: string;
  ticket_number: string;
  user_id: string;
  subject: string;
  status: 'Ouvert' | 'En cours' | 'Résolu';
  priority: 'Normale' | 'Moyenne' | 'Haute';
  created_at: string;
}

export function useUserProfile() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Charger le profil initial et ses dépendances
  useEffect(() => {
    let active = true;

    async function initUser() {
      try {
        setLoading(true);
        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.user) {
          setError("Aucun utilisateur connecté.");
          setLoading(false);
          return;
        }

        const userId = session.user.id;

        // Charger le profil
        const { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', userId)
          .single();

        if (profileError) {
          // Si le profil n'existe pas encore dans public.profiles (ex. premier login sans trigger actif), on peut le créer
          if (profileError.code === 'PGRST116') {
            const newProfile = {
              id: userId,
              email: session.user.email || '',
              first_name: session.user.user_metadata?.first_name || '',
              last_name: session.user.user_metadata?.last_name || '',
              nickname: session.user.user_metadata?.nickname || (session.user.email?.split('@')[0] || 'User'),
              profile_type: 'client'
            };
            const { data: insertedData, error: insertError } = await supabase
              .from('profiles')
              .insert(newProfile)
              .select('*')
              .single();

            if (!insertError && active) {
              setProfile(insertedData as UserProfile);
            }
          } else {
            throw profileError;
          }
        } else if (active) {
          setProfile(profileData as UserProfile);
        }

        // Charger les adresses
        const { data: addressData, error: addressError } = await supabase
          .from('user_addresses')
          .select('*')
          .eq('user_id', userId)
          .order('is_primary', { ascending: false });

        if (!addressError && active) {
          setAddresses(addressData as UserAddress[]);
        }

        // Charger les tickets
        const { data: ticketData, error: ticketError } = await supabase
          .from('support_tickets')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        if (!ticketError && active) {
          setTickets(ticketData as SupportTicket[]);
        }

      } catch (err: any) {
        console.error("Erreur lors de l'initialisation de useUserProfile:", err);
        if (active) setError(err.message || "Erreur lors du chargement des données.");
      } finally {
        if (active) setLoading(false);
      }
    }

    initUser();

    return () => {
      active = false;
    };
  }, []);

  // Mettre à jour les informations textuelles du profil
  const updateProfile = async (updates: Partial<UserProfile>) => {
    if (!profile) return { success: false, error: "Profil non chargé" };
    try {
      setLoading(true);
      const { data, error: updateError } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', profile.id)
        .select('*')
        .single();

      if (updateError) throw updateError;

      setProfile(data as UserProfile);
      toast.success("Profil synchronisé avec succès !");
      return { success: true, data };
    } catch (err: any) {
      toast.error(`Erreur de mise à jour: ${err.message}`);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  // Uploader un fichier vers AWS S3 via la route API de Presigned URLs
  const uploadFileToS3 = async (file: File, folder: 'avatars' | 'covers'): Promise<{ success: boolean; fileUrl?: string; error?: string }> => {
    if (!profile) return { success: false, error: "Profil non chargé" };
    try {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        throw new Error("Authentification expirée.");
      }

      // 1. Récupération de la Presigned URL d'upload
      const resUrl = await fetch('/api/profile/upload-url', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${session.access_token}`
        },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type,
          folder: folder
        })
      });

      if (!resUrl.ok) {
        const errJson = await resUrl.json();
        throw new Error(errJson.error || "Impossible d'obtenir une URL de dépôt signée.");
      }

      const { uploadUrl, fileUrl } = await resUrl.json();

      // 2. Envoi direct du binaire vers le bucket S3 en PUT
      const uploadRes = await fetch(uploadUrl, {
        method: 'PUT',
        headers: {
          'Content-Type': file.type
        },
        body: file
      });

      if (!uploadRes.ok) {
        throw new Error("Le transfert du fichier vers S3 a échoué.");
      }

      // 3. Mise à jour de l'URL finale dans le profil Supabase
      const updatePayload = folder === 'avatars' 
        ? { avatar_image: fileUrl } 
        : { cover_image: fileUrl };

      const updateResult = await updateProfile(updatePayload);
      if (!updateResult.success) {
        throw new Error("Fichier téléversé mais impossible d'enregistrer l'URL dans le profil.");
      }

      toast.success(`${folder === 'avatars' ? 'Photo de profil' : 'Bannière'} mise à jour avec succès via S3 !`);
      return { success: true, fileUrl };
    } catch (err: any) {
      toast.error(`Échec du chargement : ${err.message}`);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  // GESTION DES ADRESSES
  const fetchAddresses = async () => {
    if (!profile) return;
    try {
      const { data, error: err } = await supabase
        .from('user_addresses')
        .select('*')
        .eq('user_id', profile.id)
        .order('is_primary', { ascending: false });

      if (err) throw err;
      setAddresses(data as UserAddress[]);
    } catch (err: any) {
      console.error(err);
    }
  };

  const addAddress = async (newAddress: Omit<UserAddress, 'id' | 'user_id' | 'created_at'>) => {
    if (!profile) return { success: false };
    try {
      // Si cette adresse est définie comme primaire, on décoche les autres d'abord
      if (newAddress.is_primary) {
        await supabase
          .from('user_addresses')
          .update({ is_primary: false })
          .eq('user_id', profile.id);
      }

      const { data, error: err } = await supabase
        .from('user_addresses')
        .insert({
          ...newAddress,
          user_id: profile.id
        })
        .select('*')
        .single();

      if (err) throw err;

      setAddresses(prev => [...prev, data as UserAddress]);
      toast.success("Adresse ajoutée avec succès !");
      return { success: true, data };
    } catch (err: any) {
      toast.error(`Erreur d'adresse: ${err.message}`);
      return { success: false, error: err.message };
    }
  };

  const updateAddress = async (addressId: string, updates: Partial<UserAddress>) => {
    if (!profile) return { success: false };
    try {
      if (updates.is_primary) {
        await supabase
          .from('user_addresses')
          .update({ is_primary: false })
          .eq('user_id', profile.id);
      }

      const { data, error: err } = await supabase
        .from('user_addresses')
        .update(updates)
        .eq('id', addressId)
        .select('*')
        .single();

      if (err) throw err;

      setAddresses(prev => prev.map(addr => addr.id === addressId ? (data as UserAddress) : addr));
      toast.success("Adresse mise à jour !");
      return { success: true, data };
    } catch (err: any) {
      toast.error(`Erreur de modification d'adresse: ${err.message}`);
      return { success: false, error: err.message };
    }
  };

  const deleteAddress = async (addressId: string) => {
    try {
      const { error: err } = await supabase
        .from('user_addresses')
        .delete()
        .eq('id', addressId);

      if (err) throw err;

      setAddresses(prev => prev.filter(addr => addr.id !== addressId));
      toast.success("Adresse supprimée.");
      return { success: true };
    } catch (err: any) {
      toast.error(`Erreur de suppression d'adresse: ${err.message}`);
      return { success: false, error: err.message };
    }
  };

  const setPrimaryAddress = async (addressId: string) => {
    if (!profile) return { success: false };
    try {
      await supabase
        .from('user_addresses')
        .update({ is_primary: false })
        .eq('user_id', profile.id);

      const { data, error: err } = await supabase
        .from('user_addresses')
        .update({ is_primary: true })
        .eq('id', addressId)
        .select('*')
        .single();

      if (err) throw err;

      // Actualiser la liste locale
      await fetchAddresses();
      toast.success("Adresse principale configurée !");
      return { success: true, data };
    } catch (err: any) {
      toast.error(`Erreur: ${err.message}`);
      return { success: false, error: err.message };
    }
  };

  // GESTION DES TICKETS DE SUPPORT
  const createTicket = async (subject: string, priority: 'Normale' | 'Moyenne' | 'Haute') => {
    if (!profile) return { success: false };
    try {
      const ticketNumber = `TK-4${Math.floor(Math.random() * 90 + 10)}`;
      const { data, error: err } = await supabase
        .from('support_tickets')
        .insert({
          ticket_number: ticketNumber,
          user_id: profile.id,
          subject,
          priority,
          status: 'Ouvert'
        })
        .select('*')
        .single();

      if (err) throw err;

      setTickets(prev => [data as SupportTicket, ...prev]);
      toast.success(`Le ticket ${ticketNumber} a été ouvert auprès du Support.`);
      return { success: true, data };
    } catch (err: any) {
      toast.error(`Impossible de créer le ticket: ${err.message}`);
      return { success: false, error: err.message };
    }
  };

  // GESTION DE LA SECURITE (2FA / WebAuthn)
  const enable2FA = async (secret: string) => {
    return await updateProfile({
      security_totp_enabled: true,
      security_totp_secret: secret
    });
  };

  const disable2FA = async () => {
    return await updateProfile({
      security_totp_enabled: false,
      security_totp_secret: undefined // Ou null
    });
  };

  const enableWebAuthn = async () => {
    // Dans une implémentation réelle, ceci interagirait avec les APIs WebAuthn du navigateur.
    // Pour l'intégration front, nous mettons à jour la colonne en BDD et renvoyons le succès.
    return await updateProfile({
      security_webauthn_enabled: true
    });
  };

  const disableWebAuthn = async () => {
    return await updateProfile({
      security_webauthn_enabled: false
    });
  };

  return {
    profile,
    addresses,
    tickets,
    loading,
    error,
    updateProfile,
    uploadFileToS3,
    fetchAddresses,
    addAddress,
    updateAddress,
    deleteAddress,
    setPrimaryAddress,
    createTicket,
    enable2FA,
    disable2FA,
    enableWebAuthn,
    disableWebAuthn
  };
}
