import { NextRequest, NextResponse } from 'next/server';

/**
 * Route API Next.js — Envoi de notifications WhatsApp/SMS
 * Les clés API sont stockées côté serveur uniquement (jamais exposées au client).
 * Provider : Twilio (WhatsApp Business + SMS fallback)
 */
export async function POST(req: NextRequest) {
  try {
    const { to, message, event, orderId } = await req.json();

    if (!to || !message) {
      return NextResponse.json({ success: false, error: 'Paramètres manquants (to, message).' }, { status: 400 });
    }

    const accountSid   = process.env.TWILIO_ACCOUNT_SID;
    const authToken    = process.env.TWILIO_AUTH_TOKEN;
    const fromWhatsApp = process.env.TWILIO_WHATSAPP_FROM || 'whatsapp:+14155238886'; // Sandbox Twilio
    const fromSms      = process.env.TWILIO_SMS_FROM;

    // --- ENVOI WHATSAPP ---
    if (accountSid && authToken) {
      const twilioUrl = `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`;
      const toWhatsApp = `whatsapp:${to}`;

      const params = new URLSearchParams({
        To:   toWhatsApp,
        From: fromWhatsApp,
        Body: message
      });

      const response = await fetch(twilioUrl, {
        method:  'POST',
        headers: {
          Authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString('base64')}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: params.toString()
      });

      const data = await response.json();

      if (response.ok && data.sid) {
        console.log(`[WhatsApp] Envoyé à ${to} — SID: ${data.sid} — Événement: ${event}`);
        return NextResponse.json({ success: true, provider: 'whatsapp', sid: data.sid });
      }

      console.warn(`[WhatsApp] Échec WhatsApp (${data.code}) — Tentative SMS de secours...`);

      // --- FALLBACK SMS ---
      if (fromSms) {
        const smsParams = new URLSearchParams({ To: to, From: fromSms, Body: message.replace(/\*/g, '') });
        const smsResponse = await fetch(twilioUrl, {
          method:  'POST',
          headers: {
            Authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString('base64')}`,
            'Content-Type': 'application/x-www-form-urlencoded'
          },
          body: smsParams.toString()
        });
        const smsData = await smsResponse.json();

        if (smsResponse.ok) {
          return NextResponse.json({ success: true, provider: 'sms_fallback', sid: smsData.sid });
        }
      }

      return NextResponse.json({ success: false, error: data.message || 'Échec Twilio.', code: data.code }, { status: 502 });
    }

    // --- MODE SIMULATION (pas de clés Twilio configurées) ---
    console.log(`[Notification SIMULÉE] À : ${to}\nÉvénement : ${event}\nMessage :\n${message}`);
    return NextResponse.json({
      success:  true,
      provider: 'simulation',
      message:  `Message simulé envoyé à ${to} pour l'événement "${event}".`
    });

  } catch (err: any) {
    console.error('[Notification API] Erreur :', err);
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
