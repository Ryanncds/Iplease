import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronRight } from 'lucide-react';
import { dispatchFooterContext } from '../lib/footerContext';
import { lockPageScroll, unlockPageScroll } from '../lib/scrollLock';
import { STORE_CHANGE_EVENT, readBagItems } from '../lib/storeState';
import { HolidaySantaHat } from './HolidayAccent';

interface NavbarProps {
  onOpenDrawer: (presetModel?: string) => void;
  onOpenSearch: () => void;
  onOpenCatalog: (params?: { category?: string }) => void;
  onPreloadCatalog?: () => void;
  onOpenBag?: () => void;
  onEnsureBelowFold?: () => void;
  searchOpen?: boolean;
}

const NAV_LINKS = [
  { href: '#catalogo', id: 'catalogo', label: 'Catálogo', isCatalog: true },
  { href: '#vitrine', id: 'vitrine', label: 'Vitrine', isCatalog: false },
  { href: '#ecossistema', id: 'ecossistema', label: 'Ecossistema', isCatalog: false },
  { href: '#upgrade', id: 'upgrade', label: 'Troca', isCatalog: false },
  { href: '#motivos', id: 'motivos', label: 'Por que iPlease', isCatalog: false },
  { href: '#assistencia', id: 'assistencia', label: 'Assistência', isCatalog: false },
  { href: '#experiencia', id: 'experiencia', label: 'Unidades', isCatalog: false },
] as const;

const APPLE_EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];

