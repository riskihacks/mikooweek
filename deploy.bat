@echo off
REM ========================================
REM DEPLOY SCRIPT FOR MIKOWEEKS
REM ========================================

echo.
echo ========================================
echo   MIKOWEEKS DEPLOYMENT SCRIPT
echo ========================================
echo.

REM Check if node_modules exists
if not exist "node_modules" (
    echo [1/3] Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo ERROR: npm install failed!
        pause
        exit /b 1
    )
) else (
    echo [1/3] Dependencies already installed ✓
)

echo.
echo [2/3] Building project for production...
call npm run build
if errorlevel 1 (
    echo ERROR: Build failed!
    pause
    exit /b 1
)

echo.
echo [3/3] Build completed successfully! ✓
echo.
echo ========================================
echo   BUILD SUCCESS!
echo ========================================
echo.
echo Folder 'dist' is ready for deployment!
echo.
echo Next steps:
echo   1. Go to https://app.netlify.com/drop
echo   2. Drag and drop the 'dist' folder
echo   3. Wait for upload to complete
echo   4. Get your live URL!
echo.
echo Or run: netlify deploy --prod --dir=dist
echo.
echo ========================================
echo.

REM Open dist folder in explorer
start explorer "%cd%\dist"

pause
