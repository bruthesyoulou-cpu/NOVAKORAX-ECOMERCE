/**
 * Test d'intégration : Orchestrateur Multi-Agents & Handoff IA Master
 * Ce fichier teste le dispatcher d'intentions et le handoff dynamique.
 */

async function runTests() {
  console.log("🧪 DÉBUT DES TESTS D'INTÉGRATION IA MASTER DISPATCHER\n");
  const baseUrl = "http://localhost:3000";

  // Test 1 : Requête d'orientation initiale (IA Master par défaut)
  try {
    console.log("➡️ Test 1 : Requête générique d'accueil...");
    const res = await fetch(`${baseUrl}/api/ai/master-dispatcher`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: "Bonjour, je cherche de l'aide sur le site."
      })
    });
    const data = await res.json();
    console.log(`Statut: ${res.status}`);
    console.log(`Agent Cible: ${data.agentDisplayName} (${data.agentCodeName})`);
    console.log(`Réponse: ${data.message}`);
    console.log(`Handoff détecté: ${data.isHandoff ? "OUI" : "NON"}`);
    console.log("✅ Test 1 validé !\n");
  } catch (e: any) {
    console.error("❌ Échec du Test 1:", e.message);
  }

  // Test 2 : Requête de mode (routage vers kath_sales)
  try {
    console.log("➡️ Test 2 : Détection d'intention Mode / Vente...");
    const res = await fetch(`${baseUrl}/api/ai/master-dispatcher`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: "Je voudrais acheter un sweat et des t-shirts de votre collection streetwear."
      })
    });
    const data = await res.json();
    console.log(`Statut: ${res.status}`);
    console.log(`Agent Cible: ${data.agentDisplayName} (${data.agentCodeName})`);
    console.log(`Réponse: ${data.message}`);
    console.log(`Handoff détecté: ${data.isHandoff ? "OUI" : "NON"} (Raison: ${data.handoffReason})`);
    if (data.agentCodeName === 'kath_sales' && data.isHandoff) {
      console.log("✅ Test 2 validé !");
    } else {
      console.error("❌ Échec : L'IA n'a pas été aiguillée vers kath_sales.");
    }
    console.log("\n");
  } catch (e: any) {
    console.error("❌ Échec du Test 2:", e.message);
  }

  // Test 3 : Requête de livraison (routage vers delivery_tracker)
  try {
    console.log("➡️ Test 3 : Détection d'intention Logistique / Livraison...");
    const res = await fetch(`${baseUrl}/api/ai/master-dispatcher`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: "Où en est la livraison de mon colis s'il vous plaît ?"
      })
    });
    const data = await res.json();
    console.log(`Statut: ${res.status}`);
    console.log(`Agent Cible: ${data.agentDisplayName} (${data.agentCodeName})`);
    console.log(`Réponse: ${data.message}`);
    console.log(`Handoff détecté: ${data.isHandoff ? "OUI" : "NON"} (Raison: ${data.handoffReason})`);
    if (data.agentCodeName === 'delivery_tracker' && data.isHandoff) {
      console.log("✅ Test 3 validé !");
    } else {
      console.error("❌ Échec : L'IA n'a pas été aiguillée vers delivery_tracker.");
    }
    console.log("\n");
  } catch (e: any) {
    console.error("❌ Échec du Test 3:", e.message);
  }
}

// Lancement si exécuté directement
if (require.main === module) {
  runTests();
}
export {};
