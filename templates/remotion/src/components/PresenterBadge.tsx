import React from "react";
import { OffthreadVideo, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ThemeConfig } from "./theme";

type Props = {
  /** 口播原片地址（本地 HTTP 服务或公网 URL） */
  src: string;
  /** 该镜头在源视频中的起始帧（绝对帧，不受 Sequence 影响） */
  startFrom: number;
  theme: ThemeConfig;
  vertical?: boolean;
  /** 圆直径，缺省竖屏 192 / 横屏 240 */
  size?: number;
  /** 人脸中心在源画面高度的比例位置 */
  focus?: number;
  /** 人脸中心在源画面宽度的比例位置 */
  focusX?: number;
  /** 头部高度（发顶→下巴）占源画面高度的比例，量一次即可，缺省 0.30 */
  headRatio?: number;
  /** 取景倍数（内层宽度 / 圆直径）。缺省按 headRatio 自动算，且不会 < 1（绝不越出原片） */
  zoom?: number;
  /** 源视频宽高比（width/height） */
  srcAspect?: number;
  /** 头像与画面边缘的距离 */
  margin?: number;
  /** 距画面顶部的距离（slot 未指定时生效） */
  top?: number;
  /** V1.1 落位：top_right / top_left / bottom_right / bottom_left / mid_left / mid_right */
  slot?: string;
  /** 圆内是否需要强调色细环 */
  ring?: boolean;
  /** V1.3 头像形态：circle 圆形 / rect 竖圆角方框（访谈小窗感） */
  shape?: "circle" | "rect";
  /** V1.4 入场延迟：先让文字落位，头像随后浮出 */
  delayFrames?: number;
};

/**
 * 真人圆形头像（V1.1：可换位 + 更大）。
 * 规则：
 *  1) 圆内必须同时露出头发、完整五官（含下巴）、双肩；
 *  2) 落位由分镜决定（6 个候选位），内容区必须为它让位，绝不压住标题/卡片/字幕；
 *  3) 取景窗口绝不越出原片画面（start 夹在 [0, 1-window] 内，zoom 不小于 1）；
 *  4) 头发顶部固定留 6% 窗口高度，剩余全部给肩颈。
 */
