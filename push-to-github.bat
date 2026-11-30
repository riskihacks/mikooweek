@echo off
REM ========================================
REM AUTO PUSH TO GITHUB SCRIPT
REM ========================================

echo.
echo ========================================
echo   PUSH TO GITHUB - MIKOWEEKS
echo ========================================
echo.

cd /d "%~dp0"

echo [1/6] Checking Git installation...
git --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Git not installed!
    echo Please install Git from: https://git-scm.com/download/win
    pause
    exit /b 1
)
echo Git installed ✓

echo.
echo [2/6] Initializing Git repository...
git init
if errorlevel 1 (
    echo Git already initialized
)

echo.
echo [3/6] Adding all files...
git add .
if errorlevel 1 (
    echo ERROR: Failed to add files
    pause
    exit /b 1
)
echo Files added ✓

echo.
echo [4/6] Creating commit...
git commit -m "Initial commit: MIKOWEEKS v2.0 - Full-featured order management system"
if errorlevel 1 (
    echo Checking if already committed...
)

echo.
echo [5/6] Setting up remote...
git remote remove origin 2>nul
git remote add origin https://github.com/riskihacks/mikooweek.git
if errorlevel 1 (
    echo ERROR: Failed to add remote
    pause
    exit /b 1
)
echo Remote added ✓

echo.
echo [6/6] Pushing to GitHub...
git branch -M main
git push -u origin main --force

if errorlevel 1 (
    echo.
    echo ========================================
    echo   PUSH FAILED!
    echo ========================================
    echo.
    echo Possible reasons:
    echo   1. Need to authenticate with GitHub
    echo   2. Repository doesn't exist
    echo   3. No internet connection
    echo.
    echo Please run this command manually:
    echo   git push -u origin main
    echo.
    pause
    exit /b 1
)

echo.
echo ========================================
echo   PUSH SUCCESS! ✓
echo ========================================
echo.
echo Your code is now on GitHub:
echo https://github.com/riskihacks/mikooweek
echo.
echo Next steps:
echo   1. Go to https://app.netlify.com
echo   2. Click "Add new site" ^> "Import from Git"
echo   3. Choose GitHub ^> Select "mikooweek"
echo   4. Build command: npm run build
echo   5. Publish directory: dist
echo   6. Click Deploy!
echo.
echo ========================================
echo.

REM Open GitHub repo in browser
start https://github.com/riskihacks/mikooweek

pause
