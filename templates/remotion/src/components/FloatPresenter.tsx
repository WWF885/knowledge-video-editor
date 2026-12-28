import React from "react";
import { OffthreadVideo, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ThemeConfig } from "./theme";

type Props = {
  videoSrc: string;
  startFrom: number;
  theme: ThemeConfig;
  /** 小框所在侧：left / right（与知识看板交替） */
  side: "left" | "right";
  /** 小框宽高（默认 312×555 = 9:16，原片满幅不裁切） */
  width?: number;
  height?: number;
  /** 距画面顶部（导航条下方） */
  top?: number;
  /** 距画面左右边缘 */
  marginX?: number;
  /** 小框下方身份文字（主公 2026-12-26 起固定 5 行，首行为 @ 账号名） */
  credentials?: string[];
};

/**
 * 横屏 v2 悬浮真人小框（float_presenter_16x9）。
 * 312×555 圆角金边小框放在顶部导航条下方，随知识看板左右交替；
 * 小框下方增加身份文字（最多 6 行，现用 5 行；随小框一起入场、同侧对齐）。
 */
export const FloatPresenter: React.FC<Props> = ({
  videoSrc,
  startFrom,
  theme,
  side,
  width = 312,
  height = 555,
  top = 156,
  marginX = 68,
  credentials,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const enter = spring({ frame, fps, config: { damping: 200 }, durationInFrames: Math.round(0.36 * fps) });
  const dir = side === "left" ? -1 : 1;
  const slide = interpolate(enter, [0, 1], [dir * 30, 0]);
  const opacity = interpolate(enter, [0, 1], [0, 1]);

  const credEnter = spring({
    frame: frame - Math.round(0.10 * fps),
    fps,
    config: { damping: 200 },
    durationInFrames: Math.round(0.36 * fps),
  });
  const credOpacity = interpolate(credEnter, [0, 1], [0, 1]);
  const credY = interpolate(credEnter, [0, 1], [10, 0]);

  const creds = (credentials ?? []).slice(0, 6);

  return (
    <div
      style={{
        position: "absolute",
        top,
        left: side === "left" ? marginX : undefined,
        right: side === "right" ? marginX : undefined,
        width,
        opacity,
        transform: `translateX(${slide}px)`,
      }}
    >
      <div
        style={{
          position: "relative",
          width,
          height,
          borderRadius: 28,
          overflow: "hidden",
          border: `2px solid ${theme.colors.accent}99`,
          boxShadow: `0 22px 52px rgba(0,0,0,0.52), 0 0 0 7px ${theme.colors.accent}1c`,
          backgroundColor: theme.colors.deep ?? "#07130F",
        }}
      >
        <OffthreadVideo
          src={videoSrc}
          startFrom={startFrom}
          muted
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
        {/* 下缘轻压暗 + 金线，和知识看板的高级质感统一 */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(180deg, rgba(0,0,0,0) 80%, rgba(4,10,9,0.30) 100%)",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: 14,
            top: 14,
            width: 26,
            height: 26,
            borderLeft: `3px solid ${theme.colors.accent}`,
            borderTop: `3px solid ${theme.colors.accent}`,
            borderRadius: 6,
            opacity: 0.82,
          }}
        />
      </div>

      {/* 小框下方身份文字：随小框同侧入场；左对齐到小框左边缘，字号放大（v3） */}
      {creds.length > 0 ? (
        <div
          style={{
            marginTop: 18,
            paddingLeft: 0,
            textAlign: "left",
            opacity: credOpacity,
            transform: `translateY(${credY}px)`,
            fontFamily: '"Noto Serif CJK SC", "Source Han Serif SC", "Noto Serif SC", "Songti SC", serif',
          }}
        >
          {creds.map((line, i) => {
            const raw = String(line ?? "").trim();
            const hasDot = raw.startsWith("•");
            const text = hasDot ? raw.replace(/^•\s*/, "") : raw;
            const first = i === 0;
            return (
              <div
                key={`${i}-${text}`}
                style={{
                  display: "block",
                  marginTop: i === 0 ? 0 : 5,
                  fontSize: first ? 26 : 22,
                  fontWeight: first ? 700 : 600,
                  lineHeight: 1.45,
                  letterSpacing: 0.2,
                  color: first ? "#F4E2BD" : "rgba(246,248,252,0.96)",
                  textAlign: "left",
                  textShadow: "0 2px 12px rgba(0,0,0,0.82), 0 1px 3px rgba(0,0,0,0.7)",
                  whiteSpace: "nowrap",
                }}
              >
                {hasDot ? (
                  <span
                    style={{
                      color: theme.colors.accent,
                      fontSize: first ? 24 : 20,
                      opacity: 0.95,
                    }}
                  >
                    •
                  </span>
                ) : null}
                <span>{text}</span>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
};