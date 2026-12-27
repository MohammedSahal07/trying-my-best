#!/usr/bin/env bash
# Tests accounts and sync with a real database. Needs Docker and a website built for this test:
#   EXPO_PUBLIC_SUPABASE_URL=http://localhost:54321 EXPO_PUBLIC_SUPABASE_KEY=test-anon-key npm run build:web
#   npm run test:sync                      two devices, privacy, password reset, deleting
#   bash tests/sync/run.sh confirm         accounts that must confirm their email first
set -euo pipefail
cd "$(dirname "$0")"
export JWT_SECRET; JWT_SECRET="$(openssl rand -hex 24)"
[ "${1:-}" = confirm ] && export AUTOCONFIRM=false
trap 'docker compose down -v --timeout 1 >/dev/null 2>&1' EXIT
docker compose up -d --quiet-pull 2>&1 | tail -1
for _ in $(seq 40); do curl -sf http://127.0.0.1:54322/health >/dev/null && break; sleep 0.5; done
psql() { docker compose exec -T db psql -q -v ON_ERROR_STOP=1 -U postgres "$@"; }
psql < ../../supabase/migrations/0001_init.sql
psql < ../../supabase/migrations/0001_init.sql   # must be safe to run twice
psql -c "notify pgrst, 'reload schema'"
node "${1:-sync}.mjs"
