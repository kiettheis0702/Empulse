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
echo   Dang khoi dong giao dien Web tai http://127.0.0.1:7866/studio/
echo =========================================================
"D:\AI\VoiceStudio\.venv\Scripts\python.exe" -m voice_studio studio --port 7866
pause
