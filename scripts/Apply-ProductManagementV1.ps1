[CmdletBinding()]
param(
  [Parameter(Mandatory = $true)]
  [string]$ProjectRoot,
  [switch]$Force
)

$ErrorActionPreference = 'Stop'
$root = (Resolve-Path -LiteralPath $ProjectRoot).Path
$packagePath = Join-Path $root 'package.json'
if (-not (Test-Path -LiteralPath $packagePath -PathType Leaf)) {
  throw "ProjectRoot does not contain package.json: $root"
}

$package = Get-Content -LiteralPath $packagePath -Raw | ConvertFrom-Json
if ($package.name -ne 'admin-panel') {
  throw "Expected the new admin-panel project (package name 'admin-panel'); found '$($package.name)'. No files changed."
}

$required = @(
  'lib/supabase/server.ts',
  'lib/supabase/client.ts',
  'lib/admin/auth.ts',
  'app/globals.css'
)
foreach ($relative in $required) {
  $path = Join-Path $root ($relative -replace '/', [IO.Path]::DirectorySeparatorChar)
  if (-not (Test-Path -LiteralPath $path -PathType Leaf)) {
    throw "Required existing project file is missing: $relative. No files changed."
  }
}

$sourceRoot = Join-Path $PSScriptRoot 'files'
if (-not (Test-Path -LiteralPath $sourceRoot -PathType Container)) {
  throw "Patch files folder not found beside this script: $sourceRoot"
}

$relativeFiles = @(
  'lib/admin/products/queries.ts',
  'app/admin/products/actions.ts',
  'app/admin/products/_components/product-create-form.tsx',
  'app/admin/products/new/page.tsx',
  'app/admin/products/page.tsx',
  'app/login/page.tsx',
  'app/login/login-form.tsx',
  'docs/implementation/product-management-v1.md'
)

$missingSource = @($relativeFiles | Where-Object {
  -not (Test-Path -LiteralPath (Join-Path $sourceRoot ($_ -replace '/', [IO.Path]::DirectorySeparatorChar)) -PathType Leaf)
})
if ($missingSource.Count -gt 0) {
  throw "Patch is incomplete. Missing source files: $($missingSource -join ', '). No files changed."
}

$conflicts = @($relativeFiles | Where-Object {
  Test-Path -LiteralPath (Join-Path $root ($_ -replace '/', [IO.Path]::DirectorySeparatorChar)) -PathType Leaf
})
if ($conflicts.Count -gt 0 -and -not $Force) {
  throw "Target files already exist: $($conflicts -join ', '). Review them first. Re-run with -Force only if you intend to replace them; backups will be created. No files changed."
}

if ($conflicts.Count -gt 0) {
  $stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
  $backupRoot = Join-Path $root "backups/product-management-v1-$stamp"
  foreach ($relative in $conflicts) {
    $target = Join-Path $root ($relative -replace '/', [IO.Path]::DirectorySeparatorChar)
    $backup = Join-Path $backupRoot ($relative -replace '/', [IO.Path]::DirectorySeparatorChar)
    New-Item -ItemType Directory -Force -Path (Split-Path -Parent $backup) | Out-Null
    Copy-Item -LiteralPath $target -Destination $backup
  }
  Write-Host "Existing target files backed up to: $backupRoot" -ForegroundColor Yellow
}

foreach ($relative in $relativeFiles) {
  $source = Join-Path $sourceRoot ($relative -replace '/', [IO.Path]::DirectorySeparatorChar)
  $target = Join-Path $root ($relative -replace '/', [IO.Path]::DirectorySeparatorChar)
  New-Item -ItemType Directory -Force -Path (Split-Path -Parent $target) | Out-Null
  Copy-Item -LiteralPath $source -Destination $target -Force
  Write-Host "Applied: $relative" -ForegroundColor Green
}

Write-Host ''
Write-Host 'Product Management V1 Slice 1 files applied.' -ForegroundColor Green
Write-Host 'No package installation, environment-file access, or database operation was performed.' -ForegroundColor Cyan
Write-Host 'Next: run npm.cmd run build from the project root.' -ForegroundColor Cyan
