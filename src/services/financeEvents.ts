export const EVENT_TYPES = [
  { value: 'ulsavam', label: 'Ulsavam', labelMl: 'ഉത്സവം' },
  { value: 'mandalam_41', label: 'Mandalam 41', labelMl: 'മണ്ഡലം 41' },
  { value: 'masapooja', label: 'Masapooja', labelMl: 'മാസപൂജ' },
  { value: 'yazham_pooja', label: 'Yazham Pooja', labelMl: 'യാഴം പൂജ' },
  { value: 'chovva_gulikan', label: 'Chovva & Gulikan Pooja', labelMl: 'ചൊവ്വ & ഗുളികൻ പൂജ' },
  { value: 'chooroonu', label: 'Chooroonu', labelMl: 'ചോറൂണ്' },
  { value: 'aaghosha_committee', label: 'Aaghosha Committee', labelMl: 'ആഘോഷ കമ്മിറ്റി' },
  { value: 'temple_varavu', label: 'Temple Varavu / Kshetra Varavu', labelMl: 'ക്ഷേത്ര വരവ്' },
  { value: 'temple_expenses', label: 'Temple Expenses', labelMl: 'ക്ഷേത്ര ചെലവുകൾ' },
  { value: 'others', label: 'Others', labelMl: 'മറ്റുള്ളവ' }
] as const;

export type EventTypeValue = (typeof EVENT_TYPES)[number]['value'];

export const DEFAULT_EVENT_TYPE: EventTypeValue = 'masapooja';

// Events that track expenses (Chelavu) only — Varavu tables/totals are hidden on their reports.
export const EXPENSE_ONLY_EVENTS = new Set<string>([
  'temple_expenses',
  'aaghosha_committee',
  'mandalam_40'
]);

// Events that track income (Varavu) only — Chelavu tables/totals are hidden on their reports.
export const INCOME_ONLY_EVENTS = new Set<string>([
  'temple_varavu'
]);

export function isIncomeOnlyEvent(value?: string | null): boolean {
  const normalized = normalizeEventType(value).toLowerCase();
  return INCOME_ONLY_EVENTS.has(normalized);
}

const PRESET_KEYS = new Set<string>(EVENT_TYPES.map(e => e.value));

export function normalizeEventType(value?: string | null): string {
  const trimmed = (value || '').trim();
  if (!trimmed) return DEFAULT_EVENT_TYPE;
  const lower = trimmed.toLowerCase();
  if (PRESET_KEYS.has(lower)) return lower;
  const customMatch = trimmed.match(/^others?\s*:\s*(.+)$/i);
  if (customMatch) {
    return `Others: ${customMatch[1].trim()}`;
  }
  return trimmed;
}

export function isPresetEventType(value?: string | null): boolean {
  const lower = (value || '').trim().toLowerCase();
  return PRESET_KEYS.has(lower) && lower !== 'others';
}

export function isExpenseOnlyEvent(value?: string | null): boolean {
  const normalized = normalizeEventType(value).toLowerCase();
  if (EXPENSE_ONLY_EVENTS.has(normalized)) return true;
  if (/\bcommittee\s*meeting\b/i.test(normalized) || /\btemple\s*expenses?\b/i.test(normalized)) {
    return true;
  }
  return false;
}

export function parseEventTypeForForm(value?: string | null): { eventType: string; customName: string } {
  const normalized = normalizeEventType(value);
  const lower = normalized.toLowerCase();
  if (lower === 'others') return { eventType: 'others', customName: '' };
  if (PRESET_KEYS.has(lower)) return { eventType: lower, customName: '' };
  const customMatch = normalized.match(/^others?\s*:\s*(.+)$/i);
  if (customMatch) return { eventType: 'others', customName: customMatch[1].trim() };
  return { eventType: 'others', customName: normalized };
}

export function matchesEventReportFilter(entryEventType: string | null | undefined, filterType: EventTypeValue): boolean {
  const normalized = normalizeEventType(entryEventType);
  if (filterType === 'others') {
    return !isPresetEventType(normalized);
  }
  return normalized.toLowerCase() === filterType;
}

export function getEventMeta(value?: string | null): { value: string; label: string; labelMl: string } {
  const normalized = normalizeEventType(value);
  const lower = normalized.toLowerCase();
  const found = EVENT_TYPES.find(e => e.value === lower);
  if (found) return found;
  if (lower === 'mandalam_40') {
    return { value: 'mandalam_40', label: 'Mandalam 40', labelMl: 'മണ്ഡലം 40' };
  }
  return {
    value: normalized,
    label: normalized,
    labelMl: 'മറ്റുള്ളവ'
  };
}

export function isSingleEventReportType(value: string): value is EventTypeValue {
  return EVENT_TYPES.some(e => e.value === value);
}
