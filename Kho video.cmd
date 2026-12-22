@echo off
setlocal
cd /d "%~dp0"
".venv\Scripts\python.exe" -X utf8 -m media_common.video_library --open
if errorlevel 1 pause
