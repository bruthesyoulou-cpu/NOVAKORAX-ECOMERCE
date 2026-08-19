# Novakorax - Centre de Contrôle Collaboratif & E-Commerce

Bienvenue sur le dépôt de l'écosystème e-commerce Novakorax. Cette application Next.js (App Router) intègre un panier collaboratif temps réel connecté à Supabase et un Panel d'Administration sécurisé et industrialisé.

---

## 🏗️ Architecture & Sécurité

L'architecture s'appuie sur le principe de sécurité par conception (*Security by Design*) :

### A. Gestion des Rôles (RBAC) & Edge Middleware
* **Rôles Applicatifs** : Hiérarchie stricte (`super_admin`, `admin`, `vendor`, `user`) définie par un type énuméré PostgreSQL `user_role`.
* **Routage sécurisé** : Le fichier [`middleware.ts`](file:///c:/Users/User/Desktop/NOVAKORAX/novakorax/middleware.ts) s'exécute sur le Edge Runtime et intercepte les accès aux dossiers `/admin/*` et `/api/admin/*` en validant la présence du cookie sécurisé `novakorax_admin_token`.
* **Headers de Sécurité** : Injection automatique des en-têtes HTTP de protection (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`).

### B. Authentification Admin Côté Serveur (Zéro-Dépendance)
* **Server Action d'Auth** : Localisée dans [`adminAuth.ts`](file:///c:/Users/User/Desktop/NOVAKORAX/novakorax/app/actions/adminAuth.ts), elle extrait les mots de passe autorisés depuis `process.env.ADMIN_PASSWORDS` (dans `.env.local`), éliminant tout stockage en clair dans le code client.
* **Sécurité Cryptographique** :
  * Comparaison en temps constant via `crypto.timingSafeEqual` pour neutraliser les attaques temporelles (*Timing Attacks*).
  * Nettoyage automatique des espaces invisibles (`.trim()`) lors de la saisie.
  * Génération d'un cookie de session **HTTP-Only** sécurisé et protégé contre les vols de jeton par injection de script (failles XSS).
* **Server Action Guard** : Le fichier [`guard.ts`](file:///c:/Users/User/Desktop/NOVAKORAX/novakorax/app/actions/guard.ts) expose la fonction `assertAdmin()` pour bloquer toute exécution de Server Action sensible par un client non authentifié.

### C. Row Level Security (RLS) & Isolation Supabase
Le fichier [`supabase_rls_policies.md`](file:///C:/Users/User/.gemini/antigravity/brain/61b36386-7864-4472-b5aa-1097d8bd7dcb/supabase_rls_policies.md) détaille les scripts d'isolation et d'octroi de droits :
* **Fonction `check_is_admin()`** : Fonction de sécurité SQL (`SECURITY DEFINER`) permettant d'inspecter et d'interroger les profils sans enfreindre l'isolation RLS.
* **Bypass Admin** : Les administrateurs contournent automatiquement les restrictions RLS pour modérer les paniers, comptes ou stocks.
* **Isolation Clients** : Les utilisateurs standards sont limités à la lecture et l'écriture de leurs propres données ou des sessions de paniers collectifs auxquels ils sont expressément invités.

---

## 🛍️ Fonctionnalités Clés

### A. Panier Collaboratif Temps Réel (Supabase WebSockets)
* **Invitation par Lien Unique** : L'hôte génère un jeton sécurisé (`NKX-XXXXX`). Le lien `/cart/join/[token]` ajoute automatiquement les invités en tant que membres actifs dans la table `cart_participants`.
* **Canal Temps Réel (CDC)** : Intégration de `supabase.channel()` dans [`CollaborativeCart.tsx`](file:///c:/Users/User/Desktop/NOVAKORAX/novakorax/components/market/advanced/CollaborativeCart.tsx) pour synchroniser instantanément les modifications d'articles de tous les acheteurs connectés.
* **GEL des transactions** : Blocage automatique de toute modification d'article si le panier est verrouillé ou validé (`status IN ('locked', 'completed')`) pour éviter les fraudes lors du paiement.

### B. Supervision d'Inventaire & Panel Admin
* **Vue d'ensemble** : [`AdminOverviewTab.tsx`](file:///c:/Users/User/Desktop/NOVAKORAX/novakorax/components/admin/admin-hub/AdminOverviewTab.tsx) remonte en direct le nombre d'inscriptions, de paniers et le volume financier cumulé en base de données.
* **Gestion des Profils & 9 Cards** : [`AdminProfilesTab.tsx`](file:///c:/Users/User/Desktop/NOVAKORAX/novakorax/components/admin/admin-hub/AdminProfilesTab.tsx) permet aux administrateurs de modifier les rôles, bannir les comptes litigieux ou valider des boutiques vendeurs en direct.
* **Inventaire Centralisé (Boutique)** : [`OfficialStoreAdminManager.tsx`](file:///c:/Users/User/Desktop/NOVAKORAX/novakorax/components/admin/OfficialStoreAdminManager.tsx) propose une interface de publication d'articles validés par Zod. La vitrine publique ([`SyncedMarketCatalog.tsx`](file:///c:/Users/User/Desktop/NOVAKORAX/novakorax/components/market/official/SyncedMarketCatalog.tsx)) se met à jour en temps réel via WebSockets dès qu'un produit est publié par l'admin.

---

## 🐳 DevOps & CI/CD

L'infrastructure du projet est entièrement prête pour la mise en production :

### A. Dockerization (Multi-stage Build)
Le [`Dockerfile`](file:///c:/Users/User/Desktop/NOVAKORAX/novakorax/Dockerfile) est optimisé pour générer une image finale extrêmement légère :
1. **Étape `builder`** : Utilise les dépendances complètes et compile le code Next.js.
2. **Étape `runner`** : Ne conserve que les dossiers `.next` compilés et les modules de production indispensables, réduisant la surface d'attaque et le poids du conteneur.

### B. Intégration Continue (GitHub Actions)
Le workflow [`deploy.yml`](file:///c:/Users/User/Desktop/NOVAKORAX/novakorax/.github/workflows/deploy.yml) exécute les vérifications automatiques à chaque commit ou Pull Request :
* Validation de la qualité du code (ESLint).
* Validation du build de l'application Next.js.
* Test de build de l'image Docker de production.

---

## 🏁 Démarrage Rapide

1. **Installer les dépendances** :
   ```bash
   npm install
   ```
2. **Configurer les variables d'environnement** (`.env.local` à la racine) :
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://dpaeniiphdzxombuqwzp.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=votre_cle_anon_publique
   ADMIN_PASSWORDS=novakorax2026,novakorax_secure_admin_2026
   ```
3. **Lancer le serveur de développement** :
   ```bash
   npm run dev
   ```
