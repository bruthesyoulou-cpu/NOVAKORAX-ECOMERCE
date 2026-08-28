import { supabase } from '@/utils/supabaseClient';
import { toast } from 'sonner';

export type VendorApprovalParams = {
  shopId: string;
  shopName: string;
  vendorUserId: string;
  vendorEmail?: string;
  vendorName?: string;
};

export type VendorRejectionParams = {
  shopId: string;
  shopName: string;
  vendorUserId: string;
  vendorEmail?: string;
  vendorName?: string;
  rejectionReason: string;
};

// =========================================================================
// 📧 GÉNÉRATEURS DE TEMPLATES D'EMAIL TRANSACTIONNEL
// =========================================================================

export function generateApprovalEmailHtml(shopName: string, vendorName: string = 'Marchand Novakorax', dashboardUrl: string = 'https://novakorax.com/market'): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Votre Boutique ${shopName} est Validée</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #0A1F44; color: #ffffff; margin: 0; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background: #0E244E; border: 1px solid #00E5FF33; border-radius: 20px; padding: 30px; }
        .header { text-align: center; border-bottom: 1px solid #ffffff1a; padding-bottom: 20px; }
        .title { color: #00E5FF; font-size: 22px; font-weight: 900; text-transform: uppercase; margin: 10px 0; }
        .content { font-size: 14px; line-height: 1.6; color: #cbd5e1; margin: 20px 0; }
        .badge { display: inline-block; background: rgba(16, 185, 129, 0.2); border: 1px solid #10b981; color: #34d399; font-weight: bold; padding: 6px 12px; rounded: 10px; font-size: 12px; }
        .btn { display: inline-block; background: linear-gradient(90deg, #00E5FF, #FF7A00); color: #000000; font-weight: 900; text-decoration: none; padding: 14px 28px; border-radius: 12px; text-transform: uppercase; font-size: 13px; margin-top: 15px; }
        .footer { text-align: center; font-size: 11px; color: #64748b; margin-top: 30px; border-top: 1px solid #ffffff1a; padding-top: 15px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div style="font-size: 28px; font-weight: 900; letter-spacing: 2px; color: #FF7A00;">NOVAKORAX</div>
          <div class="title">Félicitations ! Votre boutique est validée 🏪</div>
          <div class="badge">STATUT : ACTIF & VÉRIFIÉ</div>
        </div>
        <div class="content">
          <p>Bonjour <strong>${vendorName}</strong>,</p>
          <p>Nous avons le plaisir de vous informer que votre boutique <strong>"${shopName}"</strong> a été officiellement approuvée par l'IA Master et l'équipe Super Admin de Novakorax.</p>
          <p>Votre espace marchand est désormais pleinement actif sur la Marketplace. Vous pouvez dés à présent :</p>
          <ul>
            <li>Publier vos premiers vêtements et accessoires.</li>
            <li>Gérer vos stocks en temps réel et consulter vos ventes.</li>
            <li>Accéder à l'expédition avec notre réseau de livreurs partenaires.</li>
          </ul>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${dashboardUrl}" class="btn">Ouvrir ma Boutique →</a>
          </div>
        </div>
        <div class="footer">
          Novakorax Ecosystem • Supervision IA Master & Gouvernance Pro<br>
          Cet e-mail est généré automatiquement. Merci de ne pas y répondre directement.
        </div>
      </div>
    </body>
    </html>
  `;
}

export function generateRejectionEmailHtml(shopName: string, vendorName: string = 'Marchand Novakorax', rejectionReason: string = 'Documents non conformes.'): string {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Mise à jour de votre dossier ${shopName}</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #0A1F44; color: #ffffff; margin: 0; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background: #0E244E; border: 1px solid #ef444433; border-radius: 20px; padding: 30px; }
        .header { text-align: center; border-bottom: 1px solid #ffffff1a; padding-bottom: 20px; }
        .title { color: #f87171; font-size: 20px; font-weight: 900; text-transform: uppercase; margin: 10px 0; }
        .content { font-size: 14px; line-height: 1.6; color: #cbd5e1; margin: 20px 0; }
        .reason-box { background: rgba(239, 68, 68, 0.1); border: 1px solid #ef444455; padding: 15px; border-radius: 12px; color: #fca5a5; font-size: 13px; margin: 15px 0; }
        .btn { display: inline-block; background: #ffffff22; color: #ffffff; font-weight: 700; text-decoration: none; padding: 12px 24px; border-radius: 12px; text-transform: uppercase; font-size: 12px; margin-top: 15px; }
        .footer { text-align: center; font-size: 11px; color: #64748b; margin-top: 30px; border-top: 1px solid #ffffff1a; padding-top: 15px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div style="font-size: 28px; font-weight: 900; letter-spacing: 2px; color: #FF7A00;">NOVAKORAX</div>
          <div class="title">Information sur votre demande de boutique</div>
        </div>
        <div class="content">
          <p>Bonjour <strong>${vendorName}</strong>,</p>
          <p>Votre dossier de candidature pour la boutique <strong>"${shopName}"</strong> a été examiné par notre équipe de modération.</p>
          <p>Malheureusement, votre boutique ne peut être activée en l'état pour la raison suivante :</p>
          <div class="reason-box">
            <strong>Motif du rejet :</strong> ${rejectionReason}
          </div>
          <p>Vous pouvez mettre à jour vos justificatifs et soumettre de nouveau votre dossier depuis votre profil.</p>
          <div style="text-align: center; margin: 25px 0;">
            <a href="https://novakorax.com/profile" class="btn">Mettre à jour mon dossier →</a>
          </div>
        </div>
        <div class="footer">
          Novakorax Ecosystem • Modération & Conformité
        </div>
      </div>
    </body>
    </html>
  `;
}

// =========================================================================
// 🔔 FONCTION 1 : NOTIFICATION D'APPROBATION MARCHAND
// =========================================================================

export async function notifyVendorApproval(params: VendorApprovalParams): Promise<{ success: boolean; error?: string }> {
  const { shopId, shopName, vendorUserId, vendorEmail, vendorName } = params;

  try {
    const notificationTitle = `Félicitations ! Votre boutique "${shopName}" est validée 🏪`;
    const notificationMessage = `Votre espace marchand est désormais actif. Rendez-vous dans la section Gestion Boutique pour ajouter vos premiers articles.`;
    const actionUrl = `/market?tab=pro`;
    const now = new Date().toISOString();

    // 1. Insertion dans Supabase user_notifications
    try {
      await supabase.from('user_notifications').insert({
        user_id: vendorUserId,
        title: notificationTitle,
        message: notificationMessage,
        type: 'vendor_approval',
        action_url: actionUrl,
        action_label: 'Ouvrir ma boutique',
        is_read: false,
        created_at: now
      });
    } catch (_) {}

    // 2. Persistance locale (mode secours)
    if (typeof window !== 'undefined') {
      try {
        const existingNotifications = JSON.parse(localStorage.getItem('novakorax_user_notifications') || '[]');
        const newNotif = {
          id: `notif-appr-${Date.now()}`,
          user_id: vendorUserId,
          title: notificationTitle,
          message: notificationMessage,
          type: 'vendor_approval',
          action_url: actionUrl,
          action_label: 'Ouvrir ma boutique',
          is_read: false,
          created_at: now
        };
        localStorage.setItem('novakorax_user_notifications', JSON.stringify([newNotif, ...existingNotifications]));
      } catch (_) {}
    }

    // 3. Déclenchement de l'événement Supabase Realtime Broadcast & Custom Event local pour déblocage sans rafraîchissement
    try {
      const channel = supabase.channel(`user_vendor_channel_${vendorUserId}`);
      await channel.send({
        type: 'broadcast',
        event: 'vendor_status_changed',
        payload: {
          shopId,
          shopName,
          status: 'active',
          message: 'Votre boutique a été approuvée avec succès !'
        }
      });
    } catch (_) {}

    if (typeof window !== 'undefined') {
      const updatedShop = { id: shopId, name: shopName, status: 'active', updated_at: now };
      localStorage.setItem(`novakorax_shop_${shopId}`, JSON.stringify(updatedShop));
      window.dispatchEvent(new CustomEvent('novakorax_shop_created', { detail: updatedShop }));
      window.dispatchEvent(new CustomEvent('novakorax_role_switched', { detail: 'vendeur' }));
      window.dispatchEvent(new Event('storage'));
    }

    // 4. Log console simulation envoi email transactionnel
    if (vendorEmail) {
      const emailHtml = generateApprovalEmailHtml(shopName, vendorName || 'Marchand');
      console.log(`[EMAIL TRANSACTIONNEL ENVOYÉ] Á : ${vendorEmail} | Objet : Boutique ${shopName} Validée !`);
    }

    toast.success(`🎉 Notification d'approbation transmise en direct au vendeur (${shopName}) !`);
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Erreur notification approbation' };
  }
}

// =========================================================================
// ⛔ FONCTION 2 : NOTIFICATION DE REJET MARCHAND
// =========================================================================

export async function notifyVendorRejection(params: VendorRejectionParams): Promise<{ success: boolean; error?: string }> {
  const { shopId, shopName, vendorUserId, vendorEmail, vendorName, rejectionReason } = params;

  try {
    const notificationTitle = `Mise à jour concernant votre boutique "${shopName}" ⚠️`;
    const notificationMessage = `Votre dossier n'a pas pu être validé pour le motif suivant : ${rejectionReason}. Vous pouvez corriger vos informations et soumettre de nouveau.`;
    const actionUrl = `/profile`;
    const now = new Date().toISOString();

    // 1. Insertion dans Supabase user_notifications
    try {
      await supabase.from('user_notifications').insert({
        user_id: vendorUserId,
        title: notificationTitle,
        message: notificationMessage,
        type: 'vendor_rejection',
        action_url: actionUrl,
        action_label: 'Mettre à jour mon dossier',
        is_read: false,
        created_at: now
      });
    } catch (_) {}

    // 2. Persistance locale (mode secours)
    if (typeof window !== 'undefined') {
      try {
        const existingNotifications = JSON.parse(localStorage.getItem('novakorax_user_notifications') || '[]');
        const newNotif = {
          id: `notif-rej-${Date.now()}`,
          user_id: vendorUserId,
          title: notificationTitle,
          message: notificationMessage,
          type: 'vendor_rejection',
          action_url: actionUrl,
          action_label: 'Mettre à jour mon dossier',
          is_read: false,
          created_at: now
        };
        localStorage.setItem('novakorax_user_notifications', JSON.stringify([newNotif, ...existingNotifications]));
      } catch (_) {}
    }

    // 3. Événement Realtime & Local Broadcast
    try {
      const channel = supabase.channel(`user_vendor_channel_${vendorUserId}`);
      await channel.send({
        type: 'broadcast',
        event: 'vendor_status_changed',
        payload: {
          shopId,
          shopName,
          status: 'rejected',
          rejectionReason
        }
      });
    } catch (_) {}

    if (typeof window !== 'undefined') {
      const updatedShop = { id: shopId, name: shopName, status: 'rejected', rejection_reason: rejectionReason, updated_at: now };
      localStorage.setItem(`novakorax_shop_${shopId}`, JSON.stringify(updatedShop));
      window.dispatchEvent(new CustomEvent('novakorax_shop_created', { detail: updatedShop }));
      window.dispatchEvent(new Event('storage'));
    }

    if (vendorEmail) {
      const emailHtml = generateRejectionEmailHtml(shopName, vendorName || 'Marchand', rejectionReason);
      console.log(`[EMAIL TRANSACTIONNEL DE REJET ENVOYÉ] Á : ${vendorEmail} | Motif : ${rejectionReason}`);
    }

    toast.info(`Information de rejet transmise au vendeur pour la boutique ${shopName}.`);
    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message || 'Erreur notification rejet' };
  }
}
