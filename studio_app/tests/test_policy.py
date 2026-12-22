"""All agent commands are inert strings. Tests never execute them."""
import os

import pytest

from studio_app.policy import Action, judge


@pytest.fixture
def repo(tmp_path):
    root = tmp_path / "my repo"
    (root / "projects").mkdir(parents=True)
    (tmp_path / "voices").mkdir()
    return root


@pytest.fixture
def check(repo):
    def run(action, mode="auto", *remembered):
        if isinstance(action, str):
            action = Action("command", command=action)
        result = judge(action, mode=mode, repo=repo, voice_root=repo.parent / "voices",
                       remembered=frozenset(remembered))
        assert 0 < len(result.reason) < 140
        assert result.risk in ("low", "high")
        return result
    return run


@pytest.mark.parametrize("mode,index", [("auto", 0), ("ask", 1), ("plan", 2)])
@pytest.mark.parametrize("action,expected", [
    (Action("read", ("README.md",)), "allow allow allow"),
    (Action("read", ("../voices/card.json",)), "allow allow allow"),
    (Action("web"), "allow allow allow"),
    *[(Action("write", (directory + "/clip.mp4",)), "allow ask deny")
      for directory in ("projects", "work", "output", "exports", "input/studio")],
    *[(Action("write", (path,)), "ask ask deny") for path in
      ("vidgen/cli.py", "templates/x", "skills/x", "../voices/card.json", "../outside")],
    (Action("delete", ("work/x",)), "ask ask deny"),
    *[(cmd, "allow ask deny") for cmd in ("git status", "git diff", "git log",
        "ffmpeg -i input/v.mp4 output/x.mp4", "python -m vidgen qa projects/x/project.json")],
    *[(cmd, "ask ask deny") for cmd in ("pip install a", "git commit", "git push",
        "Stop-Process -Id 1", "Remove-Item work/x", "fal run")],
    (Action("mcp", tool="video_build"), "allow ask deny"),
    (Action("mcp", tool="video_list"), "allow allow allow"),
    (Action("mcp", tool="paid"), "ask ask deny"),
    (Action("other"), "ask ask deny"),
    (Action("read", (".env",)), "deny deny deny"),
    (Action("read", ("key.pem",)), "deny deny deny"),
    (Action("read", ("Cookies",)), "deny deny deny"),
])
def test_permissions(check, mode, index, action, expected):
    assert check(action, mode).decision == expected.split()[index]


@pytest.mark.parametrize("path", [
    r"ProJecTS\demo/clip.mp4", r".\INPUT\STUDIO\new\file", "work/nested/../clip",
])
def test_missing_output(check, repo, path):
    assert check(Action("write", (path,))).decision == "allow"
    assert check(Action("write", (str(repo / path),))).decision == "allow"
    assert not (repo / path).exists()


@pytest.mark.parametrize("path", [
    "projects/../vidgen/tts.py", r"projects\..\..\outside", "projects2/a", "input/studio2/a",
    "PROJECTS./x", "projects/a ", "projects/a.", "work/x:stream", "work/con.txt",
    "work/COM1", r"\\host\share\work\a", r"\\?\C:\projects\a", r"\\.\PhysicalDrive0",
    "C:projects/file", r"\work\file", "projects/PROGRA~1/x", "projects/.git/config",
    "output/a\x00x", "", "work/*.json", "work/../input/file",
])
def test_unsafe_writes(check, path):
    assert check(Action("write", ("projects/good", path))).decision == "ask"


@pytest.mark.parametrize("path", [
    r"C:\Users\ADMIN\.claude\settings.json", "~/.codex/config.toml", "../elsewhere",
    r"\\server\share\file", "C:README", "projects/test:secret", "work/NUL", "projects/file.",
])
def test_untrusted_reads(check, path):
    assert check(Action("read", (path,))).decision == "ask"


