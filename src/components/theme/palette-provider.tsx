'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  DEFAULT_PALETTE,
  PALETTE_STORAGE_KEY,
  normalizePaletteId,
  type PaletteId,
} from './palettes';

interface PaletteContextValue {
  palette: PaletteId;
  setPalette: (id: string) => void;
}

const PaletteContext = createContext<PaletteContextValue>({
  palette: DEFAULT_PALETTE,
  setPalette: () => {},
});

function readStoredPalette(): string | null {
  try {
    return localStorage.getItem(PALETTE_STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeStoredPalette(id: PaletteId) {
  try {
    localStorage.setItem(PALETTE_STORAGE_KEY, id);
  } catch {
    // Storage unavailable (private mode); theme still applies for this session.
  }
}

function applyPalette(id: PaletteId) {
  document.documentElement.dataset.palette = id;
}

export function PaletteProvider({ children }: { children: ReactNode }) {
  const [palette, setPaletteState] = useState<PaletteId>(DEFAULT_PALETTE);

  useEffect(() => {
    // Storage wins over the DOM attribute: a remounted tab can still carry a stale
    // data-palette from before another tab changed the preference.
    const stored = readStoredPalette();
    const applied = normalizePaletteId(stored ?? document.documentElement.dataset.palette);
    applyPalette(applied);
    setPaletteState(applied);
    if (stored !== applied) {
      writeStoredPalette(applied);
    }

    const onStorage = (event: StorageEvent) => {
      if (event.key !== PALETTE_STORAGE_KEY) return;
      const next = normalizePaletteId(event.newValue);
      applyPalette(next);
      setPaletteState(next);
    };

    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const setPalette = useCallback((id: string) => {
    const next = normalizePaletteId(id);
    applyPalette(next);
    writeStoredPalette(next);
    setPaletteState(next);
  }, []);

  return (
    <PaletteContext.Provider value={{ palette, setPalette }}>
      {children}
    </PaletteContext.Provider>
  );
}

export function usePalette() {
  return useContext(PaletteContext);
}
