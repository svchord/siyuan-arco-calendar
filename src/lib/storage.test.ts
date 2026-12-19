import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, isValidSettings, normalizeSettings } from './storage';

describe('plugin settings', () => {
  it('normalizes each supported entry position', () => {
    expect(normalizeSettings({ position: 'top' }).position).toBe('top');
    expect(normalizeSettings({ position: 'dock' }).position).toBe('dock');
  });

  it('migrates legacy top-bar positions to the top bar', () => {
    expect(normalizeSettings({ position: 'top-left' }).position).toBe('top');
    expect(normalizeSettings({ position: 'top-right' }).position).toBe('top');
    expect(isValidSettings({ ...DEFAULT_SETTINGS, position: 'top-left' })).toBe(false);
    expect(isValidSettings({ ...DEFAULT_SETTINGS, position: 'top-right' })).toBe(false);
  });

  it('keeps calendar display preferences', () => {
    expect(
      normalizeSettings({
        position: 'top',
        weekStartsOn: 0,
        showWeekNumbers: true,
        showTaskMarkers: false,
        useHostAccent: false,
      })
    ).toEqual({
      position: 'top',
      weekStartsOn: 0,
      showWeekNumbers: true,
      showTaskMarkers: false,
      useHostAccent: false,
    });
  });

  it('defaults the accent switch off for settings saved before it existed', () => {
    expect(
      normalizeSettings({
        position: 'top',
        weekStartsOn: 0,
        showWeekNumbers: true,
        showTaskMarkers: false,
      }).useHostAccent
    ).toBe(false);
  });

  it('migrates old settings that only contain a position', () => {
    expect(normalizeSettings({ position: 'top-right' })).toEqual(DEFAULT_SETTINGS);
    expect(isValidSettings({ position: 'top-right' })).toBe(false);
  });

  it('falls back to defaults for missing or invalid data', () => {
    expect(normalizeSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(normalizeSettings('')).toEqual(DEFAULT_SETTINGS);
    expect(normalizeSettings({ position: 'somewhere' })).toEqual(DEFAULT_SETTINGS);
    expect(isValidSettings({ ...DEFAULT_SETTINGS })).toBe(true);
    expect(isValidSettings({})).toBe(false);
  });
});
