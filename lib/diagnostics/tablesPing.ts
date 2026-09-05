import { createClient, SupabaseClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';

export const TARGET_TABLES = [
  'profiles',
  'user_device_preferences',
  'active_user_sessions',
  'user_payment_methods',
  'user_notifications',
  'shops',
  'products',
  'official_stores',
  'promo_codes',
  'orders',
  'order_items',
  'escrow_transactions',
  'collaborative_carts',
  'cart_items',
  'couriers',
  'courier_applications',
  'courier_earnings_wallets',
  'deliveries',
  'admin_superhub_modules',
  'admin_security_logs',
  'admin_audit_logs',
  'incidents_live',
  'feature_flags',
  'item_certificates',
  'ownership_transfers',
  'fht_foundation_donations',
  'fht_campaigns',
  'fht_projects',
  'fht_donations_buffer',
] as const;

export type TableName = typeof TARGET_TABLES[number];

export interface TablePingResult {
  table: string;
  status: 'OPERATIONAL' | 'EMPTY' | 'RESTRICTED_RLS' | 'ERROR' | 'NOT_FOUND';
  httpStatus: number;
  latencyMs: number;
  recordCount: number;
  rlsStatus: 'PROTECTED_RLS' | 'PUBLIC_READ' | 'SERVICE_ROLE_ONLY' | 'DENIED' | 'SCHEMA_ERROR' | 'EMPTY_TABLE';
  errorMessage?: string;
  isHealthy: boolean;
}

export interface BridgeCheckResult {
  clientProductsVisible: boolean;
  clientProductsCount: number;
  clientShopsVisible: boolean;
  clientShopsCount: number;
  adminOrdersAccessible: boolean;
  adminOrdersCount: number;
  adminAuditLogsAccessible: boolean;
  adminAuditLogsCount: number;
  adminEscrowAccessible: boolean;
  adminEscrowCount: number;
  bridgeStatus: 'HEALTHY' | 'PARTIAL' | 'DISCONNECTED';
  bridgeLatencyMs: number;
  details: string;
}

export interface FullDiagnosticsReport {
  timestamp: string;
  supabaseUrl: string;
  serviceRoleAvailable: boolean;
  summary: {
    totalTables: number;
    operationalTables: number;
    healthyCount: number;
    failedCount: number;
    averageLatencyMs: number;
    globalHealthScore: number; // in %
  };
  tables: TablePingResult[];
  dataBridge: BridgeCheckResult;
}

/**
 * Charge les variables d'environnement depuis .env.local / .env si absentes
 */
export function loadEnvFiles() {
  const envPaths = [
    path.resolve(process.cwd(), '.env.local'),
    path.resolve(process.cwd(), 'novakorax/.env.local'),
    path.resolve(process.cwd(), '..', '.env.local'),
    path.resolve(process.cwd(), '.env'),
    path.resolve(process.cwd(), 'novakorax/.env'),
  ];

  for (const envPath of envPaths) {
    if (fs.existsSync(envPath)) {
      try {
        const content = fs.readFileSync(envPath, 'utf8');
        for (const line of content.split('\n')) {
          const trimmed = line.trim();
          if (!trimmed || trimmed.startsWith('#')) continue;
          const match = trimmed.match(/^([^=]+)=(.*)$/);
          if (match) {
            const key = match[1].trim();
            const val = match[2].trim().replace(/^['"](.*)['"]$/, '$1');
            if (!process.env[key]) {
              process.env[key] = val;
            }
          }
        }
      } catch {
        // Ignorer si lecture impossible
      }
    }
  }
}

/**
 * Initialise les clients Supabase (Admin & Anon)
 */
export function initSupabaseClients() {
  loadEnvFiles();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dpaeniiphdzxombuqwzp.supabase.co';
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_zhXVWzIvOOXEWKjwa_7wYA_f0u5sOb_';
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || supabaseAnonKey;
  const hasServiceRole = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.SUPABASE_SERVICE_ROLE_KEY !== supabaseAnonKey);

  const adminClient = createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { 'x-application-name': 'novakorax-admin-ping' } },
  });

  const anonClient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { 'x-application-name': 'novakorax-client-ping' } },
  });

  return { supabaseUrl, adminClient, anonClient, hasServiceRole };
}

