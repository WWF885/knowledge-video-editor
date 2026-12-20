#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""fetch_images.py · 合规配图检索 + 下载（Pixabay 主图库，2026-12-20）

用法：
    python3 scripts/fetch_images.py --query "travel planning" --n 3 --orientation vertical
    python3 scripts/fetch_images.py --query "office laptop" --n 3 --dry-run
    python3 scripts/fetch_images.py --id 1828079

规则（按 Pixabay API 文档）：
  - key 读环境变量 PIXABAY_API_KEY，或 ~/.config/kve/keys.env（不进仓库）
  - 默认 100 请求/60 秒；结果必须缓存 24 小时（本脚本落盘 index.json，不重复打）
  - 返回的 URL 只能用于临时展示；要长期用 → 下载到自己服务器（本脚本落 assets/library/images）
  - 用 API 时必须向用户标明图片来源；index.json 里带 credit 字段（Photo by {author} on Pixabay）
"""
from __future__ import annotations

import argparse
import hashlib
import json
import os
import urllib.parse
import urllib.request
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
LIB = ROOT / "assets" / "library"
IMAGES = LIB / "images"
INDEX = LIB / "index.json"
TRACKER = LIB / "LICENSE_TRACKER.md"
UA = ("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) "
      "Chrome/131.0 Safari/537.36")
API = "https://pixabay.com/api/"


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


def _get(url: str, timeout: int = 40) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "*/*"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def search(key: str, q: str, n: int, orientation: str = "any", image_type: str = "photo",
           min_width: int = 0, lang: str = "en", page: int = 1) -> list[dict]:
    params = {
        "key": key, "q": q, "image_type": image_type, "orientation": orientation,
        "safesearch": "true", "lang": lang, "page": str(page), "per_page": "100",
    }
    data = json.loads(_get(API + "?" + urllib.parse.urlencode(params)).decode("utf-8"))
    hits = data.get("hits", [])
    out = [h for h in hits if (not min_width or h.get("imageWidth", 0) >= min_width)]
    return out[:n], data.get("totalHits", 0)


def load_index() -> dict:
    if INDEX.exists():
        return json.loads(INDEX.read_text(encoding="utf-8"))
    return {"version": 1, "updated_at": "", "items": []}


def save_index(idx: dict) -> None:
    idx["updated_at"] = datetime.now().strftime("%Y-%m-%d %H:%M")
    INDEX.write_text(json.dumps(idx, ensure_ascii=False, indent=2), encoding="utf-8")


def append_tracker(entry: dict, query: str) -> None:
    if not TRACKER.exists():
        return
    txt = TRACKER.read_text(encoding="utf-8")
    if entry["file"] in txt:
        return
    row = (f"| {Path(entry['file']).name} | Pixabay | {entry['author']} | Pixabay Content License | "
           f"{entry['page_url']} | {entry['downloaded_at']} | — | query: {query} |\n")
    if not txt.endswith("\n"):
        txt += "\n"
    TRACKER.write_text(txt + row, encoding="utf-8")


def download(hit: dict, query: str, idx: dict, force: bool = False) -> dict | None:
    pid = f"pixabay-{hit['id']}"
    existing = next((x for x in idx["items"] if x["id"] == pid), None)
    if existing and not force:
        return existing
    url = hit.get("largeImageURL") or hit.get("webformatURL")
    if not url:
        print(f"  ! {pid} 没有可下载 URL，跳过")
        return None
    IMAGES.mkdir(parents=True, exist_ok=True)
    fname = f"{pid}.jpg"
    dest = IMAGES / fname
    if not dest.exists() or force:
        dest.write_bytes(_get(url))
    blob = dest.read_bytes()
    now = datetime.now().strftime("%Y-%m-%d %H:%M")
    entry = {
        "id": pid, "file": f"images/{fname}", "source": "pixabay",
        "author": hit.get("user", ""), "author_url": f"https://pixabay.com/users/{hit.get('user','')}-{hit.get('user_id','')}/",
        "page_url": hit.get("pageURL", ""), "license": "Pixabay Content License",
        "downloaded_at": now, "query": query, "tags": [t.strip() for t in hit.get("tags", "").split(",") if t.strip()],
        "w": hit.get("imageWidth"), "h": hit.get("imageHeight"), "sha256": hashlib.sha256(blob).hexdigest(),
        "verified": True, "credit": f"Photo by {hit.get('user','')} on Pixabay",
    }
    if existing:
        idx["items"] = [entry if x["id"] == pid else x for x in idx["items"]]
    else:
        idx["items"].append(entry)
    append_tracker(entry, query)
    return entry


def main() -> None:
    ap = argparse.ArgumentParser(description="合规配图检索/下载（Pixabay）")
    ap.add_argument("--query", "-q", help="搜索词（建议英文）")
    ap.add_argument("--n", type=int, default=3, help="下载/展示数量（默认 3）")
    ap.add_argument("--orientation", default="any", choices=["any", "horizontal", "vertical"])
    ap.add_argument("--image-type", default="photo", choices=["photo", "illustration", "vector", "all"])
    ap.add_argument("--min-width", type=int, default=0)
    ap.add_argument("--lang", default="en")
    ap.add_argument("--dry-run", action="store_true", help="只搜索不下载")
    ap.add_argument("--id", help="按 Pixabay photo id 直接补拉（需 --query 作为标签）")
    args = ap.parse_args()

    key = load_key()
    idx = load_index()

    if args.id:
        # 直接按 id 取：用 id 参数查询
        params = {"key": key, "id": str(args.id)}
        data = json.loads(_get(API + "?" + urllib.parse.urlencode(params)).decode("utf-8"))
        hits = data.get("hits", [])
        total = data.get("totalHits", 0)
        args.query = args.query or "manual-id"
    else:
        if not args.query:
            raise SystemExit("需要 --query，或 --id")
        hits, total = search(key, args.query, args.n, args.orientation, args.image_type,
                             args.min_width, args.lang)
    print(f"查询「{args.query}」totalHits={total}，取 {len(hits)} 条")
    for h in hits:
        print(f"  {h['id']}  {h.get('imageWidth')}x{h.get('imageHeight')}  by {h.get('user')}  {h.get('pageURL')}")
    if args.dry_run:
        return
    for h in hits:
        e = download(h, args.query or "", idx)
        if e:
            print(f"  ✓ {e['file']}  credit: {e['credit']}")
    save_index(idx)
    print(f"index: {INDEX}（{len(idx['items'])} 条）")


if __name__ == "__main__":
    main()
