@echo off
REM ========================================
REM SETUP GIT & PUSH TO GITHUB
REM ========================================

echo.
echo ========================================
echo   SETUP GIT & PUSH - MIKOWEEKS
echo ========================================
echo.

cd /d "%~dp0"

echo [1/8] Setting up Git identity...
git config --global user.email "riskihacks@gmail.com"
git config --global user.name "riskihacks"
echo Git identity configured ✓

echo.
echo [2/8] Initializing Git repository...
if not exist ".git" (
    git init
    echo Git initialized ✓
) else (
    echo Git already initialized ✓
)

echo.
echo [3/8] Adding all files...
git add .
if errorlevel 1 (
    echo ERROR: Failed to add files
    pause
    exit /b 1
)
echo Files added ✓

echo.
echo [4/8] Creating commit...
git commit -m "Initial commit: MIKOWEEKS v2.0 - Full-featured order management system"
if errorlevel 1 (
    echo Trying to commit again...
    git commit -m "Initial commit"
)

echo.
echo [5/8] Setting branch to main...
git branch -M main
echo Branch set to main ✓

echo.
echo [6/8] Setting up remote...
git remote remove origin 2>nul
git remote add origin https://github.com/riskihacks/mikooweek.git
if errorlevel 1 (
    echo ERROR: Failed to add remote
    pause
    exit /b 1
)
echo Remote added ✓

echo.
echo [7/8] Checking authentication...
echo.
echo ========================================
echo   GITHUB AUTHENTICATION
echo ========================================
echo.
echo When prompted:
echo   Username: riskihacks
echo   Password: [USE PERSONAL ACCESS TOKEN]
echo.
echo Don't have a token? Create one at:
echo https://github.com/settings/tokens/new
echo.
echo Scopes needed: repo (all)
echo.
pause

echo.
echo [8/8] Pushing to GitHub...
git push -u origin main

if errorlevel 1 (
    echo.
    echo ========================================
    echo   PUSH FAILED!
    echo ========================================
    echo.
    echo Trying with --force flag...
    git push -u origin main --force
    
    if errorlevel 1 (
        echo.
        echo Still failed. Possible reasons:
        echo   1. Wrong username/password
        echo   2. Need Personal Access Token
        echo   3. Repository doesn't exist
        echo   4. No internet connection
        echo.
        echo Create token: https://github.com/settings/tokens/new
        echo.
        pause
        exit /b 1
    )
)

echo.
echo ========================================
echo   PUSH SUCCESS! ✓
echo ========================================
echo.
echo Your code is now on GitHub:
echo https://github.com/riskihacks/mikooweek
echo.
echo Next: Setup auto-deploy on Netlify
echo   1. Go to https://app.netlify.com
echo   2. Add new site ^> Import from Git
echo   3. Choose GitHub ^> mikooweek
echo   4. Build: npm run build
echo   5. Publish: dist
echo   6. Deploy!
echo.
echo ========================================
echo.

REM Open GitHub repo
start https://github.com/riskihacks/mikooweek

pause
