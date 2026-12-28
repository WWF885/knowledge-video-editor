import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ThemeConfig, fontOf, scaleFor } from "./theme";

type Props = {
  theme: ThemeConfig;
  /** 爆款标题主行（≤10 字最佳） */
  line: string;
  /** 副标（英文或补充说明，可空） */
  sub?: string;
  /** 章节序号，如 3 */
  index?: number;
  /** 章节总数 */
  total?: number;
  vertical?: boolean;
  layout: any;
  /** V1.4 常驻模式：固定停在导航条上方，不淡出（只有换章时重新擦入） */
  persist?: boolean;
};

const effLen = (s: string) => [...s].reduce((a, ch) => a + (/[\x00-\x7F]/.test(ch) ? 0.56 : 1), 0);

const isLight = (hex: string) => {
  const h = (hex ?? "").replace("#", "");
  if (h.length < 6) return false;
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6;
};

/**
 * V1.1 顶部"爆款标题"艺术大字，位于章节导航条上方。
 * 只在每章开头 3.2 秒出现：遮罩式从左擦入 → 停留 → 上滑淡出，
 * 之后把画面空间还给内容（避免整片压着人脸与卡片）。
 */
export const HotTitle: React.FC<Props> = ({ theme, line, sub, index, total, vertical, layout, persist = false }) => {
  const frame = useCurrentFrame();
  const { fps, width } = useVideoConfig();
  const s = scaleFor(layout);
  const t = frame / fps;

  const bandH = vertical ? 140 : 92;
  const top = vertical ? 214 : 6;
  const marginX = vertical ? 56 : 96;
  const serialW = vertical ? 84 : 112;
  const avail = width - marginX * 2 - serialW;

  const byHeight = bandH * 0.64;
  const tracking = vertical ? 3 : 5;
  const usable = avail - tracking * Math.max(0, [...line].length - 1);
  const byWidth = usable / Math.max(1, effLen(line));
  const fontSize = Math.round(Math.min(byHeight, byWidth));

  const light = isLight(theme.colors.background);

  const enter = spring({ frame, fps, config: { damping: 200 }, durationInFrames: Math.round(0.45 * fps) });
  const wipe = interpolate(enter, [0, 1], [0, 100]);
  const exit = persist
    ? 0
    : interpolate(t, [2.75, 3.2], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const rise = exit * -14;
  const fade = 1 - exit;

  return (
    <AbsoluteFill
      style={{
        height: top + bandH,
        top: 0,
        pointerEvents: "none",
        opacity: fade,
        transform: `translateY(${rise}px)`,
      }}
    >
      <div
        style={{
          position: "absolute",
          top,
          left: marginX,
          right: marginX,
          height: bandH,
          display: "flex",
          alignItems: "center",
          gap: vertical ? 18 : 24,
          fontFamily: fontOf(theme),
        }}
      >
        {/* 章节序号 + 竖线 */}
        <div style={{ width: serialW, display: "flex", alignItems: "center", gap: vertical ? 12 : 16, flex: "0 0 auto" }}>
          <span
            style={{
              fontSize: Math.round((vertical ? 40 : 44) * (vertical ? 1 : s)),
              fontWeight: 900,
              fontStyle: "italic",
              color: theme.colors.accent,
              opacity: 0.9,
              lineHeight: 1,
            }}
          >
            {String(index ?? 1).padStart(2, "0")}
          </span>
          <span
            style={{
              width: Math.max(2, Math.round((vertical ? 3 : 3) * (vertical ? 1 : s))),
              height: bandH * 0.62,
              background: `linear-gradient(to bottom, transparent, ${theme.colors.accent}, transparent)`,
              opacity: 0.7,
            }}
          />
        </div>

        <div style={{ flex: 1, minWidth: 0, overflow: "hidden", clipPath: `inset(-14% ${100 - wipe}% -14% -6%)` }}>
          <div
            style={{
              fontSize,
              fontWeight: 900,
              lineHeight: 1.06,
              letterSpacing: tracking,
              whiteSpace: "nowrap",
              backgroundImage: light
                ? `linear-gradient(100deg, #6B4A1E 0%, #3A2810 52%, #6B4A1E 100%)`
                : `linear-gradient(100deg, ${theme.colors.accent} 0%, #FFF7E8 52%, ${theme.colors.accent} 100%)`,
              WebkitBackgroundClip: "text",
              backgroundClip: "text",
              color: "transparent",
              filter: light
                ? "drop-shadow(0 2px 0 rgba(255,255,255,0.55)) drop-shadow(0 1px 6px rgba(58,40,16,0.18))"
                : "drop-shadow(0 3px 10px rgba(0,0,0,0.45))",
              fontFamily: theme.typography.hot_title_font ?? "Noto Serif CJK SC, Source Han Serif SC, Noto Serif SC, Songti SC, serif",
            }}
          >
            {line}
          </div>
          {sub ? (
            <div
              style={{
                marginTop: vertical ? 6 : 4,
                fontSize: Math.round((vertical ? 21 : 23) * (vertical ? 1 : s)),
                letterSpacing: vertical ? 3.6 : 4.2,
                textTransform: "uppercase",
                color: light ? "#6B4A1E" : theme.colors.text_secondary,
                opacity: light ? 0.8 : 0.68,
                whiteSpace: "nowrap",
                overflow: "hidden",
              }}
            >
              {sub}
            </div>
          ) : null}
        </div>

        {total ? (
          <div
            style={{
              fontSize: Math.round((vertical ? 20 : 22) * (vertical ? 1 : s)),
              color: theme.colors.text_secondary,
              opacity: 0.5,
              letterSpacing: 2,
              flex: "0 0 auto",
            }}
          >
            / {String(total).padStart(2, "0")}
          </div>
        ) : null}
      </div>
    </AbsoluteFill>
  );
};
