$ErrorActionPreference = "Stop"

$reference = "$HOME\Desktop\Global Admin\reference-reuse"
$output = "$PSScriptRoot\..\docs\audits\product-catalogue-source-review.md"

if (!(Test-Path "$reference\package.json")) {
    throw "Reference project package.json not found."
}

$files = @(
    "app\admin\products\page.tsx",
    "components\products\ProductCatalogFilters.tsx",
    "components\products\ProductSearchInput.tsx",
    "components\products\ProductForm.tsx",
    "components\products\ProductEditForm.tsx",
    "components\products\ProductImageManager.tsx",
    "components\products\ProductImageUploader.tsx",
    "components\products\ProductRemovalAction.tsx",
    "components\product-ordering\ProductOrderingManager.tsx",
    "lib\admin\product-ordering\queries.ts",
    "lib\admin\products\queries.ts",
    "lib\admin\categories\queries.ts",
    "lib\admin\auth.ts",
    "lib\supabase\client.ts",
    "lib\supabase\server.ts"
)

$report = [System.Collections.Generic.List[string]]::new()

$report.Add("# Product Catalogue — Detailed Source Inspection")
$report.Add("")
$report.Add("Generated: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')")
$report.Add("")
$report.Add("Reference: reference-reuse")
$report.Add("Inspection mode: Read only")
$report.Add("")

foreach ($relative in $files) {
    $path = Join-Path $reference $relative

    $report.Add("")
    $report.Add("## $relative")
    $report.Add("")

    if (!(Test-Path -LiteralPath $path)) {
        $report.Add("FILE NOT FOUND")
        continue
    }

    $content = Get-Content -LiteralPath $path -Raw

    # Redact obvious hardcoded credentials if present.
    $pattern = '(?im)((?:\w*service_role_key|\w*api[_-]?key|\w*secret|\w*password)\s*[:=]\s*)(?:"[^"]*"|''[^'']*'')'
    $content = [regex]::Replace($content, $pattern, '$1"[REDACTED]"')

    $report.Add('```text')
    $report.Add($content.TrimEnd())
    $report.Add('```')
}

$report.Add("")
$report.Add("## Available local SQL migrations")
$report.Add("")

$migrations = Join-Path $reference "supabase\migrations"

if (Test-Path $migrations) {
    Get-ChildItem $migrations -Filter "*.sql" -File |
        Sort-Object Name |
        ForEach-Object {
            $report.Add("### $($_.Name)")
            $report.Add('```sql')
            $report.Add((Get-Content $_.FullName -Raw).TrimEnd())
            $report.Add('```')
        }
}

$report.Add("")
$report.Add("## Inspection limitations")
$report.Add("")
$report.Add("- No live database connection was made.")
$report.Add("- No environment files were read.")
$report.Add("- No application files or database objects were modified.")
$report.Add("- Source inspection does not replace runtime testing.")

New-Item -ItemType Directory -Force (Split-Path $output) | Out-Null

[System.IO.File]::WriteAllText(
    $output,
    ($report -join [Environment]::NewLine),
    [System.Text.UTF8Encoding]::new($false)
)

Write-Host "`nSOURCE INSPECTION COMPLETED" -ForegroundColor Green
Write-Host $output -ForegroundColor Cyan
Write-Host "Reference files inspected: $($files.Count)"