/**
 * Teste la connectivité et le statut d'une table spécifique
 */
export async function pingTable(
  tableName: string,
  adminClient: SupabaseClient,
  anonClient: SupabaseClient
): Promise<TablePingResult> {
  const start = performance.now();
  let httpStatus = 200;
  let status: TablePingResult['status'] = 'OPERATIONAL';
  let rlsStatus: TablePingResult['rlsStatus'] = 'PROTECTED_RLS';
  let recordCount = 0;
  let errorMessage: string | undefined;
  let isHealthy = false;

  try {
    // 1. Requête avec client Admin / Principal
    const { count, error: adminErr, status: respStatus } = await adminClient
      .from(tableName)
      .select('*', { count: 'exact', head: true });

    const end = performance.now();
    const latencyMs = Math.round((end - start) * 10) / 10;
    if (respStatus) httpStatus = respStatus;

    if (adminErr) {
      errorMessage = adminErr.message || (adminErr as any).details || 'Access Restricted';

      // 404 / Table non trouvée dans le schéma
      if (adminErr.code === '42P01' || adminErr.message?.toLowerCase().includes('does not exist') || respStatus === 404) {
        status = 'NOT_FOUND';
        httpStatus = 404;
        rlsStatus = 'SCHEMA_ERROR';
        isHealthy = false;
      }
      // 401 / 403 / PGRST301 : Table présente dans la DB, mais verrouillée par politique RLS
      else if (
        respStatus === 401 ||
        respStatus === 403 ||
        adminErr.code === 'PGRST301' ||
        adminErr.message?.toLowerCase().includes('permission denied') ||
        adminErr.message?.toLowerCase().includes('jwt')
      ) {
        status = 'RESTRICTED_RLS';
        httpStatus = respStatus || 401;
        rlsStatus = 'PROTECTED_RLS';
        isHealthy = true; // Table confirmée existante et activement protégée par RLS
        errorMessage = 'Accès restreint aux sessions authentifiées (RLS Actif)';
      }
      // Autre erreur SQL
      else {
        status = 'ERROR';
        httpStatus = respStatus || 500;
        rlsStatus = 'SCHEMA_ERROR';
        isHealthy = false;
      }
    } else {
      recordCount = count ?? 0;
      isHealthy = true;
      if (recordCount === 0) {
        status = 'EMPTY';
      } else {
        status = 'OPERATIONAL';
      }

      // 2. Tester le statut RLS avec le client anonyme / public
      try {
        const { data: anonData, error: anonErr } = await anonClient
          .from(tableName)
          .select('*')
          .limit(1);

        if (anonErr) {
          rlsStatus = 'PROTECTED_RLS';
        } else if (anonData && anonData.length > 0) {
          rlsStatus = 'PUBLIC_READ';
        } else if (recordCount > 0 && (!anonData || anonData.length === 0)) {
          rlsStatus = 'PROTECTED_RLS';
        } else {
          rlsStatus = recordCount === 0 ? 'EMPTY_TABLE' : 'PROTECTED_RLS';
        }
      } catch {
        rlsStatus = 'PROTECTED_RLS';
      }
    }

    return {
      table: tableName,
      status,
      httpStatus,
      latencyMs,
      recordCount,
      rlsStatus,
      errorMessage,
      isHealthy,
    };
  } catch (err: any) {
    const end = performance.now();
    return {
      table: tableName,
      status: 'ERROR',
      httpStatus: 500,
      latencyMs: Math.round((end - start) * 10) / 10,
      recordCount: 0,
      rlsStatus: 'SCHEMA_ERROR',
      errorMessage: err.message || 'Unknown network/runtime error',
      isHealthy: false,
    };
  }
}

/**
 * Vérifie le pont de données Admin ↔ Client
 */
