import { FLAT_CATALOG_ITEMS } from './catalogSearch';

export type NavView = 'home' | 'catalog' | 'buy' | 'explore' | 'compare' | 'bag' | 'drawer';

export interface UrlNavState {
  view: NavView;
  category?: string;
  query?: string;
  condition?: 'todos' | 'lacrado' | 'seminovo';
  productUid?: string;
  compareUids?: string[];
  bagTab?: 'bag' | 'saved';
  drawerModel?: string;
}

export interface BuySessionConfig {
  productUid: string;
  colorIdx: number | null;
  optionIdx: number | null;
  condition: 'Lacrado' | 'Seminovo' | null;
  tradeIn: boolean | null;
  galleryIdx: number;
}

export interface SpotlightSessionConfig {
  productUid: string;
  colorIdx: number;
  activeFeatureId: string;
  upgradeIdx: number;
}

export interface SessionSnapshot {
  homeScrollY: number;
  modalScrollTop: number;
  modalKey: string;
  buyConfig?: BuySessionConfig;
  spotlightConfig?: SpotlightSessionConfig;
  vitrineFilter?: 'todos' | 'lacrado' | 'seminovo' | 'ecossistema';
  updatedAt: number;
}

const SESSION_KEY = 'iplease_nav_session_v1';
const SESSION_MAX_AGE_MS = 1000 * 60 * 60 * 6; // 6 horas

const VALID_PRODUCT_UIDS = new Set(FLAT_CATALOG_ITEMS.map((item) => item.uid));

export function isValidProductUid(uid: string | null | undefined): uid is string {
  return Boolean(uid && VALID_PRODUCT_UIDS.has(uid));
}

export function buildModalKey(state: Pick<UrlNavState, 'view' | 'productUid' | 'category' | 'compareUids'>): string {
  if (state.view === 'buy' && state.productUid) return `buy:${state.productUid}`;
  if (state.view === 'explore' && state.productUid) return `explore:${state.productUid}`;
  if (state.view === 'compare') return `compare:${(state.compareUids ?? []).join(',')}`;
  if (state.view === 'catalog') return `catalog:${state.category ?? 'Todos'}`;
  return state.view;
}

export function parseUrlNavState(): UrlNavState {
  if (typeof window === 'undefined') return { view: 'home' };
  try {
    const params = new URLSearchParams(window.location.search);

    const exploreUid = params.get('explorar');
    if (isValidProductUid(exploreUid)) {
      return {
        view: 'explore',
        productUid: exploreUid,
        category: params.get('cat') || undefined,
      };
    }

    const buyUid = params.get('comprar');
    if (isValidProductUid(buyUid)) {
      return {
        view: 'buy',
        productUid: buyUid,
        category: params.get('cat') || undefined,
        query: params.get('busca') || undefined,
      };
    }

    const compareRaw = params.get('comparar');
    if (compareRaw) {
      const uids = compareRaw
        .split(',')
        .map((s) => s.trim())
        .filter((s) => isValidProductUid(s))
        .slice(0, 3);
      if (uids.length > 0) {
        return {
          view: 'compare',
          compareUids: uids,
          category: params.get('cat') || undefined,
        };
      }
    }

    if (params.has('catalogo')) {
      const rawCat = params.get('catalogo') || 'Todos';
      const rawCond = params.get('cond');
      const condition: 'todos' | 'lacrado' | 'seminovo' =
        rawCond === 'lacrado' || rawCond === 'seminovo' ? rawCond : 'todos';
      return {
        view: 'catalog',
        category: rawCat,
        query: params.get('busca') || undefined,
        condition,
      };
    }

    const sacola = params.get('sacola');
    if (sacola === 'bag' || sacola === 'saved' || params.has('sacola')) {
      return {
        view: 'bag',
        bagTab: sacola === 'saved' ? 'saved' : 'bag',
      };
    }

    if (params.has('orcamento')) {
      const model = params.get('orcamento') || '';
      return {
        view: 'drawer',
        drawerModel: model && model !== '1' ? model : undefined,
      };
    }
  } catch {
    // ignore URL parse failure
  }
  return { view: 'home' };
}

