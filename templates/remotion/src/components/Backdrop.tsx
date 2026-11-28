import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { NOISE_TILE } from "./noise";
import { ThemeConfig } from "./theme";

type Props = {
  theme: ThemeConfig;
  /** 0 / 1：两套高级底色交替 */
  variant?: number;
  /** 是否做进场淡入（B 面在主底之上淡入） */
  fadeIn?: boolean;
  /** 是否做退场淡出（序列末尾） */
  fadeOut?: boolean;
};

const hexToRgb = (hex: string) => {
  const h = (hex ?? "").replace("#", "");
  if (h.length < 6) return { r: 16, g: 24, b: 32 };
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
};
const shade = (hex: string, k: number) => {
  const { r, g, b } = hexToRgb(hex);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `rgb(${f(r)}, ${f(g)}, ${f(b)})`;
};

/**
 * V1.1 双色底（两套高级色交替 + 高级质感）。
 * 层次：底色渐变 → 强调色柔光 → 细格纹 → 暗角 → 微噪点。
 * 两套底色来自 theme.colors.background / background_alt，切章时上层淡入淡出，永不出现纯黑。
 */
export const Backdrop: React.FC<Props> = ({ theme, variant = 0, fadeIn = true, fadeOut = false }) => {
  const frame = useCurrentFrame();
  const { width, height, durationInFrames } = useVideoConfig();

  const light = (() => {
    const h = (theme.colors.background ?? "").replace("#", "");
    if (h.length < 6) return false;
    const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6;
  })();
  const base = variant % 2 === 0 ? theme.colors.background : (theme.colors.background_alt ?? theme.colors.background);
  const deep = variant % 2 === 0
    ? (theme.colors.deep ?? shade(base, 0.72))
    : shade(theme.colors.background_alt ?? base, 0.72);
  const ink = variant % 2 === 0 ? deep : shade(base, 1.12);

  const fin = fadeIn ? interpolate(frame, [0, 16], [0, 1], { extrapolateRight: "clamp" }) : 1;
  const fout = fadeOut ? interpolate(frame, [durationInFrames - 18, durationInFrames - 2], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) : 1;
  const opacity = Math.min(fin, fout);

  return (
    <AbsoluteFill style={{ opacity }}>
      <AbsoluteFill
        style={{
          background: light
            ? `linear-gradient(${variant % 2 === 0 ? 168 : 156}deg, #FBFAF4 0%, ${base} 46%, ${shade(base, 0.94)} 100%)`
            : `linear-gradient(${variant % 2 === 0 ? 168 : 156}deg, ${ink} 0%, ${base} 46%, ${deep} 100%)`,
        }}
      />
      {light ? (
        <AbsoluteFill
          style={{
            background: `radial-gradient(72% 54% at 88% 96%, ${theme.colors.success}1A 0%, transparent 70%)`,
          }}
        />
      ) : null}
      {/* 强调柔光（左上），只做气氛不抢内容 */}
      <AbsoluteFill
        style={{
          background: `radial-gradient(58% 42% at 8% 4%, ${theme.colors.accent}1f 0%, transparent 62%)`,
        }}
      />
      {/* 右下冷光 + 细格纹合并成一层（减少全屏叠加层，渲染更快） */}
      <AbsoluteFill
        style={{
          backgroundImage: light
            ? `radial-gradient(62% 46% at 96% 100%, rgba(47,107,90,0.10) 0%, transparent 66%), linear-gradient(to right, rgba(23,60,57,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(23,60,57,0.05) 1px, transparent 1px)`
            : `radial-gradient(62% 46% at 96% 100%, rgba(62,127,110,0.10) 0%, transparent 66%), linear-gradient(to right, rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.035) 1px, transparent 1px)`,
          backgroundSize: "auto, 120px 120px, 120px 120px",
          opacity: 0.42,
        }}
      />
      {/* 暗角 */}
      <AbsoluteFill
        style={{
          background: light
            ? `radial-gradient(82% 72% at 50% 44%, transparent 52%, ${shade(base, 0.86)}aa 100%)`
            : `radial-gradient(78% 68% at 50% 46%, transparent 42%, ${shade(base, 0.35)}cc 100%)`,
          opacity: light ? 0.55 : 0.72,
        }}
      />
      {/* 微噪点（静态贴图平铺，替代 SVG 湍流：观感一致，渲染快 10 倍以上） */}
      <AbsoluteFill
        style={{
          opacity: 0.055,
          backgroundImage: `url(${NOISE_TILE})`,
          backgroundSize: "96px 96px",
        }}
      />
    </AbsoluteFill>
  );
};
