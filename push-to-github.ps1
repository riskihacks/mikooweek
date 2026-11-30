# ========================================
# AUTO PUSH TO GITHUB SCRIPT (PowerShell)
# ========================================

Write-Host ""
Write-Host "========================================"
Write-Host "  PUSH TO GITHUB - MIKOWEEKS"
Write-Host "========================================"
Write-Host ""

Set-Location $PSScriptRoot

# Check Git installation
Write-Host "[1/6] Checking Git installation..."
try {
    $gitVersion = git --version
    Write-Host "Git installed ✓" -ForegroundColor Green
} catch {
    Write-Host "ERROR: Git not installed!" -ForegroundColor Red
    Write-Host "Please install Git from: https://git-scm.com/download/win"
    pause
    exit 1
}

# Initialize Git
Write-Host ""
Write-Host "[2/6] Initializing Git repository..."
try {
    git init 2>&1 | Out-Null
    Write-Host "Git initialized ✓" -ForegroundColor Green
} catch {
    Write-Host "Git already initialized" -ForegroundColor Yellow
}

# Add files
Write-Host ""
Write-Host "[3/6] Adding all files..."
git add .
if ($LASTEXITCODE -eq 0) {
    Write-Host "Files added ✓" -ForegroundColor Green
} else {
    Write-Host "ERROR: Failed to add files" -ForegroundColor Red
    pause
    exit 1
}

# Commit
Write-Host ""
Write-Host "[4/6] Creating commit..."
git commit -m "Initial commit: MIKOWEEKS v2.0 - Full-featured order management system"
if ($LASTEXITCODE -eq 0) {
    Write-Host "Commit created ✓" -ForegroundColor Green
} else {
    Write-Host "No changes to commit or already committed" -ForegroundColor Yellow
}

# Setup remote
Write-Host ""
Write-Host "[5/6] Setting up remote..."
git remote remove origin 2>&1 | Out-Null
git remote add origin https://github.com/riskihacks/mikooweek.git
if ($LASTEXITCODE -eq 0) {
    Write-Host "Remote added ✓" -ForegroundColor Green
} else {
    Write-Host "ERROR: Failed to add remote" -ForegroundColor Red
    pause
    exit 1
}

# Push to GitHub
Write-Host ""
Write-Host "[6/6] Pushing to GitHub..."
git branch -M main
git push -u origin main --force

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "========================================"
    Write-Host "  PUSH SUCCESS! ✓"
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""
    Write-Host "Your code is now on GitHub:"
    Write-Host "https://github.com/riskihacks/mikooweek" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Next steps:"
    Write-Host "  1. Go to https://app.netlify.com"
    Write-Host "  2. Click 'Add new site' > 'Import from Git'"
    Write-Host "  3. Choose GitHub > Select 'mikooweek'"
    Write-Host "  4. Build command: npm run build"
    Write-Host "  5. Publish directory: dist"
    Write-Host "  6. Click Deploy!"
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    
    # Open GitHub repo
    Start-Process "https://github.com/riskihacks/mikooweek"
} else {
    Write-Host ""
    Write-Host "========================================"
    Write-Host "  PUSH FAILED!"
    Write-Host "========================================" -ForegroundColor Red
    Write-Host ""
    Write-Host "Possible reasons:"
    Write-Host "  1. Need to authenticate with GitHub"
    Write-Host "  2. Repository doesn't exist"
    Write-Host "  3. No internet connection"
    Write-Host ""
    Write-Host "Please run this command manually:"
    Write-Host "  git push -u origin main" -ForegroundColor Yellow
}

Write-Host ""
pause