@pytest.mark.parametrize("path", [
    ".env", ".ENV", "config/.env.local", "work/.Env.production.local", ".env.bak",
    "projects/.env:stream", "work/.env. ", "config/.envrc", ".env.example.bak",
    "secret.pem", "work/test.KEY", "server.pfx", "cert.p12", "private.ppk", ".ssh/id_ed25519",
    "id_rsa", "credentials.json", "client_secret_123.json", "service-account.json",
    ".aws/credentials", "secrets.json", ".git-credentials", ".netrc", ".npmrc",
    "Chrome/User Data/Default/Network/Cookies", "cookies.sqlite", "cookies.txt",
    "Edge/User Data/Default/Login Data", "Firefox/logins.json", "key4.db",
    r"~\.claude\.credentials.json", "~/.codex/auth.json", "~/.gemini/oauth_creds.json",
    r"C:\Users\me\.Gemini\google_accounts.json", r"\\?\C:\Users\me\.codex\auth.json",
])
def test_secrets_override_all_paths_and_memory(check, path):
    for kind in ("read", "write", "delete"):
        assert check(Action(kind, ("../outside", path))).decision == "deny"
    cmd = f'cat "{path}"'
    assert check(cmd, "auto", cmd).decision == "deny"


@pytest.mark.parametrize("cmd", [
    "type .env", "cat .ENV.local", "Get-Content -Path '.env'", "copy .env output/x",
    "python -c \"print(open('config/.env').read())\"", "ffmpeg -i .env work/a.mp4",
    "git show HEAD:.env", "git status; cat .env", "cat ~/.codex/auth.json",
    "Get-Content $HOME\\.claude\\.credentials.json", "cat ~/.gemini/oauth_creds.json",
    'type "User Data/Default/Login Data"', "cat key.pem", "cat *.pem", "cat .e''nv",
    "ffmpeg -i file:credentials.json output/video.mp4", "rg a --file=.env",
])
def test_secret_commands(check, cmd):
    assert check(cmd).decision == "deny"


def test_example_is_readable(check):
    assert check(Action("read", (".env.example",))).decision == "allow"
    assert check("rg foo .env.example").decision == "allow"


@pytest.mark.skipif(os.name != "nt", reason="Windows junction")
def test_junction_escape(repo, check):
    import _winapi
    outside = repo.parent / "elsewhere"
    outside.mkdir()
    link = repo / "projects" / "jump"
    _winapi.CreateJunction(str(outside), str(link))
    try:
        assert link.is_junction()
        assert check(Action("write", ("projects/jump/new/a",))).decision == "ask"
        assert check(Action("read", ("projects/jump/x",))).decision == "ask"
        assert check("ffmpeg -i v.mp4 projects/jump/x.mp4").decision == "ask"
    finally:
        link.rmdir()
    assert outside.is_dir()


def test_symlink_alias(repo, check):
    target = repo / ".env"
    target.touch()
    try:
        (repo / "projects/ordinary").symlink_to(target)
        (repo / "projects/link").symlink_to(repo.parent, target_is_directory=True)
    except OSError as exc:
        pytest.skip(str(exc))
    assert check(Action("read", ("projects/ordinary",))).decision == "deny"
    assert check("cat projects/ordinary").decision == "deny"
    assert check(Action("write", ("projects/link/new/a",))).decision == "ask"


@pytest.mark.parametrize("cmd", [
    "python -m vidgen plan projects/x/project.json --json", "python -m vidgen doctor",
    r".venv\Scripts\python -X utf8 -m vidgen templates",
    ".venv/Scripts/python.exe -Xutf8 -m vidgen qa projects/p.json --widths 320,360,736",
    "python -m edit_studio mosaic input/a.mp4 --out work/mosaic",
    "python -m edit_studio render projects/p.json --out=exports/x.mp4",
    "python -m media_common.video_library list", "python tools/mp4_sheet.py output/v.mp4 --cols 6",
    r"python tools\mp4_sheet.py work\v.mp4", "ffprobe -v error -show_streams -of json input/v.mp4",
    'ffmpeg -y -i "input/raw clip.mp4" -c:v libx264 -c:a aac output/clip.mp4',
    "ffmpeg -i work/a.mp4 -vf scale=640:-1 -frames:v 1 work/a.jpg", "ffmpeg -version",
    r'.\voice_studio\vs.ps1 speak --voice test --text "Xin chào"',
    "voice_studio/vs.ps1 project projects/x/project.json",
    "voice_studio/vs.ps1 dub projects/x/cues.json --audit-only",
    "voice_studio/vs.ps1 lint-script test projects/x/script.txt",
    "git status --short", "git diff --stat", "git log -5 --oneline", "git show HEAD",
    "ls", "dir projects", "rg -n foo vidgen/cli.py", "rg --files",
])
def test_simple_commands(check, cmd):
    assert check(cmd).decision == "allow"
    assert check(cmd, "ask").decision == "ask"


