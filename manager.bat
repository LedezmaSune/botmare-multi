@echo off
setlocal enabledelayedexpansion
title BotMaRe - Panel de Control (Multi-Instancia)
color 0b

:: Cargar API KEY desde .env
if exist .env (
    for /f "tokens=1,2 delims==" %%a in (.env) do (
        if "%%a"=="MASTER_API_KEY" set "API_KEY=%%b"
    )
)

:MENU
cls
echo ========================================================
echo.          🤖 BOTMARE MULTI-INSTANCIA MANAGER 🤖
echo ========================================================
echo.
echo  [ ESTADO DE SERVICIOS ]
npx pm2 list | findstr "online" >nul
if %errorlevel% equ 0 (
    echo  ESTADO: [ ACTIVOS ^(PM2^) ]
) else (
    echo  ESTADO: [ DETENIDO ]
)
echo.
echo  [ 1 ] INSTALACION Y SETUP
echo  1. Instalar/Reparar Dependencias
echo.
echo  [ 2 ] GESTION PM2 (PRODUCCION)
echo  2. INICIAR TODO (Manager + Bots)
echo  3. DETENER TODO
echo  4. VER MONITOR (PM2 Monit)
echo  5. VER LOGS (Tiempo Real)
echo.
echo  [ 3 ] DESARROLLO Y RED
echo  6. Iniciar Dashboard (Dev Mode)
echo  7. Iniciar Tunel Cloudflare (Master)
echo  M. Abrir MASTER DASHBOARD
echo.
echo  [ 4 ] MANTENIMIENTO Y EXPANSIÓN
echo  8. Limpiar Puertos (9000-9005)
echo  D. DEPLOY: Instalar Bot desde GitHub
echo  9. Salir
echo.
echo ========================================================
set /p opcion=">> Seleccione una opcion: "

if "%opcion%"=="1" goto FASE1
if "%opcion%"=="2" goto INICIAR_PM2
if "%opcion%"=="3" goto DETENER_PM2
if "%opcion%"=="4" goto LISTA_PM2
if "%opcion%"=="5" goto LOGS_PM2
if "%opcion%"=="6" goto FRONTEND
if "%opcion%"=="7" goto TUNNEL
if "%opcion%"=="M" goto MASTER_UI
if "%opcion%"=="m" goto MASTER_UI
if "%opcion%"=="D" goto DEPLOY_GIT
if "%opcion%"=="d" goto DEPLOY_GIT
if "%opcion%"=="8" goto KILL_PORTS
if "%opcion%"=="9" exit

goto MENU

:FASE1
cls
echo ========================================================
echo.          FASE 1: INSTALANDO DEPENDENCIAS
echo ========================================================
echo [1/4] Instalando dependencias de la raiz...
call npm install
echo [2/4] Instalando dependencias del Manager API...
cd manager-api && call npm install && cd ..
echo [3/4] Instalando dependencias del Bot Engine...
cd bot-engine && call npm install && cd ..
echo [4/4] Instalando dependencias del Dashboard...
cd dashboard && call npm install && cd ..
echo.
echo ✅ FASE 1 COMPLETADA
pause
goto MENU

:INICIAR_PM2
cls
echo Iniciando Manager y Bots con PM2...
echo Limpiando procesos antiguos de la memoria de PM2...
call npx pm2 delete all >nul 2>&1
call npm run start
echo.
echo ✅ Procesos iniciados en segundo plano.
pause
goto MENU

:DETENER_PM2
cls
echo Deteniendo todos los procesos de PM2...
call npm run stop
echo.
echo ✅ Procesos detenidos.
pause
goto MENU

:LISTA_PM2
cls
echo [!] Abriendo monitor de PM2...
npx pm2 monit
goto MENU

:LOGS_PM2
cls
echo ========================================================
echo.          LOGS EN TIEMPO REAL (Ctrl+C para salir)
echo ========================================================
call npm run logs
goto MENU

:FRONTEND
cls
echo ========================================================
echo.           INICIANDO DASHBOARD FRONTEND
echo ========================================================
echo [Nota: Se abrira en una nueva ventana]
start cmd /c "title BotMaRe Dashboard && cd dashboard && npm run dev"
echo ✅ Dashboard ejecutandose en modo desarrollo.
pause
goto MENU

:TUNNEL
cls
echo ========================================================
echo.          INICIANDO CLOUDFLARE QUICK TUNNEL
echo ========================================================
echo [Nota: Se abrira en una nueva ventana para exponer el Bot 1 (Puerto 9001)]
start cmd /c "title Cloudflare Tunnel && cloudflared tunnel --url http://localhost:9001"
echo ✅ Tunnel iniciado en otra ventana.
pause
goto MENU

:MASTER_UI
cls
echo ========================================================
echo.           ABRIENDO MASTER DASHBOARD
echo ========================================================
echo [Nota: Se abrira en tu navegador predeterminado]
start http://localhost:9001/master
echo ✅ Abierto en http://localhost:9001/master
pause
goto MENU

:DEPLOY_GIT
cls
echo ========================================================
echo.          DEPLOY: INSTALAR BOT DESDE GITHUB
echo ========================================================
echo.
if "%API_KEY%"=="" (
    echo [ERROR] No se encontro la MASTER_API_KEY en el archivo .env
    pause
    goto MENU
)

set /p repo=">> Pega la URL del repositorio (Git): "
set /p bname=">> Dale un nombre a este bot: "
echo.
echo [!] Enviando orden de deploy segura al API (Puerto 9000)...
curl -X POST http://localhost:9000/bots/deploy ^
     -H "Content-Type: application/json" ^
     -H "x-api-key: %API_KEY%" ^
     -d "{\"repoUrl\": \"%repo%\", \"name\": \"%bname%\"}"
echo.
echo ✅ Proceso enviado. Revisa los logs o el monitor para ver el progreso.
pause
goto MENU

:KILL_PORTS
cls
echo ========================================================
echo.          LIBERANDO PUERTOS (9000 - 9005)
echo ========================================================
echo Buscando y deteniendo tareas atascadas...
for /L %%p in (9000,1,9005) do (
    for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":%%p "') do (
        if "%%a" neq "0" (
            echo Matando proceso con PID: %%a (Puerto %%p)
            taskkill /F /PID %%a >nul 2>&1
        )
    )
)
echo.
echo ✅ Limpieza terminada. Puertos listos para usar.
pause
goto MENU
