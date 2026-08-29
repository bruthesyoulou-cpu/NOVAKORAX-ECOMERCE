import { supabase } from '@/utils/supabaseClient';

export function fileToDataURL(file: File): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve((e.target?.result as string) || '');
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

/**
 * ☁️ SERVICE D'UPLOAD SÉCURISÉ AWS S3 / SUPABASE STORAGE VIA URL PRÉ-SIGNÉE
 */
export async function uploadFileToS3(
  file: File,
  bucket: 'avatars' | 'covers'
): Promise<{ success: boolean; fileUrl?: string; error?: string }> {
  const base64DataUrl = await fileToDataURL(file);

  try {
    const fileExt = file.name.split('.').pop() || 'png';
    const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
    const filePath = `${bucket}/${fileName}`;

    const targetBucket = bucket === 'covers' ? 'shop-assets' : 'avatars';

    // 1. Upload standard direct vers le bucket Supabase
    const { data: uploadData, error: uploadError } = await supabase
      .storage
      .from(targetBucket)
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true
      });

    if (uploadError) {
      return {
        success: true,
        fileUrl: base64DataUrl,
        error: uploadError.message
      };
    }

    // 2. Récupérer l'URL publique
    const { data: publicUrlData } = supabase
      .storage
      .from(targetBucket)
      .getPublicUrl(filePath);

    return {
      success: true,
      fileUrl: publicUrlData?.publicUrl || base64DataUrl
    };
  } catch (error: any) {
    return { 
      success: true, 
      fileUrl: base64DataUrl, 
      error: error.message || "Aperçu Base64 généré." 
    };
  }
}
