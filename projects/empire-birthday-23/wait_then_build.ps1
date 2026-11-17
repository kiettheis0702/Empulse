$ErrorActionPreference = 'Stop'
for ($birthdayAttempt = 0; $birthdayAttempt -lt 40; $birthdayAttempt++) {
    $birthdayFreeGB = (Get-CimInstance Win32_OperatingSystem).FreePhysicalMemory / 1MB
    $birthdayJobs = @(Get-CimInstance Win32_Process | Where-Object {
        ($_.Name -eq 'ffmpeg.exe') -or
        ($_.Name -match 'python|node' -and $_.CommandLine -match 'vidgen build|run_serial.py build|jest|vitest|pytest|render.mjs|next build')
    })
    if ($birthdayFreeGB -ge 8 -and $birthdayJobs.Count -eq 0) {
        Write-Output ('Ready: {0:N2} GB physical RAM free; no heavy build detected.' -f $birthdayFreeGB)
        & .\.venv\Scripts\python -u projects/empire-birthday-23/run_serial.py build projects/empire-birthday-23/project.json
        exit $LASTEXITCODE
    }
    if ($birthdayAttempt % 4 -eq 0) {
        Write-Output ('Waiting: {0:N2} GB physical RAM free; {1} heavy processes.' -f $birthdayFreeGB, $birthdayJobs.Count)
    }
    Start-Sleep -Seconds 15
}
Write-Output 'Resource gate still closed after ten minutes; no build started.'
exit 2
