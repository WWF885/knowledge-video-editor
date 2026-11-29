#!/usr/bin/env python3
"""add_sfx.py · 音效排布与混音（V1.3）

两件事一起做：
  1. 按 storyboard 自动排出音效点位（转场 whoosh / 卡片 pop / 关键词 impact /
     数字 tick / 收尾 emphasis），并把结果写回每个镜头的 `sfx` 数组（QC 靠它算密度）；
  2. 按点位把音效混进原声，输出带音效的音轨（-c:v copy 不动画面）。

用法：
    # 只排点位、写回 storyboard（拍完确认再决定要不要混）
    python3 scripts/add_sfx.py --storyboard work/storyboard.json --plan-only

    # 直接混进音频（生成 work/mixed.wav，供 render_video.py / ffmpeg 使用）
    python3 scripts/add_sfx.py --storyboard work/storyboard.json --audio work/edited.mp4 \
        --out work/mixed.wav

    # 一步出成片：静音画面 + 原声 → 带音效成片
    python3 scripts/add_sfx.py --storyboard work/storyboard.json --audio work/edited.mp4 \
        --video work/_silent.mp4 --out output/01_最终成片.mp4
"""
from __future__ import annotations

import argparse
import subprocess
import sys
import wave
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import kve_common as k

SR = 48000
SFX_DIR = k.ROOT / "assets" / "sound-effects"

# 点位规则：事件 → (音效, 增益 dB, 相对触发点的偏移秒, 持续间隔)
RULES = {
    "chapter": ("whoosh", -17, 0.04, 1),
    "card": ("pop", -20, 0.30, 1),
    "keyword": ("soft_impact", -18, 0.55, 1),
    "number": ("tick", -24, 1.00, 3),
    "chart": ("pop", -20, 0.35, 1),
    "ending": ("soft_emphasis", -15, 0.10, 1),
}
CARD_TYPES = {"cards", "summary", "flow_steps", "compare", "timeline", "table"}
KEY_TYPES = {"keyword", "icon_story"}


def _chapters(sb: dict) -> list[dict]:
    out = []
    for c in sb.get("navigation", {}).get("chapters", []):
        sc = [s for s in sb.get("storyboard", []) if s.get("chapter") == c and s.get("visual_type") != "cover"]
        if sc:
            out.append({"chapter": c, "start": min(s["start"] for s in sc), "end": max(s["end"] for s in sc)})
    return out


def plan(sb: dict) -> list[dict]:
    """产出 [{time, name, gain_db, scene_id}]，并做密度控制（同 10s 不超过 3 个、间隔 ≥2.6s）。"""
    ev: list[dict] = []
    chs = _chapters(sb)
    for i, c in enumerate(chs):
        if i == 0:
            continue
        name, gain, off, _ = RULES["chapter"]
        ev.append({"time": round(c["start"] + off, 3), "name": name, "gain_db": gain, "scene_id": f"ch{i}"})

    for s in sb.get("storyboard", []):
        vt = s.get("visual_type")
        if vt == "ending":
            name, gain, off, _ = RULES["ending"]
            ev.append({"time": round(s["start"] + off, 3), "name": name, "gain_db": gain, "scene_id": s["scene_id"]})
        elif vt in KEY_TYPES:
            name, gain, off, _ = RULES["keyword"]
            ev.append({"time": round(s["start"] + off, 3), "name": name, "gain_db": gain, "scene_id": s["scene_id"]})
        elif vt == "number_roll":
            name, gain, off, cnt = RULES["number"]
            for j in range(cnt):
                ev.append({"time": round(s["start"] + off + j * 0.34, 3), "name": name,
                           "gain_db": gain, "scene_id": s["scene_id"]})
        elif vt in CARD_TYPES or vt == "chart":
            key = "chart" if vt == "chart" else "card"
            name, gain, off, _ = RULES[key]
            ev.append({"time": round(s["start"] + off, 3), "name": name, "gain_db": gain, "scene_id": s["scene_id"]})

    # 密度控制：按时间排序后过滤
    ev.sort(key=lambda e: e["time"])
    kept: list[dict] = []
    for e in ev:
        if kept and e["time"] - kept[-1]["time"] < 2.6:
            continue
        near = [x for x in kept if 0 <= e["time"] - x["time"] < 10]
        if len(near) >= 3:
            continue
        kept.append(e)
    return kept


def write_plan(sb: dict, events: list[dict]) -> None:
    for s in sb.get("storyboard", []):
        s["sfx"] = []
    by_scene = {}
    for e in events:
        by_scene.setdefault(e["scene_id"], []).append({"time": e["time"], "name": e["name"], "gain_db": e["gain_db"]})
    for s in sb.get("storyboard", []):
        s["sfx"] = by_scene.get(s["scene_id"], [])


def _read_wav(p: Path) -> tuple[list[int], int]:
    with wave.open(str(p), "rb") as f:
        return list(f.readframes(f.getnframes())), f.getframerate()


