import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { PresenterBadge } from "./PresenterBadge";
import { ThemeConfig, fontOf } from "./theme";

type Props = {
  theme: ThemeConfig;
  vertical?: boolean;
  /** 竖屏宽度，用于字号换算 */
  width?: number;
  /** 预告主标（如「平潭怎么接住这波」） */
  nextTitle?: string;
  /** 预告副标（一行小字） */
  nextSub?: string;
  /** 账号名 */
  name?: string;
  /** 账号定位 */
  tagline?: string;
  /** 关注引导语 */
  follow?: string;
  /** 章节进度，如 06/06 */
  progress?: string;
  /** 真人头像 */
  videoSrc?: string;
  startFrom?: number;
  focus?: number;
  focusX?: number;
  headRatio?: number;
  srcAspect?: number;
  slot?: string;
};

const isLight = (hex: string): boolean => {
  const h = (hex ?? "").replace("#", "");
  if (h.length < 6) return false;
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6;
};

/**
 * V1.3 片尾关注卡（默认 4.5s）。
 * 结构：顶部进度小字 → 预告大字（「下一期」+ 主标）→ 圆形头像 → 关注条。
 * 原则：不喊「求关注」，用"下一期讲什么"换关注；头像只出一枚，不与画板头像重复。
 */
export const EndingCard: React.FC<Props> = ({
  theme,
  vertical = true,
  width = 1080,
  nextTitle = "下一期，讲一个更具体的",
  nextSub = "把政策翻译成能落地的动作",
  name = "AI旅者王文锋",
  tagline = "16 年文旅老兵 · 两岸生意的一手观察",
  follow = "关注我，看懂两岸生意",
  progress = "06 / 06",
  videoSrc,
  startFrom = 0,
  focus = 0.33,
  focusX = 0.55,
  headRatio = 0.30,
  srcAspect = 0.5625,
  slot = "bottom_right",
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // 字号基准：竖屏按 1080 宽、横屏按 1920 宽等比换算
  const unit = vertical ? width / 1080 : width / 1920;
  const light = isLight(theme.colors.background);

  const enter = spring({ frame, fps, config: { damping: 200 }, durationInFrames: Math.round(0.55 * fps) });
  const slide = interpolate(enter, [0, 1], [26, 0]);
  const fade = interpolate(frame, [Math.round(1.6 * fps), Math.round(2.2 * fps)], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  const padX = (vertical ? 84 : 96) * unit;
  const textColor = theme.colors.text_primary;
  const sub = theme.colors.text_secondary;

  return (
    <AbsoluteFill style={{ paddingTop: vertical ? 520 : 140, paddingLeft: padX, paddingRight: padX, fontFamily: fontOf(theme) }}>
      {/* 进度小字 */}
      <div
        style={{
          fontSize: (vertical ? 26 : 24) * unit,
          letterSpacing: (vertical ? 6 : 4) * unit,
          color: theme.colors.accent,
          fontWeight: 700,
          opacity: enter,
        }}
      >
        {progress}
      </div>

      {/* 主标 */}
      <div style={{ marginTop: (vertical ? 26 : 18) * unit, opacity: enter, transform: `translateY(${slide}px)` }}>
        <div style={{ fontSize: (vertical ? 30 : 26) * unit, color: sub, fontWeight: 600, letterSpacing: 2 }}>
          下一期预告
        </div>
        <div
          style={{
            marginTop: (vertical ? 14 : 8) * unit,
            fontSize: (vertical ? 70 : 62) * unit,
            lineHeight: 1.18,
            fontWeight: 900,
            color: textColor,
          }}
        >
          {nextTitle}
        </div>
        {nextSub ? (
          <div style={{ marginTop: (vertical ? 18 : 12) * unit, fontSize: (vertical ? 32 : 26) * unit, color: sub, fontWeight: 500 }}>
            {nextSub}
          </div>
        ) : null}
      </div>

      {/* 强调线 */}
      <div
        style={{
          marginTop: (vertical ? 42 : 30) * unit,
          width: (vertical ? 132 : 120) * unit,
          height: 4,
          borderRadius: 2,
          background: theme.colors.accent,
          opacity: enter * 0.95,
          transform: `scaleX(${enter})`,
          transformOrigin: "left center",
        }}
      />

      {/* 关注条 */}
      <div
        style={{
          marginTop: (vertical ? 64 : 44) * unit,
          padding: `${(vertical ? 30 : 24) * unit}px ${(vertical ? 34 : 30) * unit}px`,
          borderRadius: 22 * unit,
          background: light ? "rgba(23,60,57,0.06)" : "rgba(255,255,255,0.07)",
          border: `1px solid ${light ? "rgba(23,60,57,0.16)" : "rgba(255,255,255,0.14)"}`,
          opacity: fade,
          display: "flex",
          alignItems: "center",
          gap: 20 * unit,
        }}
      >
        <div
          style={{
            width: (vertical ? 56 : 48) * unit,
            height: (vertical ? 56 : 48) * unit,
            borderRadius: 999,
            background: theme.colors.accent,
            color: light ? "#FFFFFF" : "#0B1512",
            fontWeight: 900,
            fontSize: (vertical ? 26 : 22) * unit,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          +
        </div>
        <div>
          <div style={{ fontSize: (vertical ? 36 : 30) * unit, fontWeight: 800, color: textColor }}>{follow}</div>
          <div style={{ marginTop: 6 * unit, fontSize: (vertical ? 24 : 20) * unit, color: sub, fontWeight: 500 }}>
            {name} · {tagline}
          </div>
        </div>
      </div>

      {/* 唯一一枚头像 */}
      {videoSrc ? (
        <PresenterBadge
          src={videoSrc}
          startFrom={startFrom}
          theme={theme}
          vertical={vertical}
          size={vertical ? 300 : 336}
          focus={focus}
          focusX={focusX}
          headRatio={headRatio}
          srcAspect={srcAspect}
          slot={slot}
        />
      ) : null}
    </AbsoluteFill>
  );
};
