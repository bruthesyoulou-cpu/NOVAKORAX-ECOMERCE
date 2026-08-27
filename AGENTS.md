<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Consigne de Typage Strict & Bonnes Pratiques
1. **Exports de types partagés** : Toujours exporter (`export type`) les alias de types partagés dans les utilitaires comme `adminAudioAlerts.ts` pour éviter les échecs d'importation dans les composants (ex: `AdminNotificationsHub.tsx`).
2. **Requêtes Supabase** : Ne jamais chaîner directement `.from().eq()` avec le client Supabase. Toujours insérer une méthode intermédiaire comme `.select()`, `.update()`, `.insert()`, ou `.delete()` avant de filtrer avec `.eq()`.
3. **Buffers WebCrypto / WebAuthn** : Toujours typer en `any` ou convertir proprement les instances de buffers biométriques WebCrypto pour éviter les conflits de types d'assignation stricts `ArrayBuffer` / `Buffer` Node.js lors du build Next.js.

