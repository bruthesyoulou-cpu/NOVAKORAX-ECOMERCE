/**
 * Service de Notifications WhatsApp & SMS
 * Connecteur vers WhatsApp Business API (via Twilio ou 360dialog)
 * avec fallback automatique vers SMS (Twilio SMS / AWS SNS).
 */

export type NotificationEvent =
  | 'order_assigned'
  | 'courier_picked_up'
  | 'courier_in_transit'
  | 'courier_arrived'
  | 'order_delivered'
  | 'order_failed'
  | 'kyc_approved'
  | 'kyc_rejected';

export interface NotificationPayload {
  to: string;               // Numéro international : +221771234567
  event: NotificationEvent;
  customerName?: string;
  courierName?: string;
  orderId?: string;
  trackingLink?: string;
  shopName?: string;
}

// =========================================================================
// MODÈLES DE MESSAGES PAR ÉVÉNEMENT
// =========================================================================
function buildMessage(payload: NotificationPayload): string {
  const { event, customerName, courierName, orderId, trackingLink, shopName } = payload;
  const name = customerName || 'Client';

  switch (event) {
    case 'order_assigned':
      return `🛍️ *NOVAKORAX* — Bonjour ${name} !\n\nVotre commande *${orderId}* a été confirmée et un coursier vous est assigné.\n\n⏳ Préparation en cours chez *${shopName || 'notre boutique'}*.\n\n_Fondation FHT : 2% de votre achat soutient une cause solidaire 🤝_`;

    case 'courier_picked_up':
      return `📦 *NOVAKORAX* — Colis récupéré !\n\nBonjour ${name}, votre commande *${orderId}* vient d'être prise en charge par le coursier *${courierName || 'notre livreur'}*.\n\n🚀 La livraison est en cours de préparation.`;

    case 'courier_in_transit':
      return `🚀 *NOVAKORAX* — Votre coursier est en route !\n\nBonjour ${name} ! *${courierName || 'Votre livreur'}* se dirige vers vous avec votre commande *${orderId}*.\n\n📍 Suivez-le en direct :\n${trackingLink || 'https://novakorax.com/tracking'}\n\n_Préparez-vous à réceptionner votre colis !_`;

    case 'courier_arrived':
      return `📍 *NOVAKORAX* — Votre coursier est arrivé !\n\nBonjour ${name} ! *${courierName || 'Le livreur'}* est au bas de votre adresse avec la commande *${orderId}*.\n\n⬇️ Descendez pour réceptionner votre colis. Merci !`;

    case 'order_delivered':
      return `✅ *NOVAKORAX* — Livraison confirmée !\n\nBonjour ${name}, votre commande *${orderId}* a été remise avec succès.\n\n💙 Merci de votre confiance et de soutenir la Fondation Heaven Terrence (FHT) avec 2% de votre achat.\n\n⭐ Notez votre expérience sur notre app !`;

    case 'order_failed':
      return `⚠️ *NOVAKORAX* — Problème de livraison\n\nBonjour ${name}, malheureusement la livraison de votre commande *${orderId}* n'a pas pu aboutir.\n\n📞 Notre équipe vous recontacte dans les 2 heures pour reprogrammer.\n\n_Nous nous excusons pour la gêne occasionnée._`;

    case 'kyc_approved':
      return `🎉 *NOVAKORAX DELIVERY* — Bienvenue dans la flotte !\n\nFélicitations ${name} ! Votre dossier de livreur a été *approuvé* par notre équipe.\n\n🟢 Votre espace livreur est maintenant actif. Connectez-vous sur l'application pour commencer vos tournées.\n\n🤝 Chaque livraison contribue à la Fondation FHT !`;

    case 'kyc_rejected':
      return `❌ *NOVAKORAX DELIVERY* — Dossier non retenu\n\nBonjour ${name}, après examen de votre dossier de candidature livreur, celui-ci n'a pas pu être validé.\n\n📋 Motif communiqué par email. Vous pouvez soumettre un nouveau dossier après 30 jours.`;

    default:
      return `📬 *NOVAKORAX* — Notification pour la commande ${orderId}.`;
  }
}


// =========================================================================
// ENVOI VIA L'API ROUTE NEXT.JS (pour protéger les clés API côté serveur)
// =========================================================================
export async function sendWhatsAppNotification(payload: NotificationPayload): Promise<{ success: boolean; provider?: string; error?: string }> {
  try {
    const response = await fetch('/api/notifications/whatsapp', {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({
        to:      payload.to,
        message: buildMessage(payload),
        event:   payload.event,
        orderId: payload.orderId
      })
    });

    const result = await response.json();
    return result;
  } catch (error: any) {
    console.error('[WhatsApp Notification] Erreur réseau :', error.message);
    return { success: false, error: error.message };
  }
}


// =========================================================================
// HELPERS PAR ÉTAPE DE LIVRAISON
// =========================================================================
export const notifyOrderAssigned = (to: string, customerName: string, orderId: string, shopName: string) =>
  sendWhatsAppNotification({ to, event: 'order_assigned', customerName, orderId, shopName });

export const notifyCourierInTransit = (to: string, customerName: string, courierName: string, orderId: string) =>
  sendWhatsAppNotification({
    to, event: 'courier_in_transit', customerName, courierName, orderId,
    trackingLink: `https://novakorax.com/tracking/${orderId}`
  });

export const notifyCourierArrived = (to: string, customerName: string, courierName: string, orderId: string) =>
  sendWhatsAppNotification({ to, event: 'courier_arrived', customerName, courierName, orderId });

export const notifyOrderDelivered = (to: string, customerName: string, orderId: string) =>
  sendWhatsAppNotification({ to, event: 'order_delivered', customerName, orderId });

export const notifyOrderFailed = (to: string, customerName: string, orderId: string) =>
  sendWhatsAppNotification({ to, event: 'order_failed', customerName, orderId });

export const notifyKycApproved = (to: string, courierName: string) =>
  sendWhatsAppNotification({ to, event: 'kyc_approved', customerName: courierName });

export const notifyKycRejected = (to: string, courierName: string) =>
  sendWhatsAppNotification({ to, event: 'kyc_rejected', customerName: courierName });
