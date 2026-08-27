/**
 * 🧪 SCRIPT DE TEST D'INTÉGRATION EN DIRECT : FÉDÉRATION D'AGENTS IA NOVAKORAX
 * Ce script simule des appels API successifs sur le routeur central (/api/ai/federated-core)
 * pour valider la communication bidirectionnelle, l'injection de contexte et le monitoring de télémétrie.
 */

const http = require('http');

const SERVICES = ['kath', 'vision', 'culture_tutor', 'market_recommender'];
const MOCK_USER_ID = '33b5c328-97fb-4a81-9b17-e23bb41ff0ea'; // ID utilisateur de test

function sendRequest(serviceId, message) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify({
      service_id: serviceId,
      message: message,
      userId: MOCK_USER_ID,
      multimodal_payload: serviceId === 'vision' ? { nfc_serial: 'NKX-NFC-9081-SECURE' } : {},
      context_override: {
        testing_mode: true,
        custom_latency_sim: Math.floor(Math.random() * 50) + 50
      }
    });

    const options = {
      hostname: 'localhost',
      port: 3000,
      path: '/api/ai/federated-core',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(payload),
        'Host': 'localhost:3000',
        'Origin': 'http://localhost:3000',
        'Referer': 'http://localhost:3000/'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        if (res.statusCode >= 400) {
          reject(new Error(`HTTP ${res.statusCode}: ${data}`));
        } else {
          resolve(JSON.parse(data));
        }
      });
    });

    req.on('error', (e) => {
      reject(e);
    });

    req.write(payload);
    req.end();
  });
}

async function runFederationTest() {
  console.log("=====================================================================");
  console.log("🧠 DÉMARRAGE DU TEST D'INTÉGRATION : FÉDÉRATION D'AGENTS IA NOVAKORAX");
  console.log("=====================================================================");
  console.log(`📡 Connexion au Master Router sur http://localhost:3000/api/ai/federated-core`);
  console.log(`👤 Utilisateur de test ID : ${MOCK_USER_ID}`);
  console.log("---------------------------------------------------------------------\n");

  const results = [];

  for (const service of SERVICES) {
    console.log(`➔ [IA Master ➔ ${service.toUpperCase()}] Envoi de la consigne globale...`);
    const startTime = Date.now();
    
    try {
      const response = await sendRequest(service, "Demande d'état système & synchronisation contextuelle");
      const duration = Date.now() - startTime;
      
      console.log(`✓ [${service.toUpperCase()} ➔ IA Master] Réponse reçue en ${duration}ms.`);
      console.log(`💬 Message : "${response.response}"`);
      console.log(`📊 Télémétrie rapportée :`, JSON.stringify(response.federation.telemetry.find(t => t.service_id === service)));
      console.log("---------------------------------------------------------------------");

      results.push({
        agent: service.toUpperCase(),
        status: 'NOMINAL',
        latency: duration,
        tokens: response.federation.telemetry.find(t => t.service_id === service)?.processed_tokens_count || 0,
        memory: response.federation.telemetry.find(t => t.service_id === service)?.memory_usage_kb || 0
      });
    } catch (err) {
      console.error(`❌ [${service.toUpperCase()} ➔ IA Master] Échec de communication :`, err.message);
      results.push({
        agent: service.toUpperCase(),
        status: 'TIMEOUT / OFFLINE',
        latency: Date.now() - startTime,
        tokens: 0,
        memory: 0
      });
      console.log("---------------------------------------------------------------------");
    }
  }

  console.log("\n=====================================================================");
  console.log("📊 RAPPORT FINAL DU DIAGNOSTIC DE COMMUNICATION INTER-IA");
  console.log("=====================================================================");
  console.table(results);
  
  const isHealthy = results.every(r => r.status === 'NOMINAL');
  if (isHealthy) {
    console.log("\n🟢 CONFIRMATION : L'API de Fédération IA est 100% opérationnelle pour la production.");
  } else {
    console.log("\n🔴 ALERTE : Certaines liaisons sont dégradées ou le serveur local n'est pas démarré.");
  }
  console.log("=====================================================================");
}

// Lancer le test si le serveur local tourne
runFederationTest().catch(console.error);
