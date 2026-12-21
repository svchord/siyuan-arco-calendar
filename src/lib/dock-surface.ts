export const DOCK_SURFACE_VAR = '--arco-calendar-dock-surface';

function alphaIsZero(alphaText: string, isPercent: boolean): boolean {
  const value = Number.parseFloat(alphaText);
  if (!Number.isFinite(value)) {
    return false;
  }
  return (isPercent ? value / 100 : value) <= 0;
}

export function isTransparentColor(color: string): boolean {
  const value = color.trim().toLowerCase();
  if (!value || value === 'transparent') {
    return true;
  }

  const rgbMatch = value.match(/^rgba?\((.+)\)$/);
  if (rgbMatch) {
    const parts = rgbMatch[1]
      .replace('/', ' ')
      .split(/[\s,]+/)
      .filter(Boolean);
    if (parts.length >= 4) {
      const alpha = parts[3];
      return alphaIsZero(alpha, alpha.endsWith('%'));
    }
    return false;
  }

  // Modern color syntaxes such as oklab(... / 0.3) keep the alpha after a slash.
  const alphaMatch = value.match(/\/\s*([0-9.]+)(%?)\s*\)$/);
  if (alphaMatch) {
    return alphaIsZero(alphaMatch[1], Boolean(alphaMatch[2]));
  }
  return false;
}

export function resolveHostSurfaceColor(
  element: Element,
  readStyle: (target: Element) => CSSStyleDeclaration = (target) => getComputedStyle(target)
): string | null {
  let current = element.parentElement;
  while (current) {
    const { backgroundColor } = readStyle(current);
    if (backgroundColor && !isTransparentColor(backgroundColor)) {
      return backgroundColor;
    }
    current = current.parentElement;
  }
  return null;
}

/**
 * Samples the host sidebar's actual painted background color and keeps it in sync
 * while theme attributes, palette styles or sidebar modes change. The sampled value is
 * written to a fallback custom property, so users can still override --background.
 */
export function watchHostSurface(element: HTMLElement, onChange: (color: string | null) => void): () => void {
  let disposed = false;

  const sync = () => {
    if (!disposed) {
      onChange(resolveHostSurfaceColor(element));
    }
  };
  const schedule = () => {
    if (!disposed) {
      sync();
    }
  };

  const rootObserver = new MutationObserver(schedule);
  rootObserver.observe(document.documentElement, { attributes: true });
  if (document.body) {
    rootObserver.observe(document.body, { attributes: true });
  }
  const dockRoot = element.closest('.layout__dockl, .layout__dockr');
  if (dockRoot) {
    rootObserver.observe(dockRoot, { attributes: true });
  }

  const headObserver = new MutationObserver(schedule);
  if (document.head) {
    headObserver.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['media', 'disabled', 'href'],
    });
  }

  const media = typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  media?.addEventListener('change', schedule);

  const onTransition = (event: Event) => {
    const target = event.target;
    if (target instanceof Element && (target === element || target.contains(element))) {
      schedule();
    }
  };
  document.addEventListener('transitionrun', onTransition, true);
  document.addEventListener('transitionend', onTransition, true);
  window.addEventListener('resize', schedule);

  sync();

  return () => {
    disposed = true;
    rootObserver.disconnect();
    headObserver.disconnect();
    media?.removeEventListener('change', schedule);
    document.removeEventListener('transitionrun', onTransition, true);
    document.removeEventListener('transitionend', onTransition, true);
    window.removeEventListener('resize', schedule);
  };
}
