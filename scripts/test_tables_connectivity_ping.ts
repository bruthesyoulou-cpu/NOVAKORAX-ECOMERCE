import { runFullTablesDiagnostics, TablePingResult } from '../lib/diagnostics/tablesPing';

// Codes de couleurs ANSI pour affichage terminal ultra-professionnel
const colors = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  italic: '\x1b[3m',
  underline: '\x1b[4m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  white: '\x1b[37m',
  bgBlue: '\x1b[44m',
  bgDark: '\x1b[40m',
};

function pad(str: string | number, len: number, align: 'left' | 'right' = 'left'): string {
  const s = String(str);
  if (s.length >= len) return s.slice(0, len);
  const diff = len - s.length;
  return align === 'left' ? s + ' '.repeat(diff) : ' '.repeat(diff) + s;
}

function formatStatus(status: TablePingResult['status']): string {
  switch (status) {
    case 'OPERATIONAL':
      return `${colors.green}${colors.bold}● OPERATIONAL${colors.reset}`;
    case 'EMPTY':
      return `${colors.cyan}○ EMPTY (OK) ${colors.reset}`;
    case 'RESTRICTED_RLS':
      return `${colors.yellow}🔒 RLS LOCKED${colors.reset}`;
    case 'NOT_FOUND':
      return `${colors.red}${colors.bold}✖ NOT FOUND  ${colors.reset}`;
    case 'ERROR':
    default:
      return `${colors.red}${colors.bold}✖ ERROR      ${colors.reset}`;
  }
}

function formatRls(rls: TablePingResult['rlsStatus']): string {
  switch (rls) {
    case 'PUBLIC_READ':
      return `${colors.green}PUBLIC (ANON)${colors.reset}`;
    case 'PROTECTED_RLS':
      return `${colors.yellow}PROTECTED RLS${colors.reset}`;
    case 'SERVICE_ROLE_ONLY':
      return `${colors.magenta}SERVICE ONLY ${colors.reset}`;
    case 'DENIED':
      return `${colors.red}DENIED (403) ${colors.reset}`;
    case 'EMPTY_TABLE':
      return `${colors.dim}EMPTY TABLE  ${colors.reset}`;
    case 'SCHEMA_ERROR':
    default:
      return `${colors.red}SCHEMA ERR   ${colors.reset}`;
  }
}

function formatLatency(ms: number): string {
  if (ms < 150) return `${colors.green}${pad(ms.toFixed(1) + 'ms', 8, 'right')}${colors.reset}`;
  if (ms < 350) return `${colors.yellow}${pad(ms.toFixed(1) + 'ms', 8, 'right')}${colors.reset}`;
  return `${colors.red}${pad(ms.toFixed(1) + 'ms', 8, 'right')}${colors.reset}`;
}

