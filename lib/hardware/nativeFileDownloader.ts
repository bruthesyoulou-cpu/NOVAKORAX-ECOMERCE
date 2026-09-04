'use client';

/**
 * Téléchargeur Natif Universel (File System Access API + Fallback URL)
 */

export const triggerNativeDeviceDownload = async (
  blobData: Blob, 
  suggestedFileName: string
) => {
  if (typeof window === 'undefined') return;

  // A. API native d'accès aux fichiers (Chrome/Edge/PC récent)
  if ('showSaveFilePicker' in window) {
    try {
      const handle = await (window as any).showSaveFilePicker({
        suggestedName: suggestedFileName,
      });
      const writable = await handle.createWritable();
      await writable.write(blobData);
      await writable.close();
      return;
    } catch (err: any) {
      if (err.name === 'AbortError') return; // Annulation volontaire par l'utilisateur
    }
  }

  // B. Repli universel standard pour mobiles, Safari, Firefox
  const url = window.URL.createObjectURL(blobData);
  const a = document.createElement('a');
  a.href = url;
  a.download = suggestedFileName;
  document.body.appendChild(a);
  a.click();
  window.URL.revokeObjectURL(url);
  document.body.removeChild(a);
};
