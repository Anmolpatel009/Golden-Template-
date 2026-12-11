[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$ProjectRoot = (Resolve-Path $ProjectRoot).Path
$ReportDir = Join-Path $ProjectRoot 'docs\audits'
$ReportPath = Join-Path $ReportDir 'admin-foundation-audit.md'

function Get-RelativePathSafe([string]$Path) {
    return $Path.Substring($ProjectRoot.Length).TrimStart('\','/')
}

function Add-Section([System.Collections.Generic.List[string]]$Lines, [string]$Title) {
    $Lines.Add('')
    $Lines.Add("## $Title")
    $Lines.Add('')
}

$lines = [System.Collections.Generic.List[string]]::new()
$lines.Add('# Global Admin Panel — Foundation Audit')
$lines.Add('')
$lines.Add("- Generated: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')")
$lines.Add("- Project root: ``$ProjectRoot``")
$lines.Add('- Mode: read-only inspection; no source files or database objects changed.')
$lines.Add('- Environment files: names only; contents and variable values are not read.')

# Project metadata and package manifest
Add-Section $lines 'Project metadata'
$packagePath = Join-Path $ProjectRoot 'package.json'
if (Test-Path $packagePath) {
    try {
        $pkg = Get-Content -LiteralPath $packagePath -Raw | ConvertFrom-Json
        $lines.Add("- Package name: ``$($pkg.name)``")
        $lines.Add("- Package version: ``$($pkg.version)``")
        $lines.Add('- Package manager lockfiles:')
        foreach ($lock in @('package-lock.json','pnpm-lock.yaml','yarn.lock','bun.lockb','bun.lock')) {
            if (Test-Path (Join-Path $ProjectRoot $lock)) { $lines.Add("  - ``$lock``") }
        }
        $lines.Add('')
        $lines.Add('### Dependencies')
        foreach ($group in @('dependencies','devDependencies')) {
            $lines.Add("**$group**")
            $deps = $pkg.$group
            if ($deps) {
                foreach ($prop in ($deps.PSObject.Properties | Sort-Object Name)) {
                    $lines.Add("- ``$($prop.Name)``: ``$($prop.Value)``")
                }
            } else { $lines.Add('- (none)') }
        }
        $lines.Add('')
        $lines.Add('### Scripts')
        if ($pkg.scripts) {
            foreach ($prop in ($pkg.scripts.PSObject.Properties | Sort-Object Name)) {
                $safeValue = [string]$prop.Value
                $lines.Add("- ``$($prop.Name)``: ``$safeValue``")
            }
        } else { $lines.Add('- (none)') }
    } catch {
        $lines.Add('- ERROR: package.json could not be parsed.')
    }
} else { $lines.Add('- package.json not found.') }

# Toolchain and installed package presence
Add-Section $lines 'Toolchain and installed packages'
foreach ($item in @(
    @{Label='node'; Command='node'},
    @{Label='npm'; Command='npm.cmd'},
    @{Label='git'; Command='git'}
)) {
    $cmd = Get-Command $item.Command -ErrorAction SilentlyContinue
    if ($cmd) { $lines.Add("- $($item.Label): available") } else { $lines.Add("- $($item.Label): not found on PATH") }
}
$moduleChecks = @(
    'next','react','react-dom','typescript','tailwindcss',
    '@supabase/ssr','@supabase/supabase-js','lucide-react',
    'zod','react-hook-form','@dnd-kit/core','@dnd-kit/sortable'
)
foreach ($module in $moduleChecks) {
    $modulePath = Join-Path $ProjectRoot (Join-Path 'node_modules' ($module -replace '/', '\'))
    $lines.Add("- ``$module`` installed: $(if (Test-Path $modulePath) {'yes'} else {'no'})")
}

# Environment file names only
Add-Section $lines 'Environment file presence (names only)'
$envFiles = @(Get-ChildItem -LiteralPath $ProjectRoot -Force -File -ErrorAction SilentlyContinue | Where-Object { $_.Name -match '^\.env($|\.)' } | Select-Object -ExpandProperty Name)
if ($envFiles.Count -gt 0) {
    foreach ($name in $envFiles) { $lines.Add("- ``$name``") }
} else { $lines.Add('- No root-level .env files found.') }
$lines.Add('- Environment contents and variable values were not read.')

# File inventory (exclude generated/dependency folders)
$exclude = @('node_modules','.next','.git','.turbo','out','build','coverage')
$allFiles = @(Get-ChildItem -LiteralPath $ProjectRoot -Recurse -File -Force -ErrorAction SilentlyContinue | Where-Object {
    $rel = Get-RelativePathSafe $_.FullName
    $parts = $rel -split '[\\/]'
    -not ($parts | Where-Object { $exclude -contains $_ })
})
Add-Section $lines 'Source inventory'
$sourceFiles = @($allFiles | Where-Object { $_.Extension -in @('.ts','.tsx','.js','.jsx','.css','.sql') })
$lines.Add("- Tracked-by-audit source/config files: $($allFiles.Count)")
$lines.Add("- TypeScript/JavaScript/CSS/SQL files: $($sourceFiles.Count)")
$lines.Add('')
$lines.Add('### Top-level and relevant directories')
foreach ($dir in @('app','src','components','lib','hooks','types','utils','supabase','scripts','docs')) {
    $path = Join-Path $ProjectRoot $dir
    $lines.Add("- ``$dir``: $(if (Test-Path $path) {'present'} else {'not present'})")
}
$lines.Add('')
$lines.Add('### App routes and layouts')
$routeFiles = @($allFiles | Where-Object {
    $_.FullName -match '[\\/]app[\\/]' -and $_.Name -match '^(page|layout|route|loading|error|not-found|default)\.(tsx|ts|jsx|js)$'
} | Sort-Object FullName)
if ($routeFiles.Count -gt 0) {
    foreach ($f in $routeFiles) { $lines.Add("- ``$(Get-RelativePathSafe $f.FullName)``") }
} else { $lines.Add('- No App Router route/layout files found.') }

# Supabase/auth usage and boundary files
Add-Section $lines 'Supabase and authentication footprint'
$importantNames = @('proxy.ts','middleware.ts','auth.ts','server.ts','client.ts')
$importantFiles = @($allFiles | Where-Object {
    $_.Name -in $importantNames -or $_.FullName -match '[\\/]supabase[\\/]migrations[\\/]'
} | Sort-Object FullName)
if ($importantFiles.Count -gt 0) {
    foreach ($f in $importantFiles) { $lines.Add("- ``$(Get-RelativePathSafe $f.FullName)``") }
} else { $lines.Add('- No conventional Supabase/auth/proxy files or local migrations found.') }
$searchRoots = @('app','src','components','lib','hooks') | ForEach-Object { Join-Path $ProjectRoot $_ } | Where-Object { Test-Path $_ }
$patternFiles = @()
if ($searchRoots.Count -gt 0) {
    $patternFiles = @(Get-ChildItem -Path $searchRoots -Recurse -File -Include *.ts,*.tsx,*.js,*.jsx -ErrorAction SilentlyContinue | Select-String -Pattern 'createServerClient|createBrowserClient|createClient\(|supabase\.auth|\.rpc\(' -List | Select-Object -ExpandProperty Path -Unique)
}
$lines.Add('')
$lines.Add('### Files containing Supabase/auth client patterns')
if ($patternFiles.Count -gt 0) {
    foreach ($f in $patternFiles) { $lines.Add("- ``$(Get-RelativePathSafe $f)``") }
} else { $lines.Add('- No matching Supabase/auth patterns found in application source.') }

# Git snapshot, without touching repository state
Add-Section $lines 'Git status'
if (Test-Path (Join-Path $ProjectRoot '.git')) {
    $git = Get-Command git -ErrorAction SilentlyContinue
    if ($git) {
        Push-Location $ProjectRoot
        try {
            $status = & git status --short --branch 2>&1
            foreach ($line in $status) { $lines.Add("- ``$line``") }
        } finally { Pop-Location }
    } else { $lines.Add('- .git exists, but git is unavailable on PATH.') }
} else { $lines.Add('- No .git directory found.') }

# Key framework/config source excerpts; never read env files
Add-Section $lines 'Key scaffold files'
$keyFiles = @('app\layout.tsx','app\page.tsx','app\globals.css','next.config.ts','tsconfig.json','eslint.config.mjs','postcss.config.mjs','README.md')
foreach ($relative in $keyFiles) {
    $path = Join-Path $ProjectRoot $relative
    if (Test-Path $path) {
        $lines.Add("### ``$relative``")
        $lines.Add('```')
        $content = @(Get-Content -LiteralPath $path -TotalCount 100)
        foreach ($line in $content) { $lines.Add([string]$line) }
        if ((Get-Content -LiteralPath $path | Measure-Object -Line).Lines -gt 100) { $lines.Add('... [truncated after 100 lines]') }
        $lines.Add('```')
        $lines.Add('')
    }
}

# Next docs availability, no file content dump
Add-Section $lines 'Installed Next.js documentation availability'
$nextDocs = Join-Path $ProjectRoot 'node_modules\next\dist\docs'
if (Test-Path $nextDocs) {
    $lines.Add("- Installed documentation found: ``$nextDocs``")
    foreach ($doc in @(
        '01-app\01-getting-started\03-layouts-and-pages.mdx',
        '01-app\01-getting-started\06-server-and-client-components.mdx',
        '01-app\01-getting-started\07-fetching-data.mdx',
        '01-app\01-getting-started\08-updating-data.mdx',
        '01-app\guides\authentication.mdx',
        '01-app\guides\data-security.mdx',
        '01-app\api-reference\file-conventions\proxy.mdx'
    )) {
        $p = Join-Path $nextDocs $doc
        if (Test-Path $p) { $lines.Add("- Available: ``$doc``") }
    }
} else { $lines.Add('- Installed Next.js docs directory not found.') }

Add-Section $lines 'Audit boundaries'
$lines.Add('- This audit does not connect to Supabase.')
$lines.Add('- This audit does not read environment variable values.')
$lines.Add('- This audit does not install dependencies or modify application source.')
$lines.Add('- The report is a snapshot of the local project at generation time.')

New-Item -ItemType Directory -Path $ReportDir -Force | Out-Null
$lines | Set-Content -LiteralPath $ReportPath -Encoding UTF8
Write-Host ''
Write-Host 'Global Admin foundation audit complete.' -ForegroundColor Green
Write-Host "Project: $ProjectRoot"
Write-Host "Report:  $ReportPath" -ForegroundColor Cyan
Write-Host "Source files inspected: $($allFiles.Count)"
Write-Host 'No source files or environment values were changed or reported.'
