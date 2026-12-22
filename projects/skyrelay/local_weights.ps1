$ErrorActionPreference = "Stop"
$repo = (Resolve-Path -LiteralPath "$PSScriptRoot\..\..").Path
$local = Join-Path $repo 'work\skyrelay\local'
$rev = '5df3a4a3ed0628002308022198249dbbbd045d09'
$files = [ordered]@{
    'diffusion_models/wan2.2_i2v_high_noise_14B_fp8_scaled.safetensors' = @(14294742832, '6122e79d55e0f235698d11d657f3b196c5273c830da00b2b013c5a048d5e6a42')
    'diffusion_models/wan2.2_i2v_low_noise_14B_fp8_scaled.safetensors' = @(14294742832,'5471a457b6ac404202a5fbe6c11595a3d5641fc766b00f38763f72303fffc21e')
    'loras/wan2.2_i2v_lightx2v_4steps_lora_v1_high_noise.safetensors' = @(1226977424,'d176c808d6fc461999b68e321efcb7501b20b8c3797523ed0df14f7d1deff11e')
    'loras/wan2.2_i2v_lightx2v_4steps_lora_v1_low_noise.safetensors' = @(1226977424,'024f21de095bc8fad9809ded3e9e49a2e170dcf27075da8145ba7d60d8aab7f9')
}
foreach ($name in $files.Keys) {
    $path = Join-Path "$local\models" $name
    $expected = $files[$name]
    New-Item -Path (Split-Path -Parent $path) -ItemType Directory -Force | Out-Null
    if (Test-Path -LiteralPath $path) {
        if ((Get-FileHash -Algorithm SHA256 -LiteralPath $path).Hash -ne $expected[1]) { throw 'Unexpected existing file' }
        continue
    }
    $part = "$path.part"
    $remaining = $expected[0]
    if (Test-Path -LiteralPath $part) { $remaining -= (Get-Item -LiteralPath $part).Length }
    if ((Get-PSDrive -Name C).Free -lt (30GB + $remaining)) { throw "Not enough free disk" }
    Write-Output "$(Get-Date -Format o) Fetching $name"
    if ($remaining -gt 0) {
        curl.exe -fsSL --retry 2 --retry-delay 3 --speed-limit 1024 --speed-time 60 -C - "https://huggingface.co/Comfy-Org/Wan_2.2_ComfyUI_Repackaged/resolve/$rev/split_files/$name" --output $part
        if ($LASTEXITCODE -ne 0) { throw "Asset transfer interrupted for $name" }
    }
    if ((Get-Item -LiteralPath $part).Length -ne $expected[0] -or (Get-FileHash -Algorithm SHA256 -LiteralPath $part).Hash -ne $expected[1]) { throw 'Weight verification failed' }
    Move-Item -LiteralPath $part -Destination $path
    Write-Output "$(Get-Date -Format o) Verified $name"
}
