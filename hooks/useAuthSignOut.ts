"use client";

import { useRouter, usePathname } from "next/navigation";
import { supabase } from "@/utils/supabaseClient";
import { RealtimeSocketPool } from "@/utils/realtimePool";
import { clearSessionCookies } from "@/app/actions/authActions";
import { toast } from "sonner";

export function useAuthSignOut() {
  const router = useRouter();
  const pathname = usePathname();

  const handleSignOut = async () => {
    try {
      // Étape A : Déterminer la destination physique avant de vider la session (anti-404)
      const isAdminRoute = pathname?.startsWith("/admin");
      const targetRoute = isAdminRoute ? "/" : "/login";

      // Étape B : Nettoyer proprement les canaux WebSockets du pool en mémoire vive
      try {
        RealtimeSocketPool.removeAllChannels();
      } catch (wsErr) {
        console.warn("Échec du nettoyage des WebSockets :", wsErr);
      }

      // Étape C : Supprimer les cookies HttpOnly de session côté serveur
      try {
        await clearSessionCookies();
      } catch (cookieErr) {
        console.warn("Échec de suppression des cookies :", cookieErr);
      }

      // Étape D : Réinitialiser les cookies et données locales du client
      localStorage.removeItem("novakorax_user_session");
      localStorage.removeItem("novakorax_admin_unlocked");

      // Étape E : Déconnecter de Supabase Auth
      try {
        await supabase.auth.signOut();
      } catch (authErr) {
        console.warn("Échec du signOut Supabase :", authErr);
      }

      toast.success("🔓 Déconnexion réussie.");

      // Étape F : Redirection propre sans boucle
      router.replace(targetRoute);
      router.refresh();
    } catch (error) {
      console.error("Erreur critique lors de la déconnexion :", error);
      // Fallback de secours absolu en direct
      window.location.href = pathname?.startsWith("/admin") ? "/" : "/login";
    }
  };

  return { handleSignOut };
}
