param(
    [string]$WorkspaceRoot = (Split-Path -Parent $PSScriptRoot),
    [string]$ReferenceRoot = "",
    [string]$OutputPath = ""
)

$ErrorActionPreference = "Stop"

if ([string]::IsNullOrWhiteSpace($ReferenceRoot)) {
    $ReferenceRoot = Join-Path (Split-Path -Parent $WorkspaceRoot) "reference\reuse\admin-panel"
}

if ([string]::IsNullOrWhiteSpace($OutputPath)) {
    $OutputPath = Join-Path $WorkspaceRoot "docs\audits\product-catalogue-reference-audit.md"
}

if (-not (Test-Path -LiteralPath $WorkspaceRoot)) {
    throw "New workspace not found: $WorkspaceRoot"
}

if (-not (Test-Path -LiteralPath $ReferenceRoot)) {
    throw "Reference admin not found: $ReferenceRoot. No files were changed."
}

$script:Report = New-Object 'System.Collections.Generic.List[string]'

function Add-Line {
    param([string]$Value)
    [void]$script:Report.Add($Value)
}

function Get-RelativePath {
    param([string]$Base, [string]$Path)
    return $Path.Substring($Base.TrimEnd('\').Length).TrimStart('\')
}

function Add-MatchSection {
    param(
        [string]$Title,
        [System.IO.FileInfo[]]$Files,
        [string[]]$Patterns,
        [int]$MaxFiles = 20,
        [int]$MaxMatchesPerFile = 4,
        [int]$Context = 2
    )

    Add-Line ""
    Add-Line "## $Title"

    $filesWithMatches = 0

    foreach ($file in $Files) {
        if ($filesWithMatches -ge $MaxFiles) { break }

        try {
            $lines = @(Get-Content -LiteralPath $file.FullName)
        }
        catch {
            continue
        }

        $hits = New-Object 'System.Collections.Generic.List[int]'

        for ($i = 0; $i -lt $lines.Count; $i++) {
            $matched = $false

            foreach ($pattern in $Patterns) {
                if ($lines[$i] -match $pattern) {
                    $matched = $true
                    break
                }
            }

            if ($matched) {
                [void]$hits.Add($i)
            }
        }

        if ($hits.Count -eq 0) { continue }

        $filesWithMatches++
        Add-Line ""
        Add-Line ("### " + (Get-RelativePath $ReferenceRoot $file.FullName))

        $shown = 0
        $lastEnd = -1

        foreach ($hit in $hits) {
            if ($shown -ge $MaxMatchesPerFile) { break }

            $start = [Math]::Max(0, $hit - $Context)
            $end = [Math]::Min($lines.Count - 1, $hit + $Context)

            if ($start -le $lastEnd) { continue }

            Add-Line ('```text')
            for ($j = $start; $j -le $end; $j++) {
                Add-Line(("{0,5}: {1}" -f ($j + 1), $lines[$j]))
            }
            Add-Line ('```')

            $lastEnd = $end
            $shown++
        }
    }

    if ($filesWithMatches -eq 0) {
        Add-Line "No matching source evidence found in the scanned files."
    }

    Add-Line ""
    Add-Line "Files with matches: $filesWithMatches"
}

# Exclude generated, dependency and secret files.
$allReferenceFiles = @(
    Get-ChildItem -LiteralPath $ReferenceRoot -Recurse -File |
    Where-Object {
        $_.FullName -notmatch '\\(node_modules|\.next|\.git|coverage|out|build)\\' -and
        $_.Name -notmatch '^\.env' -and
        $_.Name -ne 'package-lock.json'
    }
)

$extensions = @(
    '.ts', '.tsx', '.js', '.jsx', '.sql',
    '.json', '.md', '.css', '.mjs', '.cjs'
)

$sourceFiles = @(
    $allReferenceFiles | Where-Object {
        $extensions -contains $_.Extension.ToLowerInvariant()
    }
)

$workspaceFiles = @(
    Get-ChildItem -LiteralPath $WorkspaceRoot -Recurse -File |
    Where-Object {
        $_.FullName -notmatch '\\(node_modules|\.next|\.git|coverage|out|build)\\' -and
        $_.Name -notmatch '^\.env' -and
        $_.Name -ne 'package-lock.json'
    }
)

# Report header.
Add-Line "# Product Catalogue — Reference Audit"
Add-Line ""
Add-Line ("Generated: " + (Get-Date -Format "yyyy-MM-dd HH:mm:ss"))
Add-Line ""
Add-Line "## Audit scope"
Add-Line ""
Add-Line "- Reference: reference/reuse/admin-panel"
Add-Line "- Working project: admin-panel"
Add-Line "- Mode: read-only source inspection"
Add-Line "- Focus: products, categories, storefront ordering, media, database and authorization"
Add-Line "- Environment variable values are not read or reported."
Add-Line ""

# Package information.
Add-Line "## Reference project technology"

$referencePackagePath = Join-Path $ReferenceRoot "package.json"

if (Test-Path $referencePackagePath) {
    $pkg = Get-Content -LiteralPath $referencePackagePath -Raw | ConvertFrom-Json

    Add-Line ""
    Add-Line ("- Project: " + $pkg.name)
    Add-Line ("- Version: " + $pkg.version)

    foreach ($sectionName in @("dependencies", "devDependencies")) {
        $section = $pkg.$sectionName
        if ($null -ne $section) {
            Add-Line ""
            Add-Line ("### " + $sectionName)
            foreach ($prop in $section.PSObject.Properties) {
                if ($prop.Name -match 'supabase|drag|drop|sortable|dnd|next|react|typescript|tailwind') {
                    Add-Line ("- " + $prop.Name + ": " + $prop.Value)
                }
            }
        }
    }
} else {
    Add-Line "Reference package.json not found."
}

# File inventory.
Add-Line ""
Add-Line "## Reference source inventory"
Add-Line ""
Add-Line ("Total scanned source files: " + $sourceFiles.Count)
Add-Line ""

foreach ($group in ($sourceFiles | Group-Object Extension | Sort-Object Name)) {
    Add-Line ("- " + $group.Name + ": " + $group.Count)
}

# Feature candidate paths.
Add-Line ""
Add-Line "## Candidate product and related implementation files"
Add-Line ""

$candidates = @(
    $sourceFiles | Where-Object {
        $_.FullName -match 'product|categor|inventor|media|upload|order|supabase|schema|migration|database'
    } | Sort-Object FullName
)

foreach ($file in $candidates) {
    Add-Line ("- " + (Get-RelativePath $ReferenceRoot $file.FullName))
}

if ($candidates.Count -eq 0) {
    Add-Line "No candidate files found."
}

# Route files.
Add-Line ""
Add-Line "## Existing route entry points"
Add-Line ""

$routeFiles = @(
    $sourceFiles | Where-Object {
        $_.Name -match '^(page|layout|route)\.(tsx|ts|jsx|js)$'
    } | Sort-Object FullName
)

foreach ($file in $routeFiles) {
    Add-Line ("- " + (Get-RelativePath $ReferenceRoot $file.FullName))
}

# SQL and database file inventory.
Add-Line ""
Add-Line "## Database and migration files"
Add-Line ""

$dbFiles = @(
    $allReferenceFiles | Where-Object {
        $_.Extension -eq '.sql' -or
        $_.FullName -match '\\supabase\\'
    } | Sort-Object FullName
)

foreach ($file in $dbFiles) {
    Add-Line ("- " + (Get-RelativePath $ReferenceRoot $file.FullName))
}

if ($dbFiles.Count -eq 0) {
    Add-Line "No database or migration files found."
}

# Targeted source excerpts.
Add-MatchSection `
    -Title "Product CRUD, fields and variants" `
    -Files $sourceFiles `
    -Patterns @(
        '\bproducts?\b', 'product_id', '\bsku\b',
        '\bvariants?\b', 'create_product', 'update_product'
    )

Add-MatchSection `
    -Title "Categories and product-category relationships" `
    -Files $sourceFiles `
    -Patterns @(
        '\bcategories?\b', 'category_id', 'subcategory',
        'category_id.*product', 'product.*category_id'
    )

Add-MatchSection `
    -Title "Manual ordering, sorting and drag-and-drop" `
    -Files $sourceFiles `
    -Patterns @(
        'sort_order', 'display_order', 'order_index',
        'position', 'sortOrder', 'displayOrder',
        '\.order\s*\(', 'reorder', 'drag', 'drop',
        'sortable', 'dnd'
    )

Add-MatchSection `
    -Title "Product images and media storage" `
    -Files $sourceFiles `
    -Patterns @(
        'storage', 'upload', 'bucket', '\bimages?\b',
        '\bmedia\b', 'getPublicUrl', 'createSignedUrl'
    )

Add-MatchSection `
    -Title "Database schema, functions, indexes and RLS evidence" `
    -Files @($sourceFiles | Where-Object {
        $_.Extension -eq '.sql' -or $_.FullName -match '\\supabase\\'
    }) `
    -Patterns @(
        'create\s+table', 'alter\s+table',
        'create\s+(or\s+replace\s+)?function',
        'create\s+policy', 'row\s+level\s+security',
        'create\s+index', 'references',
        'storage\.buckets'
    )

Add-MatchSection `
    -Title "Authorization and admin access in relevant implementation" `
    -Files $candidates `
    -Patterns @(
        'is_admin', 'current_user_role',
        'auth\.uid', 'create\s+policy',
        'row\s+level\s+security', 'role',
        'admin'
    ) `
    -MaxFiles 15 `
    -MaxMatchesPerFile 3

# New workspace snapshot.
Add-Line ""
Add-Line "## New admin workspace snapshot"
Add-Line ""

$newPackagePath = Join-Path $WorkspaceRoot "package.json"

if (Test-Path $newPackagePath) {
    $newPkg = Get-Content -LiteralPath $newPackagePath -Raw | ConvertFrom-Json
    Add-Line ("- Project: " + $newPkg.name)
    Add-Line ("- Next.js requirement: " + $newPkg.dependencies.next)
    Add-Line ("- React requirement: " + $newPkg.dependencies.react)
    Add-Line ("- React DOM requirement: " + $newPkg.dependencies.'react-dom')
}

Add-Line ""
Add-Line "### Existing workspace files"

foreach ($file in $workspaceFiles | Sort-Object FullName) {
    Add-Line ("- " + (Get-RelativePath $WorkspaceRoot $file.FullName))
}

# Limitations and interpretation guidance.
Add-Line ""
Add-Line "## Audit limitations"
Add-Line ""
Add-Line "- This report inspects repository files only. It does not connect to the live Supabase project."
Add-Line "- A policy or database object absent from local SQL files may still exist in the remote database."
Add-Line "- Source matches are evidence for manual review, not proof that a feature works correctly."
Add-Line "- No application source files, database objects or environment files were modified."
Add-Line "- REUSE / ADAPT / BUILD / FIX decisions should be made after reviewing the relevant excerpts."
Add-Line ""
Add-Line "## Next decision"
Add-Line ""
Add-Line "Use this evidence to finalize the product catalogue implementation plan, including whether category-specific ordering can reuse an existing field or requires a focused database change."

$outputDirectory = Split-Path -Parent $OutputPath
New-Item -ItemType Directory -Path $outputDirectory -Force | Out-Null

$utf8 = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText(
    $OutputPath,
    ($script:Report -join [Environment]::NewLine),
    $utf8
)

Write-Host ""
Write-Host "========== PRODUCT CATALOGUE AUDIT COMPLETE ==========" -ForegroundColor Green
Write-Host ("Reference source files scanned: " + $sourceFiles.Count)
Write-Host ("Candidate feature files: " + $candidates.Count)
Write-Host ("Database-related files: " + $dbFiles.Count)
Write-Host ("New workspace files: " + $workspaceFiles.Count)
Write-Host ""
Write-Host "Report created:"
Write-Host $OutputPath -ForegroundColor Cyan
Write-Host ""
Write-Host "Read-only audit: application and database source files were not modified."
