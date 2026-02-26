#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TMP_SQL="$ROOT_DIR/.tmp/prototype-seed.sql"
TMP_SQL_CLEAN="$ROOT_DIR/.tmp/prototype-seed.clean.sql"
mkdir -p "$ROOT_DIR/.tmp"

cd "$ROOT_DIR"

echo "[1/3] Exporting production D1 (testament-db) ..."
npx wrangler d1 export testament-db --config wrangler.toml --remote --output "$TMP_SQL"

echo "[2/3] Sanitizing export (remove D1 internal migration table statements) ..."
awk '
BEGIN { skip=0 }
{
  if ($0 ~ /CREATE TABLE.*d1_migrations/) { skip=1; next }
  if (skip == 1) { if ($0 ~ /;/) { skip=0 }; next }
  if ($0 ~ /INSERT INTO d1_migrations/) { next }
  print
}
' "$TMP_SQL" > "$TMP_SQL_CLEAN"

echo "[3/3] Importing prod snapshot into prototype D1 ..."
npx wrangler d1 execute arkived-prototype-db --config wrangler.toml --env prototype --remote --file "$TMP_SQL_CLEAN"

echo "Prototype database synced from production snapshot."
