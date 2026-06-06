#!/usr/bin/env bash
# Convenience launcher for myPal local stack.
# - Verifies Docker is running
# - Builds + starts everything
# - Tails logs until you ^C

set -euo pipefail

cd "$(dirname "$0")"

if ! command -v docker >/dev/null 2>&1; then
  echo "Docker isn't installed. Get Docker Desktop from https://www.docker.com/products/docker-desktop"
  exit 1
fi

if ! docker info >/dev/null 2>&1; then
  echo "Docker is installed but the daemon isn't running. Open Docker Desktop and wait for it to say 'Engine running', then re-run this script."
  exit 1
fi

if [ ! -f .env ]; then
  echo ".env is missing — that should not happen in this clone. Re-pull the project."
  exit 1
fi

echo "→ Building images and starting containers..."
echo "  Web: http://localhost:3000"
echo "  API: http://localhost:3001/health"
echo "  DB:  postgresql://postgres:password@localhost:5433/mypal"
echo
exec docker compose up --build "$@"
