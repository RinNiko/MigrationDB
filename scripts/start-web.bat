@echo off
echo Starting MigrationDB Web Interface...
echo.

REM Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Docker is not running. Please start Docker Desktop first.
    pause
    exit /b 1
)

REM Navigate to config directory
cd /d "%~dp0..\config"

REM Stop any existing containers
echo Stopping existing containers...
docker-compose -f docker-compose-web.yml down

REM Build and start the web application
echo Building and starting web application...
docker-compose -f docker-compose-web.yml up --build -d

REM Wait for services to be ready
echo Waiting for services to start...
timeout /t 10 /nobreak >nul

REM Check if services are running
echo Checking service status...
docker-compose -f docker-compose-web.yml ps

echo.
echo MigrationDB Web Interface is starting...
echo.
echo Access the web interface at: http://localhost:3000
echo Database is available at: localhost:5432
echo.
echo To stop the services, run: docker-compose -f docker-compose-web.yml down
echo To view logs, run: docker-compose -f docker-compose-web.yml logs -f
echo.
pause 