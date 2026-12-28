import React, { CSSProperties } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig, spring } from "remotion";
import { Scene, ThemeConfig, fontOf, scaleFor } from "./theme";

type Props = {
  scene: Scene;
  theme: ThemeConfig;
  layout: any;
  vertical?: boolean;
  /** V1.1：为真人头像让位的额外内边距（由 Video 层按落位计算） */
  avoid?: { left?: number; right?: number; bottom?: number; top?: number; scale?: number; stack?: boolean; fit?: boolean; panel?: boolean };
};

const T = (n: number): number => Math.round(n * 1.20);

const isLight = (hex: string): boolean => {
  const h = (hex ?? "").replace("#", "");
  if (h.length < 6) return false;
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6;
};

const card = (theme: ThemeConfig): CSSProperties => ({
  background: theme.colors.surface,
  borderRadius: 18,
  padding: "22px 28px",
  border: `1px solid ${isLight(theme.colors.background) ? "rgba(23,60,57,0.20)" : (theme.colors.divider ?? "rgba(255,255,255,0.1)")}`,
  boxShadow: isLight(theme.colors.background) ? "0 10px 26px rgba(23,60,57,0.12)" : "0 12px 32px rgba(0,0,0,0.22)",
});

const heading = (theme: ThemeConfig, size: number): CSSProperties => ({
  fontFamily: fontOf(theme),
  fontSize: T(size),
  fontWeight: 800,
  color: theme.colors.text_primary,
  lineHeight: 1.25,
});

/**
 * 通用知识画面渲染器：按 visual_type 分派到具体形态。
 * 覆盖 keyword / flow_steps / compare / chart / timeline / cards / citation /
 * causal_chain / summary / mindmap / org_tree / map / icon_story / number_roll 等。
 */
