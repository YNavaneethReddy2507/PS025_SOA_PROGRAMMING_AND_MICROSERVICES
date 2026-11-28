@echo off
title PS025 Microservices Launcher
echo ======================================================================
echo Starting PS025 Real-Time Distributed Bidding Engine Microservices
echo ======================================================================

set JAVA_HOME=C:\Users\navan\Downloads\contents\sts-4.18.0.RELEASE\plugins\org.eclipse.justj.openjdk.hotspot.jre.full.win32.x86_64_17.0.6.v20230204-1729\jre
set PATH=%JAVA_HOME%\bin;%PATH%
set SPRING_DATASOURCE_USERNAME=root
set SPRING_DATASOURCE_PASSWORD=Nani@2507

echo [1/6] Launching Eureka Server (Port 8761)...
start "Eureka-Server (8761)" cmd /k "title Eureka-Server (8761) && cd /d D:\SOA\eureka-server && java -jar target\eureka-server-1.0.0-SNAPSHOT.jar"

echo Waiting 12 seconds for Eureka Server to register...
ping 127.0.0.1 -n 13 >nul

echo [2/6] Launching API Gateway (Port 8080)...
start "API-Gateway (8080)" cmd /k "title API-Gateway (8080) && cd /d D:\SOA\api-gateway && java -jar target\api-gateway-1.0.0-SNAPSHOT.jar"

echo [3/6] Launching Auth Service (Port 8081)...
start "Auth-Service (8081)" cmd /k "title Auth-Service (8081) && cd /d D:\SOA\auth-service && set SPRING_DATASOURCE_USERNAME=root&& set SPRING_DATASOURCE_PASSWORD=Nani@2507&& java -jar target\auth-service-1.0.0-SNAPSHOT.jar"

echo [4/6] Launching Auction Service (Port 8082)...
start "Auction-Service (8082)" cmd /k "title Auction-Service (8082) && cd /d D:\SOA\auction-service && set SPRING_DATASOURCE_USERNAME=root&& set SPRING_DATASOURCE_PASSWORD=Nani@2507&& java -jar target\auction-service-1.0.0-SNAPSHOT.jar"

echo [5/6] Launching Bidding Service (Port 8083)...
start "Bidding-Service (8083)" cmd /k "title Bidding-Service (8083) && cd /d D:\SOA\bidding-service && set SPRING_DATASOURCE_USERNAME=root&& set SPRING_DATASOURCE_PASSWORD=Nani@2507&& java -jar target\bidding-service-1.0.0-SNAPSHOT.jar"

echo [6/6] Launching Payment Service (Port 8084)...
start "Payment-Service (8084)" cmd /k "title Payment-Service (8084) && cd /d D:\SOA\payment-service && set SPRING_DATASOURCE_USERNAME=root&& set SPRING_DATASOURCE_PASSWORD=Nani@2507&& java -jar target\payment-service-1.0.0-SNAPSHOT.jar"

echo ======================================================================
echo All 6 microservices have been launched in separate terminal windows!
echo - Eureka Registry: http://localhost:8761
echo - API Gateway:     http://localhost:8080
echo - Auth Service:    http://localhost:8081
echo - Auction Service: http://localhost:8082
echo - Bidding Service: http://localhost:8083
echo - Payment Service: http://localhost:8084
echo ======================================================================
