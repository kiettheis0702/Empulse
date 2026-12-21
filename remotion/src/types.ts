export type Word = {text: string; t0: number; t1: number};
export type Scene = {
  id: string; kind: string; narration: string; emphasis: string[];
  from: number; durationInFrames: number;
  data: {title?: string; subtitle?: string; visual?: string; step?: number; takeaway?: string; points?: string[];
    value?: string; label?: string; motionCues?: Record<string, string>; [key: string]: unknown};
  timing: {duration: number; voice_offset: number; words: Word[]; cues: {t0: number; t1: number; words: Word[]}[]};
  media: {src: string; kind: string} | null;
  gallery: {src: string; kind: string}[];
  narrationSrc?: string | null;
};
export type VideoProps = {
  schemaVersion: number; title: string; slug: string; width: number; height: number;
  fps: number; durationInFrames: number;
  brand: {name?: string; kicker?: string; source?: string; [key: string]: unknown};
  assets: {fonts: Record<string, string>; logo: string; logoBox?: number[] | null};
  scenes: Scene[];
};
