'use client';

/**
 * Scanner NFC Web Universel (NDEFReader)
 * Utilisé pour la lecture des passeports textiles (vestes connectées).
 */

export const scanNfcTag = async (): Promise<string | null> => {
  if (typeof window === 'undefined') return null;

  if ('NDEFReader' in window) {
    try {
      const ndef = new (window as any).NDEFReader();
      await ndef.scan();
      
      return new Promise((resolve) => {
        ndef.onreading = (event: any) => {
          const decoder = new TextDecoder();
          for (const record of event.message.records) {
            if (record.recordType === "text") {
              resolve(decoder.decode(record.data));
              return;
            }
          }
          resolve(null);
        };
        ndef.onreadingerror = () => {
          resolve(null);
        };
      });
    } catch (err) {
      return null; // Refus de permission ou erreur hardware
    }
  }
  return null;
};
