@echo off
REM This script will help you set up the MySQL database

echo ======================================
echo Setting up Event Handler Database
echo ======================================
echo.
echo Step 1: Create the database if it doesn't exist
echo.

mysql -u root -proot -e "CREATE DATABASE IF NOT EXISTS event_handler_db;" 2>nul

if %ERRORLEVEL% EQU 0 (
    echo [SUCCESS] Database 'event_handler_db' created or already exists
    echo.
    echo Step 2: Verifying tables...
    mysql -u root -proot event_handler_db -e "SHOW TABLES;" 2>nul
    if %ERRORLEVEL% EQU 0 (
        echo [SUCCESS] Can connect to database
    ) else (
        echo [ERROR] Cannot connect to database with credentials: root/root
        echo Please verify:
        echo - MySQL password for root user is "root"
        echo - MySQL is accessible at localhost:3306
    )
) else (
    echo [ERROR] Cannot connect to MySQL with credentials: root/root
    echo.
    echo Common issues:
    echo 1. MySQL root password is not "root"
    echo 2. MySQL service is not running
    echo 3. MySQL is installed but needs to be started
    echo.
    echo To fix:
    echo - Check MySQL password and update .env DB_PASS value
    echo - Or run: mysql -u root -p (and enter your actual password)
)

echo.
pause
