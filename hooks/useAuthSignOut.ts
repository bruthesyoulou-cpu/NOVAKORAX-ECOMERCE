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
      // 1. Déterminer la destination
      const targetRoute = "/login";

      // 2. Nettoyer les WebSockets
      try {
        RealtimeSocketPool.removeAllChannels();
      } catch (wsErr) {
        console.warn("Échec du nettoyage des WebSockets :", wsErr);
      }

      // 3. Vider les cookies serveur
      try {
        await clearSessionCookies();
      } catch (cookieErr) {
        console.warn("Échec de suppression des cookies :", cookieErr);
      }

      // 4. Supprimer le stockage local
      localStorage.removeItem("novakorax_user_session");
      localStorage.removeItem("novakorax_admin_unlocked");
      sessionStorage.clear();

      // 5. Déconnecter Supabase
      try {
        await supabase.auth.signOut();
      } catch (authErr) {
        console.warn("Échec du signOut Supabase :", authErr);
      }

      toast.success("🔓 Déconnexion réussie. Redirection vers la page de connexion...");

      // 6. Redirection directe forcée vers /login
      setTimeout(() => {
        window.location.href = targetRoute;
      }, 200);
    } catch (error) {
      console.error("Erreur lors de la déconnexion :", error);
      window.location.href = "/login";
    }
  };

  return { handleSignOut };
}
