@echo off
REM Ejecuta la API .NET, el Worker Python y el Frontend Next.js en ventanas separadas.
REM Doble clic o: run-backends.bat

set "ROOT=%~dp0"
set "API=%ROOT%Auditor.Api\apinet\apinet"
set "WORKER=%ROOT%Auditor.Worker"
set "FRONTEND=%ROOT%frontend\my-app"

if not exist "%API%" (
    echo No se encontro la API en: %API%
    pause
    exit /b 1
)
if not exist "%WORKER%" (
    echo No se encontro el Worker en: %WORKER%
    pause
    exit /b 1
)
if not exist "%FRONTEND%" (
    echo No se encontro el Frontend en: %FRONTEND%
    pause
    exit /b 1
)

echo Iniciando API .NET, Worker Python y Frontend Next.js...
start "Auditor API (.NET)" cmd /k "cd /d "%API%" && echo === Auditor API === && dotnet run"
timeout /t 2 /nobreak >nul
start "Auditor Worker (Python)" cmd /k "cd /d "%WORKER%" && echo === Auditor Worker === && python main.py"
timeout /t 2 /nobreak >nul
start "Auditor Fiscal Frontend (Next.js)" cmd /k "cd /d "%FRONTEND%" && echo === Auditor Fiscal IA - Frontend === && npm run dev"
echo Listo. Se abrieron tres ventanas.
pause
