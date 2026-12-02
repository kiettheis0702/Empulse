@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
set "PORT=%~1"
if "%PORT%"=="" set "PORT=8888"
echo ====================================================================
echo   GEN-VIDEO UNIFIED STUDIO HUB (Gen Video + Voice Studio + Edit)
echo   Dang mo cong Web UI tai: http://127.0.0.1:%PORT%
echo ====================================================================
".\.venv\Scripts\python.exe" -m studio_hub --port %PORT%
pause
