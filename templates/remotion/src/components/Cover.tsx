import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThemeConfig } from "./theme";

export type CoverImageLayout = {
  /** 标题区水平中心（0-1，相对画面宽度） */
  center_x?: number;
  /** 标题区顶边（按 1920×1080 基准的像素，会随分辨率缩放） */
  top?: number;
  /** 标题区宽度（按 1920×1080 基准） */
  width?: number;
  /** 标题字号（按 1920×1080 基准） */
  font_size?: number;
  /** 行高倍数 */
  line_height?: number;
  /** 两行间距（相对字号的倍数） */
  line_gap?: number;
  /** 字距（相对字号的倍数） */
  letter_spacing?: number;
};

type Props = {
  theme: ThemeConfig;
  lines: string[];
  vertical?: boolean;
  /** 原片地址：封面以原片画面为底 */
  videoSrc?: string;
  /** 原片起始帧 */
  startFrom?: number;
  /** 静态首帧底图：提供后优先于 videoSrc（主公 2026-12-24 三联横屏模板） */
  imageSrc?: string;
  /** 静态底图上的标题位置（中间“王文锋”上方留白区） */
  imageLayout?: CoverImageLayout;
};

/**
 * 首帧即封面（V1.0.3）。
 * 默认底：原视频画面（轻推 + 压暗/提亮蒙层）；面：两行超大艺术字居中。
 * 静态模板底图（imageSrc + imageLayout）：
 *   直接使用高清首帧模板图，不叠整屏暗色蒙层；两行标题按 imageLayout 放到中间面板
 *   “王文锋”上方，第一行纯白、第二行香槟金，思源宋体 900。
 */
