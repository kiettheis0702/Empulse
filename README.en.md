<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/empulse-dark.svg">
    <img src="docs/readme/empulse-light.svg" width="257" alt="Empulse">
  </picture>
</h1>

<p align="center">
  <strong>Time your animation to Vietnamese narration.</strong><br>
  Turn scripts into MP4 video and SRT&nbsp;subtitles.
</p>

<p align="center">
  <a href="https://github.com/kiettheis0702/Empulse/actions/workflows/ci.yml"><img alt="Build status" src="https://github.com/kiettheis0702/Empulse/actions/workflows/ci.yml/badge.svg?branch=master"></a>
  <a href="#render-the-last-ray-of-sunlight">Demo</a> ·
  <a href="#studio-and-editing">Studio</a> ·
  <a href="README.md" lang="vi">Tiếng&nbsp;Việt</a>
</p>

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="docs/readme/demo.jpg">
  <img width="100%" src="docs/readme/demo.webp" alt="Three silent clips showing a cat on a sunny beach, two friends sharing a birthday cake and light scattering in the atmosphere.">
</picture>

<p align="center">
  <a href="projects/tia-nang-cuoi-v2/film.js#L158">The Last Ray of Sunlight</a> ·
  <a href="projects/nam-sau-gap-lai/README.md">Same Café Next Year?</a> ·
  <a href="projects/thu-bau-troi-xanh/film.js#L187">Why Is the Sky Blue?</a>
</p>

**Empulse** lets you write scripts in Studio, [sync motion to a spoken word](#from-script-to-motion) or [edit existing footage](HUONG-DAN-SU-DUNG.md#cắt-và-dựng-clip). Chrome or Edge renders the frames and FFmpeg mixes the audio locally. The films, Studio interface and detailed guides are in Vietnamese.

## Render The Last Ray of Sunlight

If the Sun just went dark, why does the cat still cast a shadow? Render the film on the left to find out. **The demo includes music and on-screen text.** Once the dependencies are installed, it runs offline. Narration is optional.

**Windows prerequisites** include Git, Python 3.10+, Chrome or Edge, and both `ffmpeg` and `ffprobe` on your `PATH`. Open PowerShell.

**1. Get a small checkout.** If you already have the repository, open its root directory and skip to step 2.

```powershell
git clone --depth 1 --filter=blob:none --sparse https://github.com/kiettheis0702/Empulse.git
cd Empulse
git sparse-checkout set vidgen media_common voicecard templates assets/music docs/readme `
  projects/tia-nang-cuoi-v2 projects/thu-bau-troi-xanh projects/nam-sau-gap-lai
```

**2. Install the renderer and run the demo.**

```powershell
python -m venv .venv
$py = ".\.venv\Scripts\python.exe"
& $py -m pip install -r requirements.txt
& $py -X utf8 -m vidgen doctor
& $py -X utf8 projects/tia-nang-cuoi-v2/demo.py
```

Open **`output/tia-nang-cuoi-v2.music.preview.mp4`**. The preview runs for about 46 seconds at 540 × 960 and 12 fps. At 12 seconds, the camera leaves the beach to follow the last ray of sunlight. See [the transition](projects/tia-nang-cuoi-v2/film.js#L617-L631) and [the Python score](projects/tia-nang-cuoi-v2/score.py).

<details>
<summary>Add narration and export subtitles</summary>

In the same PowerShell window, inspect the [nine scenes](projects/tia-nang-cuoi-v2/project.json). The `plan` command runs offline.

```powershell
$film = "projects/tia-nang-cuoi-v2/project.json"
& $py -X utf8 -m vidgen plan $film
```

This example uses Edge TTS. When audio is missing from the cache, `build` sends the narration text to the service over the network. Check providers and costs before running a project, including with `--preview`.

```powershell
& $py -X utf8 -m vidgen build $film --preview
& $py -X utf8 -m vidgen qa $film --widths 320,360,736
```

Open `output/tia-nang-cuoi-v2.preview.mp4`. This film [draws captions at fixed times](projects/tia-nang-cuoi-v2/film.js#L606), so check the timing if you change voices. Drop `--preview` for 1080 × 1920 at 60 fps. Both narrated builds write to `output/tia-nang-cuoi-v2.srt`. Save a copy of any hand edits before rebuilding.

</details>

<details>
<summary>Troubleshooting</summary>

- If `doctor` shows `[!!]` for FFmpeg or your browser, install the missing dependency and reopen PowerShell. Service keys marked `[--]` are optional.
- In a new PowerShell session, set `$py = ".\.venv\Scripts\python.exe"` again at the repo root.
- Run `demo.py` before adding narration. It generates the music file `tide.wav` if needed.

</details>

## From script to motion

Write the narration in `project.json` and control motion in `film.js`. In [the film about the sky](projects/thu-bau-troi-xanh/project.json), the blue label appears half a second before the narrator says “tán”, the first word in “tán xạ” (scattering). [The scene](projects/thu-bau-troi-xanh/film.js#L187) uses this expression.

```js
F.cueT('tanxa', 'tán', 4) - 0.5
```

When the reading speed changes, the label follows the new word timestamp. If the timestamp is missing, [`cueT`](templates/_shared/bespoke-engine.js#L60-L77) falls back to four seconds into the scene. This example references a voice outside the starter catalog. Choose an installed voice to render it.

[Start a project](HUONG-DAN-SU-DUNG.md#thiết-kế-một-phim-mới) · [Project schema](skills/gen-video/references/project-schema.md) · [Motion guide](skills/gen-video/references/bespoke-director-guide.md) · [Templates](docs/TEMPLATES.md)

## Studio and editing

If you used the small checkout above, run `git sparse-checkout disable` to fetch the rest of the repository first.

| Task | Where to start |
| --- | --- |
| Write and revise a script in chat | [Install ViVoice](setup/README.md), run [run_studio.bat](run_studio.bat) and open [Studio](http://127.0.0.1:8010/studio/). Sign in to your installed Codex, Claude Code or Antigravity CLI. |
| Review narration | [ViVoice Studio](docs/VOICE-STUDIO-HUONG-DAN.md) checks terminology and [fits speech to existing cuts](HUONG-DAN-SU-DUNG.md#lồng-tiếng-theo-mốc). |
| Edit raw footage | [Edit Studio](HUONG-DAN-SU-DUNG.md#cắt-và-dựng-clip) trims pauses, generates subtitles and [exports timelines for CapCut, Premiere or DaVinci Resolve](HUONG-DAN-SU-DUNG.md#chuyển-sang-phần-mềm-dựng). |
| Find a previous export | Run [Kho video.cmd](Kho%20video.cmd) on Windows to [browse films and versions](HUONG-DAN-SU-DUNG.md#tìm-lại-video-đã-dựng). |

Check voice, music and image permissions before publishing. Some projects depend on [local assets excluded from Git](.gitignore).

[All docs](docs/README.md) · [User guide](HUONG-DAN-SU-DUNG.md) · [Architecture](docs/KIEN-TRUC-GOI.md) · [Web development](web/README.md) · [Contributing](CONTRIBUTING.md)
