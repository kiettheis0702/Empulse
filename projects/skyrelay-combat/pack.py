import argparse
import hashlib
import json
import zipfile
from pathlib import Path

from urllib.request import Request, urlopen
from PIL import Image

from graph import ROOT, SOURCE, build_draft

SAKUGA = "sakuga_staging_r16.safetensors"
SHA = "2d0890b4b9ce04a4f3069f34fa628d15d63c5be88513ff234affb29b645053e0"


def header(url):
    def read(start, end):
        with urlopen(Request(url, headers={"Range": f"bytes={start}-{end}"}),
                          timeout=45) as r:
            if r.status != 206 or not r.headers.get("Content-Range", "").startswith(f"bytes {start}-{end}/"):
                raise ValueError("INT8 server did not honor Range")
            data = r.read(end-start+1)
            if len(data) != end-start+1:
                raise ValueError("Incomplete header")
            return data

    size = int.from_bytes(read(0, 7), "little")
    if not 0 < size < 100_000_000:
        raise ValueError("Invalid header size")
    return json.loads(read(8, size+7))


def pairs(lora, model):
    layers = {}
    for name, tensor in lora.items():
        if name == "__metadata__":
            continue
        key, sep, side = name.rpartition(".lora_")
        if not sep or side not in ("A.weight", "B.weight"):
            raise ValueError(name)
        layers.setdefault(key, {})[side[0]] = tensor["shape"]
    if not layers:
        raise ValueError("No LoRA pairs")
    for key, sides in layers.items():
        if set(sides) != {"A", "B"}:
            raise ValueError(key)
        rank, cols = sides["A"]
        rows, other = sides["B"]
        name = key.removeprefix("diffusion_model.") + ".weight"
        if rank != other or model.get(name, {}).get("shape") != [rows, cols]:
            raise ValueError(f"Matrix mismatch: {name}")
    return len(layers)


def check_sakuga(path):
    try:
        if path.stat().st_size != 155109840:
            raise ValueError("wrong size")
        with path.open("rb") as f:
            if hashlib.file_digest(f, "sha256").hexdigest() != SHA:
                raise ValueError("wrong SHA-256")
            f.seek(0)
            lora = json.loads(f.read(int.from_bytes(f.read(8), "little")))
        url = json.loads((ROOT / "weights.json").read_bytes())[0]["url"]
        print("Sakuga OK", pairs(lora, header(url)), "pairs")
    except (ValueError, OSError, KeyError) as exc:
        raise ValueError(f"Sakuga: {exc}. Use --without-sakuga for H3 Anime only.") from exc


def build(source, dest, without_sakuga):
    jobs = json.loads((ROOT / "jobs-s1.json").read_bytes())
    if len(jobs) != 7 or len({j["id"] for j in jobs}) != 7:
        raise ValueError("Expected seven distinct jobs")
    if without_sakuga:
        print("Jobs 4/5/6: H3 Anime 0.65 instead of Sakuga")
        for seed, job in enumerate([j for j in jobs if j["lora"] == SAKUGA], 12221244):
            job.update(lora=jobs[0]["lora"], strength=.65, prefix="", seed=seed)
    else:
        check_sakuga(source / SAKUGA)
    for job in jobs:
        if job["lora"] not in {"H3_Anime_JOKER141.safetensors", SAKUGA} or job["contact"] != "s1-contact.png":
            raise ValueError(job["id"])
        build_draft(dict(job, prompt_file=str((source / job["prompt_file"]).resolve())))
    tmp = dest.with_suffix(".tmp")
    with zipfile.ZipFile(tmp, "w") as z:
        for name in ("graph.py", "nodes.json", "session.py", "worker.py", "verify.py", "weights.json"):
            z.write(ROOT / name, name)
        for name in ("sheet-2.png", "sheet-1.png", "s1-contact.png"):
            with Image.open(source / name) as im:
                if im.format != "PNG" or im.width <= im.height:
                    raise ValueError(f"Expected landscape PNG: {name}")
                with z.open(name, "w") as out:
                    im.convert("RGB").save(out, format="PNG")
        z.write(source / "s1-prompt.txt", "s1-prompt.txt")
        if not without_sakuga:
            z.write(source / SAKUGA, SAKUGA)
        z.writestr("jobs-s1.json", json.dumps(jobs, indent=2))
    tmp.replace(dest)
    print(dest)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--without-sakuga", action="store_true")
    args = parser.parse_args()
    try:
        build(SOURCE, ROOT / "combat-input.zip", args.without_sakuga)
    except (ValueError, OSError) as exc:
        parser.error(str(exc))

