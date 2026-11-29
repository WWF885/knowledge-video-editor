#!/usr/bin/env python3
"""gen_sfx.py · 音效库生成器（V1.4）

仓库里不入库 wav（体积 + 授权混杂），改为用本脚本现场合成 6 个 CC0 音效：
whoosh / pop / soft_impact / tick / click / soft_emphasis。

  48kHz 单声道 16-bit，全部由 numpy 合成，无外部素材、无版权风险。

用法：
    python3 scripts/gen_sfx.py                # 缺哪个补哪个（幂等）
    python3 scripts/gen_sfx.py --force        # 全部重生成
    python3 scripts/gen_sfx.py --out /tmp/x   # 指定输出目录
"""
from __future__ import annotations

import argparse
import sys
import wave
from pathlib import Path

import numpy as np

SR = 48000
ROOT = Path(__file__).resolve().parent.parent
SFX_DIR = ROOT / "assets" / "sound-effects"


def _t(dur: float) -> np.ndarray:
    return np.arange(int(SR * dur)) / SR


def _norm(x: np.ndarray, peak: float) -> np.ndarray:
    m = float(np.max(np.abs(x)) + 1e-9)
    return (x / m) * peak


def _lowpass(x: np.ndarray, alpha: float) -> np.ndarray:
    """一阶低通（alpha 越小越闷），用指数衰减均值近似，避免循环。"""
    if alpha >= 0.999:
        return x
    out = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):          # 音效很短（<0.6s），逐样本可接受
        acc += alpha * (x[i] - acc)
        out[i] = acc
    return out


def whoosh(dur: float = 0.55) -> np.ndarray:
    """转场风声：白噪 → 随时间收窄的低通 + 双峰包络。"""
    t = _t(dur)
    rng = np.random.default_rng(7)
    n = rng.normal(0, 1, len(t))
    # 分段低通：前段闷、中段亮、后段再闷（模拟横扫）
    lp = _lowpass(n, 0.06)
    mid = _lowpass(n, 0.55)
    w = np.exp(-((t - dur * 0.55) ** 2) / (2 * (dur * 0.22) ** 2))
    sig = lp * (1 - w) + mid * w
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.6
    return _norm(sig * env, 0.55)


def pop(dur: float = 0.18) -> np.ndarray:
    """卡片入场的击打声：下滑正弦 + 极短瞬态。"""
    t = _t(dur)
    f = 240 * np.exp(-t / 0.05) + 90
    phase = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(phase) * np.exp(-t / 0.055)
    click = np.sin(2 * np.pi * 2600 * t) * np.exp(-t / 0.004) * 0.35
    return _norm(body + click, 0.62)


def soft_impact(dur: float = 0.42) -> np.ndarray:
    """关键词落位的软撞击：70Hz 低频 + 轻微噪声尾。"""
    t = _t(dur)
    body = np.sin(2 * np.pi * 72 * t) * np.exp(-t / 0.10)
    tail = _lowpass(np.random.default_rng(11).normal(0, 1, len(t)), 0.02) * np.exp(-t / 0.16) * 1.6
    return _norm(body + tail, 0.5)


def tick(dur: float = 0.05) -> np.ndarray:
    """数字滚动的滴答：4kHz 短脉冲。"""
    t = _t(dur)
    return _norm(np.sin(2 * np.pi * 4200 * t) * np.exp(-t / 0.006), 0.5)


def click(dur: float = 0.06) -> np.ndarray:
    """UI 轻点：1.8kHz + 6kHz 双音短促。"""
    t = _t(dur)
    s = (np.sin(2 * np.pi * 1800 * t) + 0.4 * np.sin(2 * np.pi * 6200 * t)) * np.exp(-t / 0.010)
    return _norm(s, 0.45)


def soft_emphasis(dur: float = 0.65) -> np.ndarray:
    """收尾强调：慢起慢落的低频双音（120/240Hz）。"""
    t = _t(dur)
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 2
    s = (np.sin(2 * np.pi * 120 * t) + 0.5 * np.sin(2 * np.pi * 240 * t + 0.4)) * env
    return _norm(s, 0.5)


BANK = {
    "whoosh": whoosh,
    "pop": pop,
    "soft_impact": soft_impact,
    "tick": tick,
    "click": click,
    "soft_emphasis": soft_emphasis,
}


def write_wav(path: Path, data: np.ndarray) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    pcm = (np.clip(data, -1, 1) * 32767).astype("<i2")
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def ensure(out_dir: Path = SFX_DIR, force: bool = False) -> list[Path]:
    made = []
    for name, fn in BANK.items():
        p = out_dir / f"{name}.wav"
        if p.exists() and not force:
            continue
        write_wav(p, fn())
        made.append(p)
    return made


def main() -> None:
    ap = argparse.ArgumentParser(description="合成 CC0 音效库")
    ap.add_argument("--out", default=str(SFX_DIR))
    ap.add_argument("--force", action="store_true")
    a = ap.parse_args()
    made = ensure(Path(a.out), a.force)
    for p in made:
        print(f"生成 {p}  {p.stat().st_size // 1024}KB")
    if not made:
        print(f"音效齐全（{a.out}），跳过")
    print(f"音效目录：{a.out}（{len(BANK)} 个，48kHz/单声道）")


if __name__ == "__main__":
    main()
    sys.exit(0)
