#!/usr/bin/env bash
set -euo pipefail

if [ ! -f .env ]; then
  cp local-environment.template .env
  echo "Arquivo .env criado a partir do exemplo. Preencha as credenciais e execute este comando novamente."
  exit 1
fi

pnpm install
pnpm drizzle-kit migrate
pnpm dev
