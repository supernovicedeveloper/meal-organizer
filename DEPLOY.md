# Deployment (Linux server)

The app deploys as **one Node service** that serves both the built frontend (`dist/`)
and the API (`/api`) on port **3000**. Data lives outside the release directory, so
redeploys never overwrite recipes, plans or the shopping list.

```
GitHub push to main
        │
        ▼
GitHub Actions: npm ci → lint → build → release.tgz (dist, server, deploy)
        │  scp
        ▼
Linux server: extract to /opt/meal-organizer → npm ci --omit=dev
              → systemd unit → restart → health check
Data: /var/lib/meal-organizer/db.json  (persistent)
```

## 1. One-time server setup (Debian/Ubuntu)

Upload `deploy/bootstrap-server.sh` to the server (or clone the repo there) and run:

```bash
sudo bash deploy/bootstrap-server.sh
```

It installs Node.js 22, creates the `meal` system user, and prepares:

- `/opt/meal-organizer` — application directory
- `/var/lib/meal-organizer` — database directory (persistent)
- service name: `meal-organizer`

Optional: allow the deploy SSH user to run the activation steps without a password
(`/etc/sudoers.d/meal-organizer`):

```
deploy ALL=(ALL) NOPASSWD: /usr/bin/mkdir, /usr/bin/tar, /usr/bin/chown, /usr/bin/cp, /usr/bin/systemctl, /usr/bin/env, /usr/bin/bash, /usr/bin/rm, /usr/bin/curl, /usr/bin/npm
```

(Adjust `deploy` to your SSH user. Simpler alternative: `deploy ALL=(ALL) NOPASSWD: ALL`.)

## 2. Automatic deploys with GitHub Actions

This folder is not a git repository yet. To enable CI/CD:

```bash
git init
git add .
git commit -m "Meal Organizer"
git branch -M main
git remote add origin git@github.com:<you>/meal-organizer.git
git push -u origin main
```

Then add these **repository secrets** (Settings → Secrets and variables → Actions):

| Secret     | Example                     | Notes                          |
| ---------- | --------------------------- | ------------------------------ |
| `SSH_HOST` | `203.0.113.10`              | Server IP or hostname          |
| `SSH_USER` | `deploy`                    | SSH account with sudo          |
| `SSH_KEY`  | `-----BEGIN OPENSSH...`     | Private key (no passphrase)    |
| `SSH_PORT` | `22`                        | Optional, defaults to 22       |
| `APP_DIR`  | `/opt/meal-organizer`       | Optional, defaults to this     |

Every push to `main`/`master` (or manual **Run workflow**) will:

1. `npm ci`, `npm run lint`, `npm run build`
2. Package `dist`, `server`, `deploy` and lockfiles (explicitly excludes `server/data`)
3. Upload to `/tmp/release.tgz`
4. Extract to `$APP_DIR`, run `npm ci --omit=dev` as `meal`
5. Install/refresh the systemd unit, restart, and call `/api/health`

## 3. Deploy directly from Windows (no CI)

Requires OpenSSH + tar (included in Windows 10/11), and the same sudo rights.

```powershell
powershell -ExecutionPolicy Bypass -File deploy/deploy-local.ps1 `
  -ServerHost 203.0.113.10 `
  -User deploy `
  -IdentityFile C:\Users\Rossi\.ssh\id_ed25519 `
  -AppDir /opt/meal-organizer
```

It performs the same build → package → `scp` → extract → activate flow.

## 4. HTTPS with Nginx (optional)

`deploy/nginx.conf` proxies `:80` → `127.0.0.1:3000`:

```bash
sudo cp deploy/nginx.conf /etc/nginx/sites-available/meal-organizer
sudo nano /etc/nginx/sites-available/meal-organizer   # set server_name
sudo ln -s /etc/nginx/sites-available/meal-organizer /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d meal.example.com
```

Firewall: expose only 80/443 publicly and keep 3000 internal:

```bash
sudo ufw allow 80,443/tcp
sudo ufw deny 3000/tcp
```

## 5. Operations

```bash
sudo systemctl status meal-organizer
sudo systemctl restart meal-organizer
sudo journalctl -u meal-organizer -f
curl http://127.0.0.1:3000/api/health
```

Database backup / restore:

```bash
sudo cp /var/lib/meal-organizer/db.json ~/meal-organizer-$(date +%F).json
sudo systemctl stop meal-organizer
sudo cp ~/meal-organizer-YYYY-MM-DD.json /var/lib/meal-organizer/db.json
sudo systemctl start meal-organizer
```

## Environment variables

| Variable  | Default                  | Purpose                                  |
| --------- | ------------------------ | ---------------------------------------- |
| `PORT`    | `3001`                   | HTTP port (systemd sets `3000`)          |
| `DB_FILE` | `server/data/db.json`    | JSON database path (systemd sets `/var/lib/meal-organizer/db.json`) |
| `NODE_ENV`| —                        | Set to `production` by the unit          |

Local production check: `npm run build && npm start` (serves UI + API on `:3001`).

## Security note

There is no authentication yet. Anyone who can reach the site can change data.
Before exposing it to the internet, put it behind HTTPS (Nginx + certbot) and add
authentication (the planned Google sign-in) or IP restrictions.