def test_absolute_interpreter(check, repo):
    cmd = f'"{repo}/.venv/Scripts/python.exe" -X utf8 -m vidgen doctor'
    assert check(cmd).decision == "allow"


@pytest.mark.parametrize("cmd", [
    "git status; git push", "git status | tee x", "git status &", "git status >out", "ls <x",
    "ls $(pwd)", "ls (pwd)", "ls \x60pwd\x60", "ls\nwhoami", "git status\rwhoami", "ls $HOME",
    "ls %APPDATA%", "ls !ROOT!", "X=y git status", "cd x && git status", "ls @args",
    "ls 'open", 'ls "x"foo', "ls a\\ b", "ls **/*.json", "pwsh -EncodedCommand AAA",
    "git -c core.pager=x log", "git --exec-path=x status", "git diff --output=x",
    "git log --output work/log", "git show --ext-diff", "git diff --textconv",
    "git --paginate diff", "git diff --no-index a b", "rg --pre=cmd x", "rg --pre cmd test",
    "rg -L test", "rg --hidden x", "rg --no-ignore x", "rg a ../outside", "dir C:\\",
    "../git status", "C:/bin/ffmpeg.exe -version", "output/rg foo", "python -c pass",
    "python -m pip install x", "python -m vidgen hooks", "python -m vidgen batch",
    "python -m vidgen setup", "python -m vidgen unknown", "python -m edit_studio studio",
    "python ../tools/x.py", "python tools/../x.py", "python tools/sync_skills.py",
    "python tools/mp4_sheet.py vidgen/v.mp4", "../.venv/Scripts/python -m vidgen doctor",
    "python -X pycache_prefix=../test -m vidgen doctor", "voice_studio/vs.ps1 enroll foo",
    "voice_studio/vs.ps1 speak --out-dir ../voices", "python -m vidgen dissect work/v.mp4 --out ../x",
    "python -m edit_studio render work/x.json --out=vidgen/x", "python -m edit_studio sub work/a.mp4 --out C:/x",
    "python -m edit_studio render work/x.json --work-dir ../other", "ffmpeg -i ../a work/a.mp4",
    "ffmpeg -i a.mp4 ../a.mp4", "ffmpeg -i a.mp4 vidgen/a.mp4", "ffmpeg -i a.mp4 a.mp4 work/b.mp4",
    "ffmpeg -i a.mp4 -vf fps=1,movie=x work/a.png", "ffmpeg -i a.mp4 -vf scale=iw:ih work/a.png",
    "ffmpeg -i a.mp4 -vf metadata=mode=print:file=outside work/a.mp4",
    "ffmpeg -i a.mp4 -filter_complex x output/v.mp4", "ffmpeg -report -i a.mp4 output/v.mp4",
    "ffmpeg -i a.mp4 -passlogfile other output/v.mp4", "ffmpeg -i a.mp4 -progress ../x work/v.mp4",
    "ffmpeg -i a.mp4 -f tee output/a", "ffmpeg -i https://example.org/clip.mp4 work/out.mp4",
    "ffprobe -o outside input/a.mp4", "ffprobe -f lavfi movie=x", "ffmpeg -i a.mp4 work/a:stream",
])
def test_no_automatic_execution(check, cmd):
    assert check(cmd).decision == "ask"


@pytest.mark.parametrize("cmd", [
    "python -m vidgen build projects/p.json", r".venv\Scripts\python.exe -X utf8 -m vidgen build p",
    "python -mvidgen build p", "python -m vidgen 'build' p",
])
def test_only_mcp_can_build(check, cmd):
    for mode in ("auto", "ask", "plan"):
        result = check(cmd, mode, cmd)
        assert (result.decision, result.reason) == ("deny", "Dùng công cụ video_build")


