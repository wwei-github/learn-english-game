import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from '../App';

const VIEWPORTS = [
  { name: 'Android Phone', width: 844, height: 390, expectedClass: 'compact' },
  { name: 'iPhone Landscape', width: 852, height: 393, expectedClass: 'compact' },
  { name: 'iPad 4:3', width: 1024, height: 768, expectedClass: 'medium' },
  { name: 'iPad Pro 12.9', width: 1366, height: 1024, expectedClass: 'expanded' },
] as const;

describe('Tri-platform landscape viewports', () => {
  const originalWidth = window.innerWidth;
  const originalHeight = window.innerHeight;

  beforeEach(() => {
    const store = new Map<string, string>();
    const fakeStorage = {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
      clear: () => store.clear(),
      key: (i: number) => Array.from(store.keys())[i] ?? null,
      get length() {
        return store.size;
      },
    } as Storage;
    vi.stubGlobal('localStorage', fakeStorage);
  });

  afterEach(() => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: originalWidth });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: originalHeight });
    vi.unstubAllGlobals();
  });

  it.each(VIEWPORTS)(
    'renders HomeMap cleanly on $name ($width x $height)',
    ({ width, height, expectedClass }) => {
      Object.defineProperty(window, 'innerWidth', { configurable: true, value: width });
      Object.defineProperty(window, 'innerHeight', { configurable: true, value: height });

      const { container } = render(<App />);
      const stage = container.querySelector('[data-device-class]');
      expect(stage?.getAttribute('data-device-class')).toBe(expectedClass);
      expect(screen.queryByTestId('portrait-rotate-hint')).not.toBeInTheDocument();
      expect(screen.getByText('Fruit Meadow')).toBeInTheDocument();
      expect(screen.getByText('Cozy Home')).toBeInTheDocument();
      expect(screen.getByTestId('hud-mastered-count')).toBeInTheDocument();

      if (expectedClass === 'expanded') {
        expect(screen.getByTestId('hud-mastered-count').className).toContain('min-h-[72px]');
      } else {
        expect(screen.getByTestId('hud-mastered-count').className).toContain('min-h-[56px]');
      }
    }
  );
});
