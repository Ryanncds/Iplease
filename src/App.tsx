import {
  Component,
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import { useLenis } from './hooks/useLenis';
import { Navbar } from './components/Navbar';
import { HeroCinema } from './components/HeroCinema';
import { BrandSignatureStrip } from './components/BrandSignatureStrip';
import type { CatalogOpenParams } from './components/AppleSearchOverlay';
import type { BagDrawerTab } from './components/AppleBagDrawer';
import { DEFAULT_FOOTER_CONTEXT, dispatchFooterContext, IPLEASE_NAVIGATE_EVENT } from './lib/footerContext';
import {
  buildModalKey,
  isPageReload,
  parseUrlNavState,
  patchSessionSnapshot,
  readSessionSnapshot,
  syncUrlNavState,
  type UrlNavState,
} from './lib/navigationState';

const AppleBentoPortal = lazy(() =>
  import('./components/AppleBentoPortal').then((m) => ({ default: m.AppleBentoPortal }))
);
const EcosystemCinema = lazy(() =>
  import('./components/EcosystemCinema').then((m) => ({ default: m.EcosystemCinema }))
);
const UpgradeAndReasons = lazy(() =>
  import('./components/UpgradeAndReasons').then((m) => ({ default: m.UpgradeAndReasons }))
);
const IPleaseLabSection = lazy(() =>
  import('./components/IPleaseLabSection').then((m) => ({ default: m.IPleaseLabSection }))
);
const IPleaseExperienceSection = lazy(() =>
  import('./components/IPleaseExperienceSection').then((m) => ({
    default: m.IPleaseExperienceSection,
  }))
);
const AppleStoreFooter = lazy(() =>
  import('./components/AppleStoreFooter').then((m) => ({ default: m.AppleStoreFooter }))
);
const ReserveDrawer = lazy(() =>
  import('./components/ReserveDrawer').then((m) => ({ default: m.ReserveDrawer }))
);
const AppleSearchOverlay = lazy(() =>
  import('./components/AppleSearchOverlay').then((m) => ({ default: m.AppleSearchOverlay }))
);
const AppleCatalogModal = lazy(() =>
  import('./components/AppleCatalogModal').then((m) => ({ default: m.AppleCatalogModal }))
);
const preloadCatalogModal = () => {
  void import('./components/AppleCatalogModal');
};
const AppleBagDrawer = lazy(() =>
  import('./components/AppleBagDrawer').then((m) => ({ default: m.AppleBagDrawer }))
);

interface CatalogModalState {
  open: boolean;
  query?: string;
  category?: string;
  condition?: 'todos' | 'lacrado' | 'seminovo';
  productUid?: string;
  colorName?: string;
  storage?: string;
  includeTradeIn?: boolean;
  tradeInDevice?: string;
  invalidNotice?: string;
  viewMode?: 'buy' | 'explore';
  compareUids?: string[];
  compareOpen?: boolean;
  restoreScrollTop?: number | null;
  navTick?: number;
}

interface BagDrawerState {
  open: boolean;
  tab: BagDrawerTab;
}

function getInitialNavBootstrap() {
  const urlState = parseUrlNavState();
  const snapshot = readSessionSnapshot();
  const isCatalogUrl =
    urlState.view === 'catalog' ||
    urlState.view === 'buy' ||
    urlState.view === 'explore' ||
    urlState.view === 'compare';

  let restoreScrollTop: number | null = null;
  if (isCatalogUrl) {
    const key = buildModalKey(urlState);
    if (snapshot.modalKey === key && snapshot.modalScrollTop > 0) {
      restoreScrollTop = snapshot.modalScrollTop;
    }
  }

  return {
    urlState,
    snapshot,
    isCatalogUrl,
    restoreScrollTop,
  };
}

interface ModalErrorBoundaryProps {
  children: ReactNode;
  resetKey: string | number;
  onReset: () => void;
}

interface ModalErrorBoundaryState {
  hasError: boolean;
}

class ModalErrorBoundary extends Component<ModalErrorBoundaryProps, ModalErrorBoundaryState> {
  state: ModalErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ModalErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('[iPlease ModalErrorBoundary]', error, info.componentStack);
  }

  componentDidUpdate(prevProps: ModalErrorBoundaryProps): void {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  private handleRecover = () => {
    this.setState({ hasError: false });
    this.props.onReset();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Recuperar visualização"
          className="fixed inset-0 z-[950] bg-[#FBFBFD]/95 backdrop-blur-md flex items-center justify-center p-6"
        >
          <div className="max-w-sm w-full rounded-[24px] bg-white border border-black/[0.08] p-7 text-center shadow-[0_24px_60px_rgba(0,0,0,0.14)]">
            <h2 className="text-[20px] font-semibold tracking-[-0.025em] text-[#1D1D1F]">
              Não foi possível abrir esta tela agora.
            </h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-[#6E6E73]">
              Recarregamos a navegação com segurança para você continuar explorando normalmente.
            </p>
            <button
              type="button"
              onClick={this.handleRecover}
              className="mt-5 h-11 px-6 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white text-[14px] font-medium transition-colors cursor-pointer"
            >
              Voltar ao início
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  useLenis();

  const initialBootRef = useRef<ReturnType<typeof getInitialNavBootstrap> | null>(null);
  if (initialBootRef.current === null) {
    initialBootRef.current = getInitialNavBootstrap();
  }
  const boot = initialBootRef.current;

  const [drawerOpen, setDrawerOpen] = useState(() => boot.urlState.view === 'drawer');
  const [hasOpenedDrawer, setHasOpenedDrawer] = useState(() => boot.urlState.view === 'drawer');
  const [presetModel, setPresetModel] = useState<string | undefined>(() =>
    boot.urlState.view === 'drawer' ? boot.urlState.drawerModel : undefined
  );

  const [searchOpen, setSearchOpen] = useState(false);
  const [hasOpenedSearch, setHasOpenedSearch] = useState(false);

  const [catalogState, setCatalogState] = useState<CatalogModalState>(() =>
    boot.isCatalogUrl
      ? {
          open: true,
          query: boot.urlState.query,
          category: boot.urlState.category ?? 'Todos',
          condition: boot.urlState.condition ?? 'todos',
          productUid: boot.urlState.productUid,
          colorName: boot.urlState.colorName,
          storage: boot.urlState.storage,
          invalidNotice: boot.urlState.invalidNotice,
          viewMode: boot.urlState.view === 'explore' ? 'explore' : 'buy',
          compareUids: boot.urlState.compareUids,
          compareOpen: boot.urlState.view === 'compare',
          restoreScrollTop: boot.restoreScrollTop,
        }
      : { open: false }
  );
  const [hasOpenedCatalog, setHasOpenedCatalog] = useState(() => boot.isCatalogUrl);

  const [bagState, setBagState] = useState<BagDrawerState>(() =>
    boot.urlState.view === 'bag'
      ? { open: true, tab: boot.urlState.bagTab ?? 'bag' }
      : { open: false, tab: 'bag' }
  );
  const [hasOpenedBag, setHasOpenedBag] = useState(() => boot.urlState.view === 'bag');

  const [catalogPortalMounted, setCatalogPortalMounted] = useState(false);

  const [belowFoldReady, setBelowFoldReady] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return (
      boot.urlState.view !== 'home' ||
      Boolean(window.location.hash) ||
      (isPageReload() && boot.snapshot.homeScrollY >= 40) ||
      window.scrollY > 40
    );
  });
  const belowFoldScheduledRef = useRef(false);
  const belowFoldCancelRef = useRef<(() => void) | null>(null);

  const handleEnsureBelowFold = useCallback(() => {
    setBelowFoldReady(true);
  }, []);

  const handleHeroStageReady = useCallback(() => {
    if (belowFoldReady || belowFoldScheduledRef.current) return;
    belowFoldScheduledRef.current = true;
    const win = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const id = win.requestIdleCallback(() => setBelowFoldReady(true), { timeout: 600 });
      belowFoldCancelRef.current = () => win.cancelIdleCallback?.(id);
    } else {
      const t = window.setTimeout(() => setBelowFoldReady(true), 320);
      belowFoldCancelRef.current = () => window.clearTimeout(t);
    }
  }, [belowFoldReady]);

  useEffect(() => {
    if (belowFoldReady) return;
    const safetyTimer = window.setTimeout(() => setBelowFoldReady(true), 5000);
    const onScrollUnlock = () => {
      if (window.scrollY > 24) setBelowFoldReady(true);
    };
    const onSiteNav = () => setBelowFoldReady(true);

    window.addEventListener('scroll', onScrollUnlock, { passive: true });
    window.addEventListener(IPLEASE_NAVIGATE_EVENT, onSiteNav);
    return () => {
      window.clearTimeout(safetyTimer);
      window.removeEventListener('scroll', onScrollUnlock);
      window.removeEventListener(IPLEASE_NAVIGATE_EVENT, onSiteNav);
      belowFoldCancelRef.current?.();
      belowFoldCancelRef.current = null;
    };
  }, [belowFoldReady]);

  const catalogNavTickRef = useRef(0);
  const catalogOpenRef = useRef(catalogState.open);
  catalogOpenRef.current = catalogState.open;
  const anyOverlayOpenRef = useRef(false);
  anyOverlayOpenRef.current = catalogState.open || bagState.open || drawerOpen || searchOpen;

  const handleOpenDrawer = useCallback((model?: string) => {
    setSearchOpen(false);
    setPresetModel(model);
    setHasOpenedDrawer(true);
    setDrawerOpen(true);
    syncUrlNavState({ view: 'drawer', drawerModel: model }, 'push');
  }, []);

  const handleToggleSearch = useCallback(() => {
    setHasOpenedSearch(true);
    setSearchOpen((prev) => !prev);
  }, []);

  const handleOpenCatalog = useCallback((params?: CatalogOpenParams) => {
    setSearchOpen(false);
    setHasOpenedCatalog(true);
    catalogNavTickRef.current += 1;
    const viewMode = params?.viewMode === 'explore' ? 'explore' : 'buy';
    const nextState: CatalogModalState = {
      open: true,
      query: params?.query,
      category: params?.category ?? 'Todos',
      condition: params?.condition ?? 'todos',
      productUid: params?.productUid,
      colorName: params?.colorName,
      storage: params?.storage,
      includeTradeIn: params?.includeTradeIn,
      tradeInDevice: params?.tradeInDevice,
      invalidNotice: params?.invalidNotice,
      viewMode,
      compareOpen: false,
      restoreScrollTop: null,
      navTick: catalogNavTickRef.current,
    };
    setCatalogState(nextState);
    syncUrlNavState(
      params?.productUid
        ? {
            view: viewMode,
            productUid: params.productUid,
            colorName: params.colorName,
            storage: params.storage,
            condition: params.condition,
            category: params.category,
            query: params.query,
          }
        : {
            view: 'catalog',
            category: params?.category ?? 'Todos',
            query: params?.query,
            condition: params?.condition,
          },
      'push'
    );
  }, []);

  const handleOpenBag = useCallback((tab: BagDrawerTab = 'bag') => {
    setSearchOpen(false);
    setHasOpenedBag(true);
    setBagState({ open: true, tab });
    if (!catalogOpenRef.current) {
      syncUrlNavState({ view: 'bag', bagTab: tab }, 'push');
    }
  }, []);

  const handleCloseSearch = useCallback(() => setSearchOpen(false), []);
  const handleCloseCatalog = useCallback(() => {
    setCatalogState((prev) => ({ ...prev, open: false, restoreScrollTop: null }));
    patchSessionSnapshot({ modalKey: '', modalScrollTop: 0 });
    syncUrlNavState({ view: 'home' }, 'replace');
  }, []);
  const handleCloseBag = useCallback(() => {
    setBagState((prev) => ({ ...prev, open: false }));
    if (!catalogOpenRef.current) {
      syncUrlNavState({ view: 'home' }, 'replace');
    }
  }, []);
  const handleCloseDrawer = useCallback(() => {
    setDrawerOpen(false);
    dispatchFooterContext(DEFAULT_FOOTER_CONTEXT);
    if (!catalogOpenRef.current) {
      syncUrlNavState({ view: 'home' }, 'replace');
    }
  }, []);

  const handleSyncModalNavState = useCallback(
    (navState: UrlNavState, mode: 'push' | 'replace' = 'push') => {
      syncUrlNavState(navState, mode);
    },
    []
  );

  // Fonte única de verdade para botão Voltar / Avançar (Mobile e Desktop)
  useEffect(() => {
    const onPopState = () => {
      const next = parseUrlNavState();
      setSearchOpen(false);

      if (
        next.view === 'catalog' ||
        next.view === 'buy' ||
        next.view === 'explore' ||
        next.view === 'compare'
      ) {
        setHasOpenedCatalog(true);
        setBagState((prev) => (prev.open ? { ...prev, open: false } : prev));
        setDrawerOpen(false);
        catalogNavTickRef.current += 1;
        setCatalogState({
          open: true,
          query: next.query,
          category: next.category ?? 'Todos',
          condition: next.condition ?? 'todos',
          productUid: next.productUid,
          colorName: next.colorName,
          storage: next.storage,
          invalidNotice: next.invalidNotice,
          viewMode: next.view === 'explore' ? 'explore' : 'buy',
          compareUids: next.compareUids,
          compareOpen: next.view === 'compare',
          restoreScrollTop: null,
          navTick: catalogNavTickRef.current,
        });
      } else if (next.view === 'bag') {
        setHasOpenedBag(true);
        setDrawerOpen(false);
        setCatalogState((prev) => (prev.open ? { ...prev, open: false } : prev));
        setBagState({ open: true, tab: next.bagTab ?? 'bag' });
      } else if (next.view === 'drawer') {
        setHasOpenedDrawer(true);
        setBagState((prev) => (prev.open ? { ...prev, open: false } : prev));
        setCatalogState((prev) => (prev.open ? { ...prev, open: false } : prev));
        setPresetModel(next.drawerModel);
        setDrawerOpen(true);
      } else {
        setBagState((prev) => (prev.open ? { ...prev, open: false } : prev));
        setDrawerOpen(false);
        setCatalogState((prev) => (prev.open ? { ...prev, open: false } : prev));
        const hash = window.location.hash;
        if (hash && hash !== '#topo') {
          setBelowFoldReady(true);
          window.requestAnimationFrame(() => {
            const target = document.querySelector(hash);
            if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
        } else if (hash === '' || hash === '#topo') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Persiste posição de rolagem da Home no sessionStorage para sobreviver a recarregamentos
  useEffect(() => {
    let saveTimer = 0;

    const persistHomeScroll = () => {
      if (anyOverlayOpenRef.current) return;
      patchSessionSnapshot({ homeScrollY: Math.round(window.scrollY) });
    };

    const onScroll = () => {
      if (anyOverlayOpenRef.current) return;
      if (saveTimer) window.clearTimeout(saveTimer);
      saveTimer = window.setTimeout(persistHomeScroll, 150);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', persistHomeScroll);
    window.addEventListener('beforeunload', persistHomeScroll);

    return () => {
      if (saveTimer) window.clearTimeout(saveTimer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', persistHomeScroll);
      window.removeEventListener('beforeunload', persistHomeScroll);
    };
  }, []);

  // Restaura rolagem da Home após F5 / recarregamento no Safari iOS (cancela ao menor toque do usuário)
  useEffect(() => {
    if (boot.urlState.view !== 'home') return;
    if (window.location.hash) return;
    if (!isPageReload()) return;

    const targetY = boot.snapshot.homeScrollY;
    if (!targetY || targetY < 40) return;

    let cancelled = false;
    const cancel = () => {
      cancelled = true;
    };

    window.addEventListener('wheel', cancel, { passive: true, once: true });
    window.addEventListener('touchstart', cancel, { passive: true, once: true });
    window.addEventListener('keydown', cancel, { passive: true, once: true });

    const applyScroll = () => {
      if (cancelled || anyOverlayOpenRef.current) return;
      if (Math.abs(window.scrollY - targetY) > 12) {
        window.scrollTo({ top: targetY, behavior: 'instant' as ScrollBehavior });
      }
    };

    const rafId = window.requestAnimationFrame(applyScroll);
    const timers = [140, 420, 820, 1250].map((ms) => window.setTimeout(applyScroll, ms));

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      timers.forEach((t) => window.clearTimeout(t));
      window.removeEventListener('wheel', cancel);
      window.removeEventListener('touchstart', cancel);
      window.removeEventListener('keydown', cancel);
    };
  }, [boot]);

  // Atalho global Cmd+K / Ctrl+K para abrir a Busca Apple no Desktop
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setHasOpenedSearch(true);
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div id="topo" className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F]">
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[2000] focus:px-4 focus:py-2.5 focus:rounded-full focus:bg-[#111114] focus:text-white focus:text-sm focus:font-medium focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-[#009E2A]"
      >
        Pular para o conteúdo principal
      </a>

      <Navbar
        onOpenDrawer={handleOpenDrawer}
        onOpenSearch={handleToggleSearch}
        onOpenCatalog={handleOpenCatalog}
        onPreloadCatalog={preloadCatalogModal}
        onOpenBag={() => handleOpenBag('bag')}
        onEnsureBelowFold={handleEnsureBelowFold}
        searchOpen={searchOpen}
      />

      <main
        id="conteudo-principal"
        className="overflow-x-clip"
        style={catalogState.open && catalogPortalMounted ? { visibility: 'hidden' } : undefined}
      >
        <HeroCinema onOpenDrawer={handleOpenDrawer} onStageReady={handleHeroStageReady} />
        <BrandSignatureStrip />
        {belowFoldReady ? (
          <Suspense
            fallback={<section id="vitrine" className="min-h-[900px] bg-[#F5F5F7]" aria-hidden="true" />}
          >
            <AppleBentoPortal
              onOpenDrawer={handleOpenDrawer}
              onOpenCatalog={handleOpenCatalog}
              onPreloadCatalog={preloadCatalogModal}
            />
            <EcosystemCinema onOpenDrawer={handleOpenDrawer} />
            <UpgradeAndReasons onOpenDrawer={handleOpenDrawer} />
            <IPleaseLabSection onOpenDrawer={handleOpenDrawer} />
            <IPleaseExperienceSection onOpenDrawer={handleOpenDrawer} />
          </Suspense>
        ) : (
          <section id="vitrine" className="min-h-[900px] bg-[#F5F5F7]" aria-hidden="true" />
        )}
      </main>

      <div style={catalogState.open && catalogPortalMounted ? { visibility: 'hidden' } : undefined}>
        {belowFoldReady && (
          <Suspense fallback={null}>
            <AppleStoreFooter onOpenDrawer={handleOpenDrawer} />
          </Suspense>
        )}
      </div>

      {hasOpenedSearch && (
        <ModalErrorBoundary
          resetKey={`search-${String(searchOpen)}`}
          onReset={handleCloseSearch}
        >
          <Suspense fallback={null}>
            <AppleSearchOverlay
              open={searchOpen}
              onClose={handleCloseSearch}
              onOpenCatalog={handleOpenCatalog}
              onOpenDrawer={handleOpenDrawer}
            />
          </Suspense>
        </ModalErrorBoundary>
      )}

      {hasOpenedCatalog && (
        <ModalErrorBoundary
          resetKey={`cat-${String(catalogState.open)}-${catalogState.productUid ?? ''}-${catalogState.navTick ?? 0}`}
          onReset={() => {
            setCatalogPortalMounted(false);
            handleCloseCatalog();
          }}
        >
          <Suspense
            fallback={
              catalogState.open ? (
                <div className="fixed inset-0 z-[900] bg-[#FBFBFD]" aria-busy="true" />
              ) : null
            }
          >
            <AppleCatalogModal
              open={catalogState.open}
              initialQuery={catalogState.query}
              initialCategory={catalogState.category}
              initialConditionFilter={catalogState.condition}
              initialProductUid={catalogState.productUid}
              initialColorName={catalogState.colorName}
              initialStorage={catalogState.storage}
              initialIncludeTradeIn={catalogState.includeTradeIn}
              initialTradeInDevice={catalogState.tradeInDevice}
              initialInvalidNotice={catalogState.invalidNotice}
              initialViewMode={catalogState.viewMode}
              initialCompareUids={catalogState.compareUids}
              initialCompareOpen={catalogState.compareOpen}
              initialRestoreScrollTop={catalogState.restoreScrollTop}
              initialNavTick={catalogState.navTick}
              onSyncNavState={handleSyncModalNavState}
              onClose={handleCloseCatalog}
              onOpenDrawer={handleOpenDrawer}
              onOpenBag={handleOpenBag}
              hasUpperOverlayOpen={bagState.open || drawerOpen || searchOpen}
              onMountedChange={setCatalogPortalMounted}
            />
          </Suspense>
        </ModalErrorBoundary>
      )}

      {hasOpenedBag && (
        <ModalErrorBoundary
          resetKey={`bag-${String(bagState.open)}-${bagState.tab}`}
          onReset={handleCloseBag}
        >
          <Suspense fallback={null}>
            <AppleBagDrawer
              open={bagState.open}
              initialTab={bagState.tab}
              onClose={handleCloseBag}
              onContinueShopping={() => {
                setBagState((prev) => ({ ...prev, open: false }));
                handleOpenCatalog({ category: 'Todos' });
              }}
              onOpenProduct={(target) => {
                setBagState((prev) => ({ ...prev, open: false }));
                handleOpenCatalog({
                  productUid: target.productUid,
                  colorName: target.colorName,
                  storage: target.storage,
                  condition: target.condition,
                  includeTradeIn: target.includeTradeIn,
                  tradeInDevice: target.tradeInDevice,
                });
              }}
              onOpenReserveDrawer={(preset) => {
                setBagState((prev) => ({ ...prev, open: false }));
                handleOpenDrawer(preset);
              }}
            />
          </Suspense>
        </ModalErrorBoundary>
      )}

      {hasOpenedDrawer && (
        <ModalErrorBoundary
          resetKey={`drawer-${String(drawerOpen)}-${presetModel ?? ''}`}
          onReset={handleCloseDrawer}
        >
          <Suspense fallback={null}>
            <ReserveDrawer
              open={drawerOpen}
              initialModel={presetModel}
              onClose={handleCloseDrawer}
              onOpenBag={() => handleOpenBag('bag')}
            />
          </Suspense>
        </ModalErrorBoundary>
      )}
    </div>
  );
}
