@echo off
REM Hotel Yüksel - Database Backup Script (Windows)
REM Erstellt automatische Backups der MySQL-Datenbank

echo ============================================
echo  Hotel Yueksel - Database Backup
echo ============================================
echo.

REM Konfiguration
set BACKUP_DIR=backups
set CONTAINER_NAME=hotel-db
set DB_NAME=hoteldb
set DB_PASSWORD=hotel123

REM Zeitstempel generieren
for /f "tokens=2 delims==" %%a in ('wmic OS Get localdatetime /value') do set "dt=%%a"
set TIMESTAMP=%dt:~0,8%_%dt:~8,6%
set BACKUP_FILE=%BACKUP_DIR%\hotel_yuksel_%TIMESTAMP%.sql

REM Backup-Verzeichnis erstellen
if not exist %BACKUP_DIR% mkdir %BACKUP_DIR%

echo Starte Backup...
echo Zeitstempel: %TIMESTAMP%
echo Datenbank: %DB_NAME%
echo.

REM Backup erstellen
docker exec %CONTAINER_NAME% mysqldump -u root -p%DB_PASSWORD% %DB_NAME% > %BACKUP_FILE%

if %errorlevel% equ 0 (
    echo.
    echo [OK] Backup erfolgreich: %BACKUP_FILE%
    
    REM Dateigröße anzeigen
    for %%A in (%BACKUP_FILE%) do set SIZE=%%~zA
    set /a SIZE_KB=%SIZE%/1024
    echo Groesse: %SIZE_KB% KB
    
    REM Anzahl Backups zählen
    for /f %%A in ('dir /b %BACKUP_DIR%\*.sql 2^>nul ^| find /c /v ""') do set COUNT=%%A
    echo Verbleibende Backups: %COUNT%
) else (
    echo.
    echo [FEHLER] Backup fehlgeschlagen!
    pause
    exit /b 1
)

echo.
echo [OK] Fertig!
echo.
pause
