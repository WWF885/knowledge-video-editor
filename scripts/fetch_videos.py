#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""fetch_videos.py · Pixabay 视频检索 / 下载 / 登记素材台账（V2.0）

用法：
  # 搜索竖屏未用素材（只打印，不下载）
  python3 scripts/fetch_videos.py --query "coastal lighthouse" --search --orientation vertical --unused --limit 12
  # 下载指定素材并登记到 assets/library/index.json
  python3 scripts/fetch_videos.py --query "coastal lighthouse" --id 380558 --episode T-05
  # 同时归一化为 1080×1920 / 30fps H.264（竖屏成片 b-roll 用）
  python3 scripts/fetch_videos.py --query "coastal lighthouse" --id 380558 --episode T-05 --normalize-dir work/media_broll_v5

KEY：优先读环境变量 PIXABAY_API_KEY，其次 ~/.config/kve/keys.env。
台账：assets/library/index.json（含 author / page_url / license / credit / sha256 / episode）。
"""
from __future__ import annotations
import argparse, hashlib, json, os, subprocess, time, urllib.parse, urllib.request
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LIB = ROOT / "assets" / "library"
VIDEOS = LIB / "videos"
INDEX = LIB / "index.json"
UA = ("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) "
      "Chrome/131.0 Safari/537.36")
API = "https://pixabay.com/api/videos/"


def load_key() -> str:
    k = os.environ.get("PIXABAY_API_KEY")
    if not k:
        p = Path.home() / ".config" / "kve" / "keys.env"
        if p.exists():
            for line in p.read_text(encoding="utf-8").splitlines():
                if line.startswith("PIXABAY_API_KEY="):
                    k = line.split("=", 1)[1].strip()
    if not k:
        raise SystemExit("缺少 PIXABAY_API_KEY（环境变量或 ~/.config/kve/keys.env）")
    return k


def _get(url: str) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    try:
        return urllib.request.urlopen(req, timeout=120).read()
    except Exception as e:
        raise SystemExit(f"Pixabay 请求失败：{e}（检查网络、API Key 或稍后重试）")


def search(key: str, q: str, per_page: int = 100, page: int = 1) -> list:
    p = {"key": key, "q": q, "video_type": "all", "safesearch": "true",
         "per_page": str(min(200, per_page)), "page": str(page)}
    return json.loads(_get(API + "?" + urllib.parse.urlencode(p)).decode()).get("hits", [])


def load_index() -> dict:
    if INDEX.exists():
        try:
            return json.loads(INDEX.read_text(encoding="utf-8"))
        except Exception:
            pass
    return {"version": 1, "items": []}


def save_index(idx: dict) -> None:
    LIB.mkdir(parents=True, exist_ok=True)
    idx["updated_at"] = datetime.now().strftime("%Y-%m-%d %H:%M")
    INDEX.write_text(json.dumps(idx, ensure_ascii=False, indent=2), encoding="utf-8")


def best_file(hit: dict) -> dict:
    vids = hit.get("videos") or {}
    for k in ("large", "medium", "small", "tiny"):
        if vids.get(k):
            return vids[k]
    raise SystemExit(f"素材 {hit.get('id')} 没有可用视频文件")


def download(hit: dict, query: str, episode: str = "") -> dict:
    idx = load_index()
    pid = f"pixabay-{hit['id']}"
    v = best_file(hit)
    VIDEOS.mkdir(parents=True, exist_ok=True)
    dest = VIDEOS / f"{pid}.mp4"
    if not dest.exists():
        dest.write_bytes(_get(v["url"]))
    now = datetime.now().strftime("%Y-%m-%d %H:%M")
    entry = {
        "id": pid, "kind": "video", "file": f"videos/{pid}.mp4", "source": "pixabay",
        "author": hit.get("user", ""), "page_url": hit.get("pageURL", ""),
        "license": "Pixabay Content License", "downloaded_at": now, "query": query,
        "w": v.get("width"), "h": v.get("height"), "duration": hit.get("duration"),
        "sha256": hashlib.sha256(dest.read_bytes()).hexdigest(), "verified": True,
        "credit": f"Video by {hit.get('user', '')} on Pixabay", "episode": episode,
    }
    idx["items"] = [x for x in idx.get("items", []) if x.get("id") != pid] + [entry]
    save_index(idx)
    return entry


def normalize(src: Path, out: Path, w: int = 1080, h: int = 1920) -> None:
    out.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run([
        "ffmpeg", "-y", "-loglevel", "error", "-i", str(src),
        "-vf", f"scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h},setsar=1,fps=30",
        "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-an", "-movflags", "+faststart", str(out),
    ], check=True)


def main() -> None:
    ap = argparse.ArgumentParser(description="Pixabay 视频素材检索/下载/台账登记（V2.0）")
    ap.add_argument("--query", "-q", default="", help="英文检索词")
    ap.add_argument("--id", type=int, default=None, help="指定 Pixabay 视频 ID 下载")
    ap.add_argument("--search", action="store_true", help="只搜索候选、不下载")
    ap.add_argument("--limit", type=int, default=12)
    ap.add_argument("--page", type=int, default=1)
    ap.add_argument("--orientation", choices=["vertical", "landscape", "any"], default="vertical")
    ap.add_argument("--unused", action="store_true", help="排除 index.json 已登记素材")
    ap.add_argument("--episode", default="", help="登记集数，如 T-05")
    ap.add_argument("--normalize-dir", default="", help="归一化输出目录（1080×1920/30fps）")
    a = ap.parse_args()
    key = load_key()

    if a.search or (a.id is None):
        if not a.query:
            raise SystemExit("--search 需要 --query")
        hits = search(key, a.query, 200, a.page)
        used = {x.get("id") for x in load_index().get("items", [])}
        out = []
        for h in hits:
            v = best_file(h)
            w, hh = v.get("width") or 0, v.get("height") or 0
            if a.orientation == "vertical" and not (hh > w):
                continue
            if a.orientation == "landscape" and not (w > hh):
                continue
            pid = f"pixabay-{h['id']}"
            if a.unused and pid in used:
                continue
            out.append({"id": h["id"], "duration": h.get("duration"), "author": h.get("user", ""),
                        "w": w, "h": hh, "tags": (h.get("tags") or "")[:80],
                        "page_url": h.get("pageURL", ""), "registered": pid in used})
            if len(out) >= a.limit:
                break
        print(json.dumps(out, ensure_ascii=False, indent=2))
        return

    hits = search(key, a.query, 200) if a.query else []
    hit = next((h for h in hits if h.get("id") == a.id), None)
    if hit is None:
        try:
            data = json.loads(_get(API + "?" + urllib.parse.urlencode({"key": key, "id": str(a.id)})).decode())
            hit = (data.get("hits") or [None])[0]
        except Exception as e:
            raise SystemExit(f"按 ID 查询失败：{e}")
    if hit is None:
        raise SystemExit(f"未找到素材 {a.id}")
    entry = download(hit, a.query or f"id:{a.id}", a.episode)
    if a.normalize_dir:
        normalize(VIDEOS / f"{entry['id']}.mp4", Path(a.normalize_dir) / f"{entry['id']}.mp4")
        entry["normalized_to"] = str(Path(a.normalize_dir) / f"{entry['id']}.mp4")
    print(json.dumps(entry, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
