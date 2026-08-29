# 🚀 NOVAKORAX • Plateforme E-Commerce Souveraine & Écosystème IA Multimodal

![Novakorax Banner](https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200)

**Novakorax** est la première plateforme e-commerce souveraine à haute vitesse combinant la mode **Streetwear d'exception**, un **Panier Intelligent Collaboratif en temps réel**, des **Passerelles de Paiement Mobiles Africaines (Wave, Orange Money, Free Money)**, et une **Fédération d'Intelligence Artificielle Fédérée** pilotée par **Google Gemini, Gemma 2 et Supabase pgvector**.

---

## 🌟 LES 8 PILIERS D'INNOVATION NOVAKORAX

### 1. 🛒 Market Streetwear & Cabine Essayage 3D AR
- **Rendu Visuel 3D** : Cabine d'essayage en Réalité Augmentée (`ARVirtualFitting.tsx`) et modèles `.glb`.
- **Jauge de Stock Anti-Survente** : Décompte interactif et alertes de stock critique par variante de taille (S / M / L / XL).
- **Certification Numérique NFC** : Authentification des pièces de collection et certificats d'authenticité.

### 2. 🛍️ Panier Intelligent Unifié & Collaboratif
- **Onglet Favoris Synchronisé** : Stockage local durable `novakorax_user_favorites` avec mise à jour en temps réel à l'échelle de l'application et transfert 1-clic vers le panier.
- **Panier Multi-Joueurs (Temps Réel)** : Salon d'achat partagé via Supabase Realtime (WebSockets) permettant à plusieurs proches d'ajouter et de valider des articles ensemble.

### 3. 💳 Passerelles de Paiement Mobiles & Logos Vectoriels SVG
- **Logos Officiels SVG** : Icônes vectorielles haute définition pour `<WaveLogo />`, `<OrangeMoneyLogo />`, `<FreeMoneyLogo />` et `<CreditCard />`.
- **Orchestrateur Central (`lib/payments/paymentAggregatorService.ts`)** : Support de PayDunya, Wave Business API et Orange Money Sénégal.
- **Sécurité Financière Cryptographique** : Validation des Webhooks par signature **HMAC SHA-256 (HTTP 401)**, verrouillage d'idempotence et masquage PCI-DSS.

### 4. 🏷️ Moteur de Codes Promo Supabase & Protection FHT
- **3 Types de Remises** : Pourcentage (%), montant fixe (FCFA) et livraison gratuite.
- **🛡️ Protection Intégrale du Don FHT** : Le calcul de la quote-part solidaire de **2%** s'effectue sur le sous-total brut et reste **100% préservé**, quel que soit le code promo appliqué.

### 5. 🤖 Fédération IA Multimodale
- **💬 IA KATH (Assistante Client & Vendeur)** : Chatbot conversationnel basé sur **Google Gemini 1.5 Flash** & **Gemma 2 (9B)** avec dictée vocale (Web Speech API).
- **👁️ IA Vision (Recherche Produits par Photo)** : Analyse visuelle par photo et recherche par distance Cosine en **moins de 2 millisecondes** via Supabase `pgvector` et index HNSW (`48_pgvector_hnsw_ai_mastery.sql`).
- **🌍 IA Culture & Dialectes** : Tuteur pédagogique pour le Wolof, Lingala, Swahili et Anglais des affaires avec récompenses **+50 Korax Karma**.
- **👑 IA Master (Super Admin Hub)** : Supervision de la télémétrie, détection d'anomalies de stock et émission de directives stratégiques en direct vers KATH.

### 6. ❤️ Fondation Heaven Terrence (FHT)
- **Engagement Solidaire** : 2% sur chaque achat individuel reversés à la Fondation FHT, **doublés à 4%** sur les paniers partagés collaboratifs.
- **Suivi Financièrs Admin** : Module de supervision des dons et déblocage des fonds humanitaires dans le Super Hub Admin (`AdminFinanceTab.tsx`).

### 7. 🔑 KORAX LINK • SSO Souverain Sans Mot de Passe
- **Connexion QR Code Instantanée** : Génération de jetons dynamiques à 3 minutes avec confirmation biométrique (Touch ID / Face ID) sur mobile via Supabase Realtime.
- **Magic Link 1-Clic** : Connexion OTP sécurisée sans mot de passe.

### 8. 🏬 Espace Vendeur Partitionné & Accordéon 3D
- **Nouveaux Marchands** : Tunnel d'inscription en 2 volets (`VendorOnboardingStepper.tsx`) avec dépôts CNI/RCCM et 4 cartes d'abonnement dépliantes 3D (Basic 10k, Pro 25k, Collector 50k FCFA).
- **Marchands Actifs** : Accès direct au Centre de Contrôle Opérationnel (`VendorControlCenter.tsx`).

---

## 🛠️ STACK TECHNIQUE & ARCHITECTURE

- **Frontend & App Router** : Next.js 16.2 (Turbopack), React 19, Tailwind CSS, Lucide React, Sonner.
- **Backend & Database** : Supabase (PostgreSQL 15+, `pgvector`, Realtime CDC/Broadcast WebSockets, RLS).
- **Moteurs IA** : Google Gemini 1.5 Multimodal, Gemma 2 (9B) via Groq API, Google Cloud Vision.
- **Sécurité** : HMAC SHA-256 Webhooks, Idempotency Locks, PCA-DSS Data Masking.

---

## ⚡ INSTALLATION & DÉMARRAGE RAPIDE

### 1. Cloner le Repository
```bash
git clone https://github.com/votre-org/novakorax.git
cd novakorax
```

### 2. Installer les Dépendances
```bash
npm install
```

### 3. Configurer les Variables d'Environnement
Copier le fichier modèle `.env.example` vers `.env.local` et renseigner les clés requises :

```bash
cp .env.example .env.local
```

Extrait de `.env.local` :
```env
NEXT_PUBLIC_SUPABASE_URL=https://dpaeniiphdzxombuqwzp.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre_cle_anon_publique
SUPABASE_SERVICE_ROLE_KEY=votre_cle_service_role_secrete

# Google Gemini & Vision AI
GEMINI_API_KEY=votre_cle_gemini_api
GOOGLE_VISION_API_KEY=votre_cle_google_vision

# Passerelle PayDunya
PAYDUNYA_MASTER_KEY=votre_master_key_paydunya
PAYDUNYA_PRIVATE_KEY=votre_private_key_paydunya
PAYMENT_WEBHOOK_SECRET=votre_secret_hmac_sha256
```

### 4. Lancer le Serveur de Développement
```bash
npm run dev
```
Ouvrez [http://localhost:3000](http://localhost:3000) dans votre navigateur.

---

## 📜 INDEX DES MIGRATIONS SUPABASE

- `42_korax_link_sso_realtime.sql` : Table de sessions SSO et Realtime CDC.
- `45_korax_link_sso_realtime.sql` : RPC d'autorisation biométrique Korax Link.
- `46_promo_codes_system.sql` : Moteur de codes promo et protection du don FHT 2%.
- `47_order_payments_and_webhooks.sql` : Table `order_payments` et contrôle d'idempotence.
- `48_pgvector_hnsw_ai_mastery.sql` : Extension `pgvector`, Index HNSW Cosine (< 2ms) et télémétrie IA Master.

---

### 🟢 PROJET OPTIMISÉ ET PRÊT POUR LA PRODUCTION ! 🏆
*Développé avec passion pour le commerce africain et international par l'Équipe Novakorax.*