export function Navbar({
  onOpenDrawer,
  onOpenSearch,
  onOpenCatalog,
  onPreloadCatalog,
  onOpenBag,
  onEnsureBelowFold,
  searchOpen = false,
}: NavbarProps) {
  const [activeId, setActiveId] = useState<string>('');
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [bagCount, setBagCount] = useState<number>(() =>
    readBagItems().reduce((sum, item) => sum + item.quantity, 0)
  );

  const activeRef = useRef<string>('');

  useEffect(() => {
    const syncBag = () => {
      setBagCount(readBagItems().reduce((sum, item) => sum + item.quantity, 0));
    };
    syncBag();
    window.addEventListener(STORE_CHANGE_EVENT, syncBag);
    window.addEventListener('storage', syncBag);
    return () => {
      window.removeEventListener(STORE_CHANGE_EVENT, syncBag);
      window.removeEventListener('storage', syncBag);
    };
  }, []);

  useEffect(() => {
    let rafId = 0;
    const ids = ['vitrine', 'ecossistema', 'upgrade', 'motivos', 'assistencia', 'experiencia'];
    let cachedSections: Array<{ id: string; top: number; bottom: number }> = [];
    let lastDocHeight = 0;

    const measureSections = () => {
      const sy = window.scrollY;
      lastDocHeight = document.documentElement.scrollHeight;
      cachedSections = [];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        cachedSections.push({ id, top: rect.top + sy, bottom: rect.bottom + sy });
      }
    };

    const evaluate = () => {
      rafId = 0;
      const y = window.scrollY;
      setScrolled((prev) => {
        const next = y > 24;
        return prev === next ? prev : next;
      });

      if (cachedSections.length < ids.length || document.documentElement.scrollHeight !== lastDocHeight) {
        measureSections();
      }

      const probeY = y + 96;
      let nextActive = '';
      for (let i = 0; i < cachedSections.length; i++) {
        const s = cachedSections[i];
        if (s.top <= probeY && s.bottom > probeY) {
          nextActive = s.id;
          break;
        }
      }

      if (nextActive !== activeRef.current) {
        activeRef.current = nextActive;
        setActiveId(nextActive);
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(evaluate);
      }
    };

    const onResize = () => {
      measureSections();
      onScroll();
      if (window.innerWidth >= 768) {
        setMobileMenuOpen(false);
      }
    };

    measureSections();
    evaluate();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    lockPageScroll();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      unlockPageScroll();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (searchOpen) {
      setMobileMenuOpen(false);
    }
  }, [searchOpen]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
    label: string,
    isCatalog: boolean
  ) => {
    e.preventDefault();
    const wasOpen = mobileMenuOpen;
    setMobileMenuOpen(false);

    if (isCatalog) {
      onPreloadCatalog?.();
      onOpenCatalog({ category: 'Todos' });
      return;
    }

    onEnsureBelowFold?.();

    if (href.startsWith('#')) {
      try {
        const nextUrl = `${window.location.pathname}${href}`;
        if (`${window.location.pathname}${window.location.hash}` !== nextUrl) {
          window.history.pushState({ ipleaseSection: href }, '', nextUrl);
        }
      } catch {
        // ignore restricted history environments
      }
    }

    const scrollToTarget = () => {
      const target = document.querySelector(href);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      let frames = 0;
      const pollTarget = () => {
        const el = document.querySelector(href);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        frames += 1;
        if (frames < 90) {
          window.requestAnimationFrame(pollTarget);
        }
      };
      window.requestAnimationFrame(pollTarget);
    };

    if (wasOpen) {
      window.setTimeout(scrollToTarget, 120);
    } else {
      scrollToTarget();
    }

    dispatchFooterContext({
      id: `nav-${href.replace('#', '')}`,
      section: label,
      breadcrumb: ['iPlease®', label],
      highlightLabel: `Seção selecionada: ${label}`,
      footnotes: [
        {
          symbol: '*',
          text: 'Estoque, cores e condições de pagamento atualizados diariamente pelo WhatsApp oficial da iPlease® (11) 95090-5981.',
        },
        {
          symbol: '1.',
          text: 'Atendimento presencial no Golden Office Jundiaí e em Campo Limpo Paulista das 09h às 20h, além de envio segurado para todo o Brasil.',
        },
      ],
      quickLinks: [
        { label: 'Explorar Vitrine', scrollTo: '#vitrine' },
        { label: 'Ecossistema 3D', scrollTo: '#ecossistema' },
        { label: 'Simular Troca', scrollTo: '#upgrade' },
        { label: 'Assistência Lab', scrollTo: '#assistencia' },
        { label: 'Unidades Presenciais', scrollTo: '#experiencia' },
      ],
    });
  };

  const handleSearchClick = () => {
    setMobileMenuOpen(false);
    onOpenSearch();
  };

  const handleBagClick = () => {
    setMobileMenuOpen(false);
    if (onOpenBag) {
      onOpenBag();
    } else {
      onOpenDrawer();
    }
  };

  const isSolidSurface = mobileMenuOpen || searchOpen;

  return (
    <>
      <header
        style={
          isSolidSurface
            ? {
                backgroundColor: '#FBFBFD',
              }
            : scrolled
            ? {
                backgroundColor: 'rgba(251, 251, 253, 0.8)',
                backdropFilter: 'saturate(180%) blur(20px)',
                WebkitBackdropFilter: 'saturate(180%) blur(20px)',
              }
            : {
                backgroundColor: 'rgba(251, 251, 253, 0.72)',
                backdropFilter: 'saturate(180%) blur(20px)',
                WebkitBackdropFilter: 'saturate(180%) blur(20px)',
              }
        }
        className={`fixed top-0 left-0 right-0 z-[66] h-12 md:h-11 px-4 sm:px-6 flex items-center transition-[background-color,border-color] duration-150 ${
          isSolidSurface
            ? 'border-b border-transparent'
            : scrolled
            ? 'border-b border-black/[0.08]'
            : 'border-b border-black/[0.04]'
        }`}
      >
        <div className="w-full max-w-[1024px] mx-auto flex items-center justify-between gap-4">
          {/* Logo original iPlease® preservada */}
          <a
            href="#topo"
            aria-label="iPlease"
            onClick={(e) => {
              e.preventDefault();
              setMobileMenuOpen(false);
              try {
                if (window.location.hash) {
                  window.history.pushState({ ipleaseSection: '#topo' }, '', window.location.pathname || '/');
                }
              } catch {
                // ignore
              }
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-hidden={mobileMenuOpen}
            tabIndex={mobileMenuOpen ? -1 : 0}
            className={`flex items-baseline text-[17px] tracking-[-0.035em] text-[#1D1D1F] whitespace-nowrap shrink-0 select-none transition-opacity duration-200 ${
              mobileMenuOpen
                ? 'opacity-0 pointer-events-none md:opacity-100 md:pointer-events-auto'
                : 'opacity-100 delay-150 md:delay-0'
            }`}
          >
            <span aria-hidden="true" className="font-light text-[#00A82D]">i</span>
            <span aria-hidden="true" className="font-semibold">Pleas</span>
            <span aria-hidden="true" className="relative inline-block leading-none font-semibold">
              e
              <HolidaySantaHat
                className="absolute rotate-[4deg]"
                style={{ width: '0.74em', height: 'auto', top: '-0.06em', right: '-0.26em' }}
              />
            </span>
            <sup aria-hidden="true" className="text-[0.52em] opacity-45 ml-1 font-normal">®</sup>
          </a>

          {/* Links centrais Desktop estilo Apple GlobalNav */}
          <nav
            aria-label="Navegação principal"
            className="hidden md:flex items-center gap-6 lg:gap-7 text-[12px] tracking-[-0.01em] font-normal text-[#1D1D1F]/80"
          >
            {NAV_LINKS.map((link) => {
              const isActive = activeId === link.id;
              return (
                <a
                  key={link.id}
                  href={link.href}
                  onMouseEnter={link.isCatalog ? onPreloadCatalog : undefined}
                  onFocus={link.isCatalog ? onPreloadCatalog : undefined}
                  onClick={(e) => handleNavClick(e, link.href, link.label, link.isCatalog)}
                  className={`relative py-2.5 whitespace-nowrap shrink-0 transition-colors duration-200 ${
                    isActive
                      ? 'text-[#1D1D1F] font-medium'
                      : link.isCatalog
                      ? 'text-[#1D1D1F] font-medium hover:text-[#0071E3]'
                      : 'hover:text-[#1D1D1F]'
                  }`}
                >
                  {link.label}
                  <span
                    aria-hidden="true"
                    className={`absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#1D1D1F] origin-center transition-transform duration-300 ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          {/* Ações à direita estilo Apple: Lupa + Sacola + Botão 2 linhas (= -> X) */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Lupa -> Apple Global Search Flyout */}
            <button
              type="button"
              onClick={handleSearchClick}
              aria-label={searchOpen ? 'Fechar busca' : 'Buscar na iPlease'}
              aria-expanded={searchOpen}
              aria-hidden={mobileMenuOpen}
              tabIndex={mobileMenuOpen ? -1 : 0}
              className={`w-11 h-11 md:w-8 md:h-8 flex items-center justify-center transition-[opacity,color] duration-200 cursor-pointer ${
                searchOpen ? 'text-[#0071E3]' : 'text-[#1D1D1F]/85 hover:text-[#1D1D1F]'
              } ${
                mobileMenuOpen
                  ? 'opacity-0 pointer-events-none md:opacity-100 md:pointer-events-auto'
                  : 'opacity-100 delay-150 md:delay-0'
              }`}
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 18 18"
                fill="none"
                aria-hidden="true"
              >
                <circle
                  cx="7.75"
                  cy="7.75"
                  r="5.25"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
                <path
                  d="M11.8 11.8L15.75 15.75"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>

            {/* Sacola -> Abre AppleBagDrawer (Sacola e Itens Salvos) */}
            <button
              type="button"
              onClick={handleBagClick}
              aria-label={bagCount > 0 ? `Sacola com ${bagCount} itens` : 'Abrir sacola'}
              aria-hidden={mobileMenuOpen}
              tabIndex={mobileMenuOpen ? -1 : 0}
              className={`relative w-11 h-11 md:w-8 md:h-8 flex items-center justify-center text-[#1D1D1F]/85 hover:text-[#1D1D1F] transition-[opacity,color] duration-200 cursor-pointer ${
                mobileMenuOpen
                  ? 'opacity-0 pointer-events-none md:opacity-100 md:pointer-events-auto'
                  : 'opacity-100 delay-150 md:delay-0'
              }`}
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 18 18"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M6.25 5.75V4.75C6.25 3.23122 7.48122 2 9 2C10.5188 2 11.75 3.23122 11.75 4.75V5.75"
                  stroke="currentColor"
                  strokeWidth="1.45"
                  strokeLinecap="round"
                />
                <rect
                  x="3.25"
                  y="5.75"
                  width="11.5"
                  height="9.75"
                  rx="2.35"
                  stroke="currentColor"
                  strokeWidth="1.45"
                />
              </svg>
              {bagCount > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-1.5 right-1 md:bottom-0.5 md:right-0 min-w-[15px] h-[15px] px-1 rounded-full bg-[#1D1D1F] text-white text-[9.5px] font-semibold flex items-center justify-center leading-none ring-2 ring-[#FBFBFD]"
                >
                  {bagCount > 9 ? '9+' : bagCount}
                </span>
              )}
            </button>

            {/* Menu 2 linhas Apple (= -> X) apenas no mobile */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="iplease-mobile-nav"
              className="md:hidden relative w-11 h-11 -mr-2 flex items-center justify-center text-[#1D1D1F] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] focus-visible:ring-offset-1 rounded-md"
            >
              <span className="relative w-[17px] h-[17px] block" aria-hidden="true">
                <motion.span
                  initial={false}
                  animate={
                    mobileMenuOpen
                      ? { y: 0, rotate: 45 }
                      : { y: -3.5, rotate: 0 }
                  }
                  transition={{ duration: 0.34, ease: APPLE_EASE }}
                  className="absolute left-0 right-0 top-1/2 -mt-[0.75px] h-[1.5px] rounded-full bg-current origin-center will-change-transform"
                />
                <motion.span
                  initial={false}
                  animate={
                    mobileMenuOpen
                      ? { y: 0, rotate: -45 }
                      : { y: 3.5, rotate: 0 }
                  }
                  transition={{ duration: 0.34, ease: APPLE_EASE }}
                  className="absolute left-0 right-0 top-1/2 -mt-[0.75px] h-[1.5px] rounded-full bg-current origin-center will-change-transform"
                />
              </span>
            </motion.button>
          </div>
        </div>
      </header>

      {/* Cortina Full-Screen Mobile estilo Apple GlobalNav (opacity GPU pura — zero clip-path tear no Safari iOS) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            key="mobile-nav-shell"
            initial={{ opacity: 0 }}
            animate={{
              opacity: 1,
              transition: { duration: 0.22, ease: APPLE_EASE },
            }}
            exit={{
              opacity: 0,
              transition: { duration: 0.12, ease: APPLE_EASE },
            }}
            style={{ pointerEvents: mobileMenuOpen ? 'auto' : 'none' }}
            className="md:hidden fixed inset-0 z-[55]"
          >
            {/* Vedação sólida além da viewport para cobrir a barra flutuante do Safari iOS */}
            <div
              aria-hidden="true"
              className="fixed inset-x-0 -top-12 -bottom-28 bg-[#FBFBFD] pointer-events-none"
            />
            <div
              id="iplease-mobile-nav"
              role="dialog"
              aria-modal="true"
              aria-label="Menu de navegação"
              className="relative h-full bg-[#FBFBFD] text-[#1D1D1F] pt-[68px] px-10 pb-[max(28px,env(safe-area-inset-bottom))] flex flex-col justify-between overflow-y-auto overscroll-contain"
            >
              <nav aria-label="Navegação mobile" className="flex flex-col space-y-1.5">
                {NAV_LINKS.map((link, index) => {
                  const isActive = activeId === link.id;
                  return (
                    <motion.a
                      key={link.id}
                      href={link.href}
                      onClick={(e) => handleNavClick(e, link.href, link.label, link.isCatalog)}
                      initial={{ opacity: 0, y: -6 }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        transition: {
                          duration: 0.24,
                          delay: 0.02 + index * 0.02,
                          ease: APPLE_EASE,
                        },
                      }}
                      exit={{
                        opacity: 0,
                        transition: { duration: 0.12 },
                      }}
                      className={`group py-1.5 text-[28px] leading-[1.2] font-semibold tracking-[-0.025em] flex items-center justify-between active:opacity-50 transition-opacity ${
                        isActive ? 'text-[#1D1D1F]' : 'text-[#1D1D1F]/90'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2.5">
                        {link.label}
                        {isActive && (
                          <span
                            aria-hidden="true"
                            className="w-1.5 h-1.5 rounded-full bg-[#00A82D]"
                          />
                        )}
                      </span>
                      <ChevronRight
                        aria-hidden="true"
                        className="w-5 h-5 text-[#6E6E73]/50 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 group-active:opacity-100 transition-all duration-200"
                      />
                    </motion.a>
                  );
                })}
              </nav>

              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.24, delay: 0.14, ease: APPLE_EASE },
                }}
                exit={{
                  opacity: 0,
                  transition: { duration: 0.12 },
                }}
                className="pt-8 mt-6 border-t border-black/[0.06] space-y-4"
              >
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                  <button
                    type="button"
                    onClick={handleBagClick}
                    className="min-h-[44px] inline-flex items-center gap-0.5 text-[15px] font-medium text-[#0071E3] hover:underline cursor-pointer"
                  >
                    <span>{bagCount > 0 ? `Sacola (${bagCount})` : 'Abrir sacola'}</span>
                    <ChevronRight className="w-4 h-4 stroke-[2]" />
                  </button>
                  <button
                    type="button"
                    onClick={handleSearchClick}
                    className="min-h-[44px] inline-flex items-center gap-0.5 text-[15px] font-medium text-[#1D1D1F]/75 hover:text-[#1D1D1F] cursor-pointer"
                  >
                    <span>Buscar modelo</span>
                    <ChevronRight className="w-4 h-4 stroke-[2]" />
                  </button>
                </div>

                <div className="text-[12px] text-[#6E6E73] leading-relaxed">
                  <div className="font-medium text-[#1D1D1F]/80">Atendimento das 09h às 20h</div>
                  <div>Golden Office Jundiaí · Campo Limpo Paulista · Envio Brasil</div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
