@echo off
chcp 65001 >nul
setlocal
if not defined VOICE_STUDIO_ROOT set "VOICE_STUDIO_ROOT=D:\AI\VoiceStudio"
set "HF_HOME=%VOICE_STUDIO_ROOT%\cache\huggingface"
set "TORCH_HOME=D:\AI\VoxCPM\cache\torch"
if not exist "%TORCH_HOME%" set "TORCH_HOME=%VOICE_STUDIO_ROOT%\cache\torch"
set "TEMP=%VOICE_STUDIO_ROOT%\temp"
set "TMP=%VOICE_STUDIO_ROOT%\temp"
cd /d "%~dp0\.."
echo =========================================================
echo   ViVoice Studio - Clone Giong ^& TTS Tieng Viet 48 kHz
echo   Đang mở ViVoice theo VIVOICE_UI hoặc cài đặt đã lưu
echo =========================================================
"%VOICE_STUDIO_ROOT%\.venv\Scripts\python.exe" -m voice_studio ui
pause
