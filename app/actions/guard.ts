import { cookies } from 'next/headers';

/**
 * Fonction utilitaire de garde (Guard) pour valider qu'un utilisateur possède
 * la session administrateur active via le cookie sécurisé.
 * 
 * @throws Un message d'erreur si la session est expirée ou invalide.
 */
export async function assertAdmin() {
  const cookieStore = await cookies();
  const isAdminUnlocked = cookieStore.get('novakorax_admin_token')?.value === 'true';

  if (!isAdminUnlocked) {
    throw new Error("Autorisation refusée : privilèges administrateur requis.");
  }

  return true;
}
