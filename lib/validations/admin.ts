import { z } from 'zod';

// Schéma de validation pour la création ou mise à jour de produits e-commerce
export const productCreationSchema = z.object({
  shopId: z.string().uuid({ message: "L'identifiant de la boutique doit être un UUID valide." }),
  name: z.string()
    .min(3, { message: "Le nom du produit doit contenir au moins 3 caractères." })
    .max(100, { message: "Le nom du produit ne peut pas dépasser 100 caractères." })
    .trim(),
  description: z.string().max(1000, { message: "La description ne peut pas dépasser 1000 caractères." }).optional(),
  price: z.number()
    .positive({ message: "Le prix doit être strictement supérieur à 0." })
    .max(99999999, { message: "Le prix indiqué est trop élevé." }),
  stock: z.number()
    .int({ message: "Le stock doit être un nombre entier." })
    .nonnegative({ message: "Le stock disponible ne peut pas être négatif." }),
  category: z.string().optional().or(z.literal('')),
  imageUrl: z.string().url({ message: "L'image doit être une URL valide." }).optional().or(z.literal('')),
  sizes: z.string().optional().or(z.literal('')),
  colors: z.string().optional().or(z.literal('')),
  isCollector: z.boolean().optional().default(false),
  blockchainHash: z.string().optional().or(z.literal('')),
});

// Schéma de validation pour l'inscription d'une nouvelle boutique vendeur
export const vendorRegistrationSchema = z.object({
  userId: z.string().uuid({ message: "L'identifiant utilisateur doit être un UUID valide." }),
  shopName: z.string()
    .min(4, { message: "Le nom de la boutique doit contenir au moins 4 caractères." })
    .max(50, { message: "Le nom de la boutique ne peut pas dépasser 50 caractères." })
    .trim(),
  businessEmail: z.string().email({ message: "Veuillez fournir une adresse email professionnelle valide." }),
  description: z.string().max(1000, { message: "La description de l'activité ne peut pas dépasser 1000 caractères." }).optional(),
  logoUrl: z.string().url({ message: "Le logo doit être une URL valide." }).optional().or(z.literal('')),
  bannerUrl: z.string().url({ message: "La bannière doit être une URL valide." }).optional().or(z.literal('')),
  phone: z.string().max(20).optional().or(z.literal('')),
  physicalAddress: z.string().max(200).optional().or(z.literal('')),
  subscriptionPlan: z.enum(['free', 'pro', 'vip']).default('free'),
});