export function buildUrlFromNavState(state: UrlNavState): string {
  if (typeof window === 'undefined') return '/';
  const pathname = window.location.pathname || '/';
  const params = new URLSearchParams();

  switch (state.view) {
    case 'explore':
      if (state.productUid) params.set('explorar', state.productUid);
      if (state.category && state.category !== 'Todos') params.set('cat', state.category);
      break;
    case 'buy':
      if (state.productUid) params.set('comprar', state.productUid);
      if (state.category && state.category !== 'Todos') params.set('cat', state.category);
      if (state.query?.trim()) params.set('busca', state.query.trim());
      break;
    case 'compare':
      if (state.compareUids && state.compareUids.length > 0) {
        params.set('comparar', state.compareUids.slice(0, 3).join(','));
      }
      if (state.category && state.category !== 'Todos') params.set('cat', state.category);
      break;
    case 'catalog':
      params.set('catalogo', state.category || 'Todos');
      if (state.query?.trim()) params.set('busca', state.query.trim());
      if (state.condition && state.condition !== 'todos') params.set('cond', state.condition);
      break;
    case 'bag':
      params.set('sacola', state.bagTab === 'saved' ? 'saved' : 'bag');
      break;
    case 'drawer':
      params.set('orcamento', state.drawerModel?.trim() || '1');
      break;
    case 'home':
    default: {
      const hash = window.location.hash || '';
      return `${pathname}${hash}`;
    }
  }

  const qs = params.toString();
  return qs ? `${pathname}?${qs}` : pathname;
}

export function syncUrlNavState(state: UrlNavState, mode: 'push' | 'replace' = 'push'): void {
  if (typeof window === 'undefined') return;
  try {
    const nextUrl = buildUrlFromNavState(state);
    const currentUrl =
      window.location.pathname + window.location.search + (state.view === 'home' ? window.location.hash : '');
    if (nextUrl === currentUrl) return;
    if (mode === 'push') {
      window.history.pushState({ ipleaseNav: true, view: state.view }, '', nextUrl);
    } else {
      window.history.replaceState({ ipleaseNav: true, view: state.view }, '', nextUrl);
    }
  } catch {
    // ignore in restricted history environments
  }
}

export function isPageReload(): boolean {
  if (typeof window === 'undefined' || typeof performance === 'undefined') return false;
  try {
    const navEntries = performance.getEntriesByType?.('navigation') as
      | PerformanceNavigationTiming[]
      | undefined;
    if (navEntries && navEntries.length > 0) {
      return navEntries[0].type === 'reload';
    }
    const legacyNav = (performance as Performance & { navigation?: { type: number } }).navigation;
    if (legacyNav) return legacyNav.type === 1;
  } catch {
    // ignore
  }
  return false;
}

let memorySnapshot: SessionSnapshot = {
  homeScrollY: 0,
  modalScrollTop: 0,
  modalKey: '',
  updatedAt: 0,
};

export function readSessionSnapshot(): SessionSnapshot {
  if (typeof window === 'undefined') return memorySnapshot;
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return memorySnapshot;
    const parsed = JSON.parse(raw) as Partial<SessionSnapshot>;
    if (!parsed || typeof parsed !== 'object') return memorySnapshot;
    if (typeof parsed.updatedAt === 'number' && Date.now() - parsed.updatedAt > SESSION_MAX_AGE_MS) {
      window.sessionStorage.removeItem(SESSION_KEY);
      return memorySnapshot;
    }
    const merged: SessionSnapshot = {
      homeScrollY: typeof parsed.homeScrollY === 'number' && parsed.homeScrollY >= 0 ? parsed.homeScrollY : 0,
      modalScrollTop:
        typeof parsed.modalScrollTop === 'number' && parsed.modalScrollTop >= 0 ? parsed.modalScrollTop : 0,
      modalKey: typeof parsed.modalKey === 'string' ? parsed.modalKey : '',
      buyConfig: parsed.buyConfig,
      spotlightConfig: parsed.spotlightConfig,
      vitrineFilter: parsed.vitrineFilter,
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
    };
    memorySnapshot = merged;
    return merged;
  } catch {
    return memorySnapshot;
  }
}

export function patchSessionSnapshot(partial: Partial<SessionSnapshot>): void {
  const prev = readSessionSnapshot();
  const next: SessionSnapshot = {
    ...prev,
    ...partial,
    updatedAt: Date.now(),
  };
  memorySnapshot = next;
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors in private mode
  }
}
