export type ThemeConfig = {
  id: string;
  name: string;
  colors: {
    background: string;
    /** V1.1 第二套高级底色（与 background 交替使用） */
    background_alt?: string;
    surface: string;
    deep?: string;
    accent: string;
    text_primary: string;
    text_secondary: string;
    success?: string;
    warning?: string;
    divider?: string;
  };
  typography: {
    font_family: string;
    /** V1.1 爆款标题的艺术字体（衬线优先） */
    hot_title_font?: string;
    title_px: { horizontal: number; vertical: number };
    chapter_px: { horizontal: number; vertical: number };
    point_px: { horizontal: number; vertical: number };
    body_px: { horizontal: number; vertical: number };
    caption_px: { horizontal: number; vertical: number };
    subtitle_zh_px: { horizontal: number; vertical: number };
    subtitle_en_px: { horizontal: number; vertical: number };
  };
};

export type Scene = {
  scene_id: string;
  start: number;
  end: number;
  chapter?: string;
  visual_type: string;
  layout?: Record<string, any>;
  content?: Record<string, any>;
  cover_visible?: boolean;
  animation_plan?: Array<{ time: number; action: string; ease?: string; dur?: number; target?: any }>;
  sfx?: Array<{ at: number; name: string; gain?: number }>;
  subtitle_ref?: string[];
};

export type Storyboard = {
  video_type: string;
  aspect_ratio: string;
  resolution: [number, number];
  theme: string;
  fps?: number;
  duration?: number;
  cover: {
    lines: string[];
    duration?: number;
    emphasis_index?: number;
    visible_from_first_frame?: boolean;
  };
  navigation: {
    enabled: boolean;
    chapters: string[];
    height_ratio?: number;
    hide_during_cover?: boolean;
    /** V1.1 每章顶部"爆款标题"：{ 章节名: { line, sub } } */
    hot_titles?: Record<string, { line: string; sub?: string }>;
  };
  subtitles: { languages: string[]; layout: string; safe_area_check?: boolean };
  /** V1.3 片尾关注卡开关：默认不出；出则 next_title 必须是用户已确认的下一期选题 */
  ending?: { enabled?: boolean };
  presenter?: {
    always_visible?: boolean;
    badge?: { enabled?: boolean; focus_x?: number; focus_y?: number; head_ratio?: number; zoom?: number; diameter_px?: number; top_px?: number; margin_px?: number };
  };
  storyboard: Scene[];
};

export type SubItem = { id: string; start: number; end: number; zh: string; en?: string };

export type VideoProps = {
  storyboard: Storyboard;
  theme: ThemeConfig;
  /** V1.1 双色谱：奇章切换的第二套主题（可无） */
  themeAlt?: ThemeConfig;
  layout: any;
  safeAreas: any;
  subtitles?: { items: SubItem[] };
  presenterVideo?: string;
  /** 真人素材宽高比（width/height），用于头像取景计算 */
  presenterAspect?: number;
  /** 2026-12-20：work 目录静态服务地址（presenter 与 media/ 共用） */
  mediaBaseUrl?: string;
  bgm?: string;
};

export const fontOf = (t: ThemeConfig) =>
  t.typography.font_family || "Noto Serif CJK SC, Source Han Serif SC, Noto Serif SC, Songti SC, serif";

export const scaleFor = (layout: any) => {
  const width = layout?.resolution?.[0] ?? 1920;
  return width / 1920;
};