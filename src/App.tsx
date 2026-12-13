import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { useLenis } from './hooks/useLenis';
import { Navbar } from './components/Navbar';
import { HeroCinema } from './components/HeroCinema';
import { BrandSignatureStrip } from './components/BrandSignatureStrip';
import { AppleBentoPortal } from './components/AppleBentoPortal';
import type { CatalogOpenParams } from './components/AppleSearchOverlay';
import type { BagDrawerTab } from './components/AppleBagDrawer';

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
const AppleBagDrawer = lazy(() =>
  import('./components/AppleBagDrawer').then((m) => ({ default: m.AppleBagDrawer }))
);

interface CatalogModalState {
  open: boolean;
  query?: string;
  category?: string;
  productUid?: string;
}

interface BagDrawerState {
  open: boolean;
  tab: BagDrawerTab;
}

export default function App() {
  useLenis();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hasOpenedDrawer, setHasOpenedDrawer] = useState(false);
  const [presetModel, setPresetModel] = useState<string | undefined>(undefined);

  const [searchOpen, setSearchOpen] = useState(false);
  const [hasOpenedSearch, setHasOpenedSearch] = useState(false);

  const [catalogState, setCatalogState] = useState<CatalogModalState>({ open: false });
  const [hasOpenedCatalog, setHasOpenedCatalog] = useState(false);

  const [bagState, setBagState] = useState<BagDrawerState>({ open: false, tab: 'bag' });
  const [hasOpenedBag, setHasOpenedBag] = useState(false);

  const handleOpenDrawer = useCallback((model?: string) => {
    setSearchOpen(false);
    setPresetModel(model);
    setHasOpenedDrawer(true);
    setDrawerOpen(true);
  }, []);

  const handleToggleSearch = useCallback(() => {
    setHasOpenedSearch(true);
    setSearchOpen((prev) => !prev);
  }, []);

  const handleOpenCatalog = useCallback((params?: CatalogOpenParams) => {
    setSearchOpen(false);
    setHasOpenedCatalog(true);
    setCatalogState({
      open: true,
      query: params?.query,
      category: params?.category,
      productUid: params?.productUid,
    });
  }, []);

  const handleOpenBag = useCallback((tab: BagDrawerTab = 'bag') => {
    setSearchOpen(false);
    setHasOpenedBag(true);
    setBagState({ open: true, tab });
  }, []);

  const handleCloseSearch = useCallback(() => setSearchOpen(false), []);
  const handleCloseCatalog = useCallback(
    () => setCatalogState((prev) => ({ ...prev, open: false })),
    []
  );
  const handleCloseBag = useCallback(
    () => setBagState((prev) => ({ ...prev, open: false })),
    []
  );
  const handleCloseDrawer = useCallback(() => setDrawerOpen(false), []);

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
        onOpenBag={() => handleOpenBag('bag')}
        searchOpen={searchOpen}
      />

      <main id="conteudo-principal" className="overflow-x-clip">
        <HeroCinema onOpenDrawer={handleOpenDrawer} />
        <BrandSignatureStrip />
        <AppleBentoPortal
          onOpenDrawer={handleOpenDrawer}
          onOpenCatalog={handleOpenCatalog}
        />
        <Suspense fallback={null}>
          <EcosystemCinema onOpenDrawer={handleOpenDrawer} />
          <UpgradeAndReasons onOpenDrawer={handleOpenDrawer} />
          <IPleaseLabSection onOpenDrawer={handleOpenDrawer} />
          <IPleaseExperienceSection onOpenDrawer={handleOpenDrawer} />
        </Suspense>
      </main>

      <Suspense fallback={null}>
        <AppleStoreFooter onOpenDrawer={handleOpenDrawer} />
      </Suspense>

      {hasOpenedSearch && (
        <Suspense fallback={null}>
          <AppleSearchOverlay
            open={searchOpen}
            onClose={handleCloseSearch}
            onOpenCatalog={handleOpenCatalog}
            onOpenDrawer={handleOpenDrawer}
          />
        </Suspense>
      )}

      {hasOpenedCatalog && (
        <Suspense fallback={null}>
          <AppleCatalogModal
            open={catalogState.open}
            initialQuery={catalogState.query}
            initialCategory={catalogState.category}
            initialProductUid={catalogState.productUid}
            onClose={handleCloseCatalog}
            onOpenDrawer={handleOpenDrawer}
            onOpenBag={handleOpenBag}
          />
        </Suspense>
      )}

      {hasOpenedBag && (
        <Suspense fallback={null}>
          <AppleBagDrawer
            open={bagState.open}
            initialTab={bagState.tab}
            onClose={handleCloseBag}
            onContinueShopping={() => {
              setBagState((prev) => ({ ...prev, open: false }));
              handleOpenCatalog({ category: 'Todos' });
            }}
            onOpenProduct={(productUid) => {
              setBagState((prev) => ({ ...prev, open: false }));
              handleOpenCatalog({ productUid });
            }}
            onOpenReserveDrawer={(preset) => {
              setBagState((prev) => ({ ...prev, open: false }));
              handleOpenDrawer(preset);
            }}
          />
        </Suspense>
      )}

      {hasOpenedDrawer && (
        <Suspense fallback={null}>
          <ReserveDrawer
            open={drawerOpen}
            initialModel={presetModel}
            onClose={handleCloseDrawer}
          />
        </Suspense>
      )}
    </div>
  );
}
