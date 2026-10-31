param(
    [string]$ZipPath = "$HOME\Desktop\Prakrati-Maitri-Review.zip"
)

$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.IO.Compression.FileSystem

if (!(Test-Path -LiteralPath $ZipPath)) {
    throw "Storefront ZIP not found: $ZipPath"
}

$archive = [System.IO.Compression.ZipFile]::OpenRead($ZipPath)
$report = [System.Collections.Generic.List[string]]::new()

function Add-Line([string]$Line) {
    $report.Add($Line)
}

function Read-ZipEntry($Entry) {
    $stream = $Entry.Open()
    try {
        $reader = [System.IO.StreamReader]::new(
            $stream,
            [System.Text.Encoding]::UTF8,
            $true
        )
        try {
            return $reader.ReadToEnd()
        }
        finally {
            $reader.Dispose()
        }
    }
    finally {
        $stream.Dispose()
    }
}

try {
    $entries = @(
        $archive.Entries |
        Where-Object { $_.Name -ne "" }
    )

    Add-Line "# Storefront Product Ordering Audit"
    Add-Line ""
    Add-Line "Generated: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss')"
    Add-Line "Archive: $ZipPath"
    Add-Line "Mode: Read-only ZIP inspection"
    Add-Line ""

    Add-Line "## Archive inventory"
    Add-Line ""

    Add-Line "Total files: $($entries.Count)"
    Add-Line ""

    Add-Line "### Relevant application files"

    $relevant = @(
        $entries | Where-Object {
            $_.FullName -match '(?i)(product|categor|collection|shop|supabase|migration)' -and
            $_.FullName -match '\.(tsx?|jsx?|sql|json)$' -and
            $_.FullName -notmatch '(?i)(node_modules|\.next|\.git|\.env)'
        } | Sort-Object FullName
    )

    foreach ($entry in $relevant) {
        Add-Line "- $($entry.FullName)"
    }

    Add-Line ""
    Add-Line "## Package configuration"

    $package = $entries | Where-Object {
        $_.Name -eq "package.json"
    } | Select-Object -First 1

    if ($package) {
        Add-Line '```json'
        Add-Line (Read-ZipEntry $package)
        Add-Line '```'
    } else {
        Add-Line "package.json not found."
    }

    Add-Line ""
    Add-Line "## Storefront routes"

    $routes = @(
        $entries | Where-Object {
            $_.FullName -match '(?i)(^|/)(app|src)/' -and
            $_.FullName -match '(?i)/(page|layout|route)\.(tsx?|jsx?)$'
        } | Sort-Object FullName
    )

    foreach ($entry in $routes) {
        Add-Line "- $($entry.FullName)"
    }

    Add-Line ""
    Add-Line "## Product and category query evidence"
    Add-Line ""
    Add-Line "Source excerpts matching product queries, category filters and ordering:"

    $source = @(
        $entries | Where-Object {
            $_.FullName -match '(?i)\.(tsx?|jsx?|sql)$' -and
            $_.FullName -notmatch '(?i)(node_modules|\.next|\.git|\.env)'
        }
    )

    $patterns = @(
        '\.from\(["'']products["'']\)',
        '\.from\(["'']categories["'']\)',
        '\.from\(["'']subcategories["'']\)',
        'display_order',
        'category_id',
        'subcategory_id',
        '\.order\(',
        'getProducts',
        'getCollection',
        'getCategory'
    )

    $matchedFiles = 0

    foreach ($entry in $source) {
        $content = Read-ZipEntry $entry
        $lines = @($content -split "`r?`n")
        $hits = New-Object 'System.Collections.Generic.List[int]'

        for ($i = 0; $i -lt $lines.Count; $i++) {
            foreach ($pattern in $patterns) {
                if ($lines[$i] -match $pattern) {
                    $hits.Add($i)
                    break
                }
            }
        }

        if ($hits.Count -eq 0) { continue }
        if ($matchedFiles -ge 40) { break }

        $matchedFiles++
        Add-Line ""
        Add-Line "### $($entry.FullName)"

        $lastEnd = -1
        $shown = 0

        foreach ($hit in $hits) {
            if ($shown -ge 20) { break }

            $start = [Math]::Max(0, $hit - 4)
            $end = [Math]::Min($lines.Count - 1, $hit + 5)

            if ($start -le $lastEnd) { continue }

            Add-Line '```text'

            for ($j = $start; $j -le $end; $j++) {
                Add-Line ("{0,5}: {1}" -f ($j + 1), $lines[$j])
            }

            Add-Line '```'

            $lastEnd = $end
            $shown++
        }
    }

    Add-Line ""
    Add-Line "## Audit limitations"
    Add-Line ""
    Add-Line "- No archive extraction was performed."
    Add-Line "- No storefront files were modified."
    Add-Line "- No environment files or credential values were read."
    Add-Line "- Static source inspection does not confirm live database behaviour."
    Add-Line "- Live storefront queries and schema still need verification."
}
finally {
    $archive.Dispose()
}

$output = "$HOME\Desktop\Global Admin\admin-panel\docs\audits\storefront-product-ordering-audit.md"

New-Item -ItemType Directory -Force (Split-Path $output) | Out-Null

[System.IO.File]::WriteAllText(
    $output,
    ($report -join [Environment]::NewLine),
    [System.Text.UTF8Encoding]::new($false)
)

Write-Host "`nSTOREFRONT AUDIT COMPLETE" -ForegroundColor Green
Write-Host "Relevant files: $($relevant.Count)"
Write-Host "Storefront routes: $($routes.Count)"
Write-Host "Source files with matching evidence: $matchedFiles"
Write-Host "`nReport: $output" -ForegroundColor Cyan
