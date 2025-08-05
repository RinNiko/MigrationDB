@echo off
echo Starting GenAI Toolbox with PostgreSQL...
echo.

echo Checking if Docker is running...
docker --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Docker is not installed or not running!
    echo Please install Docker Desktop and start it.
    pause
    exit /b 1
)

echo Starting PostgreSQL database...
docker-compose -f config/docker-compose.yml up -d

echo.
echo Waiting for database to be ready...
timeout /t 5 /nobreak >nul

echo Starting GenAI Toolbox...
set POSTGRES_HOST=localhost
set POSTGRES_PORT=5432
set POSTGRES_DATABASE=migrationdb
set POSTGRES_USER=postgres
set POSTGRES_PASSWORD=postgres123

toolbox.exe --prebuilt postgres --port 5000

echo.
echo Toolbox is running! You can now connect to it.
echo.
pause 