import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ChevronRight, Search, X } from 'lucide-react';
import {
  FLAT_CATALOG_ITEMS,
  findCatalogItemByTitle,
  searchCatalogItems,
  searchServiceShortcuts,
  suggestClosestSearchTerm,
  type FlatCatalogItem,
} from '../lib/catalogSearch';
import { resolveProductStartingPrice } from '../data/pricing';
import { formatBRL } from '../lib/pricingFormat';
import { lockPageScroll, unlockPageScroll } from '../lib/scrollLock';
import { useFocusTrap } from '../hooks/useFocusTrap';

export interface CatalogOpenParams {
  query?: string;
  category?: string;
  condition?: 'todos' | 'lacrado' | 'seminovo';
  productUid?: string;
  colorName?: string;
  storage?: string;
  includeTradeIn?: boolean;
  tradeInDevice?: string;
  viewMode?: 'buy' | 'explore';
  invalidNotice?: string;
}

interface AppleSearchOverlayProps {
  open: boolean;
  onClose: () => void;
  onOpenCatalog: (params?: CatalogOpenParams) => void;
  onOpenDrawer: (presetModel?: string) => void;
}

const APPLE_EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];

const QUICK_LINKS: Array<{
  label: string;
  action: 'catalog' | 'product' | 'section';
  category?: string;
  productTitle?: string;
  sectionHref?: string;
}> = [
  { label: `Explorar Catálogo Completo (${FLAT_CATALOG_ITEMS.length} modelos)`, action: 'catalog', category: 'Todos' },
  { label: 'iPhone 18 Pro Max', action: 'product', productTitle: 'iPhone 18 Pro Max' },
  { label: 'iPhone 17 Pro', action: 'product', productTitle: 'iPhone 17 Pro' },
  { label: 'MacBook Pro & Air', action: 'catalog', category: 'Mac' },
  { label: 'Apple Watch Ultra & Series', action: 'catalog', category: 'Apple Watch' },
  { label: 'AirPods Pro 3 & Max', action: 'catalog', category: 'AirPods' },
  { label: 'Simular Troca Inteligente', action: 'section', sectionHref: '#upgrade' },
  { label: 'Unidades · Jundiaí e Campo Limpo Paulista', action: 'section', sectionHref: '#experiencia' },
];

const FEATURED_SPOTLIGHT_TITLES = [
  'iPhone 18 Pro Max',
  'iPhone 17 Pro Max',
  'MacBook Air',
  'AirPods Pro 3',
];

