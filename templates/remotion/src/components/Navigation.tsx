import React, { useRef } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ThemeConfig, fontOf, scaleFor } from "./theme";

type Props = {
  theme: ThemeConfig;
  chapters: string[];
  activeIndex: number;
  layout: any;
  vertical?: boolean;
  /** V1.1：顶部有爆款标题时导航条整体下移 */
  topOffset?: number;
  /** T-13 横屏侧边真人竖条：导航条整体右移让出竖条宽度 */
  leftOffset?: number;
  /** T-15 横屏 v2：全屏居中加宽 + 章节概述副行（每章 name + 一句 note）；V2.12 起横屏忽略 notes */
  notes?: string[];
  wide?: boolean;
};

/**
 * 顶部动态章节导航（V1.0.2 重设计）。
 * 视觉：胶囊底 + 毛玻璃 + 细描边 + 柔和投影；当前章用一块随切换滑动的强调块高亮，
 * 已完成章保留一个强调色圆点，未开始章低调处理；底部一条极细的整片进度线。
 * 尺寸：竖屏高 76、距顶 230；横屏 V2.12：单行大字 36px、条高 86、距顶 18（去二级小字）。
 */
export const Navigation: React.FC<Props> = ({ theme, chapters, activeIndex, layout, vertical, topOffset, leftOffset = 0, notes, wide = false }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = scaleFor(layout);
  const resW = layout?.resolution?.[0] ?? 1080;

  const _bg = theme.colors.background.replace("#", "");
  const lightTheme =
    (0.299 * parseInt(_bg.slice(0, 2), 16) + 0.587 * parseInt(_bg.slice(2, 4), 16) + 0.114 * parseInt(_bg.slice(4, 6), 16)) / 255 > 0.6;

  // V2.12 R-38：横屏导航固定单行 36px，忽略任何 notes 二级小字（保留入参兼容旧项目）
  const hasNotes = false;
  const marginX = vertical ? 40 : wide ? 56 : 96;
  const height = Math.round((vertical ? 76 : 86) * (vertical ? 1 : s));
  const pad = Math.round(8 * (vertical ? 1 : s));
  const barW = resW - marginX * 2 - leftOffset;
  const chipW = barW / Math.max(1, chapters.length);
  const fontPx = Math.round((vertical ? 27 : hasNotes ? 25 : 36) * (vertical ? 1 : s));
  const notePx = Math.round(17 * (vertical ? 1 : s));

  // 切章时强调块平滑滑动（0.4s）
  const fromRef = useRef(activeIndex);
  const toRef = useRef(activeIndex);
  const changedAt = useRef(-999);
  if (activeIndex !== toRef.current) {
    fromRef.current = toRef.current;
    toRef.current = activeIndex;
    changedAt.current = frame;
  }
  const slide = spring({
    frame: frame - changedAt.current,
    fps,
    config: { damping: 200 },
    durationInFrames: Math.round(0.4 * fps),
  });
  const pillX = interpolate(slide, [0, 1], [fromRef.current * chipW, toRef.current * chipW]);
  const doneRatio = Math.min(1, (toRef.current + 1) / Math.max(1, chapters.length));

  return (
    <div
      style={{
        position: "absolute",
        top: topOffset ?? (vertical ? 230 : 18),
        left: marginX + leftOffset,
        right: marginX,
        height,
        borderRadius: height / 2,
        padding: pad,
        boxSizing: "border-box",
        display: "flex",
        alignItems: "stretch",
        fontFamily: fontOf(theme),
        background: lightTheme ? "rgba(255,255,255,0.96)" : "rgba(16,22,32,0.90)",
        border: `1px solid ${lightTheme ? "rgba(23,60,57,0.12)" : "rgba(255,255,255,0.22)"}`,
        boxShadow: lightTheme
          ? "0 10px 24px rgba(23,60,57,0.10)"
          : "0 12px 28px rgba(0,0,0,0.34)",
        overflow: "hidden",
      }}
    >
      {/* 当前章滑动强调块 */}
      <div
        style={{
          position: "absolute",
          top: pad,
          left: pad + pillX,
          width: chipW,
          height: height - pad * 2,
          borderRadius: (height - pad * 2) / 2,
          background: lightTheme ? "rgba(23,60,57,0.10)" : "rgba(255,255,255,0.14)",
          boxShadow: lightTheme
            ? "inset 0 0 0 1px rgba(23,60,57,0.10)"
            : "inset 0 0 0 1px rgba(255,255,255,0.10)",
        }}
      />

      {chapters.map((c, i) => {
        const active = i === toRef.current;
        const done = i < toRef.current;
        return (
          <div
            key={c}
            style={{
              position: "relative",
              width: chipW,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: Math.round(fontPx * 0.24),
            }}
          >
            {hasNotes ? (
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", lineHeight: 1.12 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span
                    style={{
                      width: active ? 8 : 6,
                      height: active ? 8 : 6,
                      borderRadius: 4,
                      background: done || active ? theme.colors.accent : "transparent",
                      border: done || active
                        ? `1px solid ${theme.colors.accent}`
                        : `1px solid ${lightTheme ? "rgba(23,60,57,0.22)" : "rgba(255,255,255,0.22)"}`,
                      opacity: active ? 1 : done ? 0.9 : 0.6,
                      flex: "0 0 auto",
                    }}
                  />
                  <span
                    style={{
                      fontSize: fontPx,
                      fontWeight: active ? 800 : 600,
                      letterSpacing: 0.6,
                      color: active ? theme.colors.text_primary : theme.colors.text_secondary,
                      opacity: active ? 1 : done ? 0.88 : 0.58,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {c}
                  </span>
                </div>
                <span
                  style={{
                    marginTop: 3,
                    fontSize: notePx,
                    fontWeight: active ? 700 : 500,
                    letterSpacing: 0.4,
                    color: active ? theme.colors.accent : theme.colors.text_secondary,
                    opacity: active ? 0.98 : done ? 0.74 : 0.46,
                    whiteSpace: "nowrap",
                  }}
                >
                  {notes?.[i] ?? ""}
                </span>
              </div>
            ) : (
              <>
                <span
                  style={{
                    width: active ? 12 : 8,
                    height: active ? 12 : 8,
                    borderRadius: 6,
                    background: done || active ? theme.colors.accent : "transparent",
                    border: done || active
                      ? `1px solid ${theme.colors.accent}`
                      : `1px solid ${lightTheme ? "rgba(23,60,57,0.30)" : "rgba(255,255,255,0.34)"}`,
                    opacity: active ? 1 : done ? 0.95 : 0.75,
                    flex: "0 0 auto",
                  }}
                />
                <span
                  style={{
                    fontSize: fontPx,
                    fontWeight: active ? 900 : 700,
                    letterSpacing: 1,
                    color: active ? theme.colors.text_primary : theme.colors.text_secondary,
                    opacity: active ? 1 : done ? 0.95 : 0.72,
                    textShadow: active ? "0 2px 10px rgba(0,0,0,0.45)" : "none",
                    whiteSpace: "nowrap",
                  }}
                >
                  {c}
                </span>
              </>
            )}
          </div>
        );
      })}

      {/* 整片进度：底部极细线 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          bottom: 0,
          height: 3,
          width: `${Math.round(doneRatio * 100)}%`,
          background: theme.colors.accent,
          opacity: 0.55,
          borderRadius: 2,
        }}
      />
    </div>
  );
};
