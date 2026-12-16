@echo off
REM Script simplificado para iniciar todo el sistema SafeRoads

title Sistema SafeRoads - Inicializador

echo.
echo ================================================
echo    Sistema SafeRoads - Notificaciones
echo ================================================
echo.

REM Cambiar al directorio del script
cd /d "%~dp0"

REM Verificar que estamos en el directorio correcto
if not exist "iniciar_sistema.py" (
    echo Error: No se encuentra iniciar_sistema.py
    echo Verifique que este en el directorio correcto
    pause
    exit /b 1
)

echo Iniciando sistema completo...
echo.

REM Ejecutar el script Python principal
python iniciar_sistema.py

REM Si el script termina, pausar
pause