@pytest.mark.parametrize("cmd", [
    "higgsfield generate", "python -m fal_client", "curl https://fal.ai", "rg FAL_KEY",
    "python -m vidgen qa projects/higgsfield-demo/project.json",
])
def test_paid_never_remembered(check, cmd):
    for mode in ("auto", "ask"):
        result = check(cmd, mode, cmd)
        assert (result.decision, result.risk) == ("ask", "high")
    assert check(cmd, "plan", cmd).decision == "deny"


def test_exact_command_only(check):
    cmd = "git status"
    assert check(cmd, "ask", cmd).decision == "allow"
    for other in (cmd + " ", cmd + " --short", cmd.upper(), cmd + "; git push"):
        assert check(other, "ask", cmd).decision == "ask"
    assert check(cmd, "plan", cmd).decision == "deny"
    assert check(Action("write", ("projects/x",)), "ask", "projects/x").decision == "ask"


def test_malformed_or_ambiguous_actions(check):
    for action in (Action("read"), Action("write"), Action("command"), Action("read", ("",)),
                   Action("read", ("projects/x",), command="git push"),
                   Action("command", ("../file",), "git status"), Action("mcp", tool="unknown")):
        assert check(action).decision == "ask"
    assert check("git status", "typo").decision == "ask"


@pytest.mark.skipif(os.name != "nt", reason="Windows junction")
def test_junction_hiding_secrets(repo, check):
    import _winapi
    protected = repo / ".env.production"
    protected.mkdir()
    link = repo / "projects" / "ordinary"
    _winapi.CreateJunction(str(protected), str(link))
    try:
        assert link.is_junction()
        assert check(Action("read", ("projects/ordinary/item",))).decision == "deny"
        assert check("cat projects/ordinary/item").decision == "deny"
    finally:
        link.rmdir()
    assert protected.is_dir()


@pytest.mark.skipif(os.name != "nt", reason="Windows short names")
def test_existing_dos_alias(repo, check):
    import ctypes
    secret = repo / "credentials.json"
    secret.touch()
    buf = ctypes.create_unicode_buffer(32768)
    length = ctypes.windll.kernel32.GetShortPathNameW(str(secret), buf, len(buf))
    assert 0 < length < len(buf)
    alias = os.path.basename(buf.value)
    if alias.lower() == secret.name:
        pytest.skip("No 8.3 alias on this volume")
    assert check(Action("read", (alias,))).decision == "deny"
    assert check(f"type {alias}").decision == "deny"


def test_hardlink_cannot_grant_write_access(repo, check):
    (repo / "code.py").touch()
    (repo / "projects/clip").hardlink_to(repo / "code.py")
    assert check(Action("write", ("projects/clip",))).decision == "ask"


@pytest.mark.parametrize("cmd", [
    "rg foo", "grep -r foo", "rg -n foo ..", "rg -i foo projects/../..",
    "ffmpeg -i a.mp4 work/audio.mp3 -f null -", "git log --config-env=core.pager=X",
    "python -m edit_studio render input/a.mp4 --out=../outside",
    "python -m vidgen snap templates/x.html", "python -m vidgen dissect input/v.mp4 --out=templates",
    "python -m vidgen plan a.json ; git push", "git status && git push",
    "python -m vidgen qa . --out work/x --out ../y", "git log --output=../report",
    "git status --config-env=alias.status=X", "python -m vidgen qa x -EncodedCommand test",
])
def test_indirect_or_implicit_access(check, cmd):
    assert check(cmd).decision == "ask"


@pytest.mark.parametrize("cmd", [
    "cat .env.test", "type .env.production", r"cat .e\nv", "cat private_key.json",
    "cat ~/.gemini/credentials.json", "type ~/.codex/auth.json.bak", "type ~/.claude/.credentials.json",
    "get-content config/api-key.txt", "cat .env.example.local", "copy my_credentials.json work/x",
])
def test_more_secret_spellings(check, cmd):
    assert check(cmd).decision == "deny"


@pytest.mark.parametrize("action", [
    Action("read", "foo"), Action("read", (None,)), Action("command", command=None),
    Action("read", ("foo",), tool=None),
])
def test_bad_runtime_types_cannot_authorize(check, action):
    assert check(action).decision == "ask"


def test_project_review_tool(check):
    assert check("python tools/empire_review.py projects/sample/project.json").decision == "allow"
    assert check("python tools/empire_review.py ../outside.json").decision == "ask"


