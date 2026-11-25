#!/usr/bin/env bash
# One-time server setup for Debian/Ubuntu. Run as root:
#   sudo bash deploy/bootstrap-server.sh
# Optional overrides: APP_DIR, DATA_DIR, APP_USER, APP_SERVICE
set -euo pipefail

APP_DIR="${APP_DIR:-/opt/meal-organizer}"
DATA_DIR="${DATA_DIR:-/var/lib/meal-organizer}"
APP_USER="${APP_USER:-meal}"
APP_SERVICE="${APP_SERVICE:-meal-organizer}"

if [[ ${EUID} -ne 0 ]]; then
  echo "Please run as root: sudo bash deploy/bootstrap-server.sh" >&2
  exit 1
fi

if ! command -v node >/dev/null 2>&1; then
  echo "Installing Node.js 22..."
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
else
  echo "Node.js $(node -v) is already installed"
fi

if ! id -u "${APP_USER}" >/dev/null 2>&1; then
  echo "Creating system user ${APP_USER}..."
  useradd --system --home "${APP_DIR}" --shell /usr/sbin/nologin "${APP_USER}"
fi

mkdir -p "${APP_DIR}" "${DATA_DIR}"
chown -R "${APP_USER}:${APP_USER}" "${APP_DIR}" "${DATA_DIR}"

cat <<EOF
Bootstrap complete.

- App directory:  ${APP_DIR}
- Data directory: ${DATA_DIR} (db.json lives here and survives deploys)
- Service user:   ${APP_USER}
- Service name:   ${APP_SERVICE}

Next steps:
1. Deploy the app (GitHub Actions or deploy/deploy-local.ps1).
2. Open the site at http://<server-ip>:3000, or put Nginx in front (deploy/nginx.conf).
3. The SSH deploy user needs passwordless sudo for:
   mkdir, tar, chown, cp, systemctl, npm (via sudo -u ${APP_USER}), env, bash, rm, curl
EOF
