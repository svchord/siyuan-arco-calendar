import { afterEach, describe, expect, it, vi } from 'vitest';
import { closeMenuPopup } from './menu-popup';

afterEach(() => document.body.replaceChildren());

function createPopup() {
  const popup = document.createElement('div');
  document.body.append(popup);
  return popup;
}

describe('closeMenuPopup', () => {
  it('calls close directly when the protocol does not take over', () => {
    const popup = createPopup();
    const close = vi.fn();

    closeMenuPopup(popup, close);

    expect(close).toHaveBeenCalledTimes(1);
    expect(popup.style.visibility).toBe('');
    expect(popup.style.transition).toBe('');
  });

  it('lets detail.close hide the source node and close when the protocol takes over', () => {
    const popup = createPopup();
    const close = vi.fn();
    popup.addEventListener(
      'ts-popup-close',
      (event) => {
        const closeEvent = event as CustomEvent<{ close: () => void }>;
        expect(closeEvent.bubbles).toBe(true);
        expect(closeEvent.cancelable).toBe(true);
        event.preventDefault();
        closeEvent.detail.close();
      },
      { once: true }
    );

    closeMenuPopup(popup, close);

    expect(close).toHaveBeenCalledTimes(1);
    expect(popup.style.getPropertyValue('transition')).toBe('none');
    expect(popup.style.getPropertyPriority('transition')).toBe('important');
    expect(popup.style.getPropertyValue('visibility')).toBe('hidden');
    expect(popup.style.getPropertyPriority('visibility')).toBe('important');
  });

  it('closes directly when no popup element is mounted', () => {
    const close = vi.fn();

    closeMenuPopup(null, close);

    expect(close).toHaveBeenCalledTimes(1);
  });
});
