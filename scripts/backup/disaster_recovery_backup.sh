#!/bin/bash

# ==============================================================================
# SCRIPT DE SAUVEGARDE FROIDE - NOVAKORAX (Disaster Recovery)
# Exécution : Cron job planifié chaque dimanche à 04h00
# Conformité : Loi CDP Sénégal (Chiffrement AES-256, Intégrité SHA-256)
# ==============================================================================

set -e

# Configuration
DB_URL="postgresql://postgres:REDACTED@db.supabase.co:5432/postgres"
BACKUP_DIR="/var/backups/novakorax"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
FILENAME="novakorax_db_$TIMESTAMP.sql"
GPG_RECIPIENT="admin@novakorax.com" # Ou clé ID spécifique

echo "🔒 [$(date)] Début de la sauvegarde froide..."

mkdir -p "$BACKUP_DIR"

# 1. Exportation complète
echo "📦 Exportation SQL (Schéma + Données)..."
pg_dump "$DB_URL" > "$BACKUP_DIR/$FILENAME"

# 2. Chiffrement GPG (AES-256)
echo "🔐 Chiffrement de l'archive..."
gpg --encrypt --recipient "$GPG_RECIPIENT" --trust-model always "$BACKUP_DIR/$FILENAME"

# Suppression du fichier en clair
rm "$BACKUP_DIR/$FILENAME"

# 3. Empreinte SHA-256
echo "🛡️ Calcul de l'empreinte SHA-256..."
SHA256_HASH=$(sha256sum "$BACKUP_DIR/$FILENAME.gpg" | awk '{print $1}')

# 4. Enregistrement dans Supabase (Journalisation de sécurité)
echo "📡 Enregistrement de la trace dans system_backup_logs..."
# Utilisation de psql pour insérer directement le log (Simulation du call API/REST ou direct SQL)
psql "$DB_URL" -c "
  INSERT INTO system_backup_logs (backup_file, checksum_sha256, status, created_at) 
  VALUES ('$FILENAME.gpg', '$SHA256_HASH', 'SUCCESS', NOW());
"

echo "✅ [$(date)] Sauvegarde terminée avec succès. Archive : $FILENAME.gpg"
exit 0
