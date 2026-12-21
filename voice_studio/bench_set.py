"""Versioned listening corpus and a deterministic stratified screening set."""
import json
from dataclasses import dataclass
from pathlib import Path

ASSETS = Path(__file__).parent / "assets" / "bench"


@dataclass(frozen=True)
class BenchItem:
    id: str
    group: str
    text: str
    weight: float
    vi: bool


def load_bench_set(name: str = "bench-vi-v1") -> list[BenchItem]:
    data = json.loads((ASSETS / f"{name}.json").read_text(encoding="utf-8"))
    return [BenchItem(**x, vi=x["group"] != "song_ngu") for x in data["items"]]


def quick_subset(items: list[BenchItem], n: int = 20) -> list[BenchItem]:
    groups = {}
    for item in items:
        groups.setdefault(item.group, []).append(item)
    order = sorted(groups, key=lambda g: (g != "thanh_dieu", -len(groups[g])))
    result = []
    for j in range(max(map(len, groups.values()), default=0)):
        result.extend(groups[g][j] for g in order if j < len(groups[g]))
    return result[:n]
