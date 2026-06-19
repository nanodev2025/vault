#!/usr/bin/env bash
set -euo pipefail

# Déploie les Supabase Edge Functions et configure les secrets à partir de .env
# Usage:
#   SUPABASE_PROJECT_REF=your-ref bash scripts/deploy_supabase_functions.sh

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

if ! command -v supabase >/dev/null 2>&1; then
  echo "supabase CLI introuvable. Installez-le: npm install -g supabase"
  exit 1
fi

PROJECT_REF=${SUPABASE_PROJECT_REF:-}
if [ -z "$PROJECT_REF" ]; then
  echo "Veuillez définir SUPABASE_PROJECT_REF en variable d'environnement. Exemple: export SUPABASE_PROJECT_REF=your-ref"
  exit 1
fi

if [ -f .env ]; then
  echo "Chargement des variables depuis .env"
  set -a
  # shellcheck disable=SC1091
  . .env
  set +a
fi

echo "Déploiement des fonctions Supabase..."
for fn in create-onboarding create-invitation accept-invite; do
  echo "-> deploy $fn"
  supabase functions deploy "$fn" --project-ref "$PROJECT_REF"
done

echo "Configuration des secrets (depuis .env si disponibles)..."
SECRETS=(SUPABASE_SERVICE_ROLE_KEY STRIPE_SECRET_KEY SENDGRID_API_KEY APP_URL SENDGRID_FROM_EMAIL)
for key in "${SECRETS[@]}"; do
  val=${!key:-}
  if [ -n "$val" ]; then
    echo " - set $key"
    supabase secrets set "$key=$val" --project-ref "$PROJECT_REF" || true
  else
    echo " - skip $key (non défini)"
  fi
done

echo "Déploiement terminé. N'oubliez pas d'ajouter les redirect URLs OAuth (ex: $APP_URL/onboarding) dans Supabase Auth settings."

exit 0
