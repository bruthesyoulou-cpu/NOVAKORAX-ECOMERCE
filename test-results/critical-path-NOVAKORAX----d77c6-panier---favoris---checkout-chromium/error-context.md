# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: critical-path.spec.ts >> NOVAKORAX - Parcours Critique Utilisateur >> devrait effectuer le parcours complet : connexion -> navigation -> ajout panier -> favoris -> checkout
- Location: tests\critical-path.spec.ts:5:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('ol[data-sonner-toaster]')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" with timeout 5000ms
  - waiting for locator('ol[data-sonner-toaster]')
    2 × locator resolved to <ol dir="ltr" tabindex="-1" data-y-position="top" data-x-position="right" data-sonner-theme="dark" data-sonner-toaster="true">…</ol>
      - unexpected value "hidden"

```

```yaml
- main:
  - region "Notifications alt+T"
  - heading "NOVAKORAX" [level=1]
  - paragraph: Unir Vendre Partager.
  - button "Thème"
  - button "Déconnexion"
  - main:
    - 'heading "Système d''Accès Unifié & Sécurisé : Sélectionnez votre espace de travail :" [level=3]'
    - text: "Espace actif : Hub Central"
    - button "Hub Central 4 Cartes & Accueil":
      - heading "Hub Central" [level=4]
      - paragraph: 4 Cartes & Accueil
    - button "Espace Client Market & Social":
      - heading "Espace Client" [level=4]
      - paragraph: Market & Social
    - button "Espace Vendeur Boutique & Stocks":
      - heading "Espace Vendeur" [level=4]
      - paragraph: Boutique & Stocks
    - button "Espace Livreur Tournées & Terrain":
      - heading "Espace Livreur" [level=4]
      - paragraph: Tournées & Terrain
    - heading "Korax Score & Karma Solidaire" [level=3]
    - text: IA Master Certifié ✓
    - paragraph: Votre indice de crédibilité comportementale et d'impact positif unifié.
    - text: Niveau Actuel Ambassadeur Solidaire Or 🌟
    - paragraph: Indice Global Korax
    - heading "785 /1000 pts" [level=4]
    - paragraph: Top 5% de la communauté NOVAKORAX
    - heading "Piliers d'impact analysés par l'IA :" [level=4]
    - text: Achats Market & Fidélité 320 pts Contributions Fondation FHT (Dons & Lives) 285 pts Engagement Fil Social & Partages 180 pts Chaque micro-don ou interaction live déclenche une réévaluation automatique par l'IA Master.
    - button "Actualiser mon Score Korax"
    - text: 👤
    - heading "Profil" [level=3]
    - paragraph: Sécurité & Paramètres
    - paragraph: Gérez vos informations d'authentification multi-canal.
    - text: 🏪
    - heading "Gestion Boutique" [level=3]
    - paragraph: Hub Vendeur
    - paragraph: Gérez vos catalogues, stocks et privilèges d'abonnement.
    - text: 🛍️
    - heading "Market" [level=3]
    - paragraph: Boutique en ligne
    - paragraph: Explorez les collections exclusives de vêtements et accessoires.
    - text: 🤝
    - heading "Fondation HT" [level=3]
    - paragraph: Heaven Terrence
    - paragraph: Participez aux campagnes humanitaires et actions solidaires.
  - paragraph: NOVAKORAX • Tous droits réservés
  - paragraph: NOVAKORAX NOVAKORAX• Tous droits réservés
