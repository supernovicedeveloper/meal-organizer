#!/usr/bin/env bash
# Runs on the Linux server after the release archive has been extracted into APP_DIR.
# Called by GitHub Actions and deploy/deploy-local.ps1. Override with env vars:
#   APP_DIR (default /opt/meal-organizer)
#   APP_USER (default meal)
#   DATA_DIR (default /var/lib/meal-organizer)
#   SERVICE (default meal-organizer)
set -euo pipefail

APP_DIR="${APP_DIR:-/opt/meal-organizer}"
APP_USER="${APP_USER:-meal}"
DATA_DIR="${DATA_DIR:-/var/lib/meal-organizer}"
SERVICE="${SERVICE:-meal-organizer}"

if [[ ! -f "${APP_DIR}/server/index.js" ]]; then
  echo "Release not found in ${APP_DIR}. Upload and extract release.tgz first." >&2
  exit 1
fi

echo "==> Ensuring permissions"
sudo mkdir -p "${DATA_DIR}"
sudo chown -R "${APP_USER}:${APP_USER}" "${APP_DIR}" "${DATA_DIR}"

echo "==> Installing production dependencies"
cd "${APP_DIR}"
sudo -u "${APP_USER}" env npm_config_cache=/tmp/npm-cache npm ci --omit=dev

echo "==> Installing systemd unit"
sudo cp deploy/meal-organizer.service "/etc/systemd/system/${SERVICE}.service"
sudo systemctl daemon-reload
sudo systemctl enable "${SERVICE}"
sudo systemctl restart "${SERVICE}"

echo "==> Health check"
sleep 2
curl -fsS "http://127.0.0.1:3000/api/health"
echo
echo "Deployed. Service: ${SERVICE}"
