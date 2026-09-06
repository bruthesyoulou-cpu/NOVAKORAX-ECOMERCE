"use client";

import { supabase } from "@/utils/supabaseClient";
import { RealtimeSocketPool } from "@/utils/realtimePool";
import { clearSessionCookies } from "@/app/actions/authActions";

export function useAuthSignOut() {
  const handleSignOut = async () => {
    try {
      // 1. Nettoyer les WebSockets Realtime
      try {
        RealtimeSocketPool.removeAllChannels();
      } catch (wsErr) {
        console.warn("Échec du nettoyage des WebSockets :", wsErr);
      }

      // 2. Vider les cookies serveur
      try {
        await clearSessionCookies();
      } catch (cookieErr) {
        console.warn("Échec de suppression des cookies :", cookieErr);
      }

      // 3. Déconnecter Supabase de manière sécurisée (scope: local pour éviter les rejets réseau)
      try {
        await supabase.auth.signOut({ scope: 'local' });
      } catch (authErr) {
        console.warn("Échec du signOut Supabase :", authErr);
      }
    } catch (error) {
      console.error("Erreur lors de la déconnexion :", error);
    } finally {
      // 4. Purge propre de la session active et du verrouillage admin
      try {
        if (typeof window !== 'undefined') {
          sessionStorage.removeItem('novakorax_session_unlocked');
          sessionStorage.clear();
          localStorage.removeItem('novakorax_admin_unlocked');
          localStorage.removeItem('novakorax_user_session');
          sessionStorage.setItem("novakorax_show_logout_splash", "true");
          window.history.replaceState(null, '', '/login');
        }
      } catch (_) {}
      
      // 5. Redirection nette vers la page login
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
  };

  return { handleSignOut };
}
