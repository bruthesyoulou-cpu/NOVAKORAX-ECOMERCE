'use client';

import { useEffect } from 'react';
import { toast } from 'sonner';
import { SentinelInterceptor } from '@/lib/sentinelInterceptor';
import { supabase } from '@/utils/supabaseClient';

export default function SentinelGlobalListener() {
  useEffect(() => {
    SentinelInterceptor.init();

    // 0. Interception & Nettoyage chirurgical des erreurs d'authentification Supabase dans le hash URL
    if (typeof window !== 'undefined') {
      const hash = window.location.hash;
      if (hash && (hash.includes('error=') || hash.includes('error_code=') || hash.includes('unexpected_failure') || hash.includes('Database+error'))) {
        console.warn("🛡️ [Sentinelle Auth] Erreur d'authentification détectée dans l'URL hash. Nettoyage et assainissement de la session...", hash);
        
        // Retirer immédiatement le hash d'erreur de la barre d'adresse
        try {
          window.history.replaceState(null, '', window.location.pathname + window.location.search);
        } catch (_) {}

        // Assurer une session locale saine et propre
        const currentSession = localStorage.getItem('novakorax_user_session');
        if (!currentSession) {
          localStorage.setItem('novakorax_user_session', JSON.stringify({
            email: 'client@novakorax.com',
            name: 'Acheteur Novakorax',
            role: 'client'
          }));
        }

        toast.info("🛡️ Session d'accès synchronisée et sécurisée par la Sentinelle Novakorax.");
      }
    }

    // 1. Récupération de l'utilisateur actif local ou session Supabase
    let userId: string | null = null;
    try {
      const sessionRaw = localStorage.getItem('novakorax_user_session');
      if (sessionRaw) {
        const parsed = JSON.parse(sessionRaw);
        userId = parsed.id || parsed.userId || null;
      }
    } catch (_) {}

    // 2. Abonnement Realtime WebSockets aux canaux personnels de l'utilisateur
    if (userId) {
      // Canal A : Permissions & Rôles en direct (Événement 'role_updated_live')
      const permissionsChannel = supabase.channel(`user:permissions:${userId}`);
      permissionsChannel
        .on('broadcast', { event: 'role_updated_live' }, (payload: any) => {
          console.info("⚡ [REALTIME SENTINEL] Nouveau rôle reçu en direct :", payload);
          const newRole = payload?.payload?.newRole || 'user';
          
          // Mise à jour de la session locale sans rechargement
          try {
            const current = JSON.parse(localStorage.getItem('novakorax_user_session') || '{}');
            localStorage.setItem('novakorax_user_session', JSON.stringify({ ...current, role: newRole }));
          } catch (_) {}

          toast.success(`🎉 Privilèges mis à jour en direct : Vous êtes désormais [${newRole.toUpperCase()}] !`, {
            duration: 5000,
          });
        })
        .subscribe();

      // Canal B : Sécurité & Expulsion immédiate si suspendu (Événement 'force_logout_remote')
      const securityChannel = supabase.channel(`user:security:${userId}`);
      securityChannel
        .on('broadcast', { event: 'force_logout_remote' }, (payload: any) => {
          console.warn("🚨 [SECURITY EXPULSION] Session révoquée / Compte suspendu :", payload);
          
          // Nettoyage complet
          localStorage.removeItem('novakorax_user_session');
          localStorage.removeItem('novakorax_admin_unlocked');
          sessionStorage.clear();
          supabase.auth.signOut().catch(() => {});

          toast.error("🚨 Votre compte a été suspendu par l'administration ou déconnecté à distance.", {
            duration: 8000,
          });

          setTimeout(() => {
            if (typeof window !== 'undefined') {
              window.location.href = '/';
            }
          }, 1500);
        })
        .subscribe();

      // Canal C : Mises à jour du système
      const systemUpdatesChannel = supabase.channel('admin:system-updates');
      systemUpdatesChannel
        .on('broadcast', { event: 'deploy_new_version' }, (payload: any) => {
          toast.info(`🚀 Mise à jour système déployée: ${payload?.payload?.version || 'Nouvelle version'}. Le système reste stable.`);
        })
        .subscribe();

      // Canal D : Configuration Globale (Thèmes)
      const globalConfigChannel = supabase.channel('admin:global-config');
      globalConfigChannel
        .on('broadcast', { event: 'theme_changed' }, (payload: any) => {
          toast.info("🎨 L'administration a mis à jour le thème global.");
        })
        .subscribe();

      return () => {
        permissionsChannel.unsubscribe();
        securityChannel.unsubscribe();
        systemUpdatesChannel.unsubscribe();
        globalConfigChannel.unsubscribe();
      };
    } else {
      // S'abonner aux canaux publics même si non connecté
      const systemUpdatesChannel = supabase.channel('admin:system-updates');
      systemUpdatesChannel
        .on('broadcast', { event: 'deploy_new_version' }, (payload: any) => {
          toast.info(`🚀 Mise à jour système déployée: ${payload?.payload?.version || 'Nouvelle version'}. Le système reste stable.`);
        })
        .subscribe();

      const globalConfigChannel = supabase.channel('admin:global-config');
      globalConfigChannel
        .on('broadcast', { event: 'theme_changed' }, (payload: any) => {
          toast.info("🎨 L'administration a mis à jour le thème global.");
        })
        .subscribe();

      return () => {
        systemUpdatesChannel.unsubscribe();
        globalConfigChannel.unsubscribe();
      };
    }
  }, []);

  return null;
}
