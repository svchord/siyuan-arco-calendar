import { afterEach, describe, expect, it } from 'vitest';
import { isTransparentColor, resolveHostSurfaceColor } from './dock-surface';

afterEach(() => {
  document.body.replaceChildren();
  document.body.removeAttribute('style');
  document.documentElement.removeAttribute('style');
});

function createChain(colors: string[]) {
  const panel = document.createElement('div');
  let child = panel;
  for (const color of colors) {
    const parent = document.createElement('div');
    parent.style.backgroundColor = color;
    parent.append(child);
    child = parent;
  }
  document.body.append(child);
  return panel;
}

describe('isTransparentColor', () => {
  it('recognizes transparent and zero-alpha colors', () => {
    expect(isTransparentColor('transparent')).toBe(true);
    expect(isTransparentColor('rgba(0, 0, 0, 0)')).toBe(true);
    expect(isTransparentColor('rgb(0 0 0 / 0%)')).toBe(true);
    expect(isTransparentColor('oklab(0.5 0 0 / 0)')).toBe(true);
  });

  it('keeps visible colors even when they are translucent', () => {
    expect(isTransparentColor('rgb(240, 244, 249)')).toBe(false);
    expect(isTransparentColor('rgba(255, 255, 255, 0.7)')).toBe(false);
    expect(isTransparentColor('oklab(0.5 0 0 / 0.3)')).toBe(false);
  });
});

describe('resolveHostSurfaceColor', () => {
  it('returns the nearest painted ancestor background', () => {
    const panel = createChain(['rgb(240, 244, 249)', 'rgba(0, 0, 0, 0)']);

    expect(resolveHostSurfaceColor(panel)).toBe('rgb(240, 244, 249)');
  });

  it('skips transparent sidebar ancestors when the host sidebar is see-through', () => {
    document.body.style.backgroundColor = 'rgb(211, 227, 253)';
    const panel = createChain(['rgba(0, 0, 0, 0)', 'transparent']);

    expect(resolveHostSurfaceColor(panel)).toBe('rgb(211, 227, 253)');
  });

  it('returns null when no ancestor paints a background', () => {
    const panel = document.createElement('div');
    document.body.append(panel);

    expect(resolveHostSurfaceColor(panel)).toBeNull();
  });
});
