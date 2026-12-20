import React from "react";
import { AbsoluteFill, Sequence, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { Backdrop } from "./components/Backdrop";
import { ChapterCut } from "./components/ChapterCut";
import { Cover } from "./components/Cover";
import { EndingCard } from "./components/EndingCard";
import { HotTitle } from "./components/HotTitle";
import { MediaScene } from "./components/MediaScene";
import { Navigation } from "./components/Navigation";
import { PresenterBadge } from "./components/PresenterBadge";
import { planBadges } from "./components/badgePlan";
import { PresenterFrame } from "./components/PresenterFrame";
import { SubtitleLine } from "./components/Subtitles";
import { VisualScene } from "./components/VisualScene";
import { Scene, ThemeConfig, VideoProps } from "./components/theme";

const sceneComponent = (
  scene: Scene,
  props: VideoProps,
  vertical: boolean,
  theme: ThemeConfig,
  avoid?: { left?: number; right?: number; bottom?: number; top?: number },
  badgeOn = false,
  badgeReserve = 295
): React.ReactNode => {
  if (scene.visual_type === "cover") {
    return (
      <Cover
        theme={theme}
        lines={scene.content?.title_lines ?? props.storyboard.cover.lines}
        vertical={vertical}
        videoSrc={props.presenterVideo}
        startFrom={0}
      />
    );
  }
  if (scene.visual_type === "ending") {
    if (props.storyboard.ending?.enabled === false) return null;
    const e = scene.content ?? {};
    return (
      <EndingCard
        theme={theme}
        vertical={vertical}
        width={props.layout?.resolution?.[0] ?? 1080}
        heading={e.heading}
        nextTitle={e.next_title}
        nextSub={e.next_sub}
        name={e.name}
        tagline={e.tagline}
        follow={e.follow}
        progress={e.progress}
        videoSrc={props.presenterVideo}
        startFrom={Math.round(Number(e.mediaStart ?? scene.start) * 30)}
        focus={Number(props.storyboard.presenter?.badge?.focus_y ?? 0.33)}
        focusX={Number(props.storyboard.presenter?.badge?.focus_x ?? 0.55)}
        headRatio={Number(props.storyboard.presenter?.badge?.head_ratio ?? 0.30)}
        srcAspect={Number(props.presenterAspect ?? 0.5625)}
        slot={String(e.badge_slot ?? "mid_left")}
      />
    );
  }
  if (scene.visual_type === "presenter" || scene.visual_type === "presenter_pip") {
    return (
      <PresenterFrame
        scene={scene}
        theme={theme}
        layout={props.layout}
        presenterVideo={props.presenterVideo}
        vertical={vertical}
      />
    );
  }
  if (scene.visual_type === "photo" || scene.visual_type === "broll") {
    return (
      <MediaScene
        scene={scene}
        theme={theme}
        vertical={vertical}
        mediaBaseUrl={props.mediaBaseUrl}
        badgeOn={badgeOn}
        badgeReserve={badgeReserve}
      />
    );
  }
  return <VisualScene scene={scene} theme={theme} layout={props.layout} vertical={vertical} avoid={avoid} />;
};

export const isFullPresenter = (scene: Scene): boolean =>
  scene.visual_type === "presenter" || scene.visual_type === "presenter_pip";

/** V1.1 头像落位：按画面类型挑"更空的角"，同侧连续时自动交替。 */
export const autoBadgeSlot = (scene: Scene, idx: number): string => {
  if (scene.content?.badge_slot) return String(scene.content.badge_slot);
  const vt = scene.visual_type;
  const odd = idx % 2 === 1;
  // 大字型画板：中间留给大字，头像去底部空白
  if (vt === "keyword" || vt === "number_roll") return odd ? "bottom_left" : "bottom_right";
  // 有标题+卡片/步骤的画板：头像走中段侧位，内容横向让位，右侧不再空一大块
  if (vt === "cards" || vt === "summary" || vt === "flow_steps" || vt === "compare" || vt === "timeline" || vt === "table")
    return odd ? "mid_left" : "mid_right";
  if (vt === "chart") return odd ? "mid_left" : "mid_right";
  return odd ? "top_left" : "top_right";
};

/** V1.3 头像形态：卡片型画板用"竖圆角方框"（访谈小窗感），大字/图表型用圆，单镜可用 content.badge_shape 覆盖。 */
export const badgeShapeOf = (scene: Scene, idx = 0): "circle" | "rect" => {
  const forced = scene.content?.badge_shape;
  if (forced === "circle" || forced === "rect") return forced;
  // V1.3：圆框 / 方框"随机"切换——用 scene_id + 序号做确定性伪随机，
  // 保证同一条片子每次渲出来一样，不会因为重渲而跳变。
  let h = idx * 131;
  for (const ch of String(scene.scene_id)) h = (h * 31 + ch.charCodeAt(0)) % 100003;
  return h % 2 === 0 ? "circle" : "rect";
};

/** 头像占位换算成内容区让位量。 */
/**
 * 头像占位换算成内容区让位量。
 * V1.1 修订：只有"中段左右"（与画板同高）才需要给内容让位；
 * 顶部/底部落位在画板带之外，让位反而把内容挤到一边，画面失衡。
 */
export const avoidOf = (slot: string, d: number): { left?: number; right?: number; bottom?: number } => {
  if (slot === "mid_left") return { left: d + 20 };
  if (slot === "mid_right") return { right: d + 20 };
  return {};
};

const isLight = (hex: string): boolean => {
  const h = (hex ?? "").replace("#", "");
  if (h.length < 6) return false;
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 > 0.6;
};

export const KnowledgeVideo: React.FC<VideoProps> = (props) => {
  const sb = props.storyboard;
  const fps = useVideoConfig().fps;
  const frame = useCurrentFrame();
  const vertical = sb.aspect_ratio === "9:16";
  const t = frame / fps;

  const coverEnd = sb.storyboard[0]?.end ?? sb.cover.duration ?? 2;
  const navEnabled = Boolean(sb.navigation?.enabled);
  const chapters = sb.navigation?.chapters ?? [];
  const hotTitles = sb.navigation?.hot_titles ?? {};
  const hasHot = Object.keys(hotTitles).length > 0;
  const showNav = navEnabled && t >= coverEnd + 0.3 && chapters.length >= 3;

  const chIdx = (chapter?: string) => Math.max(0, chapters.indexOf(chapter ?? (chapters[0] ?? "")));
  /** V1.1 双色谱：奇章换第二套主题（浅色高级色），偶章回到主色 */
  const themeOf = (i: number) => (props.themeAlt && i % 2 === 1 ? props.themeAlt : props.theme);

  const activeScene = sb.storyboard.find((s) => t >= s.start && t < s.end) ?? sb.storyboard[sb.storyboard.length - 1];
  const activeIdx = chIdx(activeScene?.chapter);
  const activeTheme = themeOf(activeIdx);

  const subs = (props.subtitles?.items ?? []).filter((it) => it.start >= coverEnd - 0.05);

  const D = Number(sb.presenter?.badge?.diameter_px ?? (vertical ? 300 : 336));
  const badgeAspect = Number(props.presenterAspect ?? 0.5625);

  // 章边界（用于双色底切换与转场）
  const ranges = chapters
    .map((c) => {
      const scenes = sb.storyboard.filter((s) => s.chapter === c && s.visual_type !== "cover");
      if (!scenes.length) return null;
      return { chapter: c, start: Math.min(...scenes.map((s) => s.start)), end: Math.max(...scenes.map((s) => s.end)) };
    })
    .filter(Boolean) as Array<{ chapter: string; start: number; end: number }>;

  // V1.4 头像计划：先估文字占位，再决定"圆/方 + 落位"，保证不压字且不三连同形
  const badgePlans = planBadges(sb.storyboard, D, badgeAspect, vertical);

  // 2026-12-20 v4：小框“整段常驻”。连续 badge_slot=above_sub 的镜头合并为一次出场，
  // 只在段首做一次入场动画（段内不再闪入/闪出）；其余镜头一律不叠小框（badge_off）。
  const badgeRuns: Array<{ start: number; end: number; ids: string[] }> = [];
  const badgeIdSet = new Set<string>();
  {
    let cur: { start: number; end: number; ids: string[] } | null = null;
    for (const s of sb.storyboard) {
      const on = s.content?.badge_slot === "above_sub" && !["cover", "presenter", "presenter_pip", "ending"].includes(s.visual_type);
      if (on) {
        if (!cur) cur = { start: s.start, end: s.end, ids: [s.scene_id] };
        else { cur.end = s.end; cur.ids.push(s.scene_id); }
        badgeIdSet.add(s.scene_id);
      } else if (cur) { badgeRuns.push(cur); cur = null; }
    }
    if (cur) badgeRuns.push(cur);
  }
  // 2026-12-20 v6：小框 长:宽 = 4:3（高:宽），221×295
  const rectW = Math.round(D * 0.85);
  const rectH = Math.round(rectW * 4 / 3);
  const endT = sb.duration ?? sb.storyboard[sb.storyboard.length - 1]?.end ?? 0;
  const fadeOut = interpolate(t, [endT - 0.7, endT - 0.05], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const navTop = hasHot ? (vertical ? 382 : 126) : undefined;

  return (
    <AbsoluteFill style={{ backgroundColor: activeTheme.colors.background }}>
      {/* 底：主色常驻（偶章） */}
      <Backdrop theme={props.theme} variant={0} fadeIn={false} />

      {/* 奇章：第二套高级色淡入（有 themeAlt 时整主题切换，否则只换底色） */}
      {ranges.map((r, i) =>
        i % 2 === 1 ? (
          <Sequence
            key={`bg-${r.chapter}`}
            from={Math.round(r.start * fps)}
            durationInFrames={Math.max(1, Math.round((r.end - r.start) * fps))}
          >
            <Backdrop theme={props.themeAlt ?? props.theme} variant={props.themeAlt ? 0 : 1} fadeIn fadeOut />
          </Sequence>
        ) : null
      )}

      {sb.storyboard.map((scene, idx) => {
        const from = Math.round(scene.start * fps);
        const dur = Math.max(1, Math.round((scene.end - scene.start) * fps));
        const inBadgeRun = badgeIdSet.has(scene.scene_id);
        const avoid = inBadgeRun ? { bottom: Math.max(0, rectH - 110) } : {};
        const th = themeOf(chIdx(scene.chapter));
        return (
          <Sequence key={scene.scene_id} from={from} durationInFrames={dur} name={scene.scene_id}>
            {sceneComponent(scene, props, vertical, th, avoid, inBadgeRun, rectH)}
          </Sequence>
        );
      })}

      {/* 小框：整段常驻（每段只在段首入场一次，段内连续播放原声口播） */}
      {badgeRuns.map((r) => {
        const first = sb.storyboard.find((s) => s.scene_id === r.ids[0]);
        if (!first) return null;
        const from = Math.round(r.start * fps);
        const dur = Math.max(1, Math.round((r.end - r.start) * fps));
        const th = themeOf(chIdx(first.chapter));
        return (
          <Sequence key={`badge-${r.ids[0]}`} from={from} durationInFrames={dur} name={`badge-${r.ids[0]}`}>
            <PresenterBadge
              src={props.presenterVideo ?? ""}
              startFrom={Math.round(Number(first.content?.mediaStart ?? first.start) * fps)}
              theme={th}
              vertical={vertical}
              focus={Number(sb.presenter?.badge?.focus_y ?? 0.33)}
              focusX={Number(sb.presenter?.badge?.focus_x ?? 0.55)}
              headRatio={Number(sb.presenter?.badge?.head_ratio ?? 0.30)}
              zoom={sb.presenter?.badge?.zoom == null ? undefined : Number(sb.presenter?.badge?.zoom)}
              srcAspect={Number(props.presenterAspect ?? 0.5625)}
              size={D}
              slot="above_sub"
              shape="rect"
              delayFrames={Math.round(0.55 * fps)}
            />
          </Sequence>
        );
      })}

      {/* 章节切换：一束光扫过 */}
      {ranges.map((r, i) =>
        i > 0 ? (
          <Sequence key={`cut-${r.chapter}`} from={Math.round(r.start * fps)} durationInFrames={Math.round(0.45 * fps)}>
            <ChapterCut theme={themeOf(i)} vertical={vertical} variant={i} dur={0.45} />
          </Sequence>
        ) : null
      )}

      {showNav ? (
        <Sequence from={0} durationInFrames={Number.MAX_SAFE_INTEGER}>
          <Navigation
            theme={activeTheme}
            chapters={chapters}
            activeIndex={Math.min(activeIdx, chapters.length - 1)}
            layout={props.layout}
            vertical={vertical}
            topOffset={navTop}
          />
        </Sequence>
      ) : null}

      {/* 顶部柔光：让艺术大字在真人画面上也稳（浅色章用柔白、深色章用柔暗） */}
      {hasHot ? (
        <Sequence from={0} durationInFrames={Number.MAX_SAFE_INTEGER}>
          <AbsoluteFill
            style={{
              height: vertical ? 470 : 300,
              background: isLight(activeTheme.colors.background)
                ? "linear-gradient(to bottom, rgba(250,247,240,0.97) 0%, rgba(250,247,240,0.72) 54%, rgba(250,247,240,0) 100%)"
                : "linear-gradient(to bottom, rgba(4,10,9,0.62) 0%, rgba(4,10,9,0.28) 52%, rgba(4,10,9,0) 100%)",
              pointerEvents: "none",
            }}
          />
        </Sequence>
      ) : null}

      {/* 爆款标题：V1.4 常驻——固定在导航条上方空白带，随章节切换重新擦入 */}
      {hasHot
        ? (() => {
            const chName = activeScene?.chapter ?? chapters[0];
            const ht = hotTitles[chName];
            if (!ht) return null;
            return (
              <Sequence from={Math.round((coverEnd + 0.3) * fps)} durationInFrames={Number.MAX_SAFE_INTEGER}>
                <HotTitle
                  key={`hot-${chName}`}
                  theme={activeTheme}
                  line={ht.line}
                  sub={ht.sub}
                  index={chIdx(chName) + 1}
                  total={chapters.length}
                  vertical={vertical}
                  layout={props.layout}
                  persist
                />
              </Sequence>
            );
          })()
        : null}

      {subs.map((item) => {
        const from = Math.round(item.start * fps);
        const dur = Math.max(1, Math.round((item.end - item.start) * fps));
        const ri = ranges.findIndex((r) => item.start >= r.start - 0.2 && item.start < r.end);
        const th = themeOf(ri < 0 ? 0 : ri);
        return (
          <Sequence key={item.id} from={from} durationInFrames={dur} name={item.id}>
            <SubtitleLine item={item} theme={th} layout={props.layout} vertical={vertical} />
          </Sequence>
        );
      })}

      {/* 片尾淡出：不要一下子结束 */}
      {fadeOut > 0 ? (
        <AbsoluteFill style={{ backgroundColor: "#000000", opacity: fadeOut, pointerEvents: "none" }} />
      ) : null}
    </AbsoluteFill>
  );
};
