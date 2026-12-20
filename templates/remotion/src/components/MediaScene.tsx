import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { ThemeConfig, fontOf } from "./theme";

type Props = {
  scene: any;
  theme: ThemeConfig;
  vertical?: boolean;
  mediaBaseUrl?: string;
  badgeOn?: boolean;
  badgeReserve?: number;
};

const joinUrl = (base: string | undefined, src: string) => {
  if (/^https?:\/\//.test(src)) return src;
  const b = (base ?? "").replace(/\/+$/, "");
  return `${b}/${src.replace(/^\/+/, "")}`;
};

/**
 * 图库媒体镜头（T-02 v3 2026-12-20 主公意见：文字排版多样，不固定在一个位置）
 *  - 4 种文字版式：bottom_left 左下 / top_left 左上 / bottom_right 右下 / center_card 居中卡片
 *  - 由场景 content.text_layout 指定；未指定则按 scene_id 稳定散列
 *  - T-02 v3 起画面默认不显示 Pixabay 署名（show_credit 显式 true 才显示），署名保留在素材台账
 */
export const MediaScene: React.FC<Props> = ({
  scene, theme, vertical = true, mediaBaseUrl, badgeOn = false, badgeReserve = 295,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const c = scene.content ?? {};
  const src = String(c.src ?? "");
  const url = joinUrl(mediaBaseUrl, src);
  const isVideo = scene.visual_type === "broll";
  const dur = Math.max(1, durationInFrames);
  const p = Math.min(1, Math.max(0, frame / dur));
  const scale = isVideo
    ? interpolate(p, [0, 1], [1.0, 1.04], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })
    : interpolate(p, [0, 1], [1.04, 1.12], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const bottom = badgeOn ? 436 + badgeReserve - 50 : 436;
  const titleLines: string[] = (c.title_lines ?? []).slice(0, 3).map((x: any) => String(x));
  const variants = ["bottom_left", "top_left", "bottom_right", "center_card"];
  const auto = [...String(scene.scene_id ?? "S")].reduce((a, ch) => a + ch.charCodeAt(0), 0) % variants.length;
  const variant = variants.includes(String(c.text_layout)) ? String(c.text_layout) : variants[auto];
  const align = variant === "bottom_right" ? "right" : variant === "center_card" ? "center" : "left";
  const fs = vertical ? (titleLines.length >= 3 ? 66 : variant === "center_card" ? 78 : 82) : 76;

  const overlay =
    variant === "top_left"
      ? "linear-gradient(180deg, rgba(4,8,14,0.78) 0%, rgba(4,8,14,0.55) 22%, rgba(4,8,14,0.18) 42%, rgba(4,8,14,0.05) 58%, rgba(4,8,14,0.72) 100%)"
      : variant === "center_card"
      ? "linear-gradient(180deg, rgba(4,8,14,0.42) 0%, rgba(4,8,14,0.22) 32%, rgba(4,8,14,0.30) 62%, rgba(4,8,14,0.86) 100%)"
      : "linear-gradient(180deg, rgba(4,8,14,0.34) 0%, rgba(4,8,14,0.08) 28%, rgba(4,8,14,0.10) 45%, rgba(4,8,14,0.68) 66%, rgba(4,8,14,0.92) 100%)";

  const posStyle: React.CSSProperties =
    variant === "top_left"
      ? { top: vertical ? 540 : 150, left: 64, right: 64 }
      : variant === "center_card"
      ? { top: vertical ? 860 : 300, left: 64, right: 64 }
      : variant === "bottom_right"
      ? { bottom, left: 64, right: 64 }
      : { bottom, left: 64, right: 64 };

  const accentLine = (key: string) => (
    <span key={key} style={{ display: "inline-block", width: 44, height: 4, background: theme.colors.accent, borderRadius: 2 }} />
  );

  const content = (
    <>
      {c.kicker ? (
        <div style={{ display: "flex", alignItems: "center", justifyContent: align === "right" ? "flex-end" : align === "center" ? "center" : "flex-start", gap: 14, marginBottom: 16 }}>
          {align === "center" ? accentLine("l") : null}
          {align !== "right" && align !== "center" ? accentLine("l2") : null}
          <span style={{ fontSize: vertical ? 31 : 30, fontWeight: 700, color: theme.colors.accent, letterSpacing: 3.5, textShadow: "0 3px 12px rgba(0,0,0,0.65)" }}>
            {c.kicker}
          </span>
          {align === "center" ? accentLine("r") : null}
        </div>
      ) : null}
      {titleLines.map((line, i) => (
        <div key={i} style={{
          fontSize: fs,
          fontWeight: variant === "center_card" ? 900 : 800,
          lineHeight: 1.16,
          color: "#FFFFFF",
          letterSpacing: variant === "center_card" ? 2 : 1,
          whiteSpace: "nowrap",
          textShadow: "0 6px 22px rgba(0,0,0,0.7), 0 2px 4px rgba(0,0,0,0.55)",
        }}>
          {line}
        </div>
      ))}
      {(variant === "top_left" || variant === "bottom_right") ? (
        <div style={{ display: "flex", justifyContent: align === "right" ? "flex-end" : "flex-start", marginTop: 18 }}>
          <span style={{ width: 96, height: 5, borderRadius: 3, background: theme.colors.accent }} />
        </div>
      ) : null}
      {c.show_credit === true && c.credit ? (
        <div style={{ marginTop: 14, display: "flex", justifyContent: "flex-end" }}>
          <span style={{ fontSize: vertical ? 22 : 20, color: "rgba(255,255,255,0.72)", letterSpacing: 0.5, textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>{c.credit}</span>
        </div>
      ) : null}
    </>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: "#05090d", overflow: "hidden" }}>
      <AbsoluteFill style={{ transform: `scale(${scale})` }}>
        {isVideo ? (
          <OffthreadVideo src={url} muted startFrom={Math.round(Number(c.trim_start ?? 0) * fps)}
            style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ) : (
          <Img src={url} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        )}
      </AbsoluteFill>

      <AbsoluteFill style={{ background: overlay }} />
      {variant !== "top_left" ? (
        <AbsoluteFill style={{ background: "linear-gradient(90deg, rgba(4,8,14,0.42) 0%, rgba(4,8,14,0.12) 46%, rgba(4,8,14,0) 72%)" }} />
      ) : null}

      <div style={{ position: "absolute", ...posStyle, textAlign: align as any, fontFamily: fontOf(theme) }}>
        {variant === "center_card" ? (
          <div style={{
            display: "inline-block", textAlign: "center",
            padding: vertical ? "34px 42px 32px" : "26px 36px",
            borderRadius: 28,
            background: "rgba(5,12,18,0.56)",
            border: "1px solid rgba(255,255,255,0.16)",
            boxShadow: "0 18px 46px rgba(0,0,0,0.34)",
            maxWidth: "100%",
          }}>
            {content}
          </div>
        ) : content}
      </div>
    </AbsoluteFill>
  );
};
