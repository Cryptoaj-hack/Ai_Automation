<#
.SYNOPSIS
  Mirror-clone a repository and run git-filter-repo to purge sensitive files from history.

.DESCRIPTION
  This script automates creating a mirrored clone, running `git-filter-repo` to remove
  specific paths (or apply a replace-text file), and force-pushing the cleaned repository
  back to the remote. You MUST run this locally because it requires GitHub credentials
  and performs a destructive --force push to rewrite history.

.USAGE
  # Example - remove common env files and accidental files
  .\clean-history.ps1 -RepoUrl 'https://github.com/your-org/Ai_Automation.git' -DryRun

  # Run for real (will prompt before force-push)
  .\clean-history.ps1 -RepoUrl 'https://github.com/your-org/Ai_Automation.git'

PARAMETER RepoUrl
  HTTPS or SSH URL of the repository to mirror-clone.

PARAMETER MirrorDir
  Directory name for the mirrored clone. Default: repo-mirror.git

PARAMETER PathsToRemove
  Array of repository paths to remove (supports files and directories). Default removes common .env files.

PARAMETER ReplaceTextFile
  Optional path to a replace-text file suitable for `git filter-repo --replace-text`.

PARAMETER DryRun
  If set, the script will show the commands it would run and exit without making changes.

NOTES
  - After a history rewrite you must force-push and all collaborators need to reclone.
  - Rotate any exposed credentials immediately after cleaning history.
#>

[CmdletBinding()]
param(
    [Parameter(Mandatory=$true)]
    [string]$RepoUrl,

    [string]$MirrorDir = "repo-mirror.git",

    [string[]]$PathsToRemove = @(".env", "**/.env", "services/reporting-service/.env", "mtp.gmail.com", "t"),

    [string]$ReplaceTextFile = "",

    [switch]$DryRun
)

function Ensure-CommandExists {
    param([string]$Cmd)
    try {
        $null = Get-Command $Cmd -ErrorAction Stop
        return $true
    } catch {
        return $false
    }
}

Write-Host "Preparing to clean repository history for:`n  $RepoUrl`nMirror dir: $MirrorDir" -ForegroundColor Cyan

# Check for git
if (-not (Ensure-CommandExists -Cmd 'git')) {
    Write-Error "git is not installed or not on PATH. Install git and re-run this script."; exit 1
}

# Check for git-filter-repo
if (-not (Ensure-CommandExists -Cmd 'git-filter-repo')) {
    Write-Host "git-filter-repo not found. Attempting to install via pip (user install)." -ForegroundColor Yellow
    if (-not (Ensure-CommandExists -Cmd 'python')) {
        Write-Error "Python not found; required to install git-filter-repo."; exit 1
    }
    Write-Host "Installing git-filter-repo (this may take a moment)..."
    & python -m pip install --user git-filter-repo
    if (-not (Ensure-CommandExists -Cmd 'git-filter-repo')) {
        Write-Warning "git-filter-repo executable still not found. You may need to add your user Python scripts folder to PATH or install git-filter-repo manually.";
        Write-Host "You can install via: python -m pip install --user git-filter-repo" -ForegroundColor Yellow
    }
}

# Show planned operations
Write-Host "Paths to remove:" -ForegroundColor Cyan
$PathsToRemove | ForEach-Object { Write-Host "  $_" }
if ($ReplaceTextFile) { Write-Host "Replace-text file:" $ReplaceTextFile }

if ($DryRun) {
    Write-Host "DRY RUN: No changes will be made. Commands that would run:" -ForegroundColor Yellow
    Write-Host "git clone --mirror $RepoUrl $MirrorDir"
    if ($ReplaceTextFile -and (Test-Path $ReplaceTextFile)) {
        Write-Host "cd $MirrorDir`n git filter-repo --replace-text $ReplaceTextFile"
    } else {
        $pathArgs = $PathsToRemove | ForEach-Object { "--path '$_'" } | Out-String
        Write-Host "cd $MirrorDir`n git filter-repo $pathArgs --invert-paths"
    }
    Write-Host "git push --force --all && git push --force --tags"
    return
}

# Clone mirror
if (Test-Path $MirrorDir) {
    Write-Warning "Mirror directory '$MirrorDir' already exists. Remove or change MirrorDir and re-run."; exit 1
}

Write-Host "Cloning mirrored repo..." -ForegroundColor Green
git clone --mirror $RepoUrl $MirrorDir
if ($LASTEXITCODE -ne 0) { Write-Error "Mirror clone failed."; exit 1 }

Push-Location $MirrorDir

try {
    if ($ReplaceTextFile -and (Test-Path $ReplaceTextFile)) {
        $cmd = "git filter-repo --replace-text `"$ReplaceTextFile`""
        Write-Host "Running: $cmd" -ForegroundColor Green
        if (-not $DryRun) { Invoke-Expression $cmd }
    } else {
        # Build path args
        $pathArgs = @()
        foreach ($p in $PathsToRemove) { $pathArgs += "--path `"$p`"" }
        $cmd = "git filter-repo $($pathArgs -join ' ') --invert-paths"
        Write-Host "Running: $cmd" -ForegroundColor Green
        if (-not $DryRun) { Invoke-Expression $cmd }
    }

    Write-Host "Filter-repo finished. Ready to force-push cleaned repo." -ForegroundColor Cyan

    # Confirm before pushing
    $confirm = Read-Host "This will force-push rewritten history to the remote and is destructive. Type 'YES' to proceed"
    if ($confirm -ne 'YES') { Write-Warning "Aborting push. No remote changes made."; Pop-Location; exit 0 }

    Write-Host "Restoring 'origin' remote to $RepoUrl" -ForegroundColor Yellow
    # git-filter-repo removes the 'origin' remote; re-add it so we can push
    git remote remove origin 2>$null | Out-Null
    git remote add origin $RepoUrl

    Write-Host "Force-pushing all refs..." -ForegroundColor Yellow
    git push --force origin --all
    git push --force origin --tags
    if ($LASTEXITCODE -ne 0) { Write-Error "Force-push failed. Inspect the mirror repo at: $(Get-Location)"; Pop-Location; exit 1 }

    Write-Host "Force-push complete." -ForegroundColor Green
    Write-Host "IMPORTANT: All collaborators must reclone the repository. Rotate any exposed credentials now." -ForegroundColor Red

} finally {
    Pop-Location
}

Write-Host "Done." -ForegroundColor Green
