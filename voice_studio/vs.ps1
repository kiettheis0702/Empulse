<#
.SYNOPSIS
Shortcut runner cho ViVoice Studio (tự trỏ cache & venv sang D:\AI\VoiceStudio).
Ví dụ:
  .\voice_studio\vs.ps1 voices
  .\voice_studio\vs.ps1 speak --voice empire-nam --text "Xin chào các bạn!"
  .\voice_studio\vs.ps1 enroll "D:\video_mau.mp4" --name "Giọng Mới"
  .\voice_studio\vs.ps1 ui                   # VIVOICE_UI > cài đặt đã lưu > Gradio
  .\voice_studio\vs.ps1 ui --gradio --port 7867
#>
$ErrorActionPreference = "Stop"
$env:VOICE_STUDIO_ROOT = "D:\AI\VoiceStudio"
$env:HF_HOME = "D:\AI\VoiceStudio\cache\huggingface"
$env:HUGGINGFACE_HUB_CACHE = "D:\AI\VoiceStudio\cache\huggingface\hub"
$env:TORCH_HOME = "D:\AI\VoxCPM\cache\torch"
$env:TEMP = "D:\AI\VoiceStudio\temp"
$env:TMP = "D:\AI\VoiceStudio\temp"

$repoRoot = Split-Path -Parent $PSScriptRoot
Push-Location $repoRoot
try {
    if (!$args.Count) { $args = @("ui") }
    & "D:\AI\VoiceStudio\.venv\Scripts\python.exe" -m voice_studio @args
    exit $LASTEXITCODE
} finally {
    Pop-Location
}
