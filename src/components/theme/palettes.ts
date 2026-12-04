export const PALETTE_STORAGE_KEY = 'traintrack-palette';

export type PaletteId = 'amber' | 'indigo' | 'emerald' | 'ocean' | 'graphite' | 'pink';

export interface PaletteMeta {
  id: PaletteId;
  name: string;
  swatch: {
    light: { primary: string; accent: string };
    dark: { primary: string; accent: string };
  };
}

export const PALETTES: PaletteMeta[] = [
  {
    id: 'amber',
    name: 'Amber',
    swatch: {
      light: { primary: 'hsl(29 87% 35%)', accent: 'hsl(40 96% 60%)' },
      dark: { primary: 'hsl(38 96% 56%)', accent: 'hsl(42 97% 66%)' },
    },
  },
  {
    id: 'indigo',
    name: 'Indigo',
    swatch: {
      light: { primary: 'hsl(244 75% 59%)', accent: 'hsl(244 87% 71%)' },
      dark: { primary: 'hsl(244 89% 74%)', accent: 'hsl(244 92% 80%)' },
    },
  },
  {
    id: 'emerald',
    name: 'Emerald',
    swatch: {
      light: { primary: 'hsl(155 90% 24%)', accent: 'hsl(157 59% 48%)' },
      dark: { primary: 'hsl(157 59% 48%)', accent: 'hsl(157 59% 58%)' },
    },
  },
  {
    id: 'ocean',
    name: 'Ocean',
    swatch: {
      light: { primary: 'hsl(204 94% 37%)', accent: 'hsl(203 89% 63%)' },
      dark: { primary: 'hsl(203 89% 63%)', accent: 'hsl(203 89% 72%)' },
    },
  },
  {
    id: 'graphite',
    name: 'Graphite',
    swatch: {
      light: { primary: 'hsl(218 24% 27%)', accent: 'hsl(218 17% 84%)' },
      dark: { primary: 'hsl(218 17% 91%)', accent: 'hsl(218 17% 91%)' },
    },
  },
  {
    id: 'pink',
    name: 'Pink',
    swatch: {
      light: { primary: 'hsl(330 72% 42%)', accent: 'hsl(330 90% 66%)' },
      dark: { primary: 'hsl(330 88% 70%)', accent: 'hsl(330 92% 76%)' },
    },
  },
];

export const DEFAULT_PALETTE: PaletteId = 'amber';

export function isValidPalette(id: string | null | undefined): id is PaletteId {
  return !!id && PALETTES.some((p) => p.id === id);
}

/**
 * Retired ids (sunset, rose, violet), missing values, and anything unknown
 * resolve to the default palette so first paint never renders a dead theme.
 */
export function normalizePaletteId(value: string | null | undefined): PaletteId {
  return isValidPalette(value) ? value : DEFAULT_PALETTE;
}