export const PresenterBadge: React.FC<Props> = ({
  src,
  startFrom,
  theme,
  vertical,
  size,
  focus = 0.33,
  focusX = 0.55,
  headRatio = 0.30,
  zoom,
  srcAspect = 0.5625,
  margin,
  top,
  slot = "top_right",
  ring = true,
  shape = "circle",
  delayFrames = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps, width: compWidth, height: compHeight } = useVideoConfig();
  if (!src) return null;

  const D = size ?? (vertical ? 248 : 300);
  const aspect = Math.max(0.3, srcAspect);
  // 形态：圆形按 D 定框；方形窗框宽 0.78D、框高按源片比例推出。
  // V1.4.1：方框不再显示整幅缩略，与圆框共用同一套"按人脸取景"算法——
  // 发顶留 6% 窗口高度、头部占框高 62%（圆框 72%），横向对准脸中心并夹在原片边界内，
  // 保证竖方框里同样是"发顶 + 五官 + 肩线"，而不是把人缩成一张整屋小照片。
  const rect = shape === "rect";
  // 2026-12-20 v6：竖框比例改为 长:宽 = 4:3（高:宽），D=260 → 221×295（原 166×295）
  const frameW = rect ? Math.round(D * 0.85) : D;
  const frameH = rect ? Math.round(frameW * 4 / 3) : D;
  const radius = rect ? Math.round(D * 0.055) : "50%";
  const m = margin ?? (vertical ? 48 : 52);
  const t0 = top ?? (vertical ? 508 : 168);

  const targetHeadFill = rect ? 0.62 : 0.72;
  const neededWindow = Math.min(1, headRatio / targetHeadFill);
  const autoZoom = 1 / Math.max(0.01, neededWindow);
  // 4:3 竖框比源片(9:16)更宽：必须保证画面横向铺满（z ≥ (frameW/frameH)/srcAspect），否则两侧露底
  const fillZoom = rect ? (frameW / frameH) / aspect : 1;
  const z = Math.max(1, fillZoom, zoom ?? autoZoom);
  const windowFrac = Math.min(1, 1 / z);

  const innerH = frameH * z;
  const innerW = innerH * aspect;

  const headTop = focus - headRatio / 2;
  // 4:3 框竖向窗口变小，顶部留白略收（4.5%）给双肩多留一点
  const topPad = (rect ? 0.045 : 0.06) * windowFrac;
  const maxStart = Math.max(0, 1 - windowFrac);
  const start = Math.min(Math.max(0, headTop - topPad), maxStart);

  // 横向：脸中心对齐框中心，且窗口绝不越出原片左右边界
  const rawLeft = frameW / 2 - focusX * innerW;
  const minLeft = Math.min(0, frameW - innerW);
  const maxLeft = Math.max(0, frameW - innerW);
  const left = Math.min(Math.max(rawLeft, minLeft), maxLeft);
  const offsetTop = -start * innerH;

  const localFrame = frame - Math.max(0, delayFrames);
  const enter = localFrame <= 0
    ? 0
    : spring({
    frame: localFrame,
    fps,
    config: { damping: 200 },
    durationInFrames: Math.round(0.4 * fps),
  });

  const lightBg =
    (() => {
      const h = theme.colors.background.replace("#", "");
      if (h.length < 6) return false;
      const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
      return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6;
    })();

  const navBottom = vertical ? 508 : 132;
  const subTop = vertical ? 1560 : 906;
  const pos: React.CSSProperties = { position: "absolute" };
  if (slot === "above_sub") {
    // 2026-12-20 v6：字幕下移到 1580，小框底边同步下移到 1560（仍在字幕上方居中，留 20px 间隙）
    pos.left = Math.round((compWidth - frameW) / 2);
    pos.bottom = vertical ? compHeight - 1560 : 120;
  } else if (slot === "top_left") {
    pos.left = m;
    pos.top = top ?? navBottom;
  } else if (slot === "bottom_left") {
    pos.left = m;
    pos.bottom = vertical ? 1920 - subTop + 24 : 84;
  } else if (slot === "bottom_right") {
    pos.right = m;
    pos.bottom = vertical ? 1920 - subTop + 24 : 84;
  } else if (slot === "mid_left") {
    pos.left = m;
    pos.top = vertical ? 720 : 380;
  } else if (slot === "mid_right") {
    pos.right = m;
    pos.top = vertical ? 720 : 380;
  } else {
    pos.right = m;
    pos.top = t0;
  }

  return (
    <div
      style={{
        ...pos,
        width: frameW,
        height: frameH,
        borderRadius: radius,
        overflow: "hidden",
        border: `3px solid ${lightBg ? "rgba(255,255,255,0.94)" : "rgba(255,255,255,0.30)"}`,
        boxShadow: lightBg
          ? `0 14px 34px rgba(23,60,57,0.22), 0 0 0 6px rgba(255,255,255,0.10)${ring ? `, 0 0 0 8px ${theme.colors.accent}22` : ""}`
          : `0 16px 40px rgba(0,0,0,0.52), 0 0 0 6px rgba(255,255,255,0.06)${ring ? `, 0 0 0 8px ${theme.colors.accent}2E` : ""}`,
        opacity: enter,
        transform: `scale(${interpolate(enter, [0, 1], [0.92, 1])})`,
        backgroundColor: theme.colors.surface,
      }}
    >
      <OffthreadVideo
        src={src}
        startFrom={startFrom}
        style={{
          position: "absolute",
          width: innerW,
          height: innerH,
          objectFit: "cover",
          left,
          top: offsetTop,
        }}
      />
    </div>
  );
};