export const VisualScene: React.FC<Props> = ({ scene, theme, layout, vertical, avoid }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // T-13 横屏侧边竖条模式：右侧知识区较窄，字号按 avoid.scale 放大（1.2×）保证远看可读
  const s = scaleFor(layout) * (avoid?.scale ?? 1);
  const t = frame / fps;
  const c = scene.content ?? {};
  const vt = scene.visual_type;
  const appear = spring({ frame, fps, config: { damping: 200 }, durationInFrames: Math.round(0.5 * fps) });

  const padX = vertical ? 64 : 96;
  // 横屏时右侧为圆形头像预留安全区；竖屏按头像落位动态让位
  const padRight = (vertical ? padX : padX + 344) + (avoid?.right ?? 0);
  const padLeft = padX + (avoid?.left ?? 0);
  const padTop = (vertical ? 528 : 176) + (avoid?.top ?? 0);
  const padBottom = (vertical ? 500 : 130) + (avoid?.bottom ?? 0);
  const base: CSSProperties = {
    paddingTop: padTop,
    paddingBottom: padBottom,
    paddingLeft: padLeft,
    paddingRight: padRight,
    fontFamily: fontOf(theme),
    color: theme.colors.text_primary,
    background: "transparent",
  };

  // 标题自适应：按可用宽度算字号，宁可缩字号也不让最后一个字单独换行
  const titleBase = (vertical ? 64 : 64) * (vertical ? 1 : s);
  const resW = (layout?.resolution?.[0] ?? 1080) * (vertical ? 1 : s);
  const titleAvail = Math.max(320, resW - padLeft - padRight - 8);
  // 单位宽度：中文/全角按 1.02 em、ASCII 按 0.56 em；T() 会把字号再放大 1.12 倍，需一并折算
  const estW = (t: string) =>
    [...t].reduce((a, ch) => a + (/[\x00-\x7F]/.test(ch) ? 0.56 : 1.02), 0);
  const titlePx = c.title
    ? Math.max(34, Math.min(titleBase, Math.floor(titleAvail / 1.20 / Math.max(1, estW(String(c.title))))) )
    : titleBase;
  const title = c.title ? (
    <div style={{ ...heading(theme, titlePx), marginBottom: vertical ? 28 : 36, whiteSpace: "nowrap" }}>
      {c.title}
    </div>
  ) : null;

  if (vt === "keyword") {
    const words: string[] = c.keywords ?? c.words ?? [];
    const emphasis = Number(c.emphasis_index ?? 0);
    return (
      <AbsoluteFill style={{ ...base, justifyContent: "center", alignItems: "center" }}>
        <div style={{ display: "flex", flexDirection: avoid?.stack ? "column" : "row", flexWrap: "wrap", gap: 20, justifyContent: "center", alignItems: "center", padding: "0 24px" }}>
          {words.map((w, i) => {
            const local = spring({ frame: frame - Math.round(i * 0.12 * fps), fps, config: { damping: 200 }, durationInFrames: Math.round(0.36 * fps) });
            return (
              <span
                key={i}
                style={{
                  fontSize: T(vertical ? 86 : 92) * (vertical ? 1 : s),
                  lineHeight: 1.25,
                  fontWeight: 900,
                  color: i === emphasis ? theme.colors.accent : theme.colors.text_primary,
                  opacity: local,
                  transform: `translateY(${(1 - local) * 24}px)`,
                  display: "inline-block",
                  borderBottom: i === emphasis ? `6px solid ${theme.colors.accent}` : undefined,
                  paddingBottom: i === emphasis ? 6 : 0,
                }}
              >
                {w}
              </span>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  }

  if (vt === "flow_steps") {
    const nodes: string[] = c.nodes ?? [];
    const details: string[] = c.steps_detail ?? [];
    // T-13 横屏侧边竖条：右侧知识区宽 1120，三列太窄会折行 → avoid.stack=true 时改竖排（与竖屏一致）
    const colLayout = vertical || avoid?.stack === true;
    return (
      <AbsoluteFill style={base}>
        {title}
        <div style={{ display: "flex", flexDirection: colLayout ? "column" : "row", gap: colLayout ? 14 : 26, alignItems: "stretch", flex: 1, justifyContent: "center", position: "relative" }}>
          {colLayout ? (
            <div
              style={{
                position: "absolute",
                left: 34,
                top: 40,
                bottom: 40,
                width: 2,
                background: `linear-gradient(to bottom, ${theme.colors.accent}00, ${theme.colors.accent}66, ${theme.colors.accent}00)`,
              }}
            />
          ) : null}
          {nodes.map((n, i) => {
            const local = spring({ frame: frame - Math.round(i * 0.15 * fps), fps, config: { damping: 200 }, durationInFrames: Math.round(0.36 * fps) });
            return (
              <div key={n} style={{ ...card(theme), flex: colLayout ? "0 0 auto" : 1, opacity: local, transform: `translateY(${(1 - local) * 20}px)`, marginLeft: colLayout ? 12 : 0, position: "relative", display: "flex", alignItems: "center", gap: colLayout ? 16 : 14 }}>
                <div
                  style={{
                    flex: "0 0 auto",
                    width: T(vertical ? 42 : 40),
                    height: T(vertical ? 42 : 40),
                    borderRadius: 12,
                    background: `${theme.colors.accent}18`,
                    border: `1px solid ${theme.colors.accent}66`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: T(vertical ? 24 : 20),
                    color: theme.colors.accent,
                    fontWeight: 800,
                    marginTop: 2,
                  }}
                >
                  {String(i + 1).padStart(2, "0")}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ ...heading(theme, (vertical ? 44 : 44) * (vertical ? 1 : s)) }}>{n}</div>
                {details[i] ? (
                  <div style={{ marginTop: 8, fontSize: T(vertical ? 26 : 24) * (vertical ? 1 : s), color: theme.colors.text_secondary, lineHeight: 1.45 }}>
                    {details[i]}
                  </div>
                ) : null}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  }

  if (vt === "compare" || vt === "mindmap") {
    const left = c.left ?? { title: c.left_title ?? "A", items: c.left_items ?? [] };
    const right = c.right ?? { title: c.right_title ?? "B", items: c.right_items ?? [] };
    return (
      <AbsoluteFill style={base}>
        {title}
        <div style={{ display: "flex", flexDirection: vertical ? "column" : "row", gap: 16, flex: 1, justifyContent: "center", alignItems: avoid?.fit ? "center" : "stretch" }}>
          {[left, right].map((col: any, ci: number) => {
            const local = spring({ frame: frame - Math.round(ci * 0.18 * fps), fps, config: { damping: 200 }, durationInFrames: Math.round(0.36 * fps) });
            return (
              <div key={ci} style={{ ...card(theme), flex: vertical ? "0 0 auto" : 1, opacity: local, transform: `translateX(${(1 - local) * (ci ? 40 : -40)}px)` }}>
                <div style={{ fontSize: T(vertical ? 38 : 34) * (vertical ? 1 : s), fontWeight: 800, color: ci ? theme.colors.accent : theme.colors.text_primary }}>
                  {col.title}
                </div>
                <div style={{ marginTop: 20, display: "flex", flexDirection: "column", gap: 14 }}>
                  {(col.items ?? []).map((it: string, i: number) => (
                    <div key={i} style={{ fontSize: T(vertical ? 32 : 28) * (vertical ? 1 : s), color: theme.colors.text_secondary, lineHeight: 1.45 }}>
                      · {it}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  }

  if (vt === "chart") {
    const series: Array<{ label: string; value: number }> = c.series ?? [];
    const max = Math.max(1, ...series.map((x) => Math.abs(x.value)));
    const grow = Math.min(1, t / 1.2);
    const maxBar = vertical ? 600 : 480;
    return (
      <AbsoluteFill style={base}>
        {title}
        <div style={{ display: "flex", flexDirection: vertical ? "column" : "row", gap: vertical ? 16 : 40, flex: 1 }}>
          {series.map((d, i) => {
            const h = Math.max(10, Math.round((Math.abs(d.value) / max) * maxBar * grow));
            const negative = d.value < 0;
            return (
              <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", alignItems: "center", gap: 12 }}>
                <div style={{ fontSize: T(vertical ? 30 : 34) * (vertical ? 1 : s), fontWeight: 800, color: theme.colors.text_primary }}>
                  {Math.round(d.value * grow)}
                </div>
                <div
                  style={{
                    width: vertical ? "86%" : "62%",
                    height: h,
                    background: negative
                      ? (theme.colors.warning ?? "#C98B5E")
                      : i === series.length - 1
                      ? theme.colors.accent
                      : theme.colors.surface,
                    borderRadius: 10,
                  }}
                />
                <div style={{ fontSize: T(vertical ? 22 : 25) * (vertical ? 1 : s), color: theme.colors.text_secondary }}>{d.label}</div>
              </div>
            );
          })}
        </div>
        {c.source ? (
          <div style={{ marginTop: 18, fontSize: T(vertical ? 18 : 20) * (vertical ? 1 : s), color: theme.colors.text_secondary, opacity: 0.7 }}>
            {c.unit ? `单位：${c.unit} · ` : ""}来源：{c.source}
          </div>
        ) : null}
      </AbsoluteFill>
    );
  }

  if (vt === "timeline") {
    const events: Array<{ time: string; title: string; desc?: string }> = c.events ?? [];
    return (
      <AbsoluteFill style={base}>
        {title}
        <div style={{ display: "flex", flexDirection: vertical ? "column" : "row", gap: vertical ? 22 : 26, flex: 1, alignItems: vertical ? "stretch" : "center" }}>
          {events.map((e, i) => {
            const local = spring({ frame: frame - Math.round(i * 0.16 * fps), fps, config: { damping: 200 }, durationInFrames: Math.round(0.36 * fps) });
            return (
              <div key={i} style={{ ...card(theme), flex: 1, opacity: local, transform: `translateY(${(1 - local) * 18}px)` }}>
                <div style={{ fontSize: T(vertical ? 20 : 22) * (vertical ? 1 : s), color: theme.colors.accent, fontWeight: 700 }}>{e.time}</div>
                <div style={{ ...heading(theme, (vertical ? 34 : 38) * (vertical ? 1 : s)), marginTop: 10 }}>{e.title}</div>
                {e.desc ? (
                  <div style={{ marginTop: 10, fontSize: T(vertical ? 21 : 23) * (vertical ? 1 : s), color: theme.colors.text_secondary, lineHeight: 1.5 }}>{e.desc}</div>
                ) : null}
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  }

  if (vt === "cards") {
    const cards: Array<{ title: string; body: string }> = c.cards ?? [];
    return (
      <AbsoluteFill style={base}>
        {title}
        <div style={{ display: "flex", flexDirection: vertical ? "column" : "row", flexWrap: "wrap", gap: vertical ? 16 : 24, flex: 1, justifyContent: "center", alignItems: avoid?.fit ? "center" : "stretch" }}>
          {cards.map((cd, i) => {
            const local = spring({ frame: frame - Math.round(i * 0.14 * fps), fps, config: { damping: 160 }, durationInFrames: Math.round(0.32 * fps) });
            return (
              <div key={i} style={{ ...card(theme), flex: vertical ? "none" : "1 1 28%", opacity: local, transform: `scale(${0.94 + local * 0.06})`, borderTop: `3px solid ${theme.colors.accent}88`, position: "relative" }}>
                <div style={{ ...heading(theme, (vertical ? 36 : 36) * (vertical ? 1 : s)) }}>
                  <span style={{ color: theme.colors.accent, fontSize: T(vertical ? 24 : 22) * (vertical ? 1 : s), marginRight: 12 }}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {cd.title}
                </div>
                <div style={{ marginTop: 8, fontSize: T(vertical ? 26 : 24) * (vertical ? 1 : s) * (avoid?.fit ? 0.9 : 1), color: theme.colors.text_secondary, lineHeight: 1.45, textWrap: "balance" as any }}>{cd.body}</div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  }

  if (vt === "causal_chain") {
    const chain: Array<{ cause: string; effect: string }> = c.chain ?? [];
    return (
      <AbsoluteFill style={base}>
        {title}
        <div style={{ display: "flex", flexDirection: "column", gap: 18, flex: 1, justifyContent: "center" }}>
          {chain.map((row, i) => {
            const local = spring({ frame: frame - Math.round(i * 0.2 * fps), fps, config: { damping: 200 }, durationInFrames: Math.round(0.36 * fps) });
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 18, opacity: local }}>
                <div style={{ ...card(theme), flex: 1, borderLeft: `4px solid ${theme.colors.accent}` }}>
                  <div style={{ fontSize: T(vertical ? 24 : 26) * (vertical ? 1 : s), color: theme.colors.text_primary }}>{row.cause}</div>
                </div>
                <div style={{ fontSize: T(30), color: theme.colors.accent }}>→</div>
                <div style={{ ...card(theme), flex: 1 }}>
                  <div style={{ fontSize: T(vertical ? 24 : 26) * (vertical ? 1 : s), color: theme.colors.text_secondary }}>{row.effect}</div>
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    );
  }

  if (vt === "citation") {
    return (
      <AbsoluteFill style={base}>
        {title}
        <div style={{ ...card(theme), ...(avoid?.panel ? { background: "transparent", border: "none", boxShadow: "none", padding: vertical ? 40 : 18 } : {}), flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: vertical ? 40 : (avoid?.panel ? 18 : 48), textAlign: avoid?.fit ? "center" : "left" }}>
          <div style={{ fontSize: T(vertical ? 38 : 40) * (vertical ? 1 : s), lineHeight: 1.55, color: theme.colors.text_primary, fontWeight: 700, whiteSpace: "pre-line" }}>
            “{c.quote}”
          </div>
          <div style={{ marginTop: 22, fontSize: T(vertical ? 26 : 24) * (vertical ? 1 : s), color: theme.colors.accent }}>
            — {c.source}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  if (vt === "summary") {
    const points: string[] = c.points ?? [];
    return (
      <AbsoluteFill style={base}>
        {title}
        <div style={{ display: "flex", flexDirection: "column", gap: vertical ? 22 : 26, flex: 1, justifyContent: "center", position: "relative" }}>
          {points.map((p, i) => {
            const local = spring({ frame: frame - Math.round(i * 0.16 * fps), fps, config: { damping: 200 }, durationInFrames: Math.round(0.36 * fps) });
            return (
              <div key={i} style={{ display: "flex", gap: vertical ? 22 : 18, alignItems: "center", opacity: local, transform: `translateX(${(1 - local) * 24}px)` }}>
                <div
                  style={{
                    flex: "0 0 auto",
                    width: T(vertical ? 52 : 56),
                    height: T(vertical ? 52 : 56),
                    borderRadius: T(vertical ? 52 : 56) / 2,
                    border: `1px solid ${theme.colors.accent}77`,
                    background: `${theme.colors.accent}12`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: theme.colors.accent,
                    fontSize: T(vertical ? 24 : 24),
                    fontWeight: 800,
                  }}
                >
                  {String(i + 1).padStart(2, "0")}
                </div>
                <div style={{ fontSize: T(vertical ? 44 : 38) * (vertical ? 1 : s), color: theme.colors.text_primary, lineHeight: 1.35, fontWeight: 700 }}>{p}</div>
              </div>
            );
          })}
        </div>
        {c.conclusion ? (
          <div style={{ marginTop: 40, marginBottom: 70, fontSize: T(vertical ? 38 : 38) * (vertical ? 1 : s), fontWeight: 900, color: theme.colors.accent }}>
            {c.conclusion}
          </div>
        ) : null}
      </AbsoluteFill>
    );
  }

  if (vt === "number_roll") {
    const value = Math.round((c.from ?? 0) + ((c.to ?? 100) - (c.from ?? 0)) * Math.min(1, t / 1.2));
    return (
      <AbsoluteFill style={{ ...base, justifyContent: "center", alignItems: "center" }}>
        <div style={{ fontSize: T(vertical ? 150 : 180) * (vertical ? 1 : s), fontWeight: 900, color: theme.colors.accent }}>
          {value}
          <span style={{ fontSize: T(48), marginLeft: 8, color: theme.colors.text_secondary }}>{c.unit ?? ""}</span>
        </div>
        {c.title ? (
          <div style={{ marginTop: 20, fontSize: T(vertical ? 34 : 32) * (vertical ? 1 : s), color: theme.colors.text_secondary, fontWeight: 600 }}>{c.title}</div>
        ) : null}
      </AbsoluteFill>
    );
  }

  // 兜底：标题 + 正文，保证任何 visual_type 都有可读画面
  return (
    <AbsoluteFill style={{ ...base, justifyContent: "center" }}>
      {title}
      <div style={{ fontSize: T(vertical ? 26 : 28) * (vertical ? 1 : s), color: theme.colors.text_secondary, lineHeight: 1.7, opacity: appear }}>
        {c.text ?? c.quote ?? ""}
      </div>
    </AbsoluteFill>
  );
};