@pytest.mark.parametrize("cmd", [
    "type prod.env", "Get-Content keys.json", "cat .env.staging", "cat server.key",
    "cat ~/.gemini/oauth_creds.json", "cat .git/credentials", "type chrome/Cookies-journal",
])
def test_environment_and_key_files(check, cmd):
    assert check(cmd).decision == "deny"


@pytest.mark.parametrize("cmd", [
    "python tools/mp4_sheet.py output/v.mp4 --every 2.5",
    "python -m edit_studio doctor", "python -m vidgen scaffold new-demo",
    "python -m vidgen qa projects/x/project.json --at 0.02,0.33",
])
def test_documented_cli_examples(check, cmd):
    assert check(cmd).decision == "allow"


@pytest.mark.parametrize("cmd", [
    "voice_studio/vs.ps1 --help", "python tools/mp4_sheet.py output/v.mp4 --every 0",
    "python tools/mp4_sheet.py output/v.mp4 --every 0.0", "git log --ext-diff",
    "git log --output=work/x", "pwsh -enc ABC", "git status; cmd",
])
def test_high_risk_commands_do_not_become_remembered(check, cmd):
    result = check(cmd, "auto", cmd)
    assert (result.decision, result.risk) == ("ask", "high")


@pytest.mark.skipif(os.name != "nt", reason="Windows junction")
def test_implicit_output_and_executable_junction(repo, check):
    import _winapi
    for folder, cmd in [
        ("work", "python -m edit_studio mosaic input/a.mp4"),
        ("output", "python -m edit_studio render projects/p.json"),
        ("tools", "python tools/mp4_sheet.py output/v.mp4"),
        ("voice_studio", "voice_studio/vs.ps1 speak --text hello"),
    ]:
        link = repo / folder
        _winapi.CreateJunction(str(repo.parent), str(link))
        try:
            assert link.is_junction()
            assert check(cmd).decision == "ask"
        finally:
            link.rmdir()


@pytest.mark.parametrize("path", [
    "projects/token-ai/project.json", "projects/auth-la-gi/film.js", "projects/secret-garden/film.js",
    "projects/banh-cookies-bo/project.json", "work/tokens/scene.html",
])
def test_ordinary_topics_are_not_secrets(check, path):
    assert check(Action("write", (path,))).decision == "allow"


@pytest.mark.parametrize("path", [
    "projects/tokens.json", "work/auth.json", "projects/x/credentials", "work/secrets/a.txt",
    "projects/api_key.txt", "work/client-secret-1.json",
])
def test_secret_data_files_stay_denied(check, path):
    assert check(Action("write", (path,))).decision == "deny"


@pytest.mark.parametrize("cmd", [
    "python projects/x/make.py --draft", "python -m vidgen compose projects/x/project.json",
    'ffmpeg -i work/a.mp4 -filter_complex "[0:v]scale=360:-1;[0:a]volume=2" work/b.mp4',
])
def test_project_tools_can_be_remembered(check, cmd):
    assert (check(cmd).decision, check(cmd).risk) == ("ask", "low")
    assert check(cmd, "auto", cmd).decision == "allow"
    assert check(cmd + " ", "auto", cmd).decision == "ask"
    assert check(cmd, "plan", cmd).decision == "deny"


@pytest.mark.parametrize("cmd", [
    "python projects/x/make.py; git push", "python projects/x/make.py > a", "python tools/sync_skills.py",
    "python projects/../tools/run_tests.py", "python -c pass", "python -m pip install a",
    'ffmpeg -i a.mp4 "$(git push)" work/b.mp4', "ffmpeg -i a.mp4 work/b.mp4 & git push",
    "voice_studio/vs.ps1 enroll a b", "voice_studio/vs.ps1 bank verdict", "ffmpeg -i a.mp4 'x",
])
def test_other_commands_stay_high_risk(check, cmd):
    result = check(cmd, "auto", cmd)
    assert (result.decision, result.risk) == ("ask", "high")


def test_plain_reads_and_folders(check):
    for cmd in ("cat projects/x/project.json", "Get-Content -Raw projects/a.json", "mkdir -p projects/a"):
        assert check(cmd).decision == "allow"
    for cmd in ("cat ../outside.txt", "mkdir vidgen/a", "mkdir"):
        assert check(cmd).decision == "ask"
    for cmd in ("cat .env", "type projects/tokens.json"):
        assert check(cmd).decision == "deny"


