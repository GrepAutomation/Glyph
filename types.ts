
export interface BrandBrief {
  name: string;
  tagline?: string;
  niche: string;
  adjectives: string[];
  paletteHints?: string[];
  channels: string[];
}

export interface Palette {
  primary: string[];
  secondary: string[];
}

export interface TypographyGuide {
  heading: string;
  body: string;
  notes?: string;
}

export type AssetKind = "logo" | "wordmark" | "avatar" | "banner" | "illustration" | "styleTile";

export interface Asset {
  kind: AssetKind;
  url: string;
  width: number;
  height: number;
  name?: string;
  presetId?: string;
  presetName?: string;
}

export interface BrandKit {
  projectId: string;
  name: string;
  tagline?: string;
  palette: Palette;
  typography: TypographyGuide;
  assets: Asset[];
}

export interface LogoStudy {
  presetId: string;
  presetName: string;
  wordmarkUrl: string;
  monogramUrl: string;
}

export type LockToken = 'palette' | 'logo' | 'texture';

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

// Represents the full project state stored on the server
export interface BrandProject {
  id: string;
  brief: BrandBrief;
  studies: LogoStudy[];
  brandKit: BrandKit | null;
  createdAt: number;
}