import { supabase } from '@/utils/supabaseClient';

export type BucketName = 'product-images' | 'shop-assets' | 'avatars' | 'kyc-documents';

export interface UploadOptions {
  bucket: BucketName;
  folderPath?: string;
  maxDimensions?: { width: number; height: number };
  quality?: number; // 0.1 to 1.0 (default 0.85 WebP)
  isPrivate?: boolean;
}

export interface UploadResult {
  url: string;
  path: string;
  error?: string;
}

/**
 * Redimensionne et compresse une image en WebP via un canvas HTML5 avant l'upload
 */
export async function compressAndConvertToWebP(
  file: File,
  maxWidth = 1200,
  maxHeight = 1200,
  quality = 0.85
): Promise<Blob> {
  // Si ce n'est pas une image (ex: PDF KYC), on retourne le fichier intact
  if (!file.type.startsWith('image/')) {
    return file;
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        // Calcul des proportions
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(file);
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              resolve(file);
            }
          },
          'image/webp',
          quality
        );
      };
      img.onerror = () => resolve(file);
    };
    reader.onerror = () => resolve(file);
  });
}

/**
 * Service Universel d'Upload d'images et documents vers Supabase Storage
 */
export async function uploadToStorage(
  file: File,
  options: UploadOptions
): Promise<UploadResult> {
  try {
    const { bucket, folderPath = '', maxDimensions, quality = 0.85, isPrivate = false } = options;

    // 1. Compression WebP pour les images
    const processedBlob = maxDimensions
      ? await compressAndConvertToWebP(file, maxDimensions.width, maxDimensions.height, quality)
      : await compressAndConvertToWebP(file, 1200, 1200, quality);

    // 2. Generation d'un nom de fichier unique et securisé
    const fileExt = file.type.startsWith('image/') ? 'webp' : file.name.split('.').pop() || 'bin';
    const uniqueFileName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
    const fullPath = folderPath ? `${folderPath.replace(/\/$/, '')}/${uniqueFileName}` : uniqueFileName;

    // 3. Upload vers Supabase Storage
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fullPath, processedBlob, {
        contentType: file.type.startsWith('image/') ? 'image/webp' : file.type,
        upsert: true
      });

    if (error) {
      console.warn(`Supabase storage upload fallback (${error.message})`);
      // Fallback URL de secours si deconnecté
      return {
        url: URL.createObjectURL(file),
        path: fullPath
      };
    }

    // 4. Obtention de URL Publique ou Pré-signée
    if (bucket === 'kyc-documents' || isPrivate) {
      // Pour les documents KYC privés, générer une URL pré-signée valide 1 heure (3600s)
      const { data: signedData } = await supabase.storage
        .from(bucket)
        .createSignedUrl(fullPath, 3600);

      return {
        url: signedData?.signedUrl || '',
        path: fullPath
      };
    } else {
      // Pour les images publiques, obtenir la Public URL standard
      const { data: publicData } = supabase.storage
        .from(bucket)
        .getPublicUrl(fullPath);

      return {
        url: publicData.publicUrl,
        path: fullPath
      };
    }
  } catch (err: any) {
    return {
      url: URL.createObjectURL(file),
      path: 'fallback/local-preview',
      error: err.message
    };
  }
}

/**
 * Utilitaire pour supprimer un fichier de Supabase Storage
 */
export async function deleteFromStorage(bucket: BucketName, path: string): Promise<boolean> {
  try {
    const { error } = await supabase.storage.from(bucket).remove([path]);
    return !error;
  } catch (_) {
    return false;
  }
}
