@echo off
chcp 65001 >nul
setlocal
set "VOICE_STUDIO_ROOT=D:\AI\VoiceStudio"
set "HF_HOME=D:\AI\VoiceStudio\cache\huggingface"
set "TORCH_HOME=D:\AI\VoxCPM\cache\torch"
set "TEMP=D:\AI\VoiceStudio\temp"
set "TMP=D:\AI\VoiceStudio\temp"
cd /d "%~dp0\.."
echo =========================================================
echo   ViVoice Studio - Clone Giong ^& TTS Tieng Viet 48 kHz
echo   Đang mở ViVoice trên cổng 7865 theo VIVOICE_UI hoặc cài đặt đã lưu
echo =========================================================
"D:\AI\VoiceStudio\.venv\Scripts\python.exe" -m voice_studio ui --port 7865
pause
