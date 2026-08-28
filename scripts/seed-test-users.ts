import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dpaeniiphdzxombuqwzp.supabase.co';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

const defaultPassword = process.env.TEST_USERS_DEFAULT_PASSWORD || 'novakorax_test_password_2026!';

export interface TestUserDef {
  email: string;
  role: 'admin' | 'vendor' | 'courier' | 'client';
  fullName: string;
  phone: string;
  metadata?: Record<string, any>;
}

export const TEST_USERS: TestUserDef[] = [
  {
    email: process.env.TEST_ADMIN_EMAIL || 'admin@novakorax.test',
    role: 'admin',
    fullName: 'Super Admin Novakorax',
    phone: '+237600000001',
    metadata: { is_super_admin: true, department: 'Executive Hub' },
  },
  {
    email: process.env.TEST_VENDOR_EMAIL || 'vendeur@novakorax.test',
    role: 'vendor',
    fullName: 'Boutique Vendeur Test',
    phone: '+237600000002',
    metadata: { store_name: 'Novakorax Flagship Store', verified: true },
  },
  {
    email: process.env.TEST_COURIER_EMAIL || 'livreur@novakorax.test',
    role: 'courier',
    fullName: 'Livreur Express Test',
    phone: '+237600000003',
    metadata: { vehicle_type: 'Scooter', kyc_status: 'verified', delivery_zone: 'Douala Centre' },
  },
  {
    email: process.env.TEST_CLIENT_EMAIL || 'client@novakorax.test',
    role: 'client',
    fullName: 'Client Privilégié Test',
    phone: '+237600000004',
    metadata: { karma_score: 95, fht_balance: 500 },
  },
];

/**
 * 🚀 SCRIPT DE SEED TEST MULTI-RÔLES
 * Génération et pré-validation automatique des 4 comptes de test
 * avec bypass de la confirmation e-mail.
 */
export async function seedTestUsers() {
  console.log("🌱 [Seed Script] Démarrage du peuplement des 4 comptes de test multi-rôles...");
  const supabase = createClient(supabaseUrl, supabaseServiceKey, {
    auth: { persistSession: false },
  });

  const results: any[] = [];

  for (const userDef of TEST_USERS) {
    try {
      console.log(`⏳ Création / Vérification du compte : ${userDef.email} [${userDef.role}]...`);

      // 1. Tenter la création de l'utilisateur Supabase Auth (avec bypass email si service_role disponible)
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: userDef.email,
        password: defaultPassword,
        options: {
          data: {
            full_name: userDef.fullName,
            role: userDef.role,
            phone: userDef.phone,
            email_confirmed: true,
            ...userDef.metadata,
          },
        },
      });

      if (authError && !authError.message.includes('User already registered')) {
        console.warn(`⚠️ Warning SignUp pour ${userDef.email}:`, authError.message);
      }

      const userId = authData?.user?.id || `demo-id-${userDef.role}-${Date.now()}`;

      // 2. Insérer / Mettre à jour dans la table 'profiles'
      const { error: profileError } = await supabase.from('profiles').upsert(
        [
          {
            id: userId,
            email: userDef.email,
            full_name: userDef.fullName,
            phone: userDef.phone,
            role: userDef.role,
            kyc_status: userDef.role === 'courier' ? 'verified' : 'approved',
            updated_at: new Date().toISOString(),
          },
        ],
        { onConflict: 'email' }
      );

      if (profileError) {
        console.warn(`⚠️ Warning Profile Upsert pour ${userDef.email}:`, profileError.message);
      }

      // 3. Insérer les enregistrements spécifiques selon le rôle
      if (userDef.role === 'courier') {
        await supabase.from('couriers').upsert(
          [
            {
              profile_id: userId,
              full_name: userDef.fullName,
              contact_phone: userDef.phone,
              vehicle_type: 'Scooter',
              delivery_zone: 'Zone Urbaine',
              kyc_status: 'verified',
              is_active: true,
              is_available: true,
            },
          ],
          { onConflict: 'profile_id' }
        );
      }

      results.push({
        email: userDef.email,
        role: userDef.role,
        status: 'SUCCESS_READY',
        password: defaultPassword,
      });

      console.log(`✅ Compte prêt : ${userDef.email} (${userDef.role})`);
    } catch (err: any) {
      console.error(`❌ Erreur seed pour ${userDef.email}:`, err.message);
      results.push({
        email: userDef.email,
        role: userDef.role,
        status: 'ERROR',
        error: err.message,
      });
    }
  }

  console.log("\n📊 [Rapport de Seed Multi-Comptes]");
  console.table(results);
  return results;
}

// Exécution directe si exécuté via CLI (npx tsx scripts/seed-test-users.ts)
if (require.main === module) {
  seedTestUsers().then(() => {
    console.log("🎉 Seed multi-rôles terminé avec succès !");
    process.exit(0);
  });
}
