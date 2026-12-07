#!/usr/bin/env bash
# Chạy migration + seed + test RLS trên một Postgres cục bộ TRỐNG (không phải Supabase).
# Dùng: PGURL=postgres://postgres@localhost:5432/postgres bash supabase/tests/run-local.sh
set -euo pipefail
cd "$(dirname "$0")/.."
: "${PGURL:?Đặt PGURL tới một database trống}"
psql "$PGURL" -v ON_ERROR_STOP=1 -q -f tests/supabase-stub.sql
for f in migrations/*.sql; do echo "→ $f"; psql "$PGURL" -v ON_ERROR_STOP=1 -q -f "$f"; done
echo "→ seed.sql"; psql "$PGURL" -v ON_ERROR_STOP=1 -q -f seed.sql
echo "→ tests/rls.test.sql"; psql "$PGURL" -v ON_ERROR_STOP=1 -q -f tests/rls.test.sql
