@echo off
setlocal
if not exist "%~dp0index.html" (
    echo Ekstrak seluruh paket Altaira dahulu. File index.html belum ditemukan.
    pause
    exit /b 1
)
start "" "%~dp0index.html"
endlocal
