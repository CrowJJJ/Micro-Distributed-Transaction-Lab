@echo off
REM 啟動所有微服務的腳本 (Windows)

echo 🚀 Starting Micro-Distributed-Transaction-Lab...
echo.

REM Check if Docker is running
docker info >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker is not running. Please start Docker and try again.
    exit /b 1
)

REM Navigate to infrastructure directory
cd /d "%~dp0"

echo 📦 Building and starting services...
docker-compose up -d --build

echo.
echo ⏳ Waiting for services to be healthy...
timeout /t 10 /nobreak >nul

echo.
echo ✅ Services started successfully!
echo.
echo 📊 Service Status:
docker-compose ps

echo.
echo 🌐 Service URLs:
echo   - API Gateway:         http://localhost:8080
echo   - Accounting Service:  http://localhost:5000
echo   - Member Service:      http://localhost:5001
echo   - Booking Service:     http://localhost:5002
echo   - RabbitMQ Management: http://localhost:15672 (guest/guest)
echo.
echo 📝 View logs with: docker-compose logs -f [service-name]
echo 🛑 Stop services with: docker-compose down
echo.
pause
