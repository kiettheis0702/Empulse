$ErrorActionPreference = 'Stop'
$root = (Resolve-Path -LiteralPath "$PSScriptRoot\..\..").Path
$base = Join-Path $root 'work\skyrelay\local'
$lib = 'C:\AI_Factory\ComfyUI_windows_portable'
if ((Get-CimInstance -ClassName Win32_OperatingSystem).FreePhysicalMemory -lt 8MB) { throw "Not enough free RAM" }
if (Get-NetTCPConnection -State Listen -LocalPort 17941 -ErrorAction SilentlyContinue) { throw "Port occupied" }
foreach ($sub in 'input','output','user','tmp','models') {
    New-Item -ItemType Directory -Path (Join-Path $base $sub) -Force | Out-Null
}
$env:OMP_NUM_THREADS="1"
$env:MKL_NUM_THREADS="1"
$env:OPENBLAS_NUM_THREADS="1"
$env:NUMEXPR_NUM_THREADS="1"
$env:TOKENIZERS_PARALLELISM="false"
$env:HF_HUB_DISABLE_TELEMETRY="1"
$env:HF_HUB_OFFLINE="1"
$env:PYTHONUTF8="1"
$env:PYTHONDONTWRITEBYTECODE="1"
Set-Location -LiteralPath $base
"skyrelay_models:
  base_path: D:/AI/comfy_models/portable-models-2026-11-23
  text_encoders: text_encoders/split_files/text_encoders
  vae: vae/split_files/vae" | Set-Content -LiteralPath "$base\models.yaml" -Encoding utf8
& "$lib\python_embeded\python.exe" -s -B -u "$lib\ComfyUI\main.py" --windows-standalone-build --offline --disable-all-custom-nodes --base-directory $base --extra-model-paths-config "$base\models.yaml" --temp-directory "$base\tmp" --user-directory "$base\user" --disable-auto-launch --listen 127.0.0.1 --port 17941 --reserve-vram 1.0 --bf16-unet --fp32-vae --use-pytorch-cross-attention --disable-pinned-memory --cache-none --verbose INFO *> "$base\comfy.log"