- alert
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test.describe('NOVAKORAX - Parcours Critique Utilisateur', () => {
  4  |   
  5  |   test('devrait effectuer le parcours complet : connexion -> navigation -> ajout panier -> favoris -> checkout', async ({ page }) => {
  6  |     // 1. Accès à la page de connexion
  7  |     await page.goto('http://localhost:3000/login');
  8  |     await expect(page.locator('h1')).toContainText('NOVAKORAX');
  9  | 
  10 |     // 2. Sélection de la méthode d'authentification classique et remplissage du formulaire
  11 |     // Par défaut, la méthode classique (e-mail/password) est active.
  12 |     await page.locator('input[type="email"]').fill('client.test@novakorax.com');
  13 |     await page.locator('input[type="password"]').fill('password123');
  14 |     
  15 |     // Soumission du formulaire
  16 |     await page.locator('button[type="submit"]').click();
  17 | 
  18 |     // Vérification de la notification toast de succès
> 19 |     await expect(page.locator('ol[data-sonner-toaster]')).toBeVisible();
     |                                                           ^ Error: expect(locator).toBeVisible() failed
  20 |     await expect(page.locator('ol[data-sonner-toaster]')).toContainText('Connexion réussie');
  21 | 
  22 |     // Redirection automatique vers la page d'accueil (/)
  23 |     await page.waitForURL('http://localhost:3000/');
  24 |     await expect(page.locator('h1')).toContainText('NOVAKORAX');
  25 | 
  26 |     // 3. Navigation vers l'Espace Client
  27 |     // Clic sur le bouton de sélection du rôle Client
  28 |     await page.locator('button:has-text("Espace Client")').click();
  29 |     await expect(page.locator('ol[data-sonner-toaster]')).toContainText('Espace actif : Client');
  30 | 
  31 |     // Par défaut, l'onglet "Market" est actif et affiche le catalogue
  32 |     await expect(page.locator('button:has-text("Tous les Produits")')).toBeVisible();
  33 | 
  34 |     // 4. Ajout d'un produit au panier depuis le catalogue
  35 |     // Trouver le produit "Hoodie Oversize Cyberpunk Cyan" et cliquer sur "Panier"
  36 |     const hoodieCard = page.locator('div.group', { hasText: 'Hoodie Oversize Cyberpunk Cyan' });
  37 |     await hoodieCard.locator('button:has-text("Panier")').click();
  38 |     await expect(page.locator('ol[data-sonner-toaster]')).toContainText('ajouté au Panier IA');
  39 | 
  40 |     // 5. Ajout d'un autre produit aux favoris
  41 |     // Trouver le produit "Veste Bomber Urban Pro" et cliquer sur l'icône cœur
  42 |     const bomberCard = page.locator('div.group', { hasText: 'Veste Bomber Urban Pro' });
  43 |     await bomberCard.locator('button:has(.lucide-heart)').click();
  44 |     await expect(page.locator('ol[data-sonner-toaster]')).toContainText('ajouté à vos favoris');
  45 | 
  46 |     // 6. Ouverture du Panier Intelligent
  47 |     await page.locator('button:has-text("Panier")').first().click();
  48 |     
  49 |     // Vérifier que la modale du panier s'ouvre
  50 |     await expect(page.locator('h3')).toContainText('Panier Intelligent Unifié');
  51 | 
  52 |     // 7. Navigation vers les Favoris depuis le Panier pour transférer l'article
  53 |     await page.locator('button:has-text("Favoris")').click();
  54 |     await expect(page.locator('h5')).toContainText('Veste Bomber Urban Pro');
  55 | 
  56 |     // Transférer le favori dans le panier actif
  57 |     await page.locator('button:has-text("Mettre au Panier")').click();
  58 |     await expect(page.locator('ol[data-sonner-toaster]')).toContainText('transféré des favoris vers le Panier Actif');
  59 | 
  60 |     // Retour sur l'onglet Panier Actif
  61 |     await page.locator('button:has-text("Panier Actif")').click();
  62 |     
  63 |     // 8. Application d'un Code Promo et configuration du Checkout
  64 |     // Entrée du code promo de réduction
  65 |     await page.locator('input[placeholder*="NOVAKORAX2026"]').fill('NOVAKORAX2026');
  66 |     await page.locator('button:has-text("OK")').click();
  67 |     await expect(page.locator('ol[data-sonner-toaster]')).toContainText('Code promo appliqué');
  68 | 
  69 |     // Sélection du mode de livraison express
  70 |     await page.locator('select').first().selectOption('Express (24h)');
  71 |     
  72 |     // Sélection du moyen de paiement mobile money
  73 |     await page.locator('select').last().selectOption('Mobile Money (Orange/MTN)');
  74 | 
  75 |     // 9. Passage au Checkout (Validation de la commande)
  76 |     await page.locator('button:has-text("Pré-autoriser & Valider")').click();
  77 |     
  78 |     // Vérification du statut d'analyse anti-fraude
  79 |     await expect(page.locator('button:has-text("Analyse Anti-Fraude IA")')).toBeVisible();
  80 | 
  81 |     // Attente du traitement IA et apparition de l'écran de succès
  82 |     await expect(page.locator('h4')).toContainText('Commande Validée et Verrouillée', { timeout: 5000 });
  83 |     await expect(page.locator('img[alt="QR Code de Livraison"]')).toBeVisible();
  84 |   });
  85 | });
  86 | 
```