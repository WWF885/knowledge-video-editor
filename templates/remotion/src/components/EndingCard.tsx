import React from "react";
import { AbsoluteFill, OffthreadVideo, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ThemeConfig, fontOf } from "./theme";

type Props = {
  theme: ThemeConfig;
  vertical?: boolean;
  width?: number;
  heading?: string;
  nextTitle?: string;
  nextSub?: string;
  name?: string;
  tagline?: string;
  follow?: string;
  progress?: string;
  /** 真人原片（整幅全屏露出，不再用圆形头像） */
  videoSrc?: string;
  startFrom?: number;
  focus?: number;
  focusX?: number;
  headRatio?: number;
  srcAspect?: number;
  slot?: string;
};

/**
 * T-02 v2 片尾（2026-12-20 主公意见）：最后收尾要露出真人的整个画面。
 * 全屏铺满真人原片（objectFit: cover），上下加柔和压暗保证字幕可读，
 * 底部字幕上方叠一枚克制的关注胶囊；不再显示旧版预告大字卡片和圆头像。
 */
export const EndingCard: React.FC<Props> = ({
  theme,
  vertical = true,
  width = 1080,
  name = "海峡旅者王文锋",
  tagline = "",
  follow = "关注我，看懂两岸下一波商机",
  videoSrc,
  startFrom = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const unit = vertical ? width / 1080 : width / 1920;
  const t = frame / fps;
  const zoom = interpolate(t, [0, 6.5], [1.0, 1.025], { extrapolateRight: "clamp" });
  const enter = spring({ frame: frame - Math.round(0.35 * fps), fps, config: { damping: 200 }, durationInFrames: Math.round(0.5 * fps) });
  const slide = interpolate(enter, [0, 1], [18, 0]);

  return (
    <AbsoluteFill style={{ backgroundColor: theme.colors.background, fontFamily: fontOf(theme) }}>
      {/* 真人整幅全屏 */}
      {videoSrc ? (
        <OffthreadVideo
          src={videoSrc}
          startFrom={startFrom}
          style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${zoom})` }}
        />
      ) : (
        <AbsoluteFill style={{ background: `linear-gradient(140deg, ${theme.colors.surface} 0%, ${theme.colors.background} 100%)` }} />
      )}

      {/* 上端轻微压暗：让顶部爆款标题与导航条在亮背景上也清楚 */}
      <AbsoluteFill
        style={{
          background:
            "linear-gradient(to bottom, rgba(4,10,9,0.55) 0%, rgba(4,10,9,0.20) 22%, rgba(4,10,9,0.0) 40%, rgba(4,10,9,0.0) 62%, rgba(4,10,9,0.66) 88%, rgba(4,10,9,0.82) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* 关注胶囊：位于字幕上方，不挡脸 */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: vertical ? 386 : 84,
          display: "flex",
          justifyContent: "center",
          padding: vertical ? "0 54px" : "0 120px",
          opacity: enter,
          transform: `translateY(${slide}px)`,
        }}
      >
        <div
          style={{
            padding: vertical ? "15px 34px" : "12px 30px",
            borderRadius: 999,
            background: "rgba(6,10,18,0.62)",
            border: "1px solid rgba(232,201,141,0.62)",
            boxShadow: "0 10px 30px rgba(0,0,0,0.28)",
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: (vertical ? 38 : 32) * unit, fontWeight: 800, color: "#E8C98D", letterSpacing: 1, lineHeight: 1.25 }}>
            {follow}
          </div>
          {name ? (
            <div style={{ marginTop: 4 * unit, fontSize: (vertical ? 24 : 20) * unit, fontWeight: 500, color: "rgba(255,255,255,0.86)" }}>
              {name}{tagline ? ` · ${tagline}` : ""}
            </div>
          ) : null}
        </div>
      </div>
    </AbsoluteFill>
  );
};
