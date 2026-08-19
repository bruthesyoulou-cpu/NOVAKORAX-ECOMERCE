import { test, expect } from '@playwright/test';

test.describe('NOVAKORAX - Parcours Critique Utilisateur', () => {
  
  test('devrait effectuer le parcours complet : connexion -> navigation -> ajout panier -> favoris -> checkout', async ({ page }) => {
    // 1. Accès à la page de connexion
    await page.goto('http://localhost:3000/login');
    await expect(page.locator('h1')).toContainText('NOVAKORAX');

    // 2. Sélection de la méthode d'authentification classique et remplissage du formulaire
    // Par défaut, la méthode classique (e-mail/password) est active.
    await page.locator('input[type="email"]').fill('client.test@novakorax.com');
    await page.locator('input[type="password"]').fill('password123');
    
    // Soumission du formulaire
    await page.locator('button[type="submit"]').click();

    // Vérification de la notification toast de succès
    await expect(page.locator('ol[data-sonner-toaster]')).toBeVisible();
    await expect(page.locator('ol[data-sonner-toaster]')).toContainText('Connexion réussie');

    // Redirection automatique vers la page d'accueil (/)
    await page.waitForURL('http://localhost:3000/');
    await expect(page.locator('h1')).toContainText('NOVAKORAX');

    // 3. Navigation vers l'Espace Client
    // Clic sur le bouton de sélection du rôle Client
    await page.locator('button:has-text("Espace Client")').click();
    await expect(page.locator('ol[data-sonner-toaster]')).toContainText('Espace actif : Client');

    // Par défaut, l'onglet "Market" est actif et affiche le catalogue
    await expect(page.locator('button:has-text("Tous les Produits")')).toBeVisible();

    // 4. Ajout d'un produit au panier depuis le catalogue
    // Trouver le produit "Hoodie Oversize Cyberpunk Cyan" et cliquer sur "Panier"
    const hoodieCard = page.locator('div.group', { hasText: 'Hoodie Oversize Cyberpunk Cyan' });
    await hoodieCard.locator('button:has-text("Panier")').click();
    await expect(page.locator('ol[data-sonner-toaster]')).toContainText('ajouté au Panier IA');

    // 5. Ajout d'un autre produit aux favoris
    // Trouver le produit "Veste Bomber Urban Pro" et cliquer sur l'icône cœur
    const bomberCard = page.locator('div.group', { hasText: 'Veste Bomber Urban Pro' });
    await bomberCard.locator('button:has(.lucide-heart)').click();
    await expect(page.locator('ol[data-sonner-toaster]')).toContainText('ajouté à vos favoris');

    // 6. Ouverture du Panier Intelligent
    await page.locator('button:has-text("Panier")').first().click();
    
    // Vérifier que la modale du panier s'ouvre
    await expect(page.locator('h3')).toContainText('Panier Intelligent Unifié');

    // 7. Navigation vers les Favoris depuis le Panier pour transférer l'article
    await page.locator('button:has-text("Favoris")').click();
    await expect(page.locator('h5')).toContainText('Veste Bomber Urban Pro');

    // Transférer le favori dans le panier actif
    await page.locator('button:has-text("Mettre au Panier")').click();
    await expect(page.locator('ol[data-sonner-toaster]')).toContainText('transféré des favoris vers le Panier Actif');

    // Retour sur l'onglet Panier Actif
    await page.locator('button:has-text("Panier Actif")').click();
    
    // 8. Application d'un Code Promo et configuration du Checkout
    // Entrée du code promo de réduction
    await page.locator('input[placeholder*="NOVAKORAX2026"]').fill('NOVAKORAX2026');
    await page.locator('button:has-text("OK")').click();
    await expect(page.locator('ol[data-sonner-toaster]')).toContainText('Code promo appliqué');

    // Sélection du mode de livraison express
    await page.locator('select').first().selectOption('Express (24h)');
    
    // Sélection du moyen de paiement mobile money
    await page.locator('select').last().selectOption('Mobile Money (Orange/MTN)');

    // 9. Passage au Checkout (Validation de la commande)
    await page.locator('button:has-text("Pré-autoriser & Valider")').click();
    
    // Vérification du statut d'analyse anti-fraude
    await expect(page.locator('button:has-text("Analyse Anti-Fraude IA")')).toBeVisible();

    // Attente du traitement IA et apparition de l'écran de succès
    await expect(page.locator('h4')).toContainText('Commande Validée et Verrouillée', { timeout: 5000 });
    await expect(page.locator('img[alt="QR Code de Livraison"]')).toBeVisible();
  });
});
