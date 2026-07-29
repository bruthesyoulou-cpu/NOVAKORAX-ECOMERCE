export type GlobalProduct = {
  id: string;
  name: string;
  price: number;
  store?: string;
  storeOrigin?: string;
  solidaire?: boolean;
};

// Fonction globale à appeler sur n'importe quel bouton cœur du Market
export const toggleGlobalFavorite = (product: GlobalProduct): boolean => {
  const currentFavs = JSON.parse(localStorage.getItem('novakorax_user_favorites') || '[]');
  const exists = currentFavs.some((p: any) => p.id === product.id);

  let updated;
  if (exists) {
    updated = currentFavs.filter((p: any) => p.id !== product.id);
  } else {
    const formattedProduct = {
      id: product.id,
      name: product.name,
      price: product.price,
      storeOrigin: product.store || product.storeOrigin || 'Boutique NOVAKORAX PRO',
      solidaire: product.solidaire || false
    };
    updated = [...currentFavs, formattedProduct];
  }

  localStorage.setItem('novakorax_user_favorites', JSON.stringify(updated));
  
  // Déclenchement de l'événement global pour mettre à jour la modale panier en temps réel
  window.dispatchEvent(new Event('novakorax_favorites_updated'));
  
  return !exists; // Retourne true si ajouté, false si retiré
};

// Fonction pour récupérer la liste actuelle des favoris
export const getGlobalFavorites = (): GlobalProduct[] => {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem('novakorax_user_favorites') || '[]');
  } catch (e) {
    return [];
  }
};