[CmdletBinding()]
param(
    [string]$ProjectRoot = (Join-Path $HOME 'Desktop\Global Admin'),
    [int]$MaxSourceLines = 420
)

$ErrorActionPreference = 'Stop'
$ProjectRoot = [System.IO.Path]::GetFullPath($ProjectRoot)
$workingRoot = Join-Path $ProjectRoot 'admin-panel'
$reportDir = Join-Path $workingRoot 'docs\audits'
$reportPath = Join-Path $reportDir 'product-management-readiness.md'

if (-not (Test-Path -LiteralPath $workingRoot -PathType Container)) {
    throw "New admin workspace not found: $workingRoot"
}

# Resolve the old admin from the actual project layout. Supported locations:
#   Global Admin\reference-reuse\
#   Global Admin\reference\reuse\
#   Global Admin\reference\reuse\admin-panel\
# Search only these reference areas; never scan the new admin's node_modules.
$referenceSearchRoots = @(
    (Join-Path $ProjectRoot 'reference-reuse'),
    (Join-Path $ProjectRoot 'reference\reuse'),
    (Join-Path $ProjectRoot 'reference')
) | Where-Object { Test-Path -LiteralPath $_ -PathType Container }

if ($referenceSearchRoots.Count -eq 0) {
    throw "No reference directory found. Expected reference-reuse or reference\\reuse under: $ProjectRoot"
}

$packageFiles = New-Object System.Collections.Generic.List[System.IO.FileInfo]
foreach ($searchRoot in $referenceSearchRoots) {
    # Manual traversal prunes generated folders and does not enter admin-panel.
    $stack = New-Object System.Collections.Stack
    $stack.Push((Get-Item -LiteralPath $searchRoot))
    while ($stack.Count -gt 0) {
        $current = $stack.Pop()
        if ($current.FullName -eq $workingRoot) { continue }
        foreach ($child in @(Get-ChildItem -LiteralPath $current.FullName -Force -ErrorAction SilentlyContinue)) {
            if ($child.PSIsContainer) {
                if ($child.Name -notin @('node_modules', '.next', '.git', 'dist', 'build', 'coverage', '.turbo', '.vercel', '.temp')) {
                    $stack.Push($child)
                }
            } elseif ($child.Name -eq 'package.json') {
                $packageFiles.Add([System.IO.FileInfo]$child)
            }
        }
    }
}

$referenceCandidates = New-Object System.Collections.Generic.List[object]
foreach ($packageFile in $packageFiles) {
    try {
        $candidatePackage = Get-Content -LiteralPath $packageFile.FullName -Raw | ConvertFrom-Json
        $hasExpectedStack = $candidatePackage.dependencies -and
            $candidatePackage.dependencies.next -and
            $candidatePackage.dependencies.'@supabase/ssr'
        if ($candidatePackage.name -eq 'prakriti-maitri-admin' -or $hasExpectedStack) {
            $referenceCandidates.Add([pscustomobject]@{
                Root = $packageFile.Directory.FullName
                PackageName = $candidatePackage.name
                PackagePath = $packageFile.FullName
            })
        }
    } catch { }
}

# Prefer the exact project name; use stack signature only as a fallback.
$exactCandidates = @($referenceCandidates | Where-Object { $_.PackageName -eq 'prakriti-maitri-admin' })
if ($exactCandidates.Count -eq 1) {
    $referenceRoot = $exactCandidates[0].Root
} elseif ($exactCandidates.Count -gt 1) {
    $candidatePaths = ($exactCandidates | ForEach-Object { $_.Root }) -join [Environment]::NewLine
    throw "Multiple exact reference admin projects found. Resolve the duplicate locations:`n$candidatePaths"
} elseif ($referenceCandidates.Count -eq 1) {
    $referenceRoot = $referenceCandidates[0].Root
} elseif ($referenceCandidates.Count -gt 1) {
    $candidatePaths = ($referenceCandidates | ForEach-Object { $_.Root }) -join [Environment]::NewLine
    throw "Multiple possible reference admin projects found. Resolve the locations:`n$candidatePaths"
} else {
    $foundPackages = if ($packageFiles.Count -gt 0) { ($packageFiles | ForEach-Object { $_.FullName }) -join [Environment]::NewLine } else { 'No package.json files found in the supported reference locations.' }
    throw "Could not identify the old admin project under $ProjectRoot. package.json candidates:`n$foundPackages"
}