def ensure_sfx() -> None:
    """音效不入库，缺了就现场合成（见 scripts/gen_sfx.py）。"""
    names = ("whoosh", "pop", "soft_impact", "tick", "click", "soft_emphasis")
    ready = [n for n in names if (SFX_DIR / f"{n}.wav").exists()]
    if len(ready) < len(names):
        try:
            import gen_sfx
            made = gen_sfx.ensure(SFX_DIR)
            print(f"[sfx] 现场生成 {len(made)} 个音效 → {SFX_DIR}")
        except Exception as exc:  # numpy 缺失等
            print(f"[warn] 音效生成失败（{exc}），缺失项将跳过")


def build_track(events: list[dict], total: float, out_wav: Path) -> None:
    """用 numpy 把音效叠成一条等长音轨（避免 ffmpeg 多输入 filter 过长）。"""
    import numpy as np

    ensure_sfx()
    n = int(total * SR) + SR
    buf = np.zeros(n, dtype=np.float32)
    for e in events:
        f = SFX_DIR / f"{e['name']}.wav"
        if not f.exists():
            print(f"[warn] 缺音效 {f}，跳过")
            continue
        with wave.open(str(f), "rb") as wf:
            data = np.frombuffer(wf.readframes(wf.getnframes()), dtype="<i2").astype(np.float32) / 32768.0
        g = 10 ** (e["gain_db"] / 20.0)
        start = int(e["time"] * SR)
        end = min(n, start + len(data))
        if start >= n:
            continue
        buf[start:end] += data[: end - start] * g
    peak = float(np.max(np.abs(buf)) + 1e-9)
    if peak > 0.9:
        buf *= 0.9 / peak
    pcm = (np.clip(buf, -1, 1) * 32767).astype("<i2")
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def mix(audio_src: Path, sfx_wav: Path, out_path: Path, video: Path | None = None, lufs: float = -16.0) -> bool:
    if video:
        cmd = ["ffmpeg", "-y", "-v", "error", "-i", str(video), "-i", str(audio_src), "-i", str(sfx_wav),
               "-filter_complex",
               "[1:a]aresample=48000,volume=1.0[o];[2:a]volume=1.0[s];"
               "[o][s]amix=inputs=2:duration=first:dropout_transition=0,alimiter=limit=0.98,"
               f"loudnorm=I={lufs}:TP=-1.5:LRA=11[a]",
               "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
               "-shortest", "-movflags", "+faststart", str(out_path)]
    else:
        cmd = ["ffmpeg", "-y", "-v", "error", "-i", str(audio_src), "-i", str(sfx_wav),
               "-filter_complex",
               "[0:a]aresample=48000[o];[1:a]volume=1.0[s];"
               "[o][s]amix=inputs=2:duration=first:dropout_transition=0,alimiter=limit=0.98,"
               f"loudnorm=I={lufs}:TP=-1.5:LRA=11[a]",
               "-map", "[a]", "-c:a", "pcm_s16le", str(out_path)]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0:
        print("混音失败：", r.stderr[-600:])
        return False
    return True


def main() -> None:
    ap = argparse.ArgumentParser(description="音效排布与混音")
    ap.add_argument("--storyboard", required=True)
    ap.add_argument("--audio", help="精剪原声")
    ap.add_argument("--video", help="已渲好的静音画面；给了就一步出成片")
    ap.add_argument("--out", help="输出路径（给 --video 时是成片，否则是混好的音频）")
    ap.add_argument("--plan-only", action="store_true", help="只写回 storyboard.sfx，不混音")
    ap.add_argument("--duration", type=float, default=None)
    ap.add_argument("--lufs", type=float, default=-16.0)
    ap.add_argument("--start", type=float, default=0.0, help="音轨起点（裁片时用，点位按此平移）")
    args = ap.parse_args()

    sb = k.read_json(args.storyboard)
    events = plan(sb)
    write_plan(sb, events)
    k.write_json(args.storyboard, sb)
    dens = len(events) / max(1e-6, (sb.get("storyboard") or [{}])[-1].get("end", 1) / 10)
    print(f"音效点位 {len(events)} 个（密度 {dens:.1f}/10s），已写回 {args.storyboard}")
    for e in events[:12]:
        print(f"  {e['time']:>7.2f}s  {e['name']:<14} {e['gain_db']}dB  {e['scene_id']}")
    if args.plan_only:
        return
    if not args.audio:
        print("缺 --audio，无法混音"); sys.exit(2)

    audio = Path(args.audio)
    total = args.duration or k.probe(audio)["duration"]
    wav = Path(args.out or "work/mixed.wav").with_suffix(".sfx.wav")
    k.ensure_dir(wav.parent)
    if args.start:
        events = [{**e, "time": e["time"] - args.start} for e in events]
        events = [e for e in events if e["time"] >= 0]
    build_track(events, total, wav)
    print(f"音效轨 → {wav}")
    out = Path(args.out or "work/mixed.wav")
    k.ensure_dir(out.parent)
    ok = mix(audio, wav, out, Path(args.video) if args.video else None, args.lufs)
    if not ok:
        sys.exit(3)
    print(f"混音完成 → {out}")


if __name__ == "__main__":
    main()