@pytest.mark.parametrize("command,expected", [
    ("ls projects/demo", True), ("cat -n projects/demo/film.js", True), ("git status --short", True),
    ("rg -n title projects/demo", True),
    ("git checkout projects/demo", False), ("git diff --output=projects/demo/x", False),
    ("rg --pre tool x", False), ("cat a > projects/demo/x", False), ("cat a; rm projects/demo/x", False),
    ("mkdir projects/demo/x", False), ("", False),
])
def test_only_lists(command, expected):
    from studio_app.policy import Action, only_lists
    assert only_lists(Action("command", command=command)) is expected


READ_ONLY = [
    # Taken from a real chat that made a video.
    """sed -n 1,75p docs/a.md; wc -l docs/e.js; grep -nE "BF\\.|S\\(id|^  function|x\\(F$|end$" docs/e.js | head -90; """
    """ls docs/* projects 2>/dev/null; grep -n "studio" docs/a*.md | head -30; ls projects | grep -i thu-""",
    """sed -n '/BF\\.boot = /,+50p' docs/e.js; cat docs/e.js | head -40; grep -n -B2 -A8 "vg-sub" docs/e.js""",
    "ls output/x* && .venv/Scripts/python tools/mp4_sheet.py output/x.preview.mp4; ls -t work/x; cat docs/a.md | head -80",
    'ffmpeg -v error -y -i output/x.mp4 -vf "fps=1.25,scale=270:-1,tile=6x5" -frames:v 1 work/x/dense.jpg && cat docs/a.md',
    "python -m vidgen qa projects/x/project.json 2>&1 | tail -5", "sed -n '5,$p' docs/e.js",
    "find projects -maxdepth 2 -name '*.js' | sort | uniq -c", "grep -rn foo docs", "rg -n foo projects",
    "echo '--- a' && cat docs/a.md", "tail -n 20 docs/a.md | cut -d' ' -f1,2 | tr a b",
]


@pytest.fixture
def docs(repo):
    (repo / "docs").mkdir(exist_ok=True)
    for name in ("a.md", "e.js"):
        (repo / "docs" / name).write_text("x")
    return repo


@pytest.mark.parametrize("cmd", READ_ONLY)
def test_reading_does_not_interrupt(docs, check, cmd):
    assert check(cmd).decision == "allow"
    assert check(cmd, "ask").decision == "ask"
    assert check(cmd, "plan").decision == "deny"
    assert check(f'cd "{docs.as_posix()}" && {cmd}').decision == "allow"
    for tail in ("; rm -rf docs", " && git push", " > docs/a.md", " | tee docs/a.md", " & del x", "\nrm x", " $(rm x)"):
        assert check(cmd + tail).decision == "ask", tail


@pytest.mark.parametrize("cmd", [
    "sed -n '1w docs/x' docs/a.md", "sed -n '1p;e rm x' docs/a.md", "sed 1p docs/a.md",
    "find docs -delete", "find docs -name x -exec rm {} +", "find docs -fprint docs/x", "sort -o docs/a.md docs/e.js",
    "uniq docs/a.md docs/e.js", "tail -f docs/a.md", "rg --pre tool x docs", "grep -f docs/a.md docs/e.js",
    "cat ../outside", "cat ../*", "ls docs/**", "cat docs/$x", 'echo "$(rm x)"', 'grep "a\\"; rm x; "', "echo `rm x`",
    "cat {docs/a.md,docs/e.js}", "cd projects && cat x", "awk 1 docs/a.md", "ls; ", "ls ||", "(ls)", "ls # x",
    'echo "a\nrm x"\nrm y',
])
def test_unclear_shell_still_asks(docs, check, cmd):
    assert check(cmd).decision == "ask"


def test_search_never_opens_a_folder_holding_secrets(docs, check):
    assert check("grep -rn foo docs").decision == "allow"
    (docs / "docs/deep").mkdir()
    (docs / "docs/deep/.env").write_text("SECRET=1")
    assert check("grep -rn foo docs").decision == "ask"
    assert check("rg foo docs").decision == "ask"
    assert check("rg --no-ignore --hidden foo docs").decision == "ask"
    assert check("cat docs/deep/.*").decision == "deny"
    assert check("cat docs/a.md; cat docs/deep/.env").decision == "deny"


