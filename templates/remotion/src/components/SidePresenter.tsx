import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ThemeConfig } from "./theme";

type Props = {
  videoSrc: string;
  startFrom: number;
  theme: ThemeConfig;
  /** 竖条宽度（16:9 横屏：608 × 1080 = 9:16 原片满高，不裁切不上采样） */
  width?: number;
};

/**
 * T-13 横屏侧边真人竖条（side_presenter_16x9）。
 * 左侧 608×1080 整幅播原片；右缘金线 + 轻渐变，和右侧知识区自然分隔。
 */
export const SidePresenter: React.FC<Props> = ({ videoSrc, startFrom, theme, width = 608 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 200 }, durationInFrames: Math.round(0.32 * fps) });
  const slide = interpolate(enter, [0, 1], [-26, 0]);
  const opacity = interpolate(enter, [0, 1], [0, 1]);

  return (
    <AbsoluteFill style={{ width, height: "100%", overflow: "hidden", backgroundColor: theme.colors.deep ?? theme.colors.background }}>
      <AbsoluteFill style={{ transform: `translateX(${slide}px)`, opacity }}>
        <OffthreadVideo
          src={videoSrc}
          startFrom={startFrom}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </AbsoluteFill>
      {/* 右缘柔和压暗，避免亮底直接切到深色知识区 */}
      <AbsoluteFill
        style={{
          background: "linear-gradient(90deg, rgba(0,0,0,0) 82%, rgba(6,12,10,0.42) 100%)",
          pointerEvents: "none",
        }}
      />
      {/* 右缘金线 */}
      <div
        style={{
          position: "absolute",
          top: 0,
          bottom: 0,
          right: 0,
          width: 3,
          background: `linear-gradient(to bottom, transparent 0%, ${theme.colors.accent} 18%, ${theme.colors.accent} 82%, transparent 100%)`,
          opacity: 0.55,
        }}
      />
    </AbsoluteFill>
  );
};