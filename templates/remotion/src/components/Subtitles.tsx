import React from "react";

import { SubItem, ThemeConfig, fontOf, scaleFor } from "./theme";

type Props = { item: SubItem; theme: ThemeConfig; layout: any; vertical?: boolean; leftOffset?: number };

/** 浅色主题上字幕要换浅底，否则深字压深底看不清。 */
const isLightTheme = (hex: string): boolean => {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6;
};

/** 逐句双语字幕：中文在上（48–60px），英文在下（30–38px），只在安全区内。
 *  超宽时按估宽自动缩字号（中文 1em、拉丁 0.55em），最小 22px，绝不溢出画面。 */
const estWidth = (text: string) =>
  [...text].reduce((a, ch) => a + (/[\x00-\x7F]/.test(ch) ? 0.55 : 1), 0);
const fit = (text: string | undefined, base: number, avail: number) => {
  if (!text) return base;
  text = text.replace(/\*\*/g, "");
  const w = estWidth(text) * base;
  if (w <= avail) return base;
  return Math.max(22, Math.floor(base * avail / w));
};
/** V1.1 关键词高亮：文本里用 **词** 包裹的部分用强调色，其余常规色。 */
const rich = (text: string, theme: ThemeConfig): React.ReactNode => {
  if (!text || !text.includes("**")) return text;
  const parts = text.split("**");
  return parts.map((seg, i) =>
    i % 2 === 1 ? (
      <span key={i} style={{ color: theme.colors.accent, fontWeight: 900 }}>
        {seg}
      </span>
    ) : (
      <React.Fragment key={i}>{seg}</React.Fragment>
    )
  );
};

export const SubtitleLine: React.FC<Props> = ({ item, theme, layout, vertical, leftOffset = 0 }) => {
  const s = scaleFor(layout);
  const key = vertical ? "vertical" : "horizontal";
  const zhPx = Math.round(theme.typography.subtitle_zh_px[key] * (vertical ? 1 : s));
  const enPx = Math.round(theme.typography.subtitle_en_px[key] * (vertical ? 1 : s));
  const top = vertical ? 1580 : 936;
  // T-13 横屏侧边真人竖条：字幕只在右侧知识区内居中，leftOffset=竖条宽度 608
  const avail = (vertical ? 1080 : 1920) - (vertical ? 112 : 192) - (vertical ? 28 : 32) - leftOffset;
  const zhFit = fit(item.zh, zhPx, avail);
  const enFit = fit(item.en, enPx, avail);
  const light = isLightTheme(theme.colors.background);
  const plate = light
    ? (vertical ? "rgba(255,255,255,0.92)" : "rgba(255,255,255,0.88)")
    : (vertical ? "rgba(0,0,0,0.42)" : "rgba(0,0,0,0.28)");

  return (
    <div
      style={{
        position: "absolute",
        top,
        bottom: vertical ? 110 : 36,
        left: vertical ? 56 : 96 + leftOffset,
        right: vertical ? 56 : 96,
        flexDirection: "column",
        justifyContent: "flex-start",
        alignItems: "center",
        fontFamily: fontOf(theme),
        display: "flex",
      }}
    >
      <div
        style={{
          maxWidth: "100%",
          textAlign: "center",
          padding: vertical ? "6px 14px" : "4px 16px",
          borderRadius: 10,
          background: plate,
        }}
      >
        <div style={{ fontSize: zhFit, fontWeight: 700, color: theme.colors.text_primary, lineHeight: 1.28 }}>
          {rich(item.zh, theme)}
        </div>
        {item.en ? (
          <div style={{ fontSize: enFit, color: theme.colors.text_secondary, lineHeight: 1.3, marginTop: vertical ? 8 : 6 }}>
            {item.en}
          </div>
        ) : null}
      </div>
    </div>
  );
};
