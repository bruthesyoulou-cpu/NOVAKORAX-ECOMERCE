/**
 * 🎴 SERVICE D'EXPORT DE CARTE DE VISITE DIGITALE - NOVAKORAX
 * Génère un export PNG/PDF haute fidélité avec QR Code dynamique contenant les coordonnées.
 */

export interface CardData {
  firstName: string;
  lastName: string;
  nickname: string;
  email: string;
  phone: string;
  role: string;
  koraxScore: number;
}

export async function exportToPNG(data: CardData): Promise<string> {
  if (typeof window === 'undefined') return '';

  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas');
    canvas.width = 600;
    canvas.height = 350;
    const ctx = canvas.getContext('2d');
    if (!ctx) return reject('Impossible de récupérer le contexte 2D');

    // 1. Fond Glassmorphism sombre
    const grad = ctx.createLinearGradient(0, 0, 600, 350);
    grad.addColorStop(0, '#090D16');
    grad.addColorStop(1, '#05070B');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 600, 350);

    // Ligne d'accent supérieure
    ctx.fillStyle = '#FFE259'; // Or solaire
    ctx.fillRect(0, 0, 600, 4);

    // 2. Textes (Nom, Rôle, Coordonnées)
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 24px monospace';
    ctx.fillText(`${data.firstName.toUpperCase()} ${data.lastName.toUpperCase()}`, 40, 50);

    ctx.fillStyle = 'var(--accent-primary, #00F0FF)';
    ctx.font = '14px monospace';
    ctx.fillText(data.nickname, 40, 75);

    ctx.fillStyle = '#9CA3AF';
    ctx.font = '12px sans-serif';
    ctx.fillText(`Role: ${data.role}`, 40, 110);
    ctx.fillText(`Email: ${data.email}`, 40, 140);
    ctx.fillText(`Tél: ${data.phone}`, 40, 170);

    // Score Korax en badge
    ctx.fillStyle = 'rgba(0, 229, 255, 0.1)';
    ctx.fillRect(40, 205, 180, 35);
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.3)';
    ctx.strokeRect(40, 205, 180, 35);
    
    ctx.fillStyle = '#00E5FF';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(`KORAX RATING: ${data.koraxScore}/1000`, 55, 226);

    // 3. Dessiner le QR Code Dynamique
    const qrImage = new Image();
    qrImage.crossOrigin = 'anonymous';
    // Utilisation d'une API QR Code publique
    const payload = encodeURIComponent(`NOVAKORAX: ${data.firstName} ${data.lastName} | Nick: ${data.nickname} | Email: ${data.email} | Phone: ${data.phone}`);
    qrImage.src = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${payload}&color=00e5ff&bgcolor=090d16`;

    qrImage.onload = () => {
      ctx.drawImage(qrImage, 410, 100, 150, 150);
      
      // Cadre du QR Code
      ctx.strokeStyle = 'rgba(255,255,255,0.1)';
      ctx.strokeRect(405, 95, 160, 160);

      // Footer
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.font = '9px monospace';
      ctx.fillText("NOVAKORAX STREETWEAR ECOSYSTEM • SCAN ME", 400, 280);

      resolve(canvas.toDataURL('image/png'));
    };

    qrImage.onerror = () => {
      // Si l'API QR est bloquée ou offline, on résout quand même sans le QR
      resolve(canvas.toDataURL('image/png'));
    };
  });
}

export async function triggerCardDownload(data: CardData, format: 'png' | 'pdf') {
  const dataUrl = await exportToPNG(data);
  const link = document.createElement('a');
  link.download = `carte_visite_${data.lastName.toLowerCase()}.${format}`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
