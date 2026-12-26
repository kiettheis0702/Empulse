import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT.parents[1] / "research/anime-fight-2026-12-22/combat"


def _build(job, native):
    length, frame = job["length"], job["guide_frame"]
    if length < 5 or length % 17 != 5 or (frame is not None and not 0 <= frame < length):
        raise ValueError("Invalid length or guide_frame")
    prompt = Path(job["prompt_file"])
    if not prompt.is_absolute():
        prompt = (ROOT if (ROOT / prompt).exists() else SOURCE) / prompt
    text = prompt.read_text(encoding="utf-8").strip()
    if not text:
        raise ValueError("Empty prompt")
    g = json.loads((ROOT / "nodes.json").read_bytes())
    size = (1344, 768) if native else (job["width"], job["height"])
    g["136"]["inputs"].update(width=size[0], height=size[1], length=length,
                              prompt="\n".join(filter(None, (job["prefix"], text))))
    g["145"]["inputs"].update(lora_name=job["lora"], strength_model=job["strength"])
    for key, (name, strength) in enumerate(job.get("stack", []), 146):
        g[str(key)] = {"class_type": "LoraLoaderModelOnly", "inputs": {
            "model": g["145"]["inputs"]["model"], "lora_name": name, "strength_model": strength}}
        g["145"]["inputs"]["model"] = [str(key), 0]
    g["129"]["inputs"]["noise_seed"] = job["seed"]
    g["200"]["inputs"]["image"] = job["contact"]
    if frame is None:
        del g["201"]
        g["126"]["inputs"]["conditioning"] = ["136", 0]
    else:
        g["201"]["inputs"]["frame_idx"] = frame
    if not native:
        for key in range(300, 306):
            del g[str(key)]
        for key in ("124", "126"):
            g[key]["inputs"]["model"] = ["145", 0]
    g["92"]["inputs"]["filename_prefix"] = prompt.stem.removesuffix("-prompt") + (".native" if native else ".draft")
    return g


def build_draft(job: dict) -> dict:
    return _build(job, False)


def build_native(job: dict, draft_name: str) -> dict:
    g = _build(job, True)
    g["300"]["inputs"]["file"] = draft_name
    return g
