import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThemeConfig, fontOf } from "./theme";

type Props = {
  theme: ThemeConfig;
  lines: string[];
  vertical?: boolean;
  /** 原片地址：封面以原片画面为底 */
  videoSrc?: string;
  /** 原片起始帧 */
  startFrom?: number;
};

/**
 * 首帧即封面（V1.0.3）。
 * 底：原视频画面（轻推 + 压暗/提亮蒙层）；
 * 面：两行超大艺术字，每行 ≤ 4 字，尽可能大但不超出画面；
 * 封面期间不出现任何其他文字（字幕由 Video 层在封面段过滤）。
 */
export const Cover: React.FC<Props> = ({
  theme,
  lines,
  vertical,
  videoSrc,
  startFrom = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const push = interpolate(t, [0, 1.6], [1.02, 1.0], { extrapolateRight: "clamp" });
  const glow = interpolate(t, [0.5, 1.2], [0.86, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // 字号：逐行拟合——汉字按 1em、拉丁字符按 0.56em 估宽，左右各留 7%，
  // 每行都做到"刚好铺满不越界"，且总高度不超画面 34%。
  const effLen = (s: string) =>
    [...s].reduce((a, ch) => a + (/[\x00-\x7F]/.test(ch) ? 0.56 : 1), 0);
  const byHeight = height * (vertical ? 0.30 : 0.34);
  const lineSizes = lines.slice(0, 2).map((l) =>
    Math.round(Math.min(byHeight, (width * 0.86) / Math.max(1, effLen(l)))),
  );
  const fontSize = lineSizes[0] ?? byHeight;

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

      {/* 大字标题：整体居中偏上，最多两行 */}
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          transform: `scale(${push}) translateY(${Math.round(-height * 0.04)}px)`,
          fontFamily: '"Noto Serif CJK SC", "Source Han Serif SC", "Noto Serif SC", "Songti SC", serif',
          padding: `0 ${Math.round(width * 0.05)}px`,
        }}
      >
        {lines.slice(0, 2).map((line, i) => {
          const fs = lineSizes[i] ?? fontSize;
          return (
            <div
              key={i}
              style={{
                fontSize: fs,
                fontWeight: 900,
                lineHeight: 1.06,
                letterSpacing: Math.round(fs * 0.01),
                /* 固定版式：第一行纯白、第二行香槟金，两行同字号 */
                color: i === 0 ? "#FFFFFF" : "#E8C98D",
                opacity: i === 1 ? glow : 1,
                textAlign: "center",
                marginTop: i === 0 ? 0 : Math.round(fontSize * 0.12),
                textShadow: "0 10px 30px rgba(0,0,0,0.55), 0 2px 6px rgba(0,0,0,0.42)",
                whiteSpace: "nowrap",
              }}
            >
              {line}
            </div>
          );
        })}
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
      </AbsoluteFill>
    </AbsoluteFill>
  );
};