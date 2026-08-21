# 🤖 Orchestrateur Multi-Agents & API Vault (Novakorax)

Ce document décrit le fonctionnement et la structure du système multi-agents et de la gestion sécurisée des clés d'API intégrés à la plateforme Novakorax.

---

## 🗄️ 1. Architecture de Base de Données (Supabase)

La migration SQL [`supabase/migrations/05_ai_master_orchestrator.sql`](file:///c:/Users/User/Desktop/NOVAKORAX/novakorax/supabase/migrations/05_ai_master_orchestrator.sql) met en place les tables suivantes :

*   **`ai_agents` (Catalogue des IA)** : Stocke la configuration d'exécution de chaque agent.
    *   `code_name` (Identifiant unique du module, ex: `kath_sales`, `delivery_tracker`).
    *   `display_name` (Nom public affiché, ex: "IA KATH").
    *   `system_prompt` (Directives système modifiables à chaud sans redémarrer).
    *   `model_provider` / `model_name` (Configuration LLM associée).
    *   `is_active` (Bascule en/hors ligne instantanée).
*   **`ai_routing_domains` (Aiguillage)** : Dictionnaire de mots-clés sémantiques liés à une intention.
    *   `keywords` (Tableau de mots-clés déclencheurs, ex: `['colis', 'livraison']` pour la logistique).
    *   `intent_slug` (Intention unique).
*   **`ai_api_vault` (Coffre-Fort API)** :
    *   `provider` (Google, OpenAI, Anthropic, AWS).
    *   `encrypted_api_key` (Clé masquée ou chiffrée, protégée par des politiques de Row Level Security strictes).

---

## 🧠 2. Routage Sémantique & Handoff Dynamique

Le Dispatcher centralisé est accessible via l'API **[`/api/ai/master-dispatcher/route.ts`](file:///c:/Users/User/Desktop/NOVAKORAX/novakorax/app/api/ai/master-dispatcher/route.ts)** :

1.  **Dispatcher d'IA Master** :
    *   Analyse le message de l'utilisateur.
    *   Scanne les listes de mots-clés définies en base de données pour détecter un changement de sujet.
2.  **Protocole de Handoff (Délégation)** :
    *   Si le message nécessite un agent différent de l'agent actif, le système effectue un handoff fluide.
    *   L'IA cible prend le relais et insère un préfixe de transition (ex: `🤖 *[IA Logistique & Livraisons - Relais Activé]*`).
3.  **Simulateur Intelligent** :
    *   Si aucune clé API n'est active dans le coffre-fort, le dispatcher utilise un simulateur de réponses personnalisé basé sur les directives du prompt système de l'agent actif.

---

## 🎛️ 3. Interface de Pilotage Administrateur

Le module **`MasterAIPanel.tsx`** a été connecté à Supabase :
*   **Visualisation relationnelle** : Affiche les connexions actives et le statut en ligne/hors ligne des sous-IA.
*   **Contrôle en direct** : Permet de désactiver un agent ou d'éditer ses directives (Prompts Système) à chaud avec rechargement temps réel (Realtime PostgreSQL).
*   **Création de sous-IA** : Interface d'ajout d'une nouvelle IA spécialisée avec ses mots-clés de routage.
*   **API Vault** : Interface masquée (`••••••••`) pour enregistrer de nouvelles clés d'API.

---

## 🧪 4. Exécuter les Tests d'Intégration

Un script de test d'API est disponible pour valider la logique de routage et de handoff :
*   **Fichier** : [`tests/ai_orchestrator_test.ts`](file:///c:/Users/User/Desktop/NOVAKORAX/novakorax/tests/ai_orchestrator_test.ts)
*   **Exécution** : Lancez le script de test pour vérifier la détection de la mode (`kath_sales`) et des colis (`delivery_tracker`).
