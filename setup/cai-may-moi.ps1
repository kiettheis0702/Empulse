<#
.SYNOPSIS
Cài Vidempire trên máy Windows mới. Chạy lại được nhiều lần: phần đã có sẽ được bỏ qua.
.EXAMPLE
powershell -ExecutionPolicy Bypass -File setup\cai-may-moi.ps1 -Pack "E:\gen-video-goi-rieng.zip"
#>
param(
    [string]$VoiceRoot,      # Nơi để model và giọng. Mặc định D:\AI\VoiceStudio, không có ổ D thì C:\AI\VoiceStudio
    [string]$Pack,           # Gói riêng tạo bằng transfer.py pack trên máy cũ
    [switch]$RestoreAssistantSettings, # Chỉ lấy ghi nhớ và quy tắc khi chọn rõ
    [switch]$SkipVoice       # Chỉ cài phần dựng hình, bỏ ViVoice và model
)
$ErrorActionPreference = "Stop"
$repo = Split-Path -Parent $PSScriptRoot
$env:PYTHONUTF8 = "1"

function Step($text) { Write-Host "`n== $text" -ForegroundColor Cyan }
function Run {
    $exe = $args[0]
    # Giữ kiểu mảng: một tham số lẻ mà splat dạng chuỗi sẽ bị tách từng ký tự.
    $rest = @($args | Select-Object -Skip 1)
    & $exe @rest
    if ($LASTEXITCODE) { throw "Lệnh lỗi ($LASTEXITCODE): $exe $rest" }
}
function Update-Path {
    $env:Path = @([Environment]::GetEnvironmentVariable("Path", "Machine"),
                  [Environment]::GetEnvironmentVariable("Path", "User"), $env:Path) -join ";"
}
function Add-App($command, $id) {
    if (Get-Command $command -ErrorAction SilentlyContinue) { return }
    Write-Host "Cài $id"
    Run winget install --id $id -e --source winget --accept-package-agreements --accept-source-agreements
    Update-Path
    if (!(Get-Command $command -ErrorAction SilentlyContinue)) { throw "Đã cài $id nhưng chưa thấy lệnh $command. Mở PowerShell mới rồi chạy lại." }
}

if ($RestoreAssistantSettings -and !$Pack) { throw "-RestoreAssistantSettings cần có -Pack." }
if ($Pack) { $Pack = (Resolve-Path -LiteralPath $Pack).Path }
if (!$VoiceRoot) { $VoiceRoot = $env:VOICE_STUDIO_ROOT }
if (!$VoiceRoot) { $VoiceRoot = if (Test-Path "D:\") { "D:\AI\VoiceStudio" } else { "C:\AI\VoiceStudio" } }
$voicePython = "$VoiceRoot\.venv\Scripts\python.exe"

Step "1/6 Chương trình nền"
Add-App git Git.Git
Add-App uv astral-sh.uv
Add-App ffmpeg Gyan.FFmpeg.Essentials
Add-App node OpenJS.NodeJS.LTS
$chrome = @("$env:ProgramFiles", "${env:ProgramFiles(x86)}", "$env:LOCALAPPDATA") |
    Where-Object { Test-Path "$_\Google\Chrome\Application\chrome.exe" }
if (!$chrome) { Run winget install --id Google.Chrome -e --source winget --accept-package-agreements --accept-source-agreements }

Step "2/6 Python dựng video"
# Git không giữ các thư mục này, nhưng build.sh của project ghi thẳng vào đó.
foreach ($dir in "output", "work", "input") { New-Item -ItemType Directory -Force "$repo\$dir" | Out-Null }
if (!(Test-Path "$repo\.venv\Scripts\python.exe")) { Run uv venv --python 3.13 --seed "$repo\.venv" }
Run uv pip install --python "$repo\.venv\Scripts\python.exe" -r "$PSScriptRoot\requirements-repo-lock.txt"

Step "3/6 Thư mục giọng và dữ liệu chuyển máy"
$env:VOICE_STUDIO_ROOT = $VoiceRoot
$env:VOICE_STUDIO_PYTHON = $voicePython
$env:WHISPER_MODEL_DIR = "$VoiceRoot\models\whisper-large-v3-turbo"
foreach ($name in "VOICE_STUDIO_ROOT", "VOICE_STUDIO_PYTHON", "WHISPER_MODEL_DIR") {
    [Environment]::SetEnvironmentVariable($name, [Environment]::GetEnvironmentVariable($name), "User")
}
if ($Pack) {
    $restore = @("$PSScriptRoot\transfer.py", "restore", "--pack", $Pack)
    if ($RestoreAssistantSettings) { $restore += "--assistant-settings" }
    Run "$repo\.venv\Scripts\python.exe" @restore
}

Step "4/6 Thư viện nhạc Lemo-Opuscar"
Push-Location $repo
try { Run "$repo\.venv\Scripts\python.exe" -m vidgen lemo setup } finally { Pop-Location }

if ($SkipVoice) { Write-Host "`nĐã bỏ qua ViVoice (-SkipVoice)." -ForegroundColor Yellow }
else {
    Step "5/6 ViVoice (tải khoảng 12 GB)"
    if (!(Get-Command nvidia-smi -ErrorAction SilentlyContinue)) {
        Write-Warning "Không thấy card NVIDIA. Giọng VieNeu chạy CPU rất chậm, VoxCPM2 cần GPU."
    }
    if (!(Test-Path $voicePython)) { Run uv venv --python 3.12 "$VoiceRoot\.venv" }
    # Phần scoring cuối file chỉ dùng để chấm điểm giọng, không cần khi làm video.
    $lock = (Get-Content -Raw -Encoding UTF8 "$repo\voice_studio\requirements-lock.txt") -split "# scoring" | Select-Object -First 1
    $wheel = ([Uri]"$PSScriptRoot\wheels\voxcpm-0.0.0-py3-none-any.whl").AbsoluteUri
    $lock = $lock -replace "(?m)^voxcpm @ \S+", "voxcpm @ $wheel"
    $list = "$env:TEMP\gen-video-voice-lock.txt"
    [IO.File]::WriteAllText($list, $lock)
    Run uv pip install --python $voicePython -r $list
    Run $voicePython "$PSScriptRoot\fetch_models.py"
    # Keep the starter catalog without publishing any recordings.
    Run powershell -NoProfile -ExecutionPolicy Bypass -File "$repo\voice_studio\vs.ps1" bank import-presets --starter
}

Step "6/6 Kiểm tra"
Push-Location $repo
try {
    Run "$repo\.venv\Scripts\python.exe" -m vidgen doctor
    if (!$SkipVoice) {
        Run powershell -NoProfile -ExecutionPolicy Bypass -File "$repo\voice_studio\vs.ps1" speak --voice vieneu-hai-dang --text "Máy mới đã sẵn sàng làm video." --out-dir "$VoiceRoot\outputs\thu-may-moi"
        Write-Host "Nghe thử: $VoiceRoot\outputs\thu-may-moi"
    }
} finally { Pop-Location }

Write-Host "`nXong. Đóng rồi mở lại Claude Code, Codex hoặc T3 Code để nhận biến môi trường mới." -ForegroundColor Green
