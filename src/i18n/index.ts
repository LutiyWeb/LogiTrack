import type { BillingStatus, LoadStatus, RunStatus } from '../runs/seed';
import type { StatusFilter } from '../store/slices/uiSlice';
import { en } from './en';
import { uk } from './uk';

export { plural } from './uk';

export type Locale = 'en' | 'uk';

const LANG_STORAGE_KEY = 'logitrack_lang';

function resolveLocale(): Locale {
  if (typeof window === 'undefined') return 'en';

  try {
    const param = new URLSearchParams(window.location.search).get('lang');
    if (param === 'uk' || param === 'en') {
      window.localStorage?.setItem(LANG_STORAGE_KEY, param);
      return param;
    }

    const stored = window.localStorage?.getItem(LANG_STORAGE_KEY);
    if (stored === 'uk' || stored === 'en') {
      return stored;
    }
  } catch {
    // Ignore storage/URL errors in restricted environments
  }

  return 'en';
}

export const locale: Locale = resolveLocale();
export const isUk = locale === 'uk';

/** Picks English or Ukrainian text based on active locale. */
export function pick<T>(enVal: T, ukVal: T): T {
  return isUk ? ukVal : enVal;
}

/** Switches active locale, persists it, updates URL query param, and reloads. */
export function setLocale(next: Locale) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage?.setItem(LANG_STORAGE_KEY, next);
  } catch {
    // Ignore storage errors
  }

  const url = new URL(window.location.href);
  if (next === 'en') {
    url.searchParams.delete('lang');
  } else {
    url.searchParams.set('lang', next);
  }
  window.history.replaceState(null, '', url.toString());
  window.location.reload();
}

/** Active UI dictionary. Read UI copy via `t.<section>.<key>`. */
export const t = isUk ? uk : en;

/** Locale for Intl date/time formatting. */
export const DATE_LOCALE = isUk ? 'uk-UA' : 'en-US';

export const runStatusLabel = (status: RunStatus) => t.status.run[status];
export const loadStatusLabel = (status: LoadStatus) => t.status.load[status];
export const billingStatusLabel = (status: BillingStatus) => t.status.billing[status];
export const filterLabel = (filter: StatusFilter) => t.status.filter[filter];
export const customerKindLabel = (kind: 'Broker' | 'Shipper') => t.status.customerKind[kind];
