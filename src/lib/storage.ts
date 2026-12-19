export type EntryPosition = 'top' | 'dock';
export type WeekStart = 0 | 1;

export interface PluginSettings {
  position: EntryPosition;
  weekStartsOn: WeekStart;
  showWeekNumbers: boolean;
  showTaskMarkers: boolean;
  /** Use the host theme accent for emphasis surfaces instead of the Vega neutral palette. */
  useHostAccent: boolean;
}

export const DEFAULT_SETTINGS: PluginSettings = {
  position: 'top',
  weekStartsOn: 1,
  showWeekNumbers: false,
  showTaskMarkers: true,
  useHostAccent: false,
};

const POSITIONS: EntryPosition[] = ['top', 'dock'];
const LEGACY_TOP_POSITIONS = new Set(['top-left', 'top-right']);

export function isEntryPosition(value: unknown): value is EntryPosition {
  return typeof value === 'string' && POSITIONS.includes(value as EntryPosition);
}

export function isWeekStart(value: unknown): value is WeekStart {
  return value === 0 || value === 1;
}

export function isValidSettings(value: unknown): value is PluginSettings {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const settings = value as Partial<PluginSettings>;
  return (
    isEntryPosition(settings.position) &&
    isWeekStart(settings.weekStartsOn) &&
    typeof settings.showWeekNumbers === 'boolean' &&
    typeof settings.showTaskMarkers === 'boolean' &&
    typeof settings.useHostAccent === 'boolean'
  );
}

export function normalizeSettings(value: unknown): PluginSettings {
  if (!value || typeof value !== 'object') {
    return { ...DEFAULT_SETTINGS };
  }
  const settings = value as Partial<PluginSettings>;
  const position = isEntryPosition(settings.position)
    ? settings.position
    : typeof settings.position === 'string' && LEGACY_TOP_POSITIONS.has(settings.position)
      ? 'top'
      : DEFAULT_SETTINGS.position;
  return {
    position,
    weekStartsOn: isWeekStart(settings.weekStartsOn) ? settings.weekStartsOn : DEFAULT_SETTINGS.weekStartsOn,
    showWeekNumbers:
      typeof settings.showWeekNumbers === 'boolean' ? settings.showWeekNumbers : DEFAULT_SETTINGS.showWeekNumbers,
    showTaskMarkers:
      typeof settings.showTaskMarkers === 'boolean' ? settings.showTaskMarkers : DEFAULT_SETTINGS.showTaskMarkers,
    useHostAccent:
      typeof settings.useHostAccent === 'boolean' ? settings.useHostAccent : DEFAULT_SETTINGS.useHostAccent,
  };
}
