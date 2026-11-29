@echo off
echo ========================================================
echo   BidVelocity - Global Internet Launcher (100%% Free)
echo ========================================================
echo.
if not exist "%~dp0cloudflared.exe" (
    echo [INFO] Downloading cloudflared tunnel client...
    powershell -Command "Invoke-WebRequest -Uri 'https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe' -OutFile '%~dp0cloudflared.exe' -UseBasicParsing"
)

echo [INFO] Connecting BidVelocity (port 5173) to Cloudflare global network...
echo [INFO] Your live HTTPS website URL will be displayed below.
echo.
"%~dp0cloudflared.exe" tunnel --url http://localhost:5173
pause