async function runPingSuite() {
  console.clear();
  console.log(`\n${colors.cyan}${colors.bold}╔══════════════════════════════════════════════════════════════════════════════════════╗${colors.reset}`);
  console.log(`${colors.cyan}${colors.bold}║          🚀 NOVAKORAX ARCHITECTURE — FULL SUPABASE TABLES & BRIDGE AUDIT            ║${colors.reset}`);
  console.log(`${colors.cyan}${colors.bold}╚══════════════════════════════════════════════════════════════════════════════════════╝${colors.reset}\n`);

  console.log(`${colors.dim}⏳ Initialisation de la connexion et audit des 29 tables du schéma PostgreSQL...${colors.reset}\n`);

  const report = await runFullTablesDiagnostics();

  console.log(`${colors.bold}📍 Supabase Endpoint :${colors.reset} ${colors.blue}${report.supabaseUrl}${colors.reset}`);
  console.log(`${colors.bold}🔑 Service Role Key  :${colors.reset} ${report.serviceRoleAvailable ? `${colors.green}DÉTECTÉE (Accès Super-Admin)${colors.reset}` : `${colors.yellow}ABSENTE (Fallback Clé Publique Anon)${colors.reset}`}`);
  console.log(`${colors.bold}🕒 Horodatage UTC    :${colors.reset} ${report.timestamp}\n`);

  // Tableau récapitulatif
  console.log(`${colors.bold}┌────┬─────────────────────────────┬──────────────┬──────────────┬──────────────┬──────────────┬───────────────────────┐${colors.reset}`);
  console.log(`${colors.bold}│ #  │ TABLE NAME                  │ STATUT       │ HTTP STATUS  │ ENREGISTREMS │ LATENCE (ms) │ RLS / POLITIQUE D'ACCÈS │${colors.reset}`);
  console.log(`${colors.bold}├────┼─────────────────────────────┼──────────────┼──────────────┼──────────────┼──────────────┼───────────────────────┤${colors.reset}`);

  report.tables.forEach((item, index) => {
    const idxStr = pad(index + 1, 2, 'right');
    const nameStr = pad(item.table, 27);
    const statusStr = formatStatus(item.status);
    const httpStr = item.httpStatus === 200 ? `${colors.green}${pad(item.httpStatus, 12, 'right')}${colors.reset}` : `${colors.red}${pad(item.httpStatus, 12, 'right')}${colors.reset}`;
    const countStr = pad(item.recordCount.toLocaleString('fr-FR'), 12, 'right');
    const latencyStr = formatLatency(item.latencyMs);
    const rlsStr = formatRls(item.rlsStatus);

    console.log(`│ ${idxStr} │ ${nameStr} │ ${statusStr} │ ${httpStr} │ ${countStr} │ ${latencyStr} │ ${rlsStr}         │`);
  });

  console.log(`${colors.bold}└────┴─────────────────────────────┴──────────────┴──────────────┴──────────────┴──────────────┴───────────────────────┘${colors.reset}\n`);

  // Pont de Données Admin ↔ Client
  console.log(`${colors.bold}${colors.magenta}══════════════════════════════════════════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.bold}${colors.magenta} 🔄 VÉRIFICATION DU PONT DE DONNÉES SOUVERAIN (ADMIN ↔ CLIENT / TERRAIN)${colors.reset}`);
  console.log(`${colors.bold}${colors.magenta}══════════════════════════════════════════════════════════════════════════════════════${colors.reset}`);
  
  const b = report.dataBridge;
  console.log(`  🛒 ${colors.bold}Côté Client / Anon :${colors.reset}`);
  console.log(`     • Visibilité Produits Catalogue : ${b.clientProductsVisible ? `${colors.green}✅ OUI (${b.clientProductsCount} articles récupérés)${colors.reset}` : `${colors.red}❌ NON (Erreur de flux)${colors.reset}`}`);
  console.log(`     • Visibilité Boutiques Vendeurs : ${b.clientShopsVisible ? `${colors.green}✅ OUI (${b.clientShopsCount} boutiques vérifiées)${colors.reset}` : `${colors.red}❌ NON${colors.reset}`}`);
  
  console.log(`  🛡️  ${colors.bold}Côté Admin / SuperHub :${colors.reset}`);
  console.log(`     • Visibilité Commandes Globales : ${b.adminOrdersAccessible ? `${colors.green}✅ OUI (${b.adminOrdersCount} commandes totales)${colors.reset}` : `${colors.red}❌ NON${colors.reset}`}`);
  console.log(`     • Registre Audit & Sécurité     : ${b.adminAuditLogsAccessible ? `${colors.green}✅ OUI (${b.adminAuditLogsCount} logs archivés)${colors.reset}` : `${colors.red}❌ NON${colors.reset}`}`);
  console.log(`     • Registre Smart Escrow (Séquestre) : ${b.adminEscrowAccessible ? `${colors.green}✅ OUI (${b.adminEscrowCount} transactions)${colors.reset}` : `${colors.red}❌ NON${colors.reset}`}`);
  
  const bridgeColor = b.bridgeStatus === 'HEALTHY' ? colors.green : b.bridgeStatus === 'PARTIAL' ? colors.yellow : colors.red;
  console.log(`  ⚡ ${colors.bold}Statut Global Pont Admin ↔ Client :${colors.reset} ${bridgeColor}${colors.bold}${b.bridgeStatus}${colors.reset} (Latence: ${b.bridgeLatencyMs}ms)\n`);

  // Score global de santé
  console.log(`${colors.bold}${colors.cyan}══════════════════════════════════════════════════════════════════════════════════════${colors.reset}`);
  console.log(`${colors.bold}${colors.cyan} 📊 SCORE GLOBAL DE SANTÉ DU SCHÉMA & DISPONIBILITÉ SYSTÈME${colors.reset}`);
  console.log(`${colors.bold}${colors.cyan}══════════════════════════════════════════════════════════════════════════════════════${colors.reset}`);
  
  const s = report.summary;
  const scoreColor = s.globalHealthScore >= 90 ? colors.green : s.globalHealthScore >= 70 ? colors.yellow : colors.red;

  console.log(`  • Tables testées             : ${colors.bold}${s.totalTables}${colors.reset}`);
  console.log(`  • Tables fonctionnelles / OK : ${colors.green}${colors.bold}${s.healthyCount}${colors.reset} / ${s.totalTables}`);
  console.log(`  • Tables en échec / absentes : ${s.failedCount > 0 ? `${colors.red}${colors.bold}${s.failedCount}${colors.reset}` : `${colors.green}0 (Intégrité 100%)${colors.reset}`}`);
  console.log(`  • Latence moyenne par table  : ${formatLatency(s.averageLatencyMs)}`);
  console.log(`  • ${colors.bold}SCORE GLOBAL DE SANTÉ DB    : ${scoreColor}${colors.bold}${s.globalHealthScore}%${colors.reset}\n`);

  if (s.failedCount > 0) {
    console.log(`${colors.yellow}⚠️ Tables présentant des anomalies :${colors.reset}`);
    report.tables
      .filter(t => !t.isHealthy)
      .forEach(t => {
        console.log(`  - ${colors.red}${t.table}${colors.reset} : [${t.status}] ${t.errorMessage || 'Erreur non spécifiée'}`);
      });
    console.log('');
  } else {
    console.log(`${colors.green}${colors.bold}🎉 TOUTES LES TABLES DU SCHÉMA SUPABASE SONT VALIDÉES ET OPÉRATIONNELLES !${colors.reset}\n`);
  }
}

runPingSuite().catch((err) => {
  console.error('\n❌ Erreur critique lors de l\'exécution du test de ping :', err);
  process.exit(1);
});