export const Cover: React.FC<Props> = ({
  theme,
  lines,
  vertical,
  videoSrc,
  startFrom = 0,
  imageSrc,
  imageLayout,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const push = interpolate(t, [0, 1.6], [1.02, 1.0], { extrapolateRight: "clamp" });
  // 封面 0.5s 快切时，第二行在 0.3s 内快速亮起，避免整段停在 0.86 透明度
  const glow = interpolate(t, [0.08, 0.30], [0.86, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const effLen = (s: string) =>
    [...s].reduce((a, ch) => a + (/[\x00-\x7F]/.test(ch) ? 0.56 : 1), 0);
  const two = lines.slice(0, 2);

  // ── 静态三联模板底图：标题放在中间面板“王文锋”上方 ──
  if (imageSrc) {
    const s = height / 1080;
    const fsBase = Number(imageLayout?.font_size ?? 154);
    const lh = Number(imageLayout?.line_height ?? 1.12);
    const gapRatio = Number(imageLayout?.line_gap ?? 0.08);
    const lsRatio = Number(imageLayout?.letter_spacing ?? 0.015);
    const boxW = Math.round(Number(imageLayout?.width ?? 720) * s);
    const centerX = Number(imageLayout?.center_x ?? 0.5) * width;
    const topPx = Math.round(Number(imageLayout?.top ?? 332) * s);

    // 按标题区宽度自动收字号，防止贴到左右面板
    let fs = Math.round(fsBase * s);
    const ls = Math.round(fs * lsRatio);
    const widest = Math.max(
      1,
      ...two.map((l) => effLen(l) * fs + Math.max(0, [...l].length - 1) * ls)
    );
    if (widest > boxW * 0.98) {
      fs = Math.floor(fs * (boxW * 0.98) / widest);
    }
    const gap = Math.round(fs * gapRatio);
    const imgPush = interpolate(t, [0, 1.6], [1.0, 1.015], { extrapolateRight: "clamp" });

    return (
      <AbsoluteFill style={{ backgroundColor: "#070b18", overflow: "hidden" }}>
        <AbsoluteFill style={{ transform: `scale(${imgPush})` }}>
          <Img
            src={imageSrc}
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </AbsoluteFill>

        {/* 标题只落在中间面板：第一行纯白、第二行香槟金 */}
        <div
          style={{
            position: "absolute",
            left: centerX - boxW / 2,
            top: topPx,
            width: boxW,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            fontFamily: '"Noto Serif CJK SC", "Source Han Serif SC", "Noto Serif SC", "Songti SC", serif',
          }}
        >
          {two.map((line, i) => (
            <div
              key={i}
              style={{
                fontSize: fs,
                fontWeight: 900,
                lineHeight: lh,
                letterSpacing: Math.round(fs * lsRatio),
                paddingLeft: Math.round(fs * lsRatio),
                color: i === 0 ? "#FFFFFF" : "#E8C98D",
                opacity: i === 1 ? glow : 1,
                textAlign: "center",
                whiteSpace: "nowrap",
                marginTop: i === 0 ? 0 : gap,
                textShadow:
                  "0 10px 34px rgba(2,6,18,0.72), 0 3px 10px rgba(2,6,18,0.65), 0 0 2px rgba(2,6,18,0.55)",
              }}
            >
              {line}
            </div>
          ))}
        </div>
      </AbsoluteFill>
    );
  }

  // 字号：逐行拟合——汉字按 1em、拉丁字符按 0.56em 估宽，左右各留 7%。
  // T-15 横屏 v2（主公 2026-12-23 要求）：横屏封面两行文字上下左右居中，
  // 两行整体高度 = 画面高度的 1/3（1080 → 360px），可直接当短视频封面用。
  let lineSizes: number[];
  if (!vertical) {
    const LH = 1.08, GAP = 0.10;
    const fsByHeight = Math.floor((height / 3) / (2 * LH + GAP));
    const fsByWidth = Math.min(...two.map((l) => Math.floor((width * 0.86) / Math.max(1, effLen(l)))));
    lineSizes = two.map(() => Math.min(fsByHeight, fsByWidth));
  } else {
    const byHeight = height * 0.30;
    lineSizes = two.map((l) => Math.round(Math.min(byHeight, (width * 0.86) / Math.max(1, effLen(l)))));
  }
  const fontSize = lineSizes[0] ?? Math.round(height / 3 / 2.3);

  return (
    <AbsoluteFill style={{ backgroundColor: theme.colors.background, overflow: "hidden" }}>
      {/* 底：原视频画面 */}
      {videoSrc ? (
        <AbsoluteFill style={{ transform: `scale(${push})` }}>
          <OffthreadVideo
            src={videoSrc}
            startFrom={startFrom}
            muted
            style={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        </AbsoluteFill>
      ) : null}

      {/* 蒙层：固定参考样式——暗调压片，白+金大字压得住画面 */}
      <AbsoluteFill
        style={{
          background: "linear-gradient(180deg, rgba(6,10,18,0.30) 0%, rgba(6,10,18,0.44) 45%, rgba(6,10,18,0.58) 100%)",
        }}
      />

      {/* 大字标题：横屏两行整体居中占屏高 1/3；竖屏沿用居中偏上 + 下划线 */}
      <AbsoluteFill
        style={{
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          transform: vertical ? `scale(${push}) translateY(${Math.round(-height * 0.04)}px)` : `scale(${push})`,
          fontFamily: '"Noto Serif CJK SC", "Source Han Serif SC", "Noto Serif SC", "Songti SC", serif',
          padding: `0 ${Math.round(width * 0.05)}px`,
        }}
      >
        {two.map((line, i) => {
          const fs = lineSizes[i] ?? fontSize;
          return (
            <div
              key={i}
              style={{
                fontSize: fs,
                fontWeight: 900,
                lineHeight: vertical ? 1.06 : 1.08,
                letterSpacing: Math.round(fs * 0.01),
                /* 固定版式：第一行纯白、第二行香槟金，两行同字号 */
                color: i === 0 ? "#FFFFFF" : "#E8C98D",
                opacity: i === 1 ? glow : 1,
                textAlign: "center",
                width: "100%",
                marginTop: i === 0 ? 0 : Math.round(fontSize * (vertical ? 0.12 : 0.10)),
                textShadow: "0 10px 30px rgba(0,0,0,0.55), 0 2px 6px rgba(0,0,0,0.42)",
                whiteSpace: "nowrap",
              }}
            >
              {line}
            </div>
          );
        })}
        {vertical ? (
          <div
            style={{
              marginTop: Math.round(fontSize * 0.18),
              width: Math.round(fontSize * 0.95),
              height: Math.max(3, Math.round(fontSize * 0.018)),
              background: "#E8C98D",
              opacity: 0.95,
              borderRadius: 4,
            }}
          />
        ) : null}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};