export function AppleSearchOverlay({
  open,
  onClose,
  onOpenCatalog,
  onOpenDrawer,
}: AppleSearchOverlayProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useFocusTrap(dialogRef, open);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    return searchCatalogItems(query, { limit: 7 });
  }, [query]);

  const serviceMatches = useMemo(() => {
    if (!query.trim()) return [];
    return searchServiceShortcuts(query);
  }, [query]);

  const closestSuggestion = useMemo(() => {
    if (!query.trim() || results.length > 0 || serviceMatches.length > 0) return null;
    return suggestClosestSearchTerm(query);
  }, [query, results.length, serviceMatches.length]);

  const totalMatches = useMemo(() => {
    if (!query.trim()) return FLAT_CATALOG_ITEMS.length;
    return searchCatalogItems(query).length;
  }, [query]);

  const spotlightItems = useMemo(() => {
    return FEATURED_SPOTLIGHT_TITLES.map((t) => findCatalogItemByTitle(t)).filter(
      (item): item is FlatCatalogItem => Boolean(item)
    );
  }, []);

  useEffect(() => {
    if (!open) return;
    lockPageScroll();
    setActiveIndex(0);

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 140);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      unlockPageScroll();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  const handleSelectItem = (item: FlatCatalogItem) => {
    onClose();
    onOpenCatalog({
      productUid: item.uid,
      category: item.category,
      query: query.trim() || undefined,
    });
  };

  const handleOpenAllResults = () => {
    const q = query.trim();
    onClose();
    onOpenCatalog({
      query: q || undefined,
      category: 'Todos',
    });
  };

  const handleQuickLink = (link: (typeof QUICK_LINKS)[number]) => {
    onClose();
    if (link.action === 'catalog') {
      onOpenCatalog({ category: link.category ?? 'Todos' });
      return;
    }
    if (link.action === 'product' && link.productTitle) {
      const found = findCatalogItemByTitle(link.productTitle);
      if (found) {
        onOpenCatalog({ productUid: found.uid, category: found.category });
        return;
      }
      onOpenCatalog({ query: link.productTitle });
      return;
    }
    if (link.action === 'section' && link.sectionHref) {
      const targetHash = link.sectionHref;
      window.setTimeout(() => {
        try {
          window.history.pushState(null, '', `${window.location.pathname}${targetHash}`);
        } catch {
          // ignore
        }
        const el = document.querySelector(targetHash);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
    }
  };

  const handleOpenSection = (sectionHref: string) => {
    onClose();
    window.setTimeout(() => {
      try {
        window.history.pushState(null, '', `${window.location.pathname}${sectionHref}`);
      } catch {
        // ignore
      }
      const el = document.querySelector(sectionHref);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 120);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (results.length === 0) {
      if (e.key === 'Enter' && query.trim()) {
        e.preventDefault();
        handleOpenAllResults();
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const selected = results[activeIndex];
      if (selected) {
        handleSelectItem(selected);
      } else {
        handleOpenAllResults();
      }
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={dialogRef}
          key="apple-search-overlay-root"
          role="dialog"
          aria-modal="true"
          aria-label="Buscar na iPlease"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.18, ease: APPLE_EASE } }}
          exit={{ opacity: 0, transition: { duration: 0.16, ease: APPLE_EASE } }}
          style={{ pointerEvents: open ? 'auto' : 'none' }}
          className="fixed inset-0 z-[65]"
        >
          {/* Backdrop blur Apple sobre o site (desktop) */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.28, ease: APPLE_EASE } }}
            exit={{ opacity: 0, transition: { duration: 0.22, ease: APPLE_EASE } }}
            onClick={onClose}
            className="hidden md:block fixed inset-0 top-11 bg-black/[0.32] backdrop-blur-md"
          />

          {/* Vedação sólida mobile contra a barra flutuante do Safari iOS */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.2, ease: APPLE_EASE } }}
            exit={{ opacity: 0, transition: { duration: 0.16, ease: APPLE_EASE } }}
            aria-hidden="true"
            className="md:hidden fixed inset-x-0 -top-12 -bottom-28 bg-[#FBFBFD] pointer-events-none"
          />

          {/* Cortina Apple Search Flyout (Desktop: drop-down elegante; Mobile: full-screen sem clip-path) */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{
              opacity: 1,
              y: 0,
              transition: { duration: 0.22, ease: APPLE_EASE },
            }}
            exit={{
              opacity: 0,
              y: -6,
              transition: { duration: 0.16, ease: APPLE_EASE },
            }}
            className="fixed inset-0 md:inset-x-0 md:top-11 md:bottom-auto md:max-h-[calc(100dvh-2.75rem)] bg-[#FBFBFD] text-[#1D1D1F] md:shadow-[0_28px_70px_rgba(0,0,0,0.16)] md:border-b md:border-black/[0.08] flex flex-col overflow-y-auto overscroll-contain will-change-[transform,opacity]"
          >
            {/* Topo mobile com botão fechar alinhado ao padrão Apple */}
            <div className="md:hidden h-12 px-4 flex items-center justify-end shrink-0">
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar busca"
                className="w-10 h-10 -mr-2 flex items-center justify-center text-[#1D1D1F] cursor-pointer"
              >
                <X className="w-5 h-5 stroke-[1.7]" />
              </button>
            </div>

            <div className="w-full max-w-[980px] mx-auto px-6 sm:px-8 pt-2 md:pt-8 pb-[max(32px,env(safe-area-inset-bottom))] md:pb-10">
                {/* Campo de busca estilo Apple GlobalNav */}
              <div className="flex items-center gap-3 pb-4 border-b border-black/[0.08]">
                <Search className="w-5 h-5 md:w-6 md:h-6 text-[#6E6E73] shrink-0 stroke-[1.8]" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={handleInputKeyDown}
                  placeholder="Buscar iPhone, MacBook, Watch, AirPods..."
                  aria-label="Buscar produtos na iPlease"
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full bg-transparent text-[21px] sm:text-[24px] font-semibold tracking-[-0.025em] text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none"
                />

                {query ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      inputRef.current?.focus();
                    }}
                    aria-label="Limpar busca"
                    className="relative before:content-[''] before:absolute before:-inset-2 w-7 h-7 rounded-full bg-black/[0.07] hover:bg-black/[0.12] text-[#1D1D1F] flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5 stroke-[2.2]" />
                  </button>
                ) : (
                  <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/[0.05] text-[11px] font-medium text-[#6E6E73] shrink-0 select-none">
                    ESC
                  </span>
                )}
              </div>

              {/* Conteúdo dinâmico: Links Rápidos OU Resultados em Tempo Real */}
              {!query.trim() ? (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 pt-7">
                  {/* Coluna Links Rápidos */}
                  <div className="md:col-span-5">
                    <div className="text-[12px] font-medium text-[#6E6E73] mb-3.5 tracking-[-0.01em]">
                      Links rápidos
                    </div>
                    <ul className="space-y-1">
                      {QUICK_LINKS.map((link, idx) => (
                        <motion.li
                          key={link.label}
                          initial={{ opacity: 0, y: -6 }}
                          animate={{
                            opacity: 1,
                            y: 0,
                            transition: { duration: 0.28, delay: 0.05 + idx * 0.022, ease: APPLE_EASE },
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => handleQuickLink(link)}
                            className="group w-full min-h-[44px] sm:min-h-0 py-2 px-2 -mx-2 rounded-xl hover:bg-black/[0.04] flex items-center gap-2.5 text-left text-[15px] font-medium text-[#1D1D1F] transition-colors cursor-pointer"
                          >
                            <ArrowRight className="w-3.5 h-3.5 text-[#86868B] group-hover:text-[#0071E3] group-hover:translate-x-0.5 transition-all shrink-0" />
                            <span className="leading-snug">{link.label}</span>
                          </button>
                        </motion.li>
                      ))}
                    </ul>
                  </div>

                  {/* Coluna Destaques da Loja */}
                  <div className="md:col-span-7">
                    <div className="flex items-center justify-between mb-3.5">
                      <span className="text-[12px] font-medium text-[#6E6E73] tracking-[-0.01em]">
                        Mais procurados na iPlease®
                      </span>
                      <button
                        type="button"
                        onClick={handleOpenAllResults}
                        className="inline-flex items-center gap-0.5 text-[12px] font-medium text-[#0071E3] hover:underline cursor-pointer"
                      >
                        <span>Ver todos ({FLAT_CATALOG_ITEMS.length})</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {spotlightItems.map((item, idx) => {
                        const startPrice = resolveProductStartingPrice(
                          item.variant.title,
                          item.supportsLacrado ? 'lacrado' : 'seminovo',
                          true
                        )?.price ?? null;
                        return (
                        <motion.button
                          key={item.uid}
                          type="button"
                          onClick={() => handleSelectItem(item)}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{
                            opacity: 1,
                            y: 0,
                            transition: { duration: 0.32, delay: 0.08 + idx * 0.035, ease: APPLE_EASE },
                          }}
                          className="group p-3.5 rounded-2xl bg-white border border-black/[0.06] hover:border-black/[0.14] hover:shadow-[0_10px_28px_rgba(0,0,0,0.06)] transition-all text-left flex flex-col gap-3 cursor-pointer"
                        >
                          <div className="h-24 w-full rounded-xl bg-[#F5F5F7] flex items-center justify-center p-2.5 overflow-hidden">
                            <img
                              src={item.variant.colors[0]?.image ?? item.variant.image}
                              alt={item.variant.title}
                              className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                              decoding="async"
                            />
                          </div>
                          <div>
                            <div className="text-[10px] font-medium text-[#6E6E73] uppercase tracking-[0.04em]">
                              {item.category}
                            </div>
                            <div className="text-[14px] font-semibold tracking-[-0.02em] text-[#1D1D1F] leading-snug mt-0.5">
                              {item.variant.title}
                            </div>
                            <div className="text-[11px] text-[#6E6E73] line-clamp-1 mt-0.5">
                              {startPrice?.precoPix
                                ? `A partir de ${formatBRL(startPrice.precoPix)} no Pix`
                                : item.variant.options.slice(0, 3).join(' · ')}
                            </div>
                          </div>
                        </motion.button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ) : results.length > 0 || serviceMatches.length > 0 ? (
                <div className="pt-6">
                  {serviceMatches.length > 0 && (
                    <div className="mb-4 space-y-1.5">
                      <div className="text-[12px] font-medium text-[#6E6E73] mb-2">
                        Serviços iPlease®
                      </div>
                      {serviceMatches.map((srv) => (
                        <button
                          key={srv.id}
                          type="button"
                          onClick={() => handleOpenSection(srv.sectionHref)}
                          className="w-full p-3 rounded-2xl bg-[#F5F5F7] hover:bg-black/[0.06] flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-[14.5px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
                                {srv.title}
                              </span>
                              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-white text-[#48484E]">
                                {srv.category}
                              </span>
                            </div>
                            <div className="text-[12px] text-[#6E6E73] mt-0.5 truncate">
                              {srv.subtitle}
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-[#86868B] shrink-0" />
                        </button>
                      ))}
                    </div>
                  )}

                  {results.length > 0 && (
                  <>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[12px] font-medium text-[#6E6E73]">
                      Resultados sugeridos ({totalMatches})
                    </span>
                    <button
                      type="button"
                      onClick={handleOpenAllResults}
                      className="inline-flex items-center gap-0.5 text-[12px] font-medium text-[#0071E3] hover:underline cursor-pointer"
                    >
                      <span>Abrir no Catálogo Completo</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    {results.map((item, idx) => {
                      const isHighlighted = idx === activeIndex;
                      const thumb = item.variant.colors[0]?.image ?? item.variant.image;
                      const startPrice = resolveProductStartingPrice(
                        item.variant.title,
                        item.supportsLacrado ? 'lacrado' : 'seminovo',
                        true
                      )?.price ?? null;
                      return (
                        <button
                          key={item.uid}
                          type="button"
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => handleSelectItem(item)}
                          className={`w-full p-2.5 sm:p-3 rounded-2xl flex items-center justify-between gap-3.5 text-left transition-colors cursor-pointer ${
                            isHighlighted ? 'bg-black/[0.05]' : 'hover:bg-black/[0.035]'
                          }`}
                        >
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className="w-12 h-12 rounded-xl bg-[#F5F5F7] border border-black/[0.06] flex items-center justify-center p-1.5 shrink-0 overflow-hidden">
                              <img
                                src={thumb}
                                alt={item.variant.title}
                                className="max-h-full max-w-full object-contain"
                                decoding="async"
                                loading="eager"
                              />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-[15px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
                                  {item.variant.title}
                                </span>
                                <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-black/[0.05] text-[#48484E]">
                                  {item.conditionLabel}
                                </span>
                              </div>
                              <div className="text-[12px] text-[#6E6E73] truncate mt-0.5">
                                {startPrice?.precoPix
                                  ? `A partir de ${formatBRL(startPrice.precoPix)} no Pix · ${item.variant.specLine}`
                                  : `Confirmar via WhatsApp · ${item.variant.specLine}`}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 shrink-0">
                            <div className="hidden sm:flex items-center gap-1">
                              {item.variant.colors.slice(0, 4).map((color) => (
                                <span
                                  key={color.name}
                                  title={color.name}
                                  className="w-2.5 h-2.5 rounded-full border border-black/15"
                                  style={{ backgroundColor: color.hex }}
                                />
                              ))}
                            </div>
                            <ChevronRight className="w-4 h-4 text-[#86868B]" />
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-5 pt-4 border-t border-black/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={handleOpenAllResults}
                      className="inline-flex items-center justify-center gap-1.5 h-10 px-5 rounded-[10px] bg-[#1D1D1F] hover:bg-[#323236] text-white text-[13px] font-medium transition-colors cursor-pointer"
                    >
                      <span>Ver todos os {totalMatches} resultados no Catálogo</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenDrawer(query.trim());
                      }}
                      className="inline-flex items-center justify-center gap-0.5 text-[13px] font-medium text-[#0071E3] hover:underline cursor-pointer"
                    >
                      <span>Consultar &ldquo;{query.trim()}&rdquo; direto no WhatsApp</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                  </>
                  )}
                </div>
              ) : (
                <div className="py-10 text-center space-y-4">
                  <div className="text-[17px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
                    Nenhum modelo encontrado para &ldquo;{query.trim()}&rdquo;
                  </div>
                  {closestSuggestion && (
                    <p className="text-[13.5px] text-[#48484E]">
                      Você quis dizer{' '}
                      <button
                        type="button"
                        onClick={() => setQuery(closestSuggestion)}
                        className="font-semibold text-[#0071E3] hover:underline cursor-pointer"
                      >
                        {closestSuggestion}
                      </button>
                      ?
                    </p>
                  )}
                  <p className="text-[13px] text-[#6E6E73] max-w-md mx-auto">
                    Nosso estoque gira todos os dias. Você pode explorar o catálogo completo ou consultar esse modelo direto com a equipe iPlease®.
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setQuery('');
                        onClose();
                        onOpenCatalog({ category: 'Todos' });
                      }}
                      className="h-10 px-5 rounded-full bg-[#1D1D1F] text-white text-[13px] font-medium cursor-pointer"
                    >
                      Explorar Catálogo Completo
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenDrawer(query.trim());
                      }}
                      className="h-10 px-5 rounded-full border border-black/[0.14] text-[#1D1D1F] text-[13px] font-medium hover:bg-black/[0.03] cursor-pointer"
                    >
                      Consultar no WhatsApp
                    </button>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
