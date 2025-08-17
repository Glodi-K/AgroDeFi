@echo off
echo ===================================================
echo Configuration Ganache pour AgroDeFi
echo ===================================================
echo.

REM Installer ganache-cli globalement si pas deja installe
where ganache-cli >nul 2>nul
if %errorlevel% neq 0 (
    echo Installation de ganache-cli...
    npm install -g ganache-cli
    if %errorlevel% neq 0 (
        echo ERREUR: Impossible d'installer ganache-cli
        pause
        exit /b 1
    )
)

echo Demarrage de Ganache avec un mnemonic fixe...
echo.
echo Mnemonic: test test test test test test test test test test test junk
echo Port: 7545
echo Network ID: 5777
echo.

ganache-cli -m "test test test test test test test test test test test junk" -p 7545 --networkId 5777 --accounts 10 --defaultBalanceEther 100

pause