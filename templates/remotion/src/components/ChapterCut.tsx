import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThemeConfig, fontOf } from "./theme";

type Props = {
  theme: ThemeConfig;
  label?: string;
  vertical?: boolean;
  /** 0 色块横扫 / 1 压暗刻度 / 2 上下挤压（按章节序自动轮换） */
  variant?: number;
  /** 时长（秒），默认 0.45 */
  dur?: number;
};

/**
 * V1.3 章节切换：三种语汇轮换，全部 ≤0.5s，且**必须在 0.42s 内收完**，
 * 给紧随其后的爆款标题让路（标题从章首 +0.45s 才开始擦入）。
 */
export const ChapterCut: React.FC<Props> = ({ theme, vertical, variant = 0, dur = 0.45 }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;
  const p = interpolate(t, [0, dur], [0, 1], { extrapolateRight: "clamp" });
  const out = Math.sin(p * Math.PI); // 0→1→0

  const accent = theme.colors.accent;
  const dark = theme.colors.deep ?? "#07130F";

  if (variant % 3 === 1) {
    // 压暗刻度：整屏压暗一瞬 + 一条刻度从导航位置向下张开
    const y = vertical ? 460 : 150;
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <AbsoluteFill style={{ background: dark, opacity: interpolate(out, [0, 1], [0, 0.34]) }} />
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: y,
            height: 3,
            background: accent,
            opacity: out * 0.9,
            transform: `scaleX(${interpolate(p, [0, 1], [0.12, 1])})`,
            transformOrigin: "center",
          }}
        />
        {[0.32, 0.5, 0.68].map((k, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: `${k * 100}%`,
              top: y,
              width: 10,
              height: 10,
              marginLeft: -5,
              borderRadius: 999,
              background: accent,
              opacity: out * (i === 1 ? 1 : 0.5),
              transform: `scale(${interpolate(out, [0, 1], [0.4, 1.6])})`,
            }}
          />
        ))}
      </AbsoluteFill>
    );
  }

  if (variant % 3 === 2) {
    // 上下挤压：两条线向中间收拢，中间留一道光缝
    const gap = interpolate(out, [0, 1], [0.5, 0.5]);
    const off = interpolate(p, [0, 1], [0.42, 0.5]);
    return (
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: `${(off - gap / 2) * 100}%`,
            height: 2,
            background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
            opacity: out,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: `${(off + gap / 2) * 100}%`,
            height: 2,
            background: `linear-gradient(90deg, transparent, ${accent}, transparent)`,
            opacity: out,
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: `${off * 100}%`,
            height: 3,
            background: accent,
            opacity: out * 0.55,
            filter: "blur(10px)",
          }}
        />
      </AbsoluteFill>
    );
  }

  // 默认：色块横扫（此前是细光线，升级为整块色带，换章更被"看见"）
  const bandW = vertical ? 620 : 760;
  const x = interpolate(p, [0, 1], [-bandW, width * 1.05]);
  const skew = vertical ? "skewX(-12deg)" : "skewX(-8deg)";
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <div
        style={{
          position: "absolute",
          top: -height * 0.1,
          bottom: -height * 0.1,
          left: x,
          width: bandW,
          transform: skew,
          background: `linear-gradient(90deg, ${accent}00, ${accent}22 22%, ${accent}55 50%, ${accent}22 78%, ${accent}00)`,
          opacity: out * 0.95,
        }}
      />
      <div
        style={{
          position: "absolute",
          top: -height * 0.1,
          bottom: -height * 0.1,
          left: x + bandW * 0.62,
          width: 3,
          transform: skew,
          background: `linear-gradient(180deg, transparent, ${accent}, transparent)`,
          opacity: out,
          boxShadow: `0 0 24px ${accent}88`,
        }}
      />
    </AbsoluteFill>
  );
};
