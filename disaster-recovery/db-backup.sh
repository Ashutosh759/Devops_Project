#!/bin/bash
# Global Logistics Visibility Command Tower: Relational Database Backup & Snapshots
# Scans RDS PostgreSQL database and ships compressed snapshot uploads directly to S3 backup buckets.

set -euo pipefail

# Configuration parameters
DB_HOST=${RDS_DB_HOST:-"global-supply-chain-db.us-east-1.rds.amazonaws.com"}
DB_PORT=${RDS_DB_PORT:-"5432"}
DB_NAME=${RDS_DB_NAME:-"supplychain"}
DB_USER=${RDS_DB_USER:-"db_admin"}
S3_BUCKET=${BACKUP_S3_BUCKET:-"supply-chain-customs-documents-storage"}
BACKUP_DIR="/tmp/db_backups"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="${DB_NAME}_backup_${TIMESTAMP}.sql.gz"

echo "[INFO] Starting database backup sequence for ${DB_NAME} at $(date)"

# Ensure clean directory exists
mkdir -p "${BACKUP_DIR}"

# Run pg_dump compression
# Note: PGPASSWORD environment variable should be mapped or configured via Vault/AWS Secret Manager
echo "[INFO] Querying RDS instances at ${DB_HOST}:${DB_PORT}..."
if pg_dump -h "${DB_HOST}" -p "${DB_PORT}" -U "${DB_USER}" -d "${DB_NAME}" | gzip > "${BACKUP_DIR}/${BACKUP_FILE}"; then
    echo "[INFO] SQL backup compiled successfully. Output file: ${BACKUP_FILE}"
else
    echo "[ERROR] pg_dump execution failed! Check connectivity to RDS databases."
    exit 1
fi

# Push to S3 bucket
echo "[INFO] Initiating S3 upload connection targeting s3://${S3_BUCKET}/backups/${BACKUP_FILE}..."
if aws s3 cp "${BACKUP_DIR}/${BACKUP_FILE}" "s3://${S3_BUCKET}/backups/${BACKUP_FILE}"; then
    echo "[INFO] Snapshot backup successfully uploaded to AWS S3!"
else
    echo "[ERROR] AWS S3 transfer failed! Check network state and IAM policies."
    exit 2
fi

# Cleanup local files
rm -rf "${BACKUP_DIR}"
echo "[INFO] Backup sequence completed successfully at $(date)."
