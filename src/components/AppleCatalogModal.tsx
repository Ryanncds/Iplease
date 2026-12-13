import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronDown,
  ChevronRight,
  HelpCircle,
  MessageCircle,
  Package,
  RefreshCw,
  Scale,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Truck,
  X,
} from 'lucide-react';
import { buildWhatsAppUrl } from '../data/iplease';
import {
  CATALOG_CATEGORIES,
  FLAT_CATALOG_ITEMS,
  searchCatalogItems,
  type FlatCatalogItem,
} from '../lib/catalogSearch';
import { lockPageScroll, unlockPageScroll } from '../lib/scrollLock';
import { AppleColorMorphImage } from './AppleColorMorphImage';
import { HolidaySantaHat } from './HolidayAccent';

interface AppleCatalogModalProps {
  open: boolean;
  initialQuery?: string;
  initialCategory?: string;
  initialProductUid?: string;
  onClose: () => void;
  onOpenDrawer: (presetModel?: string) => void;
}

type ConditionFilter = 'todos' | 'lacrado' | 'seminovo';

const APPLE_EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];
const SAVED_STORAGE_KEY = 'iplease_saved_items_v1';

const NEW_RELEASE_MARKERS = ['18', 'duo', '17', 'airpods pro 3', 'series 12', 'm4', 'ultra 2'];

function isNewRelease(title: string): boolean {
  const low = title.toLowerCase();
  return NEW_RELEASE_MARKERS.some((marker) => low.includes(marker));
}

function getStorageHint(opt: string): string {
  const low = opt.toLowerCase();
  if (low.includes('64')) return 'Essencial para uso leve e apps do dia a dia';
  if (low.includes('128')) return 'Equilíbrio ideal para fotos, apps e rotina';
  if (low.includes('256')) return 'Mais escolhido · folga para fotos, vídeos 4K e apps';
  if (low.includes('512')) return 'Excelente para vídeos 4K ProRes e bibliotecas grandes';
  if (low.includes('1 tb') || low.includes('1tb')) return 'Máximo espaço profissional para criadores';
  if (low.includes('2 tb') || low.includes('2tb')) return 'Estúdio portátil sem limites de armazenamento';
  if (low.includes('mm')) return 'Ajuste ergonômico oficial Apple';
  if (low.includes('pol') || low.includes('"')) return 'Tela Retina de altíssima definição';
  return 'Configuração oficial disponível sob consulta';
}

function getBoxAccessoryLabel(category: string): { title: string; subtitle: string } {
  if (category === 'Mac') {
    return {
      title: 'Cabo USB-C / MagSafe 3 + Adaptador Apple',
      subtitle: 'Compatível com recarga rápida e alimentação original de fábrica.',
    };
  }
  if (category === 'Apple Watch') {
    return {
      title: 'Cabo carregador magnético rápido USB-C',
      subtitle: 'Recarga rápida oficial para Apple Watch + pulseira selecionada.',
    };
  }
  if (category === 'AirPods') {
    return {
      title: 'Estojo de recarga oficial Apple',
      subtitle: 'Pronto para emparelhamento instantâneo com todo o ecossistema.',
    };
  }
  if (category === 'Acessórios') {
    return {
      title: 'Embalagem lacrada + documentação oficial',
      subtitle: 'Acessório original Apple com garantia e procedência iPlease®.',
    };
  }
  return {
    title: 'Cabo para recarga com conector USB-C',
    subtitle: 'Compatível com recarga rápida. Adaptador de energia USB-C disponível à parte na loja.',
  };
}

const BUY_FAQ_ITEMS = [
  {
    q: 'Qual a diferença entre Lacrado e Seminovo na iPlease®?',
    a: 'Os aparelhos lacrados vêm na caixa selada de fábrica com 1 ano de garantia mundial Apple ativada no primeiro uso. Os seminovos passam pela auditoria presencial de 34 pontos no nosso laboratório (saúde de bateria, peças 100% originais, Face ID/Touch ID, câmeras e procedência IMEI) e acompanham garantia iPlease®.',
  },
  {
    q: 'É fácil transferir meus dados e configurar o aparelho novo?',
    a: 'Sim. Com o Início Rápido da Apple ou backup no iCloud, todas as suas fotos, conversas, apps e ajustes migram sem cabos em poucos minutos. Se retirar presencialmente em Jundiaí ou Campo Limpo Paulista, nossa equipe acompanha toda a transferência com você na hora.',
  },
  {
    q: 'Posso usar meu iPhone ou Apple atual como parte do pagamento?',
    a: 'Sim. Na Troca Inteligente iPlease®, avaliamos seu aparelho atual na hora e abatemos o valor direto na compra do novo modelo, podendo parcelar apenas a diferença em até 18× no cartão.',
  },
  {
    q: 'Como funciona a retirada presencial e o envio para o Brasil?',
    a: 'Você pode retirar com agendamento no Golden Office Jundiaí ou em Campo Limpo Paulista (atendimento das 09h às 20h), ou receber em qualquer estado do Brasil com envio segurado e código de rastreio acompanhado pela equipe.',
  },
];

