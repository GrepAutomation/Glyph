// src/lib/presets.ts

export interface Preset {
  id: string;
  name: string;
  style: string;
  palette: string[];
  constraints: string;
}

export const logoPresets: Record<string, Preset> = {
  A: {
    id: 'A',
    name: 'Precision Grotesk',
    style: "A geometric sans-serif wordmark. Features an open G aperture, vertical terminals, a straight-arm Y, a P bowl at approximately 55% of the cap height, and a high crossbar on the H.",
    palette: ['#0A0F14', '#1C2329', '#EDEAE2', '#C89F5A', '#4CC3D7'],
    constraints: "ALL CAPS 'GLYPH'; tracking +20; optical pair hints: GL -10, LY -20, YP -15, PH -10; transparent background; legible at 256px."
  },
  B: {
    id: 'B',
    name: 'Incised Serif',
    style: "A chiseled serif wordmark. Features distinct wedges on the G and L, a slight flare on the Y, and tight kerning between L and Y.",
    palette: ['#101216', '#F3EBDD', '#D4AE69', '#0D1B2A'],
    constraints: "ALL CAPS 'GLYPH'; tight LY kerning; transparent background; legible at 256px."
  },
  C: {
    id: 'C',
    name: 'Modular Stencil',
    style: "A monolinear wordmark with thin stencil breaks at 45-degree angles, creating a modular and technical feel.",
    palette: ['#0B0B0C', '#FF6A3D', '#6C7A89', '#BFC5C8'],
    constraints: "ALL CAPS 'GLYPH'; monoline; 45-degree stencil cuts; transparent background; legible at 256px."
  },
  D: {
    id: 'D',
    name: 'Humanist Sans',
    style: "A humanist sans-serif wordmark with gentle modulation in stroke weight. Features a curved L foot and a friendly, open Y.",
    palette: ['#0B2F36', '#7EA39C', '#F6F2EA', '#FF8E72'],
    constraints: "ALL CAPS 'GLYPH'; tracking +20; optical pair hints: GL -10, LY -20, YP -15, PH -10; transparent background; legible at 256px."
  },
  E: {
    id: 'E',
    name: 'Grid-Cut Display',
    style: "A square-grid-based display typeface. Features a G with a 90-degree spur and an H with a gap in the crossbar.",
    palette: ['#111112', '#FF2DA1', '#2CF4FF', '#2C2E3A'],
    constraints: "ALL CAPS 'GLYPH'; square grid construction; transparent background; legible at 256px."
  },
  F: {
    id: 'F',
    name: 'Mono Industrial',
    style: "A monospaced wordmark with a skeletal structure and squared counters, giving an industrial and mechanical look.",
    palette: ['#050607', '#B8FF5C', '#0076FF', '#F7F7F5'],
    constraints: "ALL CAPS 'GLYPH'; monospaced; squared counters; transparent background; legible at 256px."
  },
  G: {
    id: 'G',
    name: 'Ligature Accent',
    style: "A wordmark featuring accent ligatures, such as a shared stem for the L and Y, and alignment between the P and H.",
    palette: ['#0E1114', '#8D989F', '#FAF7F0', '#B87333'],
    constraints: "ALL CAPS 'GLYPH'; shared LY stem ligature; PH alignment; transparent background; legible at 256px."
  },
  H: {
    id: 'H',
    name: 'Crest/Badge',
    style: "An iconic monogram of the letter 'G' combining a calligraphy nib (teardrop shape) with a single pixel element, enclosed within a rounded diamond shape. The style is simple and modern. A separate, clean wordmark should also be generated.",
    palette: ['#0A0E12', '#1F2A44', '#D9DCE1', '#C7A053'],
    constraints: "For the separate wordmark: ALL CAPS 'GLYPH', transparent background, legible at 256px. For the monogram: Generate separate export versions: solid, outline, and gold. The monogram should be favicon-ready at 24px."
  }
};
