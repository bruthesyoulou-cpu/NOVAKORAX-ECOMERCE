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
 * Convertit un fichier en Data URL (Base64) pour un affichage réactif 100% garanti
 */
export function fileToDataURL(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve((e.target?.result as string) || '');
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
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
  if (!file.type.startsWith('image/')) {
    return file;
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        let width = img.width;
        let height = img.height;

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
            resolve(blob || file);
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
  // Générer préventivement une Data URL Base64 instantanée
  const base64DataUrl = await fileToDataURL(file);

  try {
    const { bucket, folderPath = '', maxDimensions, quality = 0.85, isPrivate = false } = options;

    // 1. Compression WebP pour les images
    const processedBlob = maxDimensions
      ? await compressAndConvertToWebP(file, maxDimensions.width, maxDimensions.height, quality)
      : await compressAndConvertToWebP(file, 1200, 1200, quality);

    // 2. Génération d'un nom de fichier unique et sécurisé
    const fileExt = file.type.startsWith('image/') ? 'webp' : file.name.split('.').pop() || 'bin';
    const uniqueFileName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExt}`;
    const fullPath = folderPath ? `${folderPath.replace(/\/$/, '')}/${uniqueFileName}` : uniqueFileName;

    // 3. Tentative d'Upload vers Supabase Storage
    const { data, error } = await supabase.storage
      .from(bucket)
      .upload(fullPath, processedBlob, {
        contentType: file.type.startsWith('image/') ? 'image/webp' : file.type,
        upsert: true
      });

    if (error) {
      return {
        url: base64DataUrl,
        path: fullPath,
        error: error.message
      };
    }

    // 4. Obtention de URL Publique ou Pré-signée
    if (bucket === 'kyc-documents' || isPrivate) {
      const { data: signedData } = await supabase.storage
        .from(bucket)
        .createSignedUrl(fullPath, 3600);

      return {
        url: signedData?.signedUrl || base64DataUrl,
        path: fullPath
      };
    } else {
      const { data: publicData } = supabase.storage
        .from(bucket)
        .getPublicUrl(fullPath);

      return {
        url: publicData?.publicUrl || base64DataUrl,
        path: fullPath
      };
    }
  } catch (err: any) {
    return {
      url: base64DataUrl,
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
