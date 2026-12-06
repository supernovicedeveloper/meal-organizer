#!/usr/bin/env bash
# Starts the pm2 app for this checkout, or reloads it when it already exists.
# Called by .github/workflows/deploy.yml (and the rollback step).
#   APP_NAME  (default meal-organizer)
#   APP_PORT  (default 3000)
#   APP_ENTRY (default server/index.js)
set -euo pipefail

APP_NAME="${APP_NAME:-meal-organizer}"
APP_PORT="${APP_PORT:-3000}"
APP_ENTRY="${APP_ENTRY:-server/index.js}"

command -v pm2 >/dev/null || { echo "::error::pm2 is not installed (npm install -g pm2)"; exit 1; }

# The GitHub Actions runner kills every process that inherited RUNNER_TRACKING_ID once the
# job ends, and the app is a child of the pm2 daemon. Drop the variable, and restart the
# daemon if an earlier run leaked it into it - otherwise the deploy "succeeds" and the
# process is gone moments later.
unset RUNNER_TRACKING_ID
pid_file="${PM2_HOME:-$HOME/.pm2}/pm2.pid"
if [[ -f "$pid_file" ]] && tr '\0' '\n' < "/proc/$(cat "$pid_file")/environ" 2>/dev/null | grep -q '^RUNNER_TRACKING_ID='; then
  echo "pm2 daemon inherited RUNNER_TRACKING_ID - restarting it so the app survives the job"
  pm2 kill
fi

export PORT="$APP_PORT"

if pm2 describe "$APP_NAME" >/dev/null 2>&1; then
  pm2 reload "$APP_NAME" --update-env
else
  echo "pm2 process $APP_NAME does not exist - starting it"
  pm2 start "$APP_ENTRY" --name "$APP_NAME" --update-env
fi

pm2 save