export function AppleCatalogModal({
  open,
  initialQuery,
  initialCategory,
  initialProductUid,
  onClose,
  onOpenDrawer,
}: AppleCatalogModalProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory ?? 'Todos');
  const [conditionFilter, setConditionFilter] = useState<ConditionFilter>('todos');
  const [query, setQuery] = useState<string>(initialQuery ?? '');
  const [activeProductUid, setActiveProductUid] = useState<string | null>(initialProductUid ?? null);

  // Estado de cor escolhida em cada card da grade
  const [cardColorByUid, setCardColorByUid] = useState<Record<string, number>>({});

  // Estado da página de compra (estilo apple.com/br/shop/buy-iphone/...)
  const [detailColorIdx, setDetailColorIdx] = useState<number>(0);
  const [detailOptionIdx, setDetailOptionIdx] = useState<number>(0);
  const [detailCondition, setDetailCondition] = useState<'Lacrado' | 'Seminovo'>('Lacrado');
  const [includeTradeIn, setIncludeTradeIn] = useState<boolean>(false);
  const [showModelHelp, setShowModelHelp] = useState<boolean>(false);
  const [showStorageHelp, setShowStorageHelp] = useState<boolean>(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [showStickyBuyBar, setShowStickyBuyBar] = useState<boolean>(false);

  // Itens salvos ("Salvar para depois" estilo Apple)
  const [savedUids, setSavedUids] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = window.localStorage.getItem(SAVED_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  // Comparador lado a lado (até 3 modelos)
  const [compareUids, setCompareUids] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState<boolean>(false);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const checkoutSectionRef = useRef<HTMLDivElement | null>(null);

  // Sincroniza parâmetros iniciais toda vez que o catálogo é aberto
  useEffect(() => {
    if (!open) return;
    setSelectedCategory(initialCategory ?? 'Todos');
    setQuery(initialQuery ?? '');
    setConditionFilter('todos');
    setActiveProductUid(initialProductUid ?? null);
    setCompareOpen(false);
    setShowStickyBuyBar(false);
    scrollContainerRef.current?.scrollTo({ top: 0 });
  }, [open, initialCategory, initialQuery, initialProductUid]);

  // Persiste itens salvos
  useEffect(() => {
    try {
      window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedUids));
    } catch {
      // ignora em modo privado restrito
    }
  }, [savedUids]);

  // Trava scroll da página de fundo + Escape inteligente
  useEffect(() => {
    if (!open) return;
    lockPageScroll();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      if (compareOpen) {
        setCompareOpen(false);
      } else if (activeProductUid) {
        setActiveProductUid(null);
      } else {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      unlockPageScroll();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, compareOpen, activeProductUid, onClose]);

  const activeProduct: FlatCatalogItem | null = useMemo(() => {
    if (!activeProductUid) return null;
    return FLAT_CATALOG_ITEMS.find((item) => item.uid === activeProductUid) ?? null;
  }, [activeProductUid]);

  // Modelos irmãos da mesma família (ex: iPhone 18 Pro + iPhone 18 Pro Max) para o Passo 1 "Modelo."
  const familySiblings = useMemo(() => {
    if (!activeProduct) return [];
    return FLAT_CATALOG_ITEMS.filter((item) => item.familyId === activeProduct.familyId);
  }, [activeProduct]);

  // Reseta seleções quando troca o produto selecionado
  useEffect(() => {
    if (!activeProduct) {
      setShowStickyBuyBar(false);
      return;
    }
    const presetColor = cardColorByUid[activeProduct.uid] ?? 0;
    setDetailColorIdx(presetColor);
    setDetailOptionIdx(0);
    const lbl = activeProduct.conditionLabel.toLowerCase();
    setDetailCondition(lbl.includes('lacrado') ? 'Lacrado' : 'Seminovo');
    setShowModelHelp(false);
    setShowStorageHelp(false);
  }, [activeProduct, cardColorByUid]);

  // Monitora scroll da página de compra para exibir a Sticky Summary Bar estilo Apple
  const handleContainerScroll = () => {
    const el = scrollContainerRef.current;
    if (!el || !activeProduct || compareOpen) {
      if (showStickyBuyBar) setShowStickyBuyBar(false);
      return;
    }
    const shouldShow = el.scrollTop > 180;
    if (shouldShow !== showStickyBuyBar) {
      setShowStickyBuyBar(shouldShow);
    }
  };

  const filteredItems = useMemo(() => {
    return searchCatalogItems(query, {
      category: selectedCategory,
      condition: conditionFilter,
    });
  }, [query, selectedCategory, conditionFilter]);

  const compareItems = useMemo(() => {
    return compareUids
      .map((uid) => FLAT_CATALOG_ITEMS.find((item) => item.uid === uid))
      .filter((item): item is FlatCatalogItem => Boolean(item));
  }, [compareUids]);

  const relatedItems = useMemo(() => {
    if (!activeProduct) return [];
    const sameCategory = FLAT_CATALOG_ITEMS.filter(
      (item) =>
        item.category === activeProduct.category &&
        item.familyId !== activeProduct.familyId &&
        item.uid !== activeProduct.uid
    );
    const otherEcosystem = FLAT_CATALOG_ITEMS.filter(
      (item) => item.category !== activeProduct.category && item.isFeatured
    );
    return [...sameCategory.slice(0, 2), ...otherEcosystem.slice(0, 2)].slice(0, 4);
  }, [activeProduct]);

  const toggleCompare = (uid: string) => {
    setCompareUids((prev) => {
      if (prev.includes(uid)) return prev.filter((id) => id !== uid);
      if (prev.length >= 3) return [...prev.slice(1), uid];
      return [...prev, uid];
    });
  };

  const toggleSaved = (uid: string) => {
    setSavedUids((prev) => (prev.includes(uid) ? prev.filter((id) => id !== uid) : [...prev, uid]));
  };

  const openProductStudio = (item: FlatCatalogItem, scrollTop = true) => {
    setCompareOpen(false);
    setActiveProductUid(item.uid);
    if (scrollTop) {
      scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleReserveFromCatalog = (modelTitle?: string) => {
    onClose();
    onOpenDrawer(modelTitle);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Catálogo Oficial iPlease"
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.36, ease: APPLE_EASE } }}
          exit={{ opacity: 0, y: 14, transition: { duration: 0.24, ease: APPLE_EASE } }}
          className="fixed inset-0 z-[70] bg-[#FBFBFD] text-[#1D1D1F] flex flex-col"
        >
          {/* Sticky Top Bar Apple Store */}
          <header
            style={{
              backgroundColor: 'rgba(251, 251, 253, 0.88)',
              backdropFilter: 'saturate(180%) blur(20px)',
              WebkitBackdropFilter: 'saturate(180%) blur(20px)',
            }}
            className="shrink-0 h-14 sm:h-12 px-4 sm:px-6 border-b border-black/[0.07] flex items-center justify-between gap-3 z-30"
          >
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              {activeProduct || compareOpen ? (
                <button
                  type="button"
                  onClick={() => {
                    setCompareOpen(false);
                    setActiveProductUid(null);
                    scrollContainerRef.current?.scrollTo({ top: 0 });
                  }}
                  className="inline-flex items-center gap-1 text-[13px] font-medium text-[#0071E3] hover:underline shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4 stroke-[2]" />
                  <span>Catálogo</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="flex items-baseline text-[16px] tracking-[-0.035em] text-[#1D1D1F] whitespace-nowrap shrink-0 select-none cursor-pointer"
                  aria-label="Voltar para a página inicial iPlease"
                >
                  <span className="font-light text-[#00A82D]">i</span>
                  <span className="font-semibold">Pleas</span>
                  <span className="relative inline-block leading-none font-semibold">
                    e
                    <HolidaySantaHat
                      className="absolute rotate-[4deg]"
                      style={{ width: '0.74em', height: 'auto', top: '-0.06em', right: '-0.26em' }}
                    />
                  </span>
                  <sup className="text-[0.52em] opacity-45 ml-1 font-normal">®</sup>
                </button>
              )}

              <span className="text-black/20 select-none">/</span>

              <span className="text-[13px] font-medium text-[#6E6E73] truncate">
                {compareOpen
                  ? `Comparador (${compareItems.length})`
                  : activeProduct
                  ? `Comprar ${activeProduct.variant.title}`
                  : 'Catálogo Oficial'}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {!activeProduct && !compareOpen && (
                <div className="hidden md:flex items-center relative w-[240px] lg:w-[280px]">
                  <Search className="w-3.5 h-3.5 text-[#86868B] absolute left-3 pointer-events-none" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={`Filtrar ${FLAT_CATALOG_ITEMS.length} modelos...`}
                    aria-label="Filtrar catálogo"
                    className="w-full h-8 pl-8 pr-7 rounded-full bg-black/[0.045] hover:bg-black/[0.065] focus:bg-white border border-transparent focus:border-black/[0.14] text-[12px] text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none transition-colors"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Limpar filtro"
                      className="absolute right-2.5 text-[#86868B] hover:text-[#1D1D1F] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={() => handleReserveFromCatalog(activeProduct?.variant.title)}
                className="hidden sm:inline-flex items-center gap-1.5 h-8 px-3.5 rounded-full bg-[#1D1D1F] hover:bg-black text-white text-[12px] font-medium transition-colors cursor-pointer"
              >
                <span>Consultar estoque</span>
                <ArrowUpRight className="w-3.5 h-3.5 stroke-[2]" />
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar catálogo"
                className="w-9 h-9 rounded-full bg-black/[0.05] hover:bg-black/[0.1] text-[#1D1D1F] flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4 stroke-[2]" />
              </button>
            </div>
          </header>

          {/* Sticky Mini Summary Bar estilo apple.com/br/shop/buy-iphone/... */}
          <AnimatePresence>
            {activeProduct && !compareOpen && showStickyBuyBar && (() => {
              const colors = activeProduct.variant.colors;
              const safeColorIdx = Math.min(detailColorIdx, Math.max(0, colors.length - 1));
              const activeColor = colors[safeColorIdx];
              const safeOptionIdx = Math.min(
                detailOptionIdx,
                Math.max(0, activeProduct.variant.options.length - 1)
              );
              const activeOption = activeProduct.variant.options[safeOptionIdx] ?? '';
              return (
                <motion.div
                  initial={{ opacity: 0, y: -12 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.22, ease: APPLE_EASE } }}
                  exit={{ opacity: 0, y: -12, transition: { duration: 0.16, ease: APPLE_EASE } }}
                  style={{
                    backgroundColor: 'rgba(251, 251, 253, 0.92)',
                    backdropFilter: 'saturate(180%) blur(20px)',
                    WebkitBackdropFilter: 'saturate(180%) blur(20px)',
                  }}
                  className="shrink-0 px-4 sm:px-6 py-2.5 border-b border-black/[0.08] z-20"
                >
                  <div className="max-w-[1160px] mx-auto flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[14px] sm:text-[15px] font-semibold tracking-[-0.02em] text-[#1D1D1F] truncate">
                        {activeProduct.variant.title}
                      </div>
                      <div className="text-[11px] sm:text-[12px] text-[#6E6E73] truncate">
                        {[activeColor?.name, activeOption, includeTradeIn ? 'Com Troca Inteligente' : null]
                          .filter(Boolean)
                          .join(' · ')}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        checkoutSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                      }
                      className="h-8 px-4 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white text-[12px] font-medium shrink-0 transition-colors cursor-pointer"
                    >
                      Continuar
                    </button>
                  </div>
                </motion.div>
              );
            })()}
          </AnimatePresence>

          {/* Área principal com scroll independente */}
          <div
            ref={scrollContainerRef}
            onScroll={handleContainerScroll}
            className="flex-1 overflow-y-auto overscroll-contain"
          >
            {compareOpen ? (
              /* ==================== MODO COMPARADOR LADO A LADO ==================== */
              <div className="max-w-[1120px] mx-auto px-5 sm:px-8 py-8 sm:py-12 pb-24">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                  <div>
                    <div className="text-[12px] font-medium text-[#00A82D] mb-1.5">
                      Comparador iPlease®
                    </div>
                    <h2 className="text-[28px] sm:text-[38px] font-semibold tracking-[-0.03em] leading-[1.08]">
                      Compare lado a lado.
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCompareUids([]);
                      setCompareOpen(false);
                    }}
                    className="text-[13px] font-medium text-[#0071E3] hover:underline self-start sm:self-auto cursor-pointer"
                  >
                    Limpar comparação
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {compareItems.map((item) => {
                    const thumb = item.variant.colors[0]?.image ?? item.variant.image;
                    return (
                      <div
                        key={item.uid}
                        className="rounded-[24px] bg-white border border-black/[0.07] p-6 flex flex-col justify-between gap-6"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-4">
                            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#F5F5F7] text-[#48484E]">
                              {item.conditionLabel}
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleCompare(item.uid)}
                              aria-label={`Remover ${item.variant.title}`}
                              className="text-[#86868B] hover:text-[#1D1D1F] cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="h-44 rounded-2xl bg-[#F5F5F7] flex items-center justify-center p-4 mb-5">
                            <img
                              src={thumb}
                              alt={item.variant.title}
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>

                          <div className="text-[11px] text-[#6E6E73] font-medium">{item.category}</div>
                          <h3 className="text-[20px] font-semibold tracking-[-0.025em] mt-0.5">
                            {item.variant.title}
                          </h3>

                          <div className="mt-4 pt-4 border-t border-black/[0.06] space-y-3 text-[13px]">
                            <div>
                              <div className="text-[11px] text-[#6E6E73] mb-0.5">Especificações</div>
                              <div className="font-medium text-[#1D1D1F]">{item.variant.specLine}</div>
                            </div>
                            <div>
                              <div className="text-[11px] text-[#6E6E73] mb-0.5">Capacidades / Tamanhos</div>
                              <div className="font-medium text-[#1D1D1F]">
                                {item.variant.options.join(' · ')}
                              </div>
                            </div>
                            <div>
                              <div className="text-[11px] text-[#6E6E73] mb-1.5">Acabamentos</div>
                              <div className="flex flex-wrap items-center gap-1.5">
                                {item.variant.colors.map((c) => (
                                  <span
                                    key={c.name}
                                    className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-[#F5F5F7] text-[11px] text-[#1D1D1F]"
                                  >
                                    <span
                                      className="w-2.5 h-2.5 rounded-full border border-black/15"
                                      style={{ backgroundColor: c.hex }}
                                    />
                                    {c.name}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <p className="text-[12px] text-[#6E6E73] leading-relaxed pt-1">
                              {item.variant.description}
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-col gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => openProductStudio(item)}
                            className="w-full h-10 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white text-[13px] font-medium transition-colors cursor-pointer"
                          >
                            Configurar modelo
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReserveFromCatalog(item.variant.title)}
                            className="w-full h-10 rounded-full bg-[#F5F5F7] hover:bg-black/[0.07] text-[#1D1D1F] text-[13px] font-medium transition-colors cursor-pointer"
                          >
                            Consultar no WhatsApp
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : activeProduct ? (
              /* ==================== PÁGINA DE COMPRA NÍVEL APPLE (buy-iphone/iphone-18-pro) ==================== */
              (() => {
                const colors = activeProduct.variant.colors;
                const safeColorIdx = Math.min(detailColorIdx, Math.max(0, colors.length - 1));
                const activeColor = colors[safeColorIdx] ?? {
                  name: 'Padrão',
                  hex: '#1D1D1F',
                  image: activeProduct.variant.image,
                  aura: 'rgba(29, 29, 31, 0.14)',
                };
                const safeOptionIdx = Math.min(
                  detailOptionIdx,
                  Math.max(0, activeProduct.variant.options.length - 1)
                );
                const activeOption = activeProduct.variant.options[safeOptionIdx] ?? '';
                const supportsBothConditions =
                  activeProduct.conditionLabel.toLowerCase().includes('lacrado') &&
                  activeProduct.conditionLabel.toLowerCase().includes('seminovo');
                const resolvedCondition = supportsBothConditions
                  ? detailCondition
                  : activeProduct.conditionLabel;
                const isSaved = savedUids.includes(activeProduct.uid);
                const boxAccessory = getBoxAccessoryLabel(activeProduct.category);

                const whatsappMsg = `Olá equipe iPlease! Montei minha configuração no Catálogo Oficial:\n• Modelo: ${activeProduct.variant.title}\n• Cor: ${activeColor.name}${
                  activeOption ? `\n• Armazenamento: ${activeOption}` : ''
                }\n• Modalidade: ${resolvedCondition}\n• Troca Inteligente: ${
                  includeTradeIn ? 'Sim, quero avaliar meu Apple atual' : 'Sem troca'
                }\n\nPodem confirmar disponibilidade e condições de hoje?`;

                return (
                  <div className="max-w-[1160px] mx-auto px-5 sm:px-8 pt-6 sm:pt-10 pb-24">
                    {/* Cabeçalho oficial de compra estilo Apple */}
                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-7 sm:pb-9 border-b border-black/[0.06]">
                      <div>
                        <div className="text-[12px] sm:text-[13px] font-semibold tracking-[-0.01em] mb-1.5">
                          {isNewRelease(activeProduct.variant.title) ? (
                            <span className="text-[#BF4800]">Novo</span>
                          ) : (
                            <span className="text-[#00A82D]">Curadoria iPlease®</span>
                          )}
                        </div>
                        <h1 className="text-[32px] sm:text-[44px] font-semibold tracking-[-0.035em] leading-[1.04] text-[#1D1D1F]">
                          Comprar {activeProduct.variant.title}
                        </h1>
                        <p className="text-[13px] sm:text-[14px] text-[#6E6E73] mt-2">
                          Em até 18× no cartão · Condição especial à vista no Pix · Pronta entrega SP e envio segurado
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F5F5F7] text-[12px] font-medium text-[#1D1D1F]">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#00A82D]" />
                          <span>Procedência verificada</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F5F5F7] text-[12px] font-medium text-[#1D1D1F]">
                          <Truck className="w-3.5 h-3.5 text-[#0071E3]" />
                          <span>Retirada SP ou Envio Brasil</span>
                        </span>
                      </div>
                    </div>

                    {/* Grid Split-Screen Estilo Apple Store */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start pt-7 sm:pt-10">
                      {/* Coluna Esquerda: Palco Visual Sticky */}
                      <div className="lg:col-span-7 lg:sticky lg:top-8 space-y-4">
                        <div className="relative rounded-[28px] sm:rounded-[34px] bg-[#F5F5F7] border border-black/[0.05] aspect-[4/3.5] sm:aspect-[16/11.5] flex items-center justify-center p-8 sm:p-14 overflow-hidden">
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 transition-all duration-700"
                            style={{
                              background: `radial-gradient(circle at 50% 52%, ${activeColor.aura} 0%, transparent 66%)`,
                            }}
                          />

                          <AppleColorMorphImage
                            src={activeColor.image}
                            alt={`${activeProduct.variant.title} — ${activeColor.name}`}
                            accentHex={activeColor.hex}
                            preloadUrls={colors.map((c) => c.image)}
                            imgClassName="max-h-[250px] sm:max-h-[380px] drop-shadow-[0_24px_40px_rgba(0,0,0,0.12)]"
                          />

                          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-full bg-white/88 backdrop-blur-md border border-black/[0.06] text-[12px] font-medium text-[#1D1D1F] shadow-sm whitespace-nowrap">
                            {activeProduct.variant.title} · {activeColor.name}
                          </div>
                        </div>

                        <p className="text-[13px] text-[#6E6E73] leading-relaxed px-1">
                          {activeProduct.variant.description}
                        </p>
                      </div>

                      {/* Coluna Direita: Configurador Passo a Passo Fiel à Apple */}
                      <div className="lg:col-span-5 space-y-8">
                        {/* PASSO 1: MODELO (quando a família possui variantes irmãs) */}
                        {familySiblings.length > 1 && (
                          <section>
                            <h2 className="text-[20px] sm:text-[22px] font-semibold tracking-[-0.025em] leading-snug mb-3.5">
                              Modelo.{' '}
                              <span className="text-[#6E6E73] font-medium">
                                Qual é o melhor para você?
                              </span>
                            </h2>

                            <div className="space-y-2.5">
                              {familySiblings.map((sibling) => {
                                const isCurrent = sibling.uid === activeProduct.uid;
                                return (
                                  <button
                                    key={sibling.uid}
                                    type="button"
                                    onClick={() => openProductStudio(sibling, false)}
                                    className={`w-full p-4 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 cursor-pointer ${
                                      isCurrent
                                        ? 'border-[#0071E3] bg-[#0071E3]/[0.04] shadow-[0_0_0_1px_#0071E3]'
                                        : 'border-black/[0.14] bg-white hover:border-black/[0.3]'
                                    }`}
                                  >
                                    <div className="min-w-0">
                                      <div className="text-[15px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
                                        {sibling.variant.title}
                                      </div>
                                      <div className="text-[12px] text-[#6E6E73] mt-0.5 truncate">
                                        {sibling.variant.specLine}
                                      </div>
                                    </div>
                                    <span className="text-[11px] font-medium text-[#6E6E73] shrink-0">
                                      {sibling.variant.options[0] ?? ''}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>

                            <button
                              type="button"
                              onClick={() => setShowModelHelp((prev) => !prev)}
                              className="mt-3 w-full p-3.5 rounded-2xl bg-[#F5F5F7] hover:bg-black/[0.06] text-left transition-colors cursor-pointer"
                            >
                              <div className="flex items-center justify-between gap-2 text-[12px] font-semibold text-[#1D1D1F]">
                                <span className="inline-flex items-center gap-1.5">
                                  <HelpCircle className="w-3.5 h-3.5 text-[#0071E3]" />
                                  <span>Precisa de ajuda para escolher um modelo?</span>
                                </span>
                                <ChevronDown
                                  className={`w-4 h-4 text-[#6E6E73] transition-transform ${
                                    showModelHelp ? 'rotate-180' : ''
                                  }`}
                                />
                              </div>
                              {showModelHelp && (
                                <p className="text-[12px] text-[#6E6E73] mt-2 leading-relaxed">
                                  Os modelos <strong>Pro Max</strong> oferecem tela maior e maior autonomia de bateria para uso intenso. Os modelos <strong>Pro</strong> entregam o mesmo poder de chip e câmera em formato mais compacto para uma mão.
                                </p>
                              )}
                            </button>
                          </section>
                        )}

                        {/* PASSO 2: COR */}
                        {colors.length > 0 && (
                          <section className={familySiblings.length > 1 ? 'pt-6 border-t border-black/[0.07]' : ''}>
                            <h2 className="text-[20px] sm:text-[22px] font-semibold tracking-[-0.025em] leading-snug mb-1.5">
                              Cor.{' '}
                              <span className="text-[#6E6E73] font-medium">
                                Escolha sua favorita.
                              </span>
                            </h2>
                            <div className="text-[14px] font-medium text-[#1D1D1F] mb-3.5">
                              Cor — {activeColor.name}
                            </div>
                            <div className="flex flex-wrap items-center gap-3">
                              {colors.map((color, idx) => {
                                const isSelected = idx === safeColorIdx;
                                return (
                                  <button
                                    key={color.name}
                                    type="button"
                                    onClick={() => {
                                      setDetailColorIdx(idx);
                                      setCardColorByUid((prev) => ({
                                        ...prev,
                                        [activeProduct.uid]: idx,
                                      }));
                                    }}
                                    aria-label={`Cor ${color.name}`}
                                    aria-pressed={isSelected}
                                    className={`w-9 h-9 rounded-full p-[3px] transition-all cursor-pointer ${
                                      isSelected
                                        ? 'ring-2 ring-[#0071E3] ring-offset-2 ring-offset-[#FBFBFD]'
                                        : 'hover:scale-105'
                                    }`}
                                  >
                                    <span
                                      className="block w-full h-full rounded-full border border-black/15"
                                      style={{
                                        backgroundColor: color.hex,
                                        boxShadow:
                                          'inset 0 1.5px 2.5px rgba(0,0,0,0.22), inset 0 -1px 1px rgba(255,255,255,0.32)',
                                      }}
                                    />
                                  </button>
                                );
                              })}
                            </div>
                          </section>
                        )}

                        {/* PASSO 3: ARMAZENAMENTO / TAMANHO */}
                        {activeProduct.variant.options.length > 0 && (
                          <section className="pt-6 border-t border-black/[0.07]">
                            <h2 className="text-[20px] sm:text-[22px] font-semibold tracking-[-0.025em] leading-snug mb-3.5">
                              Armazenamento.{' '}
                              <span className="text-[#6E6E73] font-medium">
                                De quanto espaço você precisa?
                              </span>
                            </h2>
                            <div className="space-y-2.5">
                              {activeProduct.variant.options.map((opt, idx) => {
                                const isSelected = idx === safeOptionIdx;
                                return (
                                  <button
                                    key={opt}
                                    type="button"
                                    onClick={() => setDetailOptionIdx(idx)}
                                    className={`w-full p-4 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 cursor-pointer ${
                                      isSelected
                                        ? 'border-[#0071E3] bg-[#0071E3]/[0.04] shadow-[0_0_0_1px_#0071E3]'
                                        : 'border-black/[0.14] bg-white hover:border-black/[0.3]'
                                    }`}
                                  >
                                    <div>
                                      <div className="text-[16px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
                                        {opt}
                                      </div>
                                      <div className="text-[11px] text-[#6E6E73] mt-0.5">
                                        {getStorageHint(opt)}
                                      </div>
                                    </div>
                                    <span className="text-[11px] font-medium text-[#0071E3] shrink-0">
                                      Consultar
                                    </span>
                                  </button>
                                );
                              })}
                            </div>

                            <button
                              type="button"
                              onClick={() => setShowStorageHelp((prev) => !prev)}
                              className="mt-3 w-full p-3.5 rounded-2xl bg-[#F5F5F7] hover:bg-black/[0.06] text-left transition-colors cursor-pointer"
                            >
                              <div className="flex items-center justify-between gap-2 text-[12px] font-semibold text-[#1D1D1F]">
                                <span className="inline-flex items-center gap-1.5">
                                  <HelpCircle className="w-3.5 h-3.5 text-[#0071E3]" />
                                  <span>Está em dúvida sobre a capacidade?</span>
                                </span>
                                <ChevronDown
                                  className={`w-4 h-4 text-[#6E6E73] transition-transform ${
                                    showStorageHelp ? 'rotate-180' : ''
                                  }`}
                                />
                              </div>
                              {showStorageHelp && (
                                <p className="text-[12px] text-[#6E6E73] mt-2 leading-relaxed">
                                  Se você grava vídeos em 4K, usa WhatsApp profissional ou planeja ficar mais de 3 anos com o aparelho, <strong>256 GB ou 512 GB</strong> garantem folga real sem depender de limpeza constante.
                                </p>
                              )}
                            </button>
                          </section>
                        )}

                        {/* PASSO 4: MODALIDADE */}
                        {supportsBothConditions && (
                          <section className="pt-6 border-t border-black/[0.07]">
                            <h2 className="text-[20px] sm:text-[22px] font-semibold tracking-[-0.025em] leading-snug mb-3.5">
                              Modalidade.{' '}
                              <span className="text-[#6E6E73] font-medium">
                                Lacrado ou seminovo auditado.
                              </span>
                            </h2>
                            <div className="grid grid-cols-2 gap-2.5">
                              {(['Lacrado', 'Seminovo'] as const).map((mode) => {
                                const isSelected = detailCondition === mode;
                                return (
                                  <button
                                    key={mode}
                                    type="button"
                                    onClick={() => setDetailCondition(mode)}
                                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                                      isSelected
                                        ? 'border-[#0071E3] bg-[#0071E3]/[0.04] shadow-[0_0_0_1px_#0071E3]'
                                        : 'border-black/[0.14] bg-white hover:border-black/[0.3]'
                                    }`}
                                  >
                                    <div className="text-[14px] font-semibold text-[#1D1D1F]">{mode}</div>
                                    <div className="text-[11px] text-[#6E6E73] mt-0.5 leading-snug">
                                      {mode === 'Lacrado'
                                        ? 'Caixa selada · Garantia Apple 1 ano'
                                        : 'Auditado em 34 pontos · Garantia iPlease'}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </section>
                        )}

                        {/* PASSO 5: TROCA INTELIGENTE (Apple Trade In) */}
                        <section className="pt-6 border-t border-black/[0.07]">
                          <h2 className="text-[20px] sm:text-[22px] font-semibold tracking-[-0.025em] leading-snug mb-3.5">
                            Troca Inteligente.{' '}
                            <span className="text-[#6E6E73] font-medium">
                              Tem um Apple para abater?
                            </span>
                          </h2>
                          <div className="grid grid-cols-2 gap-2.5">
                            <button
                              type="button"
                              onClick={() => setIncludeTradeIn(true)}
                              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                                includeTradeIn
                                  ? 'border-[#0071E3] bg-[#0071E3]/[0.04] shadow-[0_0_0_1px_#0071E3]'
                                  : 'border-black/[0.14] bg-white hover:border-black/[0.3]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-[14px] font-semibold text-[#1D1D1F]">
                                  Sim, incluir troca
                                </span>
                                <RefreshCw className="w-3.5 h-3.5 text-[#00A82D] shrink-0" />
                              </div>
                              <div className="text-[11px] text-[#6E6E73] mt-0.5 leading-snug">
                                Avaliação justa na hora com abatimento direto
                              </div>
                            </button>

                            <button
                              type="button"
                              onClick={() => setIncludeTradeIn(false)}
                              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                                !includeTradeIn
                                  ? 'border-[#0071E3] bg-[#0071E3]/[0.04] shadow-[0_0_0_1px_#0071E3]'
                                  : 'border-black/[0.14] bg-white hover:border-black/[0.3]'
                              }`}
                            >
                              <div className="text-[14px] font-semibold text-[#1D1D1F]">Sem troca</div>
                              <div className="text-[11px] text-[#6E6E73] mt-0.5 leading-snug">
                                Compra direta à vista no Pix ou até 18×
                              </div>
                            </button>
                          </div>
                        </section>
                      </div>
                    </div>

                    {/* ==================== FECHAMENTO ESTILO APPLE ("Seu novo iPhone. Mais pessoal do que nunca.") ==================== */}
                    <section
                      ref={checkoutSectionRef}
                      className="mt-14 sm:mt-16 rounded-[30px] bg-[#F5F5F7] border border-black/[0.06] p-6 sm:p-10"
                    >
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                        <div className="lg:col-span-4 flex flex-col items-center text-center lg:items-start lg:text-left">
                          <h2 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.03em] leading-[1.12] text-[#1D1D1F]">
                            Seu novo {activeProduct.variant.title}.{' '}
                            <span className="text-[#6E6E73] font-medium">
                              Mais pessoal do que nunca.
                            </span>
                          </h2>
                          <div className="mt-5 w-40 h-40 rounded-2xl bg-white border border-black/[0.05] flex items-center justify-center p-4">
                            <img
                              src={activeColor.image}
                              alt={activeProduct.variant.title}
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                        </div>

                        <div className="lg:col-span-4 space-y-2.5 text-[13px] border-y lg:border-y-0 lg:border-x border-black/[0.07] py-5 lg:py-0 lg:px-8">
                          <div className="text-[12px] font-semibold uppercase tracking-[0.06em] text-[#6E6E73]">
                            Resumo da sua seleção
                          </div>
                          <div className="text-[17px] font-semibold text-[#1D1D1F]">
                            {activeProduct.variant.title}
                          </div>
                          <ul className="space-y-1.5 text-[#48484E]">
                            <li>• Cor: <strong className="text-[#1D1D1F]">{activeColor.name}</strong></li>
                            {activeOption && (
                              <li>• Capacidade: <strong className="text-[#1D1D1F]">{activeOption}</strong></li>
                            )}
                            <li>• Modalidade: <strong className="text-[#1D1D1F]">{resolvedCondition}</strong></li>
                            <li>
                              • Troca Inteligente:{' '}
                              <strong className="text-[#1D1D1F]">
                                {includeTradeIn ? 'Sim (avaliar meu Apple)' : 'Não'}
                              </strong>
                            </li>
                          </ul>
                          <div className="pt-2 text-[12px] text-[#00A82D] font-medium">
                            Atendimento imediato 09h–20h · Estoque atualizado hoje
                          </div>
                        </div>

                        <div className="lg:col-span-4 space-y-3">
                          <a
                            href={buildWhatsAppUrl(whatsappMsg)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full h-12 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white text-[14px] font-semibold flex items-center justify-center gap-2 transition-colors shadow-[0_10px_24px_rgba(0,113,227,0.22)]"
                          >
                            <span>Continuar no WhatsApp</span>
                            <ArrowUpRight className="w-4 h-4 stroke-[2.2]" />
                          </a>

                          <button
                            type="button"
                            onClick={() => handleReserveFromCatalog(activeProduct.variant.title)}
                            className="w-full h-11 rounded-full bg-[#1D1D1F] hover:bg-black text-white text-[13px] font-medium flex items-center justify-center gap-2 transition-colors cursor-pointer"
                          >
                            <span>Simular reserva & parcelamento (até 18×)</span>
                          </button>

                          <div className="flex items-center justify-between gap-2 pt-2 text-[12px]">
                            <button
                              type="button"
                              onClick={() => toggleSaved(activeProduct.uid)}
                              className="inline-flex items-center gap-1.5 font-medium text-[#0071E3] hover:underline cursor-pointer"
                            >
                              {isSaved ? (
                                <>
                                  <BookmarkCheck className="w-3.5 h-3.5" />
                                  <span>Salvo para depois</span>
                                </>
                              ) : (
                                <>
                                  <Bookmark className="w-3.5 h-3.5" />
                                  <span>Salvar para depois</span>
                                </>
                              )}
                            </button>

                            <a
                              href={buildWhatsAppUrl(
                                `Olá especialista iPlease! Tenho uma dúvida antes de escolher meu ${activeProduct.variant.title}.`
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-medium text-[#48484E] hover:text-[#1D1D1F]"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>Falar com especialista</span>
                            </a>
                          </div>
                        </div>
                      </div>
                    </section>

                    {/* ==================== CONTEÚDO DA CAIXA (What's in the Box — fiel à Apple) ==================== */}
                    <section className="mt-14 sm:mt-16 pt-10 border-t border-black/[0.07]">
                      <h2 className="text-[24px] sm:text-[30px] font-semibold tracking-[-0.03em] text-center mb-8">
                        Conteúdo da caixa
                      </h2>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-[780px] mx-auto">
                        <div className="rounded-[24px] bg-[#F5F5F7] p-7 flex flex-col items-center text-center">
                          <div className="h-36 flex items-center justify-center mb-4">
                            <img
                              src={activeColor.image}
                              alt={activeProduct.variant.title}
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                          <div className="text-[14px] font-semibold text-[#1D1D1F]">
                            {activeProduct.variant.title}
                          </div>
                          <div className="text-[12px] text-[#6E6E73] mt-1">
                            Acabamento {activeColor.name} · Procedência garantida iPlease®
                          </div>
                        </div>

                        <div className="rounded-[24px] bg-[#F5F5F7] p-7 flex flex-col items-center justify-center text-center">
                          <div className="w-16 h-16 rounded-2xl bg-white border border-black/[0.06] flex items-center justify-center mb-5 shadow-sm">
                            <Package className="w-7 h-7 text-[#1D1D1F] stroke-[1.5]" />
                          </div>
                          <div className="text-[14px] font-semibold text-[#1D1D1F]">
                            {boxAccessory.title}
                          </div>
                          <div className="text-[12px] text-[#6E6E73] mt-1 max-w-xs leading-relaxed">
                            {boxAccessory.subtitle}
                          </div>
                        </div>
                      </div>
                    </section>

                    {/* ==================== PERGUNTAS FREQUENTES (FAQ Apple) ==================== */}
                    <section className="mt-14 sm:mt-16 pt-10 border-t border-black/[0.07] max-w-[820px] mx-auto">
                      <h2 className="text-[24px] sm:text-[30px] font-semibold tracking-[-0.03em] mb-6">
                        Perguntas frequentes
                      </h2>
                      <div className="divide-y divide-black/[0.08] border-y border-black/[0.08]">
                        {BUY_FAQ_ITEMS.map((faq, idx) => {
                          const isOpen = openFaqIdx === idx;
                          return (
                            <div key={faq.q}>
                              <button
                                type="button"
                                onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                                className="w-full py-4.5 flex items-center justify-between gap-4 text-left cursor-pointer"
                              >
                                <span className="text-[15px] sm:text-[16px] font-semibold tracking-[-0.015em] text-[#1D1D1F]">
                                  {faq.q}
                                </span>
                                <ChevronDown
                                  className={`w-4 h-4 text-[#6E6E73] shrink-0 transition-transform duration-200 ${
                                    isOpen ? 'rotate-180' : ''
                                  }`}
                                />
                              </button>
                              {isOpen && (
                                <p className="pb-5 text-[13px] sm:text-[14px] text-[#6E6E73] leading-relaxed">
                                  {faq.a}
                                </p>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </section>

                    {/* Produtos Relacionados */}
                    {relatedItems.length > 0 && (
                      <section className="mt-16 pt-10 border-t border-black/[0.07]">
                        <h2 className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.025em] mb-6">
                          Combine com o seu ecossistema
                        </h2>
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                          {relatedItems.map((rel) => (
                            <button
                              key={rel.uid}
                              type="button"
                              onClick={() => openProductStudio(rel)}
                              className="group p-4 rounded-[22px] bg-white border border-black/[0.06] hover:border-black/[0.15] hover:shadow-[0_12px_30px_rgba(0,0,0,0.06)] transition-all text-left flex flex-col gap-3 cursor-pointer"
                            >
                              <div className="h-32 sm:h-36 rounded-2xl bg-[#F5F5F7] flex items-center justify-center p-3">
                                <img
                                  src={rel.variant.colors[0]?.image ?? rel.variant.image}
                                  alt={rel.variant.title}
                                  className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                                  loading="lazy"
                                  decoding="async"
                                />
                              </div>
                              <div>
                                <div className="text-[14px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
                                  {rel.variant.title}
                                </div>
                                <div className="text-[11px] text-[#6E6E73] line-clamp-1 mt-0.5">
                                  {rel.variant.specLine}
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      </section>
                    )}
                  </div>
                );
              })()
            ) : (
              /* ==================== MODO GRADE DO CATÁLOGO (APPLE STOREFRONT) ==================== */
              <div className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-8 sm:pt-12 pb-28">
                {/* Editorial Store Header */}
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 sm:mb-10">
                  <div className="max-w-2xl">
                    <div className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#00A82D] mb-2">
                      Loja Oficial · Curadoria iPlease®
                    </div>
                    <h1 className="text-[32px] sm:text-[46px] font-semibold tracking-[-0.035em] leading-[1.05] text-[#1D1D1F]">
                      Catálogo iPlease.{' '}
                      <span className="text-[#6E6E73] font-medium">
                        Escolha o seu próximo Apple.
                      </span>
                    </h1>
                  </div>
                  <p className="text-[13px] sm:text-[14px] text-[#6E6E73] max-w-sm leading-relaxed">
                    {FLAT_CATALOG_ITEMS.length} configurações oficiais com procedência verificada, garantia Apple nos lacrados, seminovos auditados em 34 pontos e parcelamento em até 18×.
                  </p>
                </div>

                {/* Trilha Visual de Categorias estilo apple.com/store */}
                <div className="overflow-x-auto no-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0 mb-7">
                  <div className="inline-flex items-stretch gap-3 min-w-full sm:grid sm:grid-cols-7">
                    {CATALOG_CATEGORIES.map((cat) => {
                      const isSelected = selectedCategory === cat.key;
                      return (
                        <button
                          key={cat.key}
                          type="button"
                          onClick={() => setSelectedCategory(cat.key)}
                          className={`group shrink-0 w-[104px] sm:w-auto p-3 rounded-[20px] border transition-all flex flex-col items-center justify-between gap-2.5 cursor-pointer ${
                            isSelected
                              ? 'bg-white border-[#1D1D1F] shadow-[0_8px_24px_rgba(0,0,0,0.07)]'
                              : 'bg-white/70 border-black/[0.06] hover:bg-white hover:border-black/[0.14]'
                          }`}
                        >
                          <div className="h-12 w-full flex items-center justify-center">
                            <img
                              src={cat.image}
                              alt={cat.label}
                              className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                              loading="lazy"
                              decoding="async"
                            />
                          </div>
                          <div className="text-center">
                            <div className="text-[12px] font-semibold text-[#1D1D1F] leading-tight">
                              {cat.shortLabel}
                            </div>
                            <div className="text-[10px] text-[#6E6E73] tabular-nums mt-0.5">
                              {cat.count} {cat.count === 1 ? 'item' : 'itens'}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Barra de Filtros: Condição + Busca Mobile + Contador */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-7 pb-5 border-b border-black/[0.06]">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#6E6E73] mr-1 hidden sm:block" />
                    {(
                      [
                        { key: 'todos', label: 'Todos' },
                        { key: 'lacrado', label: 'Lacrados' },
                        { key: 'seminovo', label: 'Seminovos' },
                      ] as const
                    ).map((tab) => {
                      const active = conditionFilter === tab.key;
                      return (
                        <button
                          key={tab.key}
                          type="button"
                          onClick={() => setConditionFilter(tab.key)}
                          className={`h-8 px-3.5 rounded-full text-[12px] font-medium transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#1D1D1F] text-white'
                              : 'bg-black/[0.05] text-[#48484E] hover:bg-black/[0.09]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}

                    <span className="text-[12px] text-[#6E6E73] ml-2 tabular-nums">
                      {filteredItems.length}{' '}
                      {filteredItems.length === 1 ? 'modelo exibido' : 'modelos exibidos'}
                    </span>
                  </div>

                  {/* Busca Mobile inline */}
                  <div className="relative md:hidden w-full">
                    <Search className="w-4 h-4 text-[#86868B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Buscar modelo, cor ou GB..."
                      aria-label="Buscar no catálogo"
                      className="w-full h-10 pl-10 pr-9 rounded-full bg-white border border-black/[0.1] text-[16px] text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:border-[#1D1D1F]"
                    />
                    {query && (
                      <button
                        type="button"
                        onClick={() => setQuery('')}
                        aria-label="Limpar busca"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#86868B]"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Grade de Produtos Apple Store */}
                {filteredItems.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredItems.map((item) => {
                      const colors = item.variant.colors;
                      const colorIdx = Math.min(
                        cardColorByUid[item.uid] ?? 0,
                        Math.max(0, colors.length - 1)
                      );
                      const activeColor = colors[colorIdx] ?? {
                        name: '',
                        hex: '#1D1D1F',
                        image: item.variant.image,
                        aura: 'rgba(29,29,31,0.12)',
                      };
                      const isCompared = compareUids.includes(item.uid);

                      return (
                        <article
                          key={item.uid}
                          className="group rounded-[26px] bg-white border border-black/[0.06] hover:border-black/[0.14] hover:shadow-[0_18px_44px_rgba(0,0,0,0.06)] transition-all duration-300 flex flex-col overflow-hidden"
                        >
                          {/* Palco da Imagem */}
                          <div
                            onClick={() => openProductStudio(item)}
                            className="relative h-56 sm:h-60 bg-[#F5F5F7] flex items-center justify-center p-6 cursor-pointer overflow-hidden"
                          >
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 opacity-70 group-hover:opacity-100 transition-opacity duration-500"
                              style={{
                                background: `radial-gradient(circle at 50% 54%, ${activeColor.aura} 0%, transparent 68%)`,
                              }}
                            />

                            {/* Badge Condição */}
                            <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-full bg-white/85 backdrop-blur-sm border border-black/[0.05] text-[10px] font-medium text-[#48484E]">
                              {item.conditionLabel}
                            </span>

                            {/* Botão Comparar */}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleCompare(item.uid);
                              }}
                              aria-pressed={isCompared}
                              className={`absolute top-3.5 right-3.5 h-7 px-2.5 rounded-full text-[11px] font-medium inline-flex items-center gap-1 transition-all cursor-pointer ${
                                isCompared
                                  ? 'bg-[#0071E3] text-white'
                                  : 'bg-white/85 backdrop-blur-sm border border-black/[0.06] text-[#48484E] hover:text-[#1D1D1F]'
                              }`}
                            >
                              {isCompared ? (
                                <>
                                  <Check className="w-3 h-3 stroke-[2.5]" />
                                  <span>Comparando</span>
                                </>
                              ) : (
                                <>
                                  <Scale className="w-3 h-3" />
                                  <span>Comparar</span>
                                </>
                              )}
                            </button>

                            <AppleColorMorphImage
                              src={activeColor.image}
                              alt={item.variant.title}
                              accentHex={activeColor.hex}
                              preloadUrls={colors.map((c) => c.image)}
                              imgClassName="max-h-[168px] sm:max-h-[180px] group-hover:scale-[1.03] transition-transform duration-500"
                            />
                          </div>

                          {/* Corpo do Card */}
                          <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                            <div>
                              {/* Swatches clicáveis ao vivo */}
                              {colors.length > 0 && (
                                <div className="flex items-center justify-between gap-2 mb-3">
                                  <div className="flex items-center gap-1.5">
                                    {colors.map((c, idx) => {
                                      const active = idx === colorIdx;
                                      return (
                                        <button
                                          key={c.name}
                                          type="button"
                                          title={c.name}
                                          aria-label={`Ver ${item.variant.title} em ${c.name}`}
                                          onClick={() =>
                                            setCardColorByUid((prev) => ({
                                              ...prev,
                                              [item.uid]: idx,
                                            }))
                                          }
                                          className={`w-4 h-4 rounded-full p-[1.5px] transition-transform cursor-pointer ${
                                            active
                                              ? 'ring-1.5 ring-[#1D1D1F] ring-offset-1 scale-110'
                                              : 'hover:scale-110'
                                          }`}
                                        >
                                          <span
                                            className="block w-full h-full rounded-full border border-black/15"
                                            style={{ backgroundColor: c.hex }}
                                          />
                                        </button>
                                      );
                                    })}
                                  </div>
                                  <span className="text-[11px] text-[#6E6E73] truncate">
                                    {activeColor.name}
                                  </span>
                                </div>
                              )}

                              <button
                                type="button"
                                onClick={() => openProductStudio(item)}
                                className="text-left block w-full cursor-pointer"
                              >
                                <h2 className="text-[19px] font-semibold tracking-[-0.025em] text-[#1D1D1F] group-hover:text-[#0071E3] transition-colors">
                                  {item.variant.title}
                                </h2>
                                <p className="text-[12px] text-[#6E6E73] mt-1 line-clamp-2 leading-relaxed">
                                  {item.variant.specLine}
                                </p>
                              </button>

                              {item.variant.options.length > 0 && (
                                <div className="flex flex-wrap gap-1.5 mt-3">
                                  {item.variant.options.slice(0, 4).map((opt) => (
                                    <span
                                      key={opt}
                                      className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#F5F5F7] text-[#48484E]"
                                    >
                                      {opt}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                            <div className="pt-3 border-t border-black/[0.06] flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => openProductStudio(item)}
                                className="h-9 px-4 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white text-[12px] font-medium transition-colors cursor-pointer"
                              >
                                Comprar
                              </button>

                              <button
                                type="button"
                                onClick={() => handleReserveFromCatalog(item.variant.title)}
                                className="inline-flex items-center gap-0.5 text-[12px] font-medium text-[#0071E3] hover:underline cursor-pointer"
                              >
                                <span>Consultar</span>
                                <ChevronRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-20 text-center space-y-4">
                    <div className="text-[20px] font-semibold tracking-[-0.02em]">
                      Nenhum modelo encontrado com esses filtros
                    </div>
                    <p className="text-[14px] text-[#6E6E73]">
                      Limpe os filtros ou consulte diretamente o modelo desejado no nosso WhatsApp.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCategory('Todos');
                          setConditionFilter('todos');
                          setQuery('');
                        }}
                        className="h-10 px-5 rounded-full bg-[#1D1D1F] text-white text-[13px] font-medium cursor-pointer"
                      >
                        Mostrar todos os {FLAT_CATALOG_ITEMS.length} modelos
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReserveFromCatalog(query.trim() || undefined)}
                        className="h-10 px-5 rounded-full border border-black/[0.15] text-[13px] font-medium cursor-pointer"
                      >
                        Consultar no WhatsApp
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Barra Flutuante do Comparador (quando há 1–3 itens selecionados na grade) */}
          <AnimatePresence>
            {!activeProduct && !compareOpen && compareItems.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.28, ease: APPLE_EASE } }}
                exit={{ opacity: 0, y: 24, transition: { duration: 0.2, ease: APPLE_EASE } }}
                className="fixed bottom-5 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-2rem)] max-w-[540px] rounded-full bg-[#1D1D1F]/95 backdrop-blur-xl text-white px-4 py-2.5 shadow-[0_20px_50px_rgba(0,0,0,0.28)] border border-white/10 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="flex -space-x-1.5 shrink-0">
                    {compareItems.map((c) => (
                      <div
                        key={c.uid}
                        className="w-8 h-8 rounded-full bg-white p-1 flex items-center justify-center border border-black/10"
                      >
                        <img
                          src={c.variant.colors[0]?.image ?? c.variant.image}
                          alt={c.variant.title}
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>
                    ))}
                  </div>
                  <span className="text-[12px] sm:text-[13px] font-medium truncate">
                    {compareItems.length === 1
                      ? 'Selecione +1 modelo para comparar'
                      : `${compareItems.length} modelos selecionados`}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setCompareUids([])}
                    className="text-[11px] text-white/65 hover:text-white px-2 py-1 cursor-pointer"
                  >
                    Limpar
                  </button>
                  <button
                    type="button"
                    disabled={compareItems.length < 2}
                    onClick={() => setCompareOpen(true)}
                    className="h-8 px-4 rounded-full bg-[#0071E3] disabled:bg-white/15 disabled:text-white/40 hover:bg-[#0077ED] text-white text-[12px] font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    Comparar agora
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