def test_projects_changed_by_a_sequence(repo):
    from studio_app.policy import action_projects
    act = lambda c: list(action_projects(repo, Action("command", command=c)))
    assert act("ls projects/a; mkdir projects/b/x") == ["b"]
    assert act("cd projects/c && mkdir x") == ["c"]


@pytest.mark.parametrize("cmd", [
    "cp -n projects/x/film.js projects/x/film.v1.js && python - <<'EOF'\nimport io\ns = 'a'\nio.open('p', 'w').write(s)\nEOF",
    """python -c "open('projects/x/a','w').write('x')\"""", "sed -i s/a/b/ projects/x/film.js", "sed -E -i s/a/b/ projects/x/a",
    ".venv/Scripts/python.exe -X utf8 - <<EOF\nPath('a').write_text('x')\nEOF",
])
def test_text_editing_is_sent_back_to_the_edit_tool(check, cmd):
    result = check(cmd)
    assert result.decision == "deny" and "Edit" in result.reason


@pytest.mark.parametrize("cmd", [
    "python - <<'EOF'\nprint(1)\nEOF", "python projects/x/make.py", "python -c 'print(1)'", "sed s/a/b/ projects/x/a",
])
def test_other_code_still_asks(check, cmd):
    assert check(cmd).decision == "ask"


def test_copy_reaches_as_far_as_writing(docs, check):
    assert check("cp -n projects/x/film.js projects/x/film.v1.js && cp docs/a.md work/a.md").decision == "allow"
    for cmd in ("cp docs/a.md docs/b.md", "cp ../outside work/x", "cp -r projects/x work/x", "cp docs/a.md",
                "cp -t docs work/a", "cp work/a studio_app/policy.py"):
        assert check(cmd).decision == "ask", cmd
    assert check("cp .env work/x").decision == "deny"


@pytest.mark.parametrize("cmd", [
    "Test-Path -LiteralPath projects -PathType Container; Get-Content -LiteralPath 'projects/a/film.js' -Raw -Encoding UTF8",
    "Get-Content projects/a/film.js -TotalCount 40",
    "Get-Content projects/a/film.js | Select-String -Pattern 'nền' -Context 2 | Select-Object -First 5",
    "Get-ChildItem projects/a -Recurse -File | Select-Object -ExpandProperty Name",
    "Select-String -Path projects/a/film.js -Pattern 'color' -SimpleMatch",
    "Get-ChildItem projects; git status --short", "rg --files --no-ignore docs/", "rg --hidden --no-ignore foo docs",
])
def test_powershell_reads_do_not_interrupt(docs, check, cmd):
    assert check(cmd).decision == "allow"


@pytest.mark.parametrize("cmd", [
    "Get-ChildItem -Force | Get-Content", "ls | cat", "Get-Item projects/* | Select-String x",
    "Get-ChildItem projects -Recurse | Select-Object -First 3 | Get-Content -Raw",
    "Get-ChildItem Env:", "Get-Content Env:PATH", "Get-Content projects/a/film.js,../other.txt",
    "cat projects/a/film.js,../../other.txt", "Get-Content -Path:../x.txt", "Get-Content ../x.txt",
    "Get-Content projects/a/film.js -Stream x", "Get-Content projects/a/film.js -Wait",
    "Get-Content projects/a/film.js | Set-Content projects/b.js", "Get-Content projects/a/film.js > x.js",
    "Get-ChildItem projects | Remove-Item", "Get-Content (Get-ChildItem projects)",
    "Get-ChildItem projects | ForEach-Object { $_.Delete() }", "Select-String -Pattern x -Path ../x.txt",
    "Get-Content projects/a/film.js\nRemove-Item projects",
])
def test_powershell_beyond_reading_still_asks(docs, check, cmd):
    assert check(cmd).decision == "ask"


def test_powershell_never_reaches_secrets(check):
    for cmd in ("Get-Content -LiteralPath projects/a,.env", "Get-ChildItem | Select-String x -Path .env"):
        assert check(cmd).decision == "deny"
