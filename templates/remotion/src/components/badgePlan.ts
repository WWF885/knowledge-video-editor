import { Scene } from "./theme";

export type BadgeShape = "circle" | "rect";
export type BadgeSlot =
  | "top_left"
  | "top_right"
  | "bottom_left"
  | "bottom_right"
  | "mid_left"
  | "mid_right";

export type Box = { x0: number; y0: number; x1: number; y1: number };

export type BadgePlan = {
  slot: BadgeSlot;
  shape: BadgeShape;
  /** 内容区让位量（只有 mid_* 才需要横向让位） */
  avoid: { left?: number; right?: number; bottom?: number; top?: number };
};

const T = (n: number): number => Math.round(n * 1.12);
const estW = (t: string): number =>
  [...t].reduce((a, ch) => a + (/[\x00-\x7F]/.test(ch) ? 0.56 : 1.02), 0);

const SAFE_MARGIN = 20;

/** 竖屏关键几何（与 PresenterBadge / VisualScene 的常量保持一致） */
export const V_GEO = {
  W: 1080,
  H: 1920,
  marginX: 48,
  contentTop: 528,
  contentBottom: 1400,
  topSlotTop: 508,
  midSlotTop: 720,
  subTop: 1400,
};

export const badgeSize = (D: number, shape: BadgeShape, aspect: number) => {
  const w = shape === "rect" ? Math.round(D * 0.78) : D;
  const h = shape === "rect" ? Math.round(w / Math.max(0.3, aspect)) : D;
  return { w, h };
};

export const badgeBoxOf = (
  slot: BadgeSlot,
  shape: BadgeShape,
  D: number,
  aspect: number,
  vertical: boolean
): Box => {
  const { w, h } = badgeSize(D, shape, aspect);
  const W = vertical ? V_GEO.W : 1920;
  const H = vertical ? V_GEO.H : 1080;
  const m = vertical ? V_GEO.marginX : 52;
  const topSlot = vertical ? V_GEO.topSlotTop : 168;
  const midSlot = vertical ? V_GEO.midSlotTop : 380;
  const bottomY = H - (H - (vertical ? V_GEO.subTop : 906) + 24) - h;
  const y0 =
    slot.startsWith("top") ? topSlot : slot.startsWith("mid") ? midSlot : bottomY;
  const x0 = slot.endsWith("left") ? m : W - m - w;
  return { x0, y0, x1: x0 + w, y1: y0 + h };
};

const isDense = (vt: string): boolean =>
  ["cards", "summary", "flow_steps", "compare", "mindmap", "timeline", "citation", "chart", "table", "org_tree", "icon_story"].includes(
    vt
  );

/**
 * 估算该镜文字实际占用的盒子（竖屏）。
 * 只做"稳"的估算：宁可估大一点，保证头像不会压字。
 */
export const textBoxOf = (
  scene: Scene,
  vertical: boolean,
  D: number,
  shape: BadgeShape,
  slot: BadgeSlot,
  aspect: number
): Box | null => {
  if (!vertical) return null; // 横屏沿用旧版固定安全区
  const c = scene.content ?? {};
  const vt = scene.visual_type;
  const W = V_GEO.W;
  const padX = 64;

  if (vt === "keyword") {
    const words: string[] = c.keywords ?? c.words ?? [];
    const font = T(82);
    const gap = 28;
    const raw = words.reduce((a, w) => a + estW(w) * font, 0) + gap * Math.max(0, words.length - 1);
    const avail = W - padX * 2;
    const lines = Math.max(1, Math.ceil(raw / Math.max(1, avail)));
    const h = lines * font * 1.25;
    const cy = (V_GEO.contentTop + V_GEO.contentBottom) / 2;
    const width = Math.min(raw, avail);
    return { x0: (W - width) / 2, x1: (W + width) / 2, y0: cy - h / 2, y1: cy + h / 2 };
  }

  if (vt === "number_roll") {
    const numH = T(150) * 1.3;
    const titleH = c.title ? T(30) * 1.4 + 18 : 0;
    const h = numH + titleH;
    const cy = (V_GEO.contentTop + V_GEO.contentBottom) / 2;
    return { x0: 40, x1: W - 40, y0: cy - h / 2, y1: cy + h / 2 };
  }

  if (isDense(vt)) {
    const avoid = avoidOfPlan(slot, badgeSize(D, shape, aspect).w);
    return {
      x0: padX + (avoid.left ?? 0),
      x1: W - padX - (avoid.right ?? 0),
      y0: V_GEO.contentTop,
      y1: V_GEO.contentBottom,
    };
  }

  return null;
};

