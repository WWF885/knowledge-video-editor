import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThemeConfig } from "./theme";

type Props = { theme: ThemeConfig; label?: string; vertical?: boolean };

/**
 * V1.1 章节切换过渡（0.42s）：一条强调色光线从左贯到右，
 * 尾巴拖一层极淡的横向色带，让"换章"这件事被看见，但不打断观看。
 */
export const ChapterCut: React.FC<Props> = ({ theme, vertical }) => {
  const frame = useCurrentFrame();
  const { fps, width, height } = useVideoConfig();
  const t = frame / fps;

  const p = interpolate(t, [0, 0.42], [0, 1], { extrapolateRight: "clamp" });
  const x = interpolate(p, [0, 1], [-width * 0.2, width * 1.1]);
  const op = Math.sin(p * Math.PI) * 0.9;

  const lineH = vertical ? 384 : 260;
  const y = interpolate(p, [0, 1], [0.18, 0.52]) * height;

  return (
    <AbsoluteFill style={{ pointerEvents: "none", opacity: op }}>
      <div
        style={{
          position: "absolute",
          top: y - lineH / 2,
          left: x,
          width: vertical ? 260 : 420,
          height: lineH,
          background: `linear-gradient(90deg, transparent, ${theme.colors.accent}00, ${theme.colors.accent}55, ${theme.colors.accent}00)`,
          filter: "blur(14px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: y,
          left: x,
          width: vertical ? 220 : 360,
          height: 2,
          background: `linear-gradient(90deg, transparent, ${theme.colors.accent}, transparent)`,
        }}
      />
    </AbsoluteFill>
  );
};
