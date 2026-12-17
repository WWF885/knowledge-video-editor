#!/usr/bin/env python3
"""量出真人头像取景参数：focus_x / focus_y / head_ratio / zoom。
用法：python3 scripts/measure_presenter.py <视频> [--shape circle|rect] [--max-frames 60]
思路：对多帧做 Haar 人脸检测，中位数得人脸框；head_ratio ≈ 人脸框高 × 1.55 / 源片高（补发顶与下巴）。
"""
import argparse, sys, statistics, math
import cv2

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--shape", choices=["circle", "rect"], default="circle")
    ap.add_argument("--max-frames", type=int, default=60)
    ap.add_argument("--target-head", type=float, default=None, help="目标头高占框比例，默认圆 0.62 方 0.55")
    a = ap.parse_args()
    cap = cv2.VideoCapture(a.video)
    W = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)); H = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT)) or 1
    step = max(1, n // a.max_frames)
    cas = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
    xs, ys, hs = [], [], []
    i = 0
    while True:
        ok, f = cap.read()
        if not ok: break
        if i % step == 0:
            g = cv2.cvtColor(cv2.resize(f, (W // 2, H // 2)), cv2.COLOR_BGR2GRAY)
            for (x, y, w, h) in cas.detectMultiScale(g, 1.1, 5, minSize=(40, 40)):
                xs.append((x + w / 2) / (W / 2)); ys.append((y + h / 2) / (H / 2)); hs.append(h / (H / 2))
        i += 1
    cap.release()
    if not hs:
        print("未检测到人脸，请手动指定 focus_x/focus_y/head_ratio"); sys.exit(2)
    fx = statistics.median(xs); fy = statistics.median(ys)
    face = statistics.median(hs); head_ratio = min(1.0, face * 1.55)
    target = a.target_head if a.target_head else (0.62 if a.shape == "circle" else 0.55)
    zoom = max(1.0, round(head_ratio / target, 2))
    print(f"focus_x={fx:.3f}  focus_y={fy:.3f}  head_ratio={head_ratio:.4f}  zoom={zoom}")
    print("上线前渲一帧静帧验收：发顶 / 完整五官与下巴 / 双肩衣领 三处都要看到；肩线被切就降 zoom。")

if __name__ == "__main__":
    main()