New-Item -ItemType Directory -Path $reportDir -Force | Out-Null
$report = New-Object System.Collections.Generic.List[string]

function Add-Line([string]$Value = '') { [void]$script:report.Add($Value) }
function Get-RelativePath([string]$Base, [string]$Path) {
    $baseFull = [System.IO.Path]::GetFullPath($Base).TrimEnd('\') + '\'
    $pathFull = [System.IO.Path]::GetFullPath($Path)
    if ($pathFull.StartsWith($baseFull, [System.StringComparison]::OrdinalIgnoreCase)) {
        return $pathFull.Substring($baseFull.Length).Replace('\', '/')
    }
    return $pathFull
}
function Get-ProjectFiles([string]$Root, [string[]]$Extensions = @('.ts','.tsx','.js','.jsx','.sql','.json','.md','.css','.mjs')) {
    if (-not (Test-Path -LiteralPath $Root -PathType Container)) { return @() }
    # Traverse manually so generated directories are pruned before their contents are enumerated.
    $skipDirectoryNames = @('node_modules', '.next', '.git', 'dist', 'build', 'coverage', '.turbo', '.vercel', '.temp', 'out', 'logs')
    $found = New-Object System.Collections.Generic.List[System.IO.FileInfo]
    $stack = New-Object System.Collections.Stack
    $stack.Push((Get-Item -LiteralPath $Root))
    while ($stack.Count -gt 0) {
        $current = $stack.Pop()
        $children = @(Get-ChildItem -LiteralPath $current.FullName -Force -ErrorAction SilentlyContinue)
        foreach ($child in $children) {
            if ($child.PSIsContainer) {
                if ($child.Name -notin $skipDirectoryNames) { $stack.Push($child) }
            } elseif ($child.Extension.ToLowerInvariant() -in $Extensions -and $child.Name -notmatch '^\.env') {
                $found.Add([System.IO.FileInfo]$child)
            }
        }
    }
    return $found.ToArray()
}
function Add-FileInventory([string]$Label, [string]$Root, [string[]]$Patterns) {
    Add-Line "## $Label"
    if (-not (Test-Path -LiteralPath $Root)) { Add-Line '- Directory not found.'; Add-Line; return }
    $files = Get-ProjectFiles $Root
    $matches = @($files | Where-Object {
        $rel = Get-RelativePath $Root $_.FullName
        $matched = $false
        foreach ($pattern in $Patterns) {
            if ($rel -match $pattern) { $matched = $true; break }
        }
        $matched
    } | Sort-Object FullName)
    if ($matches.Count -eq 0) { Add-Line '- No matching source files found.' }
    else {
        Add-Line "- Matching files: $($matches.Count)"
        foreach ($file in $matches) {
            $lineCount = (Get-Content -LiteralPath $file.FullName | Measure-Object -Line).Lines
            Add-Line ('- `' + (Get-RelativePath $Root $file.FullName) + '` (' + $file.Length + ' bytes; ' + $lineCount + ' lines)')
        }
    }
    Add-Line
}
function Add-SourceFile([string]$Label, [string]$Root, [string]$RelativePath) {
    $fullPath = Join-Path $Root ($RelativePath.Replace('/', '\'))
    if (-not (Test-Path -LiteralPath $fullPath -PathType Leaf)) { return }
    $lines = @(Get-Content -LiteralPath $fullPath)
    Add-Line ('### `' + $RelativePath + '`')
    Add-Line "- Lines: $($lines.Count) | Bytes: $((Get-Item -LiteralPath $fullPath).Length)"
    Add-Line '```'
    $take = [Math]::Min($lines.Count, $script:MaxSourceLines)
    for ($i = 0; $i -lt $take; $i++) {
        $line = $lines[$i]
        # Redact obvious inline credentials if a secret was accidentally hard-coded in source.
        if ($line -match '(?i)(service.role|secret|password|access.token|api.key)\s*[:=]\s*["''][^"'']{8,}["'']') {
            $line = $line -replace '(?i)(service.role|secret|password|access.token|api.key)(\s*[:=]\s*)["''][^"'']{8,}["'']', '$1$2"[REDACTED]"'
        }
        Add-Line ("{0,4}: {1}" -f ($i + 1), $line)
    }
    if ($lines.Count -gt $take) { Add-Line "... TRUNCATED after $take lines; file has $($lines.Count) total lines." }
    Add-Line '```'
    Add-Line
}

Add-Line '# Product Management — Implementation Readiness Audit'
Add-Line
Add-Line ("Generated: {0}" -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'))
Add-Line
Add-Line '## Safety and scope'
Add-Line '- Read-only source inspection of the new workspace and old reference project.'
Add-Line '- Does not read any `.env*` file or print environment variable values.'
Add-Line '- Does not connect to Supabase, run SQL, install packages, or modify application source.'
Add-Line '- Writes this report only under the new workspace `docs/audits/` directory.'
Add-Line

Add-Line '## 1. Workspace and repository state'
foreach ($entry in @(@{Name='NEW WORKSPACE';Root=$workingRoot}, @{Name='REFERENCE PROJECT';Root=$referenceRoot})) {
    Add-Line ("### {0}" -f $entry.Name)
    Add-Line ('- Path: `' + $entry.Root + '`')
    $gitDir = Join-Path $entry.Root '.git'
    Add-Line ('- `.git` directory present: ' + (Test-Path -LiteralPath $gitDir))
    $packagePath = Join-Path $entry.Root 'package.json'
    if (Test-Path -LiteralPath $packagePath) {
        try {
            $package = Get-Content -LiteralPath $packagePath -Raw | ConvertFrom-Json
            Add-Line ('- Package: `' + $package.name + '` version `' + $package.version + '`')
            foreach ($depName in @('next','react','react-dom','@supabase/ssr','@supabase/supabase-js','xlsx','exceljs','papaparse','zod')) {
                $version = $null
                if ($package.dependencies) { $version = $package.dependencies.$depName }
                if (-not $version -and $package.devDependencies) { $version = $package.devDependencies.$depName }
                if ($version) { Add-Line ('- Dependency `' + $depName + '`: `' + $version + '`') }
            }
        } catch { Add-Line "- Could not parse package.json: $($_.Exception.Message)" }
    } else { Add-Line '- package.json not found.' }
    $lockPath = Join-Path $entry.Root 'package-lock.json'
    Add-Line ("- package-lock.json present: {0}" -f (Test-Path -LiteralPath $lockPath))
    $sourceCount = (Get-ProjectFiles $entry.Root).Count
    Add-Line ("- Source/config/document files scanned (excluding generated folders and env files): {0}" -f $sourceCount)
    Add-Line
}

Add-Line '## 2. New workspace feature implementation check'
$newFiles = Get-ProjectFiles $workingRoot
$featureFiles = @($newFiles | Where-Object {
    (Get-RelativePath $workingRoot $_.FullName) -match '(?i)(product|catalog|categor|inventor|media|supabase|auth|migration|schema|seed)'
})
if ($featureFiles.Count -eq 0) { Add-Line '- No product/catalogue implementation source files found in the new workspace.' }
else {
    foreach ($file in $featureFiles) { Add-Line ('- `' + (Get-RelativePath $workingRoot $file.FullName) + '` (' + $file.Length + ' bytes)') }
}
Add-Line

$patterns = @(
    '(?i)(^|/)app/admin/products/',
    '(?i)(^|/)components/products/',
    '(?i)(^|/)components/product-ordering/',
    '(?i)(^|/)components/categories/',
    '(?i)(^|/)components/media/',
    '(?i)(^|/)components/catalog-import/',
    '(?i)(^|/)lib/admin/(products|product-ordering|categories|catalog-import|inventory)/',
    '(?i)(^|/)app/admin/catalog-import/',
    '(?i)(^|/)app/api/admin/catalog-import/',
    '(?i)(^|/)lib/(supabase|utils)/',
    '(?i)(^|/)app/api/admin/products/',
    '(?i)(^|/)supabase/.*\.sql$'
)
Add-FileInventory '3. Reference implementation inventory' $referenceRoot $patterns

Add-Line '## 4. Product/catalogue source excerpts from reference'
Add-Line 'These files are included for implementation review. Missing files are omitted and noted in the inventory above.'
Add-Line
$sourcePaths = @(
    'app/admin/products/page.tsx',
    'app/admin/products/[id]/page.tsx',
    'app/admin/products/new/page.tsx',
    'app/admin/products/ordering/page.tsx',
    'app/admin/products/layout.tsx',
    'app/admin/products/@modal/(.)new/page.tsx',
    'app/admin/products/@modal/(.)[id]/page.tsx',
    'components/products/ProductForm.tsx',
    'components/products/ProductEditForm.tsx',
    'components/products/ProductImageManager.tsx',
    'components/products/ProductImageUploader.tsx',
    'components/products/ProductSearchInput.tsx',
    'components/products/ProductCatalogFilters.tsx',
    'components/products/ProductRemovalAction.tsx',
    'components/product-ordering/ProductOrderingManager.tsx',
    'components/categories/CategoryForm.tsx',
    'components/categories/CategoryEditForm.tsx',
    'components/categories/subcategories/SubcategoryForm.tsx',
    'components/categories/subcategories/SubcategoryEditForm.tsx',
    'components/media/MediaUploader.tsx',
    'components/catalog-import/CatalogImportClient.tsx',
    'components/catalog-import/RemoveCatalogButton.tsx',
    'app/admin/catalog-import/page.tsx',
    'app/api/admin/catalog-import/route.ts',
    'lib/admin/catalog-import/types.ts',
    'lib/admin/catalog-import/validation.ts',
    'lib/admin/catalog-import/image-rehosting.ts',
    'components/inventory/InventoryAdjustmentForm.tsx',
    'lib/admin/inventory/queries.ts',
    'lib/admin/products/queries.ts',
    'lib/admin/product-ordering/queries.ts',
    'lib/admin/categories/queries.ts',
    'lib/admin/auth.ts',
    'lib/supabase/server.ts',
    'lib/supabase/client.ts',
    'lib/utils/prepare-image-for-upload.ts'
)
foreach ($path in $sourcePaths) { Add-SourceFile 'Reference source' $referenceRoot $path }

Add-Line '## 5. Reference SQL inventory and schema evidence'
$sqlFiles = @(Get-ProjectFiles $referenceRoot @('.sql') | Sort-Object FullName)
if ($sqlFiles.Count -eq 0) { Add-Line '- No SQL files found in reference project.' }
else {
    foreach ($file in $sqlFiles) {
        Add-Line ('- `' + (Get-RelativePath $referenceRoot $file.FullName) + '` (' + $file.Length + ' bytes)')
        Add-Line '```sql'
        $sqlLines = @(Get-Content -LiteralPath $file.FullName)
        $take = [Math]::Min($sqlLines.Count, 260)
        for ($i = 0; $i -lt $take; $i++) { Add-Line ("{0,4}: {1}" -f ($i + 1), $sqlLines[$i]) }
        if ($sqlLines.Count -gt $take) { Add-Line "... TRUNCATED after $take lines; file has $($sqlLines.Count) total lines." }
        Add-Line '```'
        Add-Line
    }
}

Add-Line '## 6. Importer candidates in reference'
$importerFiles = @($newFiles | Where-Object { (Get-RelativePath $workingRoot $_.FullName) -match '(?i)catalog-import|catalogue-import|catalog-import' })
$refImporterFiles = @(Get-ProjectFiles $referenceRoot | Where-Object { (Get-RelativePath $referenceRoot $_.FullName) -match '(?i)catalog-import|catalogue-import' })
if ($refImporterFiles.Count -eq 0) { Add-Line '- No catalogue importer source files found in the current reference project.' }
else {
    foreach ($file in $refImporterFiles) { $lineCount = (Get-Content -LiteralPath $file.FullName | Measure-Object -Line).Lines; Add-Line ('- `' + (Get-RelativePath $referenceRoot $file.FullName) + '` (' + $file.Length + ' bytes; ' + $lineCount + ' lines)') }
}
Add-Line '- Note: historical audit snapshots mention a catalogue importer in a different checkout. This section checks only the current reference directory.'
Add-Line

Add-Line '## 7. Database ordering migration drafts in Library are not assumed to be local or applied'
Add-Line '- The local files found above are the only SQL evidence this script can inspect.'
Add-Line '- This script cannot establish whether a migration was applied remotely.'
Add-Line '- Live schema/policy/RPC verification must be run read-only against the intended Supabase project before UI code depends on new database objects.'
Add-Line

Add-Line '## 8. Implementation decisions to finalize after reviewing this report'
Add-Line '- Keep `products.display_order` for existing global merchandising behavior.'
Add-Line '- Use a distinct category-local ordering field only after the target schema and storefront ordering contract are confirmed.'
Add-Line '- Do not persist an ordering generated from a filtered, searched, or paginated subset.'
Add-Line '- Reuse/adapt product forms, image manager, category queries, and existing ordering UI only after reviewing the source excerpts and dependencies.'
Add-Line '- Keep Golden Template bulk import separate from manual product CRUD and drag-ordering in the feature boundary.'
Add-Line '- Do not apply a migration or alter remote data as part of this read-only audit.'
Add-Line

Add-Line '## 9. Questions this report must answer'
Add-Line '1. Which reference files are safe to reuse or adapt with minimal coupling?'
Add-Line '2. Does the current reference have any migration/schema contract beyond its checked-in SQL files?'
Add-Line '3. How does product CRUD affect inventory rows, image objects, category links, and deletion cleanup?'
Add-Line '4. Does the existing drag-order UI save the full product set or only the visible filtered set?'
Add-Line '5. Which queries assume active products only, and how do admin reads include inactive catalogue records?'
Add-Line '6. Is the category-ordering migration draft compatible with the actual target schema and RLS policies?'
Add-Line '7. Is a catalogue importer present in the current reference, or only in a historical checkout?'
Add-Line
Add-Line '## 10. Audit completion'
Add-Line ('- Report path: `' + $reportPath + '`')
Add-Line '- No application, SQL, environment, or reference files were modified.'

Set-Content -LiteralPath $reportPath -Value $report -Encoding UTF8

Write-Host "`n=== PRODUCT MANAGEMENT READINESS AUDIT COMPLETE ===" -ForegroundColor Green
Write-Host "New workspace : $workingRoot"
Write-Host "Reference     : $referenceRoot"
Write-Host "Report        : $reportPath" -ForegroundColor Cyan
Write-Host "New product-related source files found : $($featureFiles.Count)"
Write-Host "Reference product/import files found  : $(@((Get-ProjectFiles $referenceRoot) | Where-Object { (Get-RelativePath $referenceRoot $_.FullName) -match '(?i)(product|catalog|categor|inventor|media|auth)' }).Count)"
Write-Host "Reference SQL files found             : $($sqlFiles.Count)"
Write-Host "`nUpload the generated Markdown report here. Do not paste environment values or secrets."
