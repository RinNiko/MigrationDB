@echo off
echo MigrationDB Database Manager
echo ===========================
echo.

echo Checking if Docker is running...
docker --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Docker is not installed or not running!
    echo Please install Docker Desktop and start it.
    pause
    exit /b 1
)

echo.
echo Choose an option:
echo 1. Start database
echo 2. Stop database
echo 3. Restart database
echo 4. View database logs
echo 5. Connect to database
echo 6. Exit
echo.

set /p choice="Enter your choice (1-6): "

if "%choice%"=="1" (
    echo Starting database...
    docker-compose -f config/docker-compose.yml up -d
    echo Database started successfully!
    pause
    goto menu
)

if "%choice%"=="2" (
    echo Stopping database...
    docker-compose -f config/docker-compose.yml down
    echo Database stopped successfully!
    pause
    goto menu
)

if "%choice%"=="3" (
    echo Restarting database...
    docker-compose -f config/docker-compose.yml restart
    echo Database restarted successfully!
    pause
    goto menu
)

if "%choice%"=="4" (
    echo Viewing database logs...
    docker-compose -f config/docker-compose.yml logs -f
    pause
    goto menu
)

if "%choice%"=="5" (
    echo Connecting to database...
    docker exec -it migrationdb_postgres psql -U postgres -d migrationdb
    pause
    goto menu
)

if "%choice%"=="6" (
    echo Goodbye!
    exit /b 0
)

echo Invalid choice. Please try again.
pause
goto menu 