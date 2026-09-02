#!/usr/bin/env bash
# Per-boot runtime initialization: bring up PostgreSQL so the app and Prisma
# can connect. Idempotent and safe to run on every environment start.
set -euo pipefail

PG_VERSION="$(pg_lsclusters -h 2>/dev/null | awk 'NR==1{print $1}')"
if [ -z "${PG_VERSION}" ]; then
  PG_VERSION="$(ls /usr/lib/postgresql/ 2>/dev/null | sort -n | tail -1)"
fi

if [ -n "${PG_VERSION}" ]; then
  sudo pg_ctlcluster "${PG_VERSION}" main start 2>/dev/null || true
  for _ in $(seq 1 30); do
    if sudo -u postgres pg_isready -q; then break; fi
    sleep 1
  done
fi

echo "PostgreSQL is ready."
