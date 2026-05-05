@echo off
setlocal enabledelayedexpansion

echo 🦊 Iniciando instalacion automatica de BotMaRe...
echo --------------------------------------------------

:: 1. Verificar Node.js
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js no esta instalado. 
    echo Por favor, instalalo desde https://nodejs.org/ antes de continuar.
    pause
    exit /b
)

:: 2. Instalar dependencias
echo [1/4] Instalando dependencias de la raiz...
call npm install

echo [2/4] Instalando dependencias del Manager API...
cd manager-api
call npm install
cd ..

echo [3/4] Instalando dependencias del Bot Engine...
cd bot-engine
call npm install
cd ..

echo [4/4] Instalando dependencias del Dashboard...
cd dashboard
call npm install
cd ..

:: 3. Configurar archivos .env
echo Configurando archivos de entorno (.env)...

if not exist "bot-engine\.env" (
    echo Creando bot-engine/.env desde el ejemplo...
    copy "bot-engine\.env.example" "bot-engine\.env"
)

if not exist "dashboard\.env" (
    echo Creando dashboard/.env desde el ejemplo...
    copy "dashboard\.env.example" "dashboard\.env"
)

echo.
echo --------------------------------------------------
echo ✅ INSTALACION COMPLETADA CON EXITO
echo.
echo 📝 PROXIMOS PASOS:
echo 1. Abre bot-engine/.env y pon tus API Keys.
echo 2. Ejecuta 'manager.bat' para iniciar el sistema.
echo --------------------------------------------------
pause
