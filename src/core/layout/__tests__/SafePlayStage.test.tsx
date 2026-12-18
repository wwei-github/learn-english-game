import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { SafePlayStage, classifyDevice } from '../SafePlayStage';

describe('classifyDevice', () => {
  it('classifies Android and iPhone landscape viewports as compact', () => {
    expect(classifyDevice(844, 390)).toBe('compact');
    expect(classifyDevice(852, 393)).toBe('compact');
  });

  it('classifies mid-size tablets as medium and iPad 4:3 as expanded', () => {
    expect(classifyDevice(1024, 650)).toBe('medium');
    expect(classifyDevice(1180, 840)).toBe('expanded');
    expect(classifyDevice(1024, 768)).toBe('medium');
    expect(classifyDevice(1366, 1024)).toBe('expanded');
  });
});

describe('SafePlayStage', () => {
  it('shows icon-only rotate prompt when viewport is portrait', () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 390 });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 844 });
    render(
      <SafePlayStage>
        <button type="button">Play</button>
      </SafePlayStage>
    );
    expect(screen.getByTestId('portrait-rotate-hint')).toBeInTheDocument();
  });

  it('renders play stage in landscape without portrait prompt', () => {
    Object.defineProperty(window, 'innerWidth', { configurable: true, value: 844 });
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 390 });
    render(
      <SafePlayStage>
        <button type="button">Play</button>
      </SafePlayStage>
    );
    expect(screen.queryByTestId('portrait-rotate-hint')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument();
  });
});
