"use client";

import { usePathname } from "next/navigation";
import { supabase } from "@/utils/supabaseClient";
import { RealtimeSocketPool } from "@/utils/realtimePool";
import { clearSessionCookies } from "@/app/actions/authActions";
import { toast } from "sonner";

export function useAuthSignOut() {
  const pathname = usePathname();

  const handleSignOut = async () => {
    try {
      // 1. Nettoyer les WebSockets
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

      // 3. Déconnecter Supabase
      try {
        await supabase.auth.signOut();
      } catch (authErr) {
        console.warn("Échec du signOut Supabase :", authErr);
      }
    } catch (error) {
      console.error("Erreur lors de la déconnexion :", error);
    } finally {
      // Purge totale des sessions locales pour éviter toute boucle de réauthentification
      localStorage.clear();
      sessionStorage.clear();
      sessionStorage.setItem("novakorax_show_logout_splash", "true");
      
      // Redirection dure (hard reload) pour vider le cache React
      window.location.href = '/login';
    }
  };

  return { handleSignOut };
}
