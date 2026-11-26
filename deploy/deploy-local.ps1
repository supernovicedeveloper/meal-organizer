# Builds the app locally, uploads a release archive, then activates it on the Linux server.
# Requires OpenSSH client + tar on Windows (both ship with Windows 10/11).
#
# Example:
#   powershell -ExecutionPolicy Bypass -File deploy/deploy-local.ps1 `
#     -ServerHost 203.0.113.10 -User deploy `
#     -IdentityFile C:\Users\Rossi\.ssh\id_ed25519 `
#     -AppDir /opt/meal-organizer

param(
  [Parameter(Mandatory = $true)][string]$ServerHost,
  [Parameter(Mandatory = $true)][string]$User,
  [string]$Port = "22",
  [string]$IdentityFile = "$HOME\.ssh\id_ed25519",
  [string]$AppDir = "/opt/meal-organizer",
  [string]$ServiceName = "meal-organizer",
  [string]$AppUser = "meal",
  [string]$DataDir = "/var/lib/meal-organizer"
)

$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$Archive = Join-Path $ProjectRoot "release.tgz"
$Target = "$User@$ServerHost"

Write-Host "==> Building in $ProjectRoot"
Push-Location $ProjectRoot
try {
  npm ci
  if ($LASTEXITCODE -ne 0) { throw "npm ci failed" }
  npm run build
  if ($LASTEXITCODE -ne 0) { throw "npm run build failed" }

  Write-Host "==> Packaging release"
  if (Test-Path $Archive) { Remove-Item $Archive -Force }
  tar -czf $Archive --exclude "server/data" dist server package.json package-lock.json deploy
  if ($LASTEXITCODE -ne 0) { throw "tar failed" }

  Write-Host "==> Uploading to ${Target}:/tmp/release.tgz"
  scp -P $Port -i $IdentityFile $Archive "${Target}:/tmp/release.tgz"
  if ($LASTEXITCODE -ne 0) { throw "scp failed" }

  Write-Host "==> Activating release on the server"
  $remote = "sudo mkdir -p '$AppDir' && sudo tar -xzf /tmp/release.tgz -C '$AppDir' --overwrite && sudo env APP_DIR='$AppDir' SERVICE='$ServiceName' APP_USER='$AppUser' DATA_DIR='$DataDir' bash '$AppDir/deploy/activate-release.sh' && rm -f /tmp/release.tgz"
  ssh -p $Port -i $IdentityFile $Target $remote
  if ($LASTEXITCODE -ne 0) { throw "Remote activation failed" }

  Write-Host "==> Deployed successfully"
}
finally {
  Pop-Location
  if (Test-Path $Archive) { Remove-Item $Archive -Force }
}
