@echo off
title BidVelocity Microservices Terminator
echo Stopping all BidVelocity microservice processes on ports 8761, 8080, 8081, 8082, 8083, 8084...

for %%P in (8761 8080 8081 8082 8083 8084) do (
    for /f "tokens=5" %%a in ('netstat -aon ^| findstr :%%P ^| findstr LISTENING') do (
        echo Killing process PID %%a on port %%P...
        taskkill /f /pid %%a >nul 2>&1
    )
)

echo All services stopped successfully.