export const avoidOfPlan = (slot: BadgeSlot, boxW: number) => {
  if (slot === "mid_left") return { left: boxW + 20 };
  if (slot === "mid_right") return { right: boxW + 20 };
  return {};
};

const collide = (a: Box, b: Box, m = SAFE_MARGIN): boolean =>
  a.x0 < b.x1 + m && a.x1 > b.x0 - m && a.y0 < b.y1 + m && a.y1 > b.y0 - m;

/** 旧版兜底落位（保留给横屏 / presenter 等） */
export const legacySlot = (scene: Scene, idx: number): BadgeSlot => {
  const forced = scene.content?.badge_slot;
  if (forced) return forced as BadgeSlot;
  const vt = scene.visual_type;
  const odd = idx % 2 === 1;
  if (vt === "keyword" || vt === "number_roll") return odd ? "bottom_left" : "bottom_right";
  if (isDense(vt)) return odd ? "mid_left" : "mid_right";
  return odd ? "top_left" : "top_right";
};

const hashOf = (scene: Scene, idx: number): number => {
  let h = idx * 131 + 7;
  for (const ch of String(scene.scene_id)) h = (h * 31 + ch.charCodeAt(0)) % 100003;
  return h;
};

/**
 * V1.4 布局驱动落位：先估文字占位，再决定"圆框还是方框 + 放哪"。
 * 规则：
 *  1) 文字密集（卡片/流程/对比/表格）走中段侧位，内容横向让位 → 方框更省宽优先；
 *  2) 文字稀疏且居中（大字/数字）只能走四角 → 圆框更省高优先；
 *  3) 任何候选都要过"不压字"的碰撞检测，压到字就换位或换形；
 *  4) 保留伪随机：同类型里优先顺序由 scene_id 决定，观感不呆板。
 */
export const planBadges = (
  scenes: Scene[],
  D: number,
  aspect: number,
  vertical: boolean
): BadgePlan[] => {
  const out: BadgePlan[] = [];
  let prev = "";
  let prev2 = "";

  scenes.forEach((scene, idx) => {
    const vt = scene.visual_type;
    const forcedSlot = scene.content?.badge_slot as BadgeSlot | undefined;
    const forcedShape = scene.content?.badge_shape as BadgeShape | undefined;
    const dense = isDense(vt);
    const sparse = vt === "keyword" || vt === "number_roll";
    const h = hashOf(scene, idx);
    const flip = h % 2 === 0;

    // 候选顺序：先"布局最合适"的，再备选
    let cands: Array<{ slot: BadgeSlot; shape: BadgeShape }> = [];
    if (dense) {
      const side: BadgeSlot = flip ? "mid_left" : "mid_right";
      const other: BadgeSlot = flip ? "mid_right" : "mid_left";
      cands = [
        { slot: side, shape: "rect" },
        { slot: side, shape: "circle" },
        { slot: other, shape: "rect" },
        { slot: other, shape: "circle" },
      ];
    } else if (sparse) {
      const order: BadgeSlot[] = flip
        ? ["top_right", "bottom_right", "top_left", "bottom_left"]
        : ["top_left", "bottom_left", "top_right", "bottom_right"];
      cands = [];
      order.forEach((sl) => {
        cands.push({ slot: sl, shape: "circle" });
        cands.push({ slot: sl, shape: "rect" });
      });
    } else {
      const sl = legacySlot(scene, idx);
      cands = [
        { slot: sl, shape: flip ? "rect" : "circle" },
        { slot: sl, shape: flip ? "circle" : "rect" },
      ];
    }
    if (forcedSlot) cands = cands.map((c) => ({ ...c, slot: forcedSlot }));
    if (forcedShape) cands = cands.map((c) => ({ ...c, shape: forcedShape }));

    // 同形态最多连 2 次：把所有候选里"会造成三连"的排到后面
    const okShape = (sh: BadgeShape) => !(sh === prev && sh === prev2);

    const pass = (c: { slot: BadgeSlot; shape: BadgeShape }) => {
      const tb = textBoxOf(scene, vertical, D, c.shape, c.slot, aspect);
      // 稀疏型：必须严格不压字；密集型：靠内容让位，天然不压
      if (tb && (sparse || !dense)) {
        const bb = badgeBoxOf(c.slot, c.shape, D, aspect, vertical);
        if (collide(bb, tb)) return false;
      }
      return true;
    };

    const chosen =
      cands.find((c) => okShape(c.shape) && pass(c)) ??
      cands.find((c) => pass(c)) ??
      cands[0];

    prev2 = prev;
    prev = chosen.shape;
    out.push({
      slot: chosen.slot,
      shape: chosen.shape,
      avoid: avoidOfPlan(chosen.slot, badgeSize(D, chosen.shape, aspect).w),
    });
  });

  return out;
};
