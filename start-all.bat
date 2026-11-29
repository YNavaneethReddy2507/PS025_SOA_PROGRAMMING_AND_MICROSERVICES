@echo off
setlocal enabledelayedexpansion
title BidVelocity Microservices Launcher
echo ======================================================================
echo Starting BidVelocity Distributed Auction Engine Microservices
echo ======================================================================

set "ROOT_DIR=%~dp0"
if exist "%ROOT_DIR%.env" (
    echo Loading environment variables from .env...
    for /f "usebackq tokens=1,* delims==" %%A in ("%ROOT_DIR%.env") do (
        set "line=%%A"
        if not "!line!"=="" if not "!line:~0,1!"=="#" set "%%A=%%B"
    )
)

if defined JAVA_HOME (
    set "JAVA_BIN=%JAVA_HOME%\bin\java.exe"
) else (
    set "JAVA_BIN=java"
)

if "%JWT_SECRET%"=="" (
    echo [ERROR] JWT_SECRET is not set. Configure JWT_SECRET in .env or environment before starting.
    exit /b 1
)
if "%SPRING_DATASOURCE_PASSWORD%"=="" (
    echo [ERROR] SPRING_DATASOURCE_PASSWORD is not set. Configure DB credentials in .env or environment.
    exit /b 1
)
if "%SPRING_DATASOURCE_USERNAME%"=="" set "SPRING_DATASOURCE_USERNAME=root"

echo [1/6] Launching Eureka Server (Port 8761)...
start "Eureka-Server (8761)" cmd /k "title Eureka-Server (8761) && cd /d "%ROOT_DIR%eureka-server" && "%JAVA_BIN%" -jar target\eureka-server-1.0.0-SNAPSHOT.jar"

echo Waiting 12 seconds for Eureka Server to register...
ping 127.0.0.1 -n 13 >nul

echo [2/6] Launching API Gateway (Port 8080)...
start "API-Gateway (8080)" cmd /k "title API-Gateway (8080) && cd /d "%ROOT_DIR%api-gateway" && "%JAVA_BIN%" -jar target\api-gateway-1.0.0-SNAPSHOT.jar"

echo [3/6] Launching Auth Service (Port 8081)...
start "Auth-Service (8081)" cmd /k "title Auth-Service (8081) && cd /d "%ROOT_DIR%auth-service" && "%JAVA_BIN%" -jar target\auth-service-1.0.0-SNAPSHOT.jar"

echo [4/6] Launching Auction Service (Port 8082)...
start "Auction-Service (8082)" cmd /k "title Auction-Service (8082) && cd /d "%ROOT_DIR%auction-service" && "%JAVA_BIN%" -jar target\auction-service-1.0.0-SNAPSHOT.jar"

echo [5/6] Launching Bidding Service (Port 8083)...
start "Bidding-Service (8083)" cmd /k "title Bidding-Service (8083) && cd /d "%ROOT_DIR%bidding-service" && "%JAVA_BIN%" -jar target\bidding-service-1.0.0-SNAPSHOT.jar"

echo [6/6] Launching Payment Service (Port 8084)...
start "Payment-Service (8084)" cmd /k "title Payment-Service (8084) && cd /d "%ROOT_DIR%payment-service" && "%JAVA_BIN%" -jar target\payment-service-1.0.0-SNAPSHOT.jar"

echo ======================================================================
echo All 6 microservices launched. Ensure Vite frontend is running if local.
echo - API Gateway: http://localhost:8080
echo ======================================================================