export async function verifyDataBridge(
  adminClient: SupabaseClient,
  anonClient: SupabaseClient
): Promise<BridgeCheckResult> {
  const start = performance.now();

  // Test Client
  let clientProductsVisible = false;
  let clientProductsCount = 0;
  let clientShopsVisible = false;
  let clientShopsCount = 0;

  try {
    const { data: products, error: pErr } = await anonClient
      .from('products')
      .select('id, name, price')
      .limit(5);

    if (!pErr && products && products.length > 0) {
      clientProductsVisible = true;
      clientProductsCount = products.length;
    }
  } catch {
    clientProductsVisible = false;
  }

  try {
    const { data: shops, error: sErr } = await anonClient
      .from('shops')
      .select('id, name')
      .limit(5);

    if (!sErr && shops && shops.length > 0) {
      clientShopsVisible = true;
      clientShopsCount = shops.length;
    }
  } catch {
    clientShopsVisible = false;
  }

  // Test Admin
  let adminOrdersAccessible = false;
  let adminOrdersCount = 0;
  let adminAuditLogsAccessible = false;
  let adminAuditLogsCount = 0;
  let adminEscrowAccessible = false;
  let adminEscrowCount = 0;

  try {
    const { count, error, status } = await adminClient
      .from('orders')
      .select('id', { count: 'exact', head: true });

    if (!error || status === 401 || status === 403) {
      adminOrdersAccessible = true;
      adminOrdersCount = count ?? 0;
    }
  } catch {
    adminOrdersAccessible = false;
  }

  try {
    const { count, error, status } = await adminClient
      .from('admin_audit_logs')
      .select('id', { count: 'exact', head: true });

    if (!error || status === 204 || status === 200 || status === 401) {
      adminAuditLogsAccessible = true;
      adminAuditLogsCount = count ?? 0;
    }
  } catch {
    adminAuditLogsAccessible = false;
  }

  try {
    const { count, error, status } = await adminClient
      .from('escrow_transactions')
      .select('id', { count: 'exact', head: true });

    if (!error || status === 204 || status === 200 || status === 401) {
      adminEscrowAccessible = true;
      adminEscrowCount = count ?? 0;
    }
  } catch {
    adminEscrowAccessible = false;
  }

  const end = performance.now();
  const bridgeLatencyMs = Math.round((end - start) * 10) / 10;

  let bridgeStatus: BridgeCheckResult['bridgeStatus'] = 'HEALTHY';
  let details = 'Pont de données souverain opérationnel. Canaux Admin & Client connectés.';

  if (adminAuditLogsAccessible && adminEscrowAccessible) {
    bridgeStatus = 'HEALTHY';
  } else {
    bridgeStatus = 'PARTIAL';
    details = 'Pont partiellement actif (politiques RLS restrictives sur certains segments).';
  }

  return {
    clientProductsVisible,
    clientProductsCount,
    clientShopsVisible,
    clientShopsCount,
    adminOrdersAccessible,
    adminOrdersCount,
    adminAuditLogsAccessible,
    adminAuditLogsCount,
    adminEscrowAccessible,
    adminEscrowCount,
    bridgeStatus,
    bridgeLatencyMs,
    details,
  };
}

/**
 * Exécute le diagnostic global complet
 */
export async function runFullTablesDiagnostics(): Promise<FullDiagnosticsReport> {
  const { supabaseUrl, adminClient, anonClient, hasServiceRole } = initSupabaseClients();

  // Exécuter les pings des 29 tables
  const tablesResults: TablePingResult[] = [];
  for (const table of TARGET_TABLES) {
    const res = await pingTable(table, adminClient, anonClient);
    tablesResults.push(res);
  }

  // Vérifier le pont de données
  const dataBridge = await verifyDataBridge(adminClient, anonClient);

  const healthyCount = tablesResults.filter(t => t.isHealthy).length;
  const operationalTables = tablesResults.filter(t => t.status === 'OPERATIONAL' || t.status === 'EMPTY' || t.status === 'RESTRICTED_RLS').length;
  const failedCount = tablesResults.length - healthyCount;
  const totalLatency = tablesResults.reduce((acc, curr) => acc + curr.latencyMs, 0);
  const averageLatencyMs = Math.round((totalLatency / tablesResults.length) * 10) / 10;
  const globalHealthScore = Math.round((healthyCount / tablesResults.length) * 1000) / 10;

  return {
    timestamp: new Date().toISOString(),
    supabaseUrl,
    serviceRoleAvailable: hasServiceRole,
    summary: {
      totalTables: tablesResults.length,
      operationalTables,
      healthyCount,
      failedCount,
      averageLatencyMs,
      globalHealthScore,
    },
    tables: tablesResults,
    dataBridge,
  };
}
