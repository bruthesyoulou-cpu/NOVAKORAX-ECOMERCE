# 🦅 NOVAKORAX E-COMMERCE ECOSYSTEM

Bienvenue dans le dépôt officiel de **Novakorax**, la plateforme e-commerce et logistique souveraine de streetwear de luxe. Cet écosystème contrôle 100% de la chaîne de valeur : du clic client jusqu'à la livraison physique, en passant par le marché secondaire boursier.

---

## 🚀 Fonctionnalités Principales (L'Écosystème)

### 1. 🛍️ Frontend Client VIP (Next.js 14 & PWA)
- **Vitesse Lumière (PWA)** : Installable sur mobile, mode hors-ligne, cache agressif.
- **Cabine 3D & AR** : Rendu WebGL 360° et essayage virtuel en Réalité Augmentée (iOS/Android).
- **Smart Cart Souverain** : Tunnel de paiement unifié (Wave, Orange Money, PayDunya, Cash) avec webhook cryptographique (HMAC SHA-256).

### 2. 📈 La Bourse "NKX RESELL" (Marché Secondaire)
- **Trading Floor Temps Réel** : Carnet d'ordres (Bids/Asks) via WebSockets (Supabase Realtime).
- **Courbes Financières Natives** : Graphiques SVG purs pour l'évolution de la cote des vestes.
- **Smart Contracts** : Transfert atomique de propriété Blockchain/NFC avec prélèvement automatique de commissions (5%).

### 3. 🏪 Vendor Pro Hub (Command Center Vendeur)
- **Tableau Kanban Dynamique** : Gestion des commandes (À préparer, En transit, Livrées) en direct.
- **Alertes Sensorielles** : Flash néon et synthétiseur audio natif (Web Audio API) à la réception d'un paiement.

### 4. 🛵 Delivery Hub (Application Coursier)
- **Dispatching & Géolocalisation** : Radar de courses avec Web Geolocation API.
- **Scanner Optique** : Prise en charge des commandes via scan QR (`getUserMedia`).
- **Preuve de Livraison (PoD) Tactile** : Signature client manuscrite sur Canvas HTML5 déclenchant l'Effet Domino (libération des fonds du séquestre vers le vendeur et la Fondation FHT).

### 5. 🛡️ Admin Hub Central
- **Contrôle Total** : 11 modules d'administration (KYB, Feature Flags, Finances, Litiges).
- **Redevances Solidaires** : Intégration mathématique des 2% reversés à la Fondation FHT sur chaque transaction.

---

## 🛠️ Stack Technique
- **Framework** : Next.js 14 (App Router) + React 18
- **Styling** : Tailwind CSS + Lucide React (Icônes)
- **Backend & Temps Réel** : Supabase (PostgreSQL, RPC, Row Level Security, WebSockets CDC)
- **Blockchain / Hardware** : Web Audio API, Web Geolocation API, MediaDevices API, Canvas API.

---

## ⚙️ Installation & Build (Production)

### 1. Cloner le projet
\`\`\`bash
git clone https://github.com/bruthesyoulou-cpu/NOVAKORAX-ECOMERCE.git
cd novakorax
\`\`\`

### 2. Installer les dépendances
\`\`\`bash
npm install
\`\`\`

### 3. Configurer les variables d'environnement
Créez un fichier \`.env.local\` à la racine avec vos clés Supabase et de paiement.
\`\`\`env
NEXT_PUBLIC_SUPABASE_URL=votre_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=votre_anon_key
SUPABASE_SERVICE_ROLE_KEY=votre_service_role
WAVE_API_KEY=votre_cle_wave
ORANGE_MONEY_KEY=votre_cle_om
PAYDUNYA_KEY=votre_cle_paydunya
\`\`\`

### 4. Lancer la compilation de Production (Build)
Pour optimiser le code, générer les pages statiques et compiler le projet :
\`\`\`bash
npm run build
\`\`\`

### 5. Démarrer le serveur de Production
\`\`\`bash
npm run start
\`\`\`

---

*Mission accomplie. Propulsé par la vision Novakorax.* 🦅
