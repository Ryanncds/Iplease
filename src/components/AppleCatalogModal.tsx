import { startTransition, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  MessageCircle,
  RefreshCw,
  Scale,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { buildWhatsAppUrl } from '../data/iplease';
import {
  CATALOG_CATEGORIES,
  FLAT_CATALOG_ITEMS,
  normalizeQuery,
  searchCatalogItems,
  type FlatCatalogItem,
} from '../lib/catalogSearch';
import { lockPageScroll, unlockPageScroll } from '../lib/scrollLock';
import { useFocusTrap } from '../hooks/useFocusTrap';
import {
  STORE_CHANGE_EVENT,
  addItemToBag,
  buildSavedId,
  getProductEditorialSlides,
  readBagItems,
  readSavedItems,
  toggleSavedItem,
} from '../lib/storeState';
import { AppleColorMorphImage } from './AppleColorMorphImage';
import { AppleSpotlightPage, hasSpotlightPage } from './AppleSpotlightPage';
import { getDevicePhysicalScale } from '../lib/deviceScale';
import { HolidaySantaHat } from './HolidayAccent';
import type { BagDrawerTab } from './AppleBagDrawer';
import {
  buildModalKey,
  isPageReload,
  patchSessionSnapshot,
  readSessionSnapshot,
  type UrlNavState,
} from '../lib/navigationState';
import {
  PAYMENT_TERMS,
  TRADE_IN_SUGGESTIONS,
  evaluateTradeIn,
  getCapacityPrice,
  getStartingPrice,
  resolveProductStartingPrice,
  type PricingCondition,
} from '../data/pricing';
import {
  formatBRL,
  formatDeltaBRL,
  formatInstallment,
  formatRangeBRL,
} from '../lib/pricingFormat';

interface AppleCatalogModalProps {
  open: boolean;
  initialQuery?: string;
  initialCategory?: string;
  initialConditionFilter?: 'todos' | 'lacrado' | 'seminovo';
  initialProductUid?: string;
  initialColorName?: string;
  initialStorage?: string;
  initialIncludeTradeIn?: boolean;
  initialTradeInDevice?: string;
  initialInvalidNotice?: string;
  initialViewMode?: 'buy' | 'explore';
  initialCompareUids?: string[];
  initialCompareOpen?: boolean;
  initialRestoreScrollTop?: number | null;
  initialNavTick?: number;
  hasUpperOverlayOpen?: boolean;
  onMountedChange?: (mounted: boolean) => void;
  onSyncNavState?: (state: UrlNavState, mode?: 'push' | 'replace') => void;
  onClose: () => void;
  onOpenDrawer: (presetModel?: string) => void;
  onOpenBag: (tab?: BagDrawerTab) => void;
}

type ConditionFilter = 'todos' | 'lacrado' | 'seminovo';

const APPLE_EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];
const NEW_RELEASE_MARKERS = ['18', 'duo', '17', 'iphone air', 'airpods pro 3', 'series 12', 'm4', 'ultra 2'];

function isNewRelease(title: string): boolean {
  const low = title.toLowerCase();
  return NEW_RELEASE_MARKERS.some((marker) => low.includes(marker));
}

function getOptionStepCopy(category: string): {
  stepTitle: string;
  stepSubtitle: string;
  summaryLabel: string;
  missingLabel: string;
  stickyHint: string;
} {
  if (category === 'Apple Watch') {
    return {
      stepTitle: 'Tamanho e conectividade.',
      stepSubtitle: 'Escolha a caixa e conexão ideais.',
      summaryLabel: 'Tamanho',
      missingLabel: 'tamanho',
      stickyHint: 'Escolha o tamanho',
    };
  }
  if (category === 'Mac') {
    return {
      stepTitle: 'Memória e armazenamento.',
      stepSubtitle: 'Escolha RAM unificada e SSD.',
      summaryLabel: 'Configuração',
      missingLabel: 'configuração',
      stickyHint: 'Escolha RAM e SSD',
    };
  }
  if (category === 'AirPods' || category === 'Acessórios') {
    return {
      stepTitle: 'Versão.',
      stepSubtitle: 'Escolha a edição ideal para você.',
      summaryLabel: 'Versão',
      missingLabel: 'versão',
      stickyHint: 'Escolha a versão',
    };
  }
  return {
    stepTitle: 'Armazenamento.',
    stepSubtitle: 'De quanto espaço você precisa?',
    summaryLabel: 'Capacidade',
    missingLabel: 'armazenamento',
    stickyHint: 'Escolha a capacidade',
  };
}

function formatMacOptionReadable(opt: string): string {
  const parts = opt.split('·').map((s) => s.trim());
  if (parts.length === 2) {
    return `${parts[0]} RAM / ${parts[1]} SSD`;
  }
  return opt;
}

function formatOptionsSummaryForCategory(category: string, options: string[]): string {
  if (category === 'Mac') {
    return options.map(formatMacOptionReadable).join(' · ');
  }
  return options.join(' · ');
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

function getBoxAccessory(category: string, title = ''): { title: string; subtitle: string; image: string } {
  const low = title.toLowerCase();
  if (category === 'Mac') {
    return {
      title: 'Cabo USB-C / MagSafe + Adaptador Apple',
      subtitle: 'Recarga rápida e alimentação original de fábrica inclusos na caixa.',
      image: '/editorial/apple-usbc-cable.webp',
    };
  }
  if (category === 'Apple Watch') {
    return {
      title: 'Cabo carregador magnético rápido USB-C',
      subtitle: 'Recarga rápida oficial para Apple Watch + pulseira selecionada.',
      image: '/editorial/apple-usbc-cable.webp',
    };
  }
  if (category === 'AirPods') {
    if (low.includes('max')) {
      return {
        title: 'Smart Case + Cabo USB-C Apple',
        subtitle: 'Proteção oficial em modo de ultrabaixo consumo e recarga rápida USB-C.',
        image: '/editorial/airpods-max-gal-1.webp',
      };
    }
    if (low.includes('airpods 4')) {
      return {
        title: 'Estojo de recarga USB-C oficial Apple',
        subtitle: 'Estojo ultracompacto com emparelhamento instantâneo no ecossistema Apple.',
        image: '/editorial/airpods-4-gal-1.webp',
      };
    }
    return {
      title: 'Estojo de recarga MagSafe USB-C oficial Apple',
      subtitle: 'Emparelhamento instantâneo com alto-falante integrado para Buscar.',
      image: '/editorial/airpods-pro-3-gal-1.webp',
    };
  }
  if (low.includes('pencil')) {
    return {
      title: 'Apple Pencil Pro + documentação oficial Apple',
      subtitle: 'Acoplamento e recarga magnética direta na lateral do iPad compatível.',
      image: '/editorial/apple-pencil-pro-gal-1.webp',
    };
  }
  if (low.includes('airtag')) {
    return {
      title: 'AirTag com bateria CR2032 substituível instalada',
      subtitle: 'Pronto para parear em um toque com o app Buscar no seu iPhone.',
      image: '/editorial/airtag-gal-1.webp',
    };
  }
  if (low.includes('magsafe')) {
    return {
      title: 'Carregador MagSafe com cabo USB-C trançado integrado',
      subtitle: 'Alinhamento magnético oficial Apple para recarga sem fio rápida.',
      image: '/editorial/magsafe-gal-1.webp',
    };
  }
  return {
    title: 'Cabo para recarga com conector USB-C',
    subtitle: 'Design trançado oficial compatível com recarga rápida. Adaptador USB-C disponível à parte.',
    image: '/editorial/apple-usbc-cable.webp',
  };
}

const BUY_FAQ_ITEMS = [
  {
    q: 'Qual a diferença entre Lacrado e Seminovo na iPlease®?',
    a: 'Os aparelhos lacrados vêm na caixa selada de fábrica com 1 ano de garantia mundial Apple ativada no primeiro uso. Os seminovos contam com 6 meses de garantia iPlease® e passam pela auditoria presencial de 30 pontos no nosso laboratório (bateria checada conforme estoque, peças originais, Face ID/Touch ID, câmeras e procedência IMEI).',
  },
  {
    q: 'Como funcionam os preços, Pix e parcelamento em até 18×?',
    a: 'Todos os valores exibidos no site são referências de mercado para apresentação — Pix à vista com condição especial e parcelamento em até 18× em todas as bandeiras (Visa, Mastercard, Elo, Amex e Hipercard). Ao adicionar à sacola, você confirma a cotação do dia e estoque direto no WhatsApp.',
  },
  {
    q: 'Posso usar meu iPhone ou Apple atual como parte do pagamento?',
    a: 'Sim. Na Troca Inteligente iPlease®, você vê uma faixa estimada na hora e o valor final é confirmado após avaliação presencial na loja, podendo parcelar apenas a diferença em até 18× no cartão.',
  },
  {
    q: 'Como funciona a retirada presencial e o envio para o Brasil?',
    a: 'Você pode retirar com agendamento no Golden Office Jundiaí ou em Campo Limpo Paulista (atendimento das 09h às 20h, seg a sáb), ou receber em qualquer estado do Brasil com envio segurado e código de rastreio acompanhado pela equipe.',
  },
];

export function AppleCatalogModal({
  open,
  initialQuery,
  initialCategory,
  initialConditionFilter,
  initialProductUid,
  initialColorName,
  initialStorage,
  initialIncludeTradeIn,
  initialTradeInDevice,
  initialInvalidNotice,
  initialViewMode,
  initialCompareUids,
  initialCompareOpen,
  initialRestoreScrollTop,
  initialNavTick,
  hasUpperOverlayOpen = false,
  onMountedChange,
  onSyncNavState,
  onClose,
  onOpenDrawer,
  onOpenBag,
}: AppleCatalogModalProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory ?? 'Todos');
  const [conditionFilter, setConditionFilter] = useState<ConditionFilter>(initialConditionFilter ?? 'todos');
  const [query, setQuery] = useState<string>(initialQuery ?? '');
  const [activeProductUid, setActiveProductUid] = useState<string | null>(initialProductUid ?? null);
  const [productViewMode, setProductViewMode] = useState<'buy' | 'explore'>(initialViewMode ?? 'buy');
  const [invalidNotice, setInvalidNotice] = useState<string | null>(initialInvalidNotice ?? null);

  // Cor visualizada nos cards da grade
  const [cardColorByUid, setCardColorByUid] = useState<Record<string, number>>({});

  // Estado da página de compra: preserva seleção vinda de Vitrine/Ficha/Catálogo/URL/Sacola/Reload
  const [detailColorIdx, setDetailColorIdx] = useState<number | null>(null);
  const [detailOptionIdx, setDetailOptionIdx] = useState<number | null>(null);
  const [detailCondition, setDetailCondition] = useState<'Lacrado' | 'Seminovo' | null>(null);
  const [includeTradeIn, setIncludeTradeIn] = useState<boolean | null>(null);
  const [tradeInDevice, setTradeInDevice] = useState<string>('');

  // Evita gravar snapshot nulo antes de hidratar reload/preset na montagem
  const hasHydratedBuyConfigRef = useRef<boolean>(false);
  const pendingPresetRef = useRef<{
    productUid?: string;
    colorName?: string;
    storage?: string;
    condition?: 'todos' | 'lacrado' | 'seminovo';
    includeTradeIn?: boolean;
    tradeInDevice?: string;
  } | null>(
    initialProductUid
      ? {
          productUid: initialProductUid,
          colorName: initialColorName,
          storage: initialStorage,
          condition: initialConditionFilter,
          includeTradeIn: initialIncludeTradeIn,
          tradeInDevice: initialTradeInDevice,
        }
      : null
  );
  const modalRootRef = useRef<HTMLDivElement | null>(null);

  useFocusTrap(modalRootRef, open && !hasUpperOverlayOpen);

  // Galeria multi-ângulo no palco sticky (0 = produto na cor, 1+ = fotos editoriais Apple)
  const [galleryIdx, setGalleryIdx] = useState<number>(0);

  // Feedback pós-adição na Sacola ("Finalizar compra" ou "Continuar comprando")
  const [justAddedToBag, setJustAddedToBag] = useState<boolean>(false);

  const [showModelHelp, setShowModelHelp] = useState<boolean>(false);
  const [showStorageHelp, setShowStorageHelp] = useState<boolean>(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [showStickyBuyBar, setShowStickyBuyBar] = useState<boolean>(false);
  const [highlightedStep, setHighlightedStep] = useState<'color' | 'storage' | 'condition' | 'tradein' | null>(null);

  const [visibleGridCount, setVisibleGridCount] = useState<number>(12);

  const prevFamilyRef = useRef<string | null>(null);
  const lastSelectionRef = useRef<{
    colorName: string | null;
    optionName: string | null;
    condition: 'Lacrado' | 'Seminovo' | null;
    tradeIn: boolean | null;
  }>({ colorName: null, optionName: null, condition: null, tradeIn: null });
  const highlightTimerRef = useRef<number | null>(null);

  // Contadores sincronizados de Sacola e Salvos (salvos chaveados por savedId = configuração!)
  const [bagCount, setBagCount] = useState<number>(() =>
    readBagItems().reduce((acc, i) => acc + i.quantity, 0)
  );
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    readSavedItems().map((s) => s.savedId)
  );

  // Comparador lado a lado (até 3 modelos)
  const [compareUids, setCompareUids] = useState<string[]>(initialCompareUids ?? []);
  const [compareOpen, setCompareOpen] = useState<boolean>(Boolean(initialCompareOpen));

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const pendingRestoreScrollTopRef = useRef<number | null>(initialRestoreScrollTop ?? null);
  const skipNextScrollResetRef = useRef<boolean>(false);
  const modalScrollSaveTimerRef = useRef<number | null>(null);
  const restoreBuyOnMountRef = useRef<boolean>(
    Boolean(
      initialProductUid &&
        (initialRestoreScrollTop !== null && initialRestoreScrollTop !== undefined || isPageReload())
    )
  );
  const colorSectionRef = useRef<HTMLElement | null>(null);
  const storageSectionRef = useRef<HTMLElement | null>(null);
  const conditionSectionRef = useRef<HTMLElement | null>(null);
  const tradeInSectionRef = useRef<HTMLElement | null>(null);
  const checkoutSectionRef = useRef<HTMLElement | null>(null);
  const ecoCarouselRef = useRef<HTMLDivElement | null>(null);

  // Sincroniza contadores globais de Sacola e Salvos e reseta "Adicionado à sua Sacola" se sacola esvaziar/remover item
  useEffect(() => {
    const sync = () => {
      const items = readBagItems();
      const total = items.reduce((acc, i) => acc + i.quantity, 0);
      setBagCount(total);
      setSavedIds(readSavedItems().map((s) => s.savedId));
      if (total === 0) {
        setJustAddedToBag(false);
      } else if (activeProductUid) {
        const stillInBag = items.some((entry) => entry.productUid === activeProductUid);
        if (!stillInBag) setJustAddedToBag(false);
      }
    };
    window.addEventListener(STORE_CHANGE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(STORE_CHANGE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, [activeProductUid]);

  // Sincroniza parâmetros iniciais quando o catálogo abre ou muda pelo histórico (popstate)
  useEffect(() => {
    if (!open) return;
    setSelectedCategory(initialCategory ?? 'Todos');
    setQuery(initialQuery ?? '');
    setConditionFilter(initialConditionFilter ?? 'todos');
    if (initialProductUid) {
      pendingPresetRef.current = {
        productUid: initialProductUid,
        colorName: initialColorName,
        storage: initialStorage,
        condition: initialConditionFilter,
        includeTradeIn: initialIncludeTradeIn,
        tradeInDevice: initialTradeInDevice,
      };
    }
    setActiveProductUid(initialProductUid ?? null);
    setProductViewMode(initialViewMode ?? 'buy');
    setInvalidNotice(initialInvalidNotice ?? null);
    if (initialCompareUids) {
      setCompareUids(initialCompareUids);
    }
    setCompareOpen(Boolean(initialCompareOpen));
    setShowStickyBuyBar(false);
    setJustAddedToBag(false);
    pendingRestoreScrollTopRef.current =
      typeof initialRestoreScrollTop === 'number' ? initialRestoreScrollTop : null;
  }, [
    open,
    initialNavTick,
    initialCategory,
    initialQuery,
    initialConditionFilter,
    initialProductUid,
    initialColorName,
    initialStorage,
    initialIncludeTradeIn,
    initialTradeInDevice,
    initialInvalidNotice,
    initialViewMode,
    initialCompareUids,
    initialCompareOpen,
    initialRestoreScrollTop,
  ]);

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  // Notifica o App quando o portal do catálogo está realmente montado na DOM
  useEffect(() => {
    onMountedChange?.(open);
    return () => onMountedChange?.(false);
  }, [open, onMountedChange]);

  // Trava scroll da página de fundo estritamente enquanto `open` estiver true (zero churn)
  useEffect(() => {
    if (!open) return;
    lockPageScroll();
    return () => {
      unlockPageScroll();
    };
  }, [open]);

  // Escape inteligente separado do lockPageScroll
  useEffect(() => {
    if (!open || hasUpperOverlayOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.preventDefault();
      if (compareOpen) {
        setCompareOpen(false);
        onSyncNavState?.(
          {
            view: 'catalog',
            category: selectedCategory,
            query: query.trim() || undefined,
            condition: conditionFilter,
          },
          'replace'
        );
      } else if (activeProductUid && initialProductUid === activeProductUid) {
        onCloseRef.current();
      } else if (activeProductUid) {
        setProductViewMode('buy');
        setActiveProductUid(null);
        onSyncNavState?.(
          {
            view: 'catalog',
            category: selectedCategory,
            query: query.trim() || undefined,
            condition: conditionFilter,
          },
          'replace'
        );
      } else {
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, hasUpperOverlayOpen, compareOpen, activeProductUid, productViewMode, initialProductUid, initialViewMode, onSyncNavState, selectedCategory, query, conditionFilter]);

  // Garante scroll síncrono no topo ANTES do paint e antes do ScrollTrigger (evita Explorar abrir no meio)
  useLayoutEffect(() => {
    if (!open) return;
    const el = scrollContainerRef.current;
    if (!el) return;

    if (skipNextScrollResetRef.current) {
      skipNextScrollResetRef.current = false;
      return;
    }

    if (pendingRestoreScrollTopRef.current !== null) {
      const targetTop = pendingRestoreScrollTopRef.current;
      pendingRestoreScrollTopRef.current = null;
      el.scrollTop = targetTop;
      setShowStickyBuyBar(targetTop > 220);
      return;
    }

    el.scrollTop = 0;
    setShowStickyBuyBar(false);
  }, [open, activeProductUid, productViewMode, compareOpen]);

  const activeProduct: FlatCatalogItem | null = useMemo(() => {
    if (!activeProductUid) return null;
    return FLAT_CATALOG_ITEMS.find((item) => item.uid === activeProductUid) ?? null;
  }, [activeProductUid]);

  const familySiblings = useMemo(() => {
    if (!activeProduct) return [];
    return FLAT_CATALOG_ITEMS.filter((item) => item.familyId === activeProduct.familyId);
  }, [activeProduct]);

  // Inicializa escolhas preservando seleções de entrada (Vitrine/Ficha/Catálogo/URL/Sacola/Reload) e limpando troca ao trocar produto
  useEffect(() => {
    if (!activeProduct) {
      prevFamilyRef.current = null;
      hasHydratedBuyConfigRef.current = false;
      setShowStickyBuyBar(false);
      setHighlightedStep(null);
      return;
    }

    const sameFamily = prevFamilyRef.current === activeProduct.familyId;
    prevFamilyRef.current = activeProduct.familyId;

    const colors = activeProduct.variant.colors;
    const options = activeProduct.variant.options;
    const hasBoth = activeProduct.supportsLacrado && activeProduct.supportsSeminovo;
    const singleCond: 'Lacrado' | 'Seminovo' = activeProduct.supportsLacrado ? 'Lacrado' : 'Seminovo';

    const preset =
      pendingPresetRef.current && pendingPresetRef.current.productUid === activeProduct.uid
        ? pendingPresetRef.current
        : null;
    if (preset) pendingPresetRef.current = null;
    const hasExplicitPreset = Boolean(
      preset &&
        (preset.colorName ||
          preset.storage ||
          (preset.condition && preset.condition !== 'todos') ||
          preset.includeTradeIn !== undefined)
    );

    const findColorIdxByName = (name?: string | null): number => {
      if (!name) return -1;
      const target = normalizeQuery(name);
      return colors.findIndex((c) => normalizeQuery(c.name) === target);
    };
    const findOptionIdxByName = (opt?: string | null): number => {
      if (!opt) return -1;
      const target = normalizeQuery(opt);
      return options.findIndex((o) => normalizeQuery(o) === target);
    };

    // 1. Reload na mesma página de compra: restaura de forma idempotente (imune a StrictMode double-effect)
    const savedBuy = readSessionSnapshot().buyConfig;
    if (
      restoreBuyOnMountRef.current &&
      savedBuy &&
      savedBuy.productUid === activeProduct.uid &&
      !hasExplicitPreset
    ) {
      const validColor =
        typeof savedBuy.colorIdx === 'number' && savedBuy.colorIdx >= 0 && savedBuy.colorIdx < colors.length
          ? savedBuy.colorIdx
          : colors.length === 1
          ? 0
          : null;
      const validOpt =
        typeof savedBuy.optionIdx === 'number' && savedBuy.optionIdx >= 0 && savedBuy.optionIdx < options.length
          ? savedBuy.optionIdx
          : options.length <= 1
          ? 0
          : null;
      const restoredCond: 'Lacrado' | 'Seminovo' | null = hasBoth
        ? savedBuy.condition === 'Lacrado' || savedBuy.condition === 'Seminovo'
          ? savedBuy.condition
          : null
        : singleCond;
      const restoredTradeIn =
        typeof savedBuy.tradeIn === 'boolean' || savedBuy.tradeIn === null ? savedBuy.tradeIn : null;

      setDetailColorIdx(validColor);
      setDetailOptionIdx(validOpt);
      setDetailCondition(restoredCond);
      setIncludeTradeIn(restoredTradeIn);
      setTradeInDevice('');
      setGalleryIdx(typeof savedBuy.galleryIdx === 'number' && savedBuy.galleryIdx >= 0 ? savedBuy.galleryIdx : 0);
      lastSelectionRef.current = {
        colorName: validColor !== null ? colors[validColor]?.name ?? null : null,
        optionName: validOpt !== null ? options[validOpt] ?? null : null,
        condition: restoredCond,
        tradeIn: restoredTradeIn,
      };
      // Só libera persistência no próximo tick após o commit com o estado restaurado
      window.setTimeout(() => {
        restoreBuyOnMountRef.current = false;
        hasHydratedBuyConfigRef.current = true;
      }, 0);
      return;
    }
    restoreBuyOnMountRef.current = false;

    if (preset && (preset.colorName || preset.storage || preset.condition || preset.includeTradeIn !== undefined)) {
      const presetColorIdx = findColorIdxByName(preset.colorName);
      const presetOptIdx = findOptionIdxByName(preset.storage);
      const initColor = presetColorIdx >= 0 ? presetColorIdx : colors.length === 1 ? 0 : null;
      const initOption = presetOptIdx >= 0 ? presetOptIdx : options.length <= 1 ? 0 : null;
      const initCondition: 'Lacrado' | 'Seminovo' | null = !hasBoth
        ? singleCond
        : preset.condition === 'seminovo'
        ? 'Seminovo'
        : preset.condition === 'lacrado'
        ? 'Lacrado'
        : null;
      const initTradeIn = typeof preset.includeTradeIn === 'boolean' ? preset.includeTradeIn : null;

      setDetailColorIdx(initColor);
      setDetailOptionIdx(initOption);
      setDetailCondition(initCondition);
      setIncludeTradeIn(initTradeIn);
      setTradeInDevice(initTradeIn && preset.tradeInDevice ? preset.tradeInDevice : '');
      setShowModelHelp(false);
      setShowStorageHelp(false);

      lastSelectionRef.current = {
        colorName: initColor !== null ? colors[initColor]?.name ?? null : null,
        optionName: initOption !== null ? options[initOption] ?? null : null,
        condition: initCondition,
        tradeIn: initTradeIn,
      };
    } else if (sameFamily) {
      const matchedColorIdx =
        colors.length === 1
          ? 0
          : lastSelectionRef.current.colorName
          ? findColorIdxByName(lastSelectionRef.current.colorName)
          : -1;
      const matchedOptionIdx =
        options.length <= 1
          ? 0
          : lastSelectionRef.current.optionName
          ? findOptionIdxByName(lastSelectionRef.current.optionName)
          : -1;

      setDetailColorIdx(matchedColorIdx >= 0 ? matchedColorIdx : null);
      setDetailOptionIdx(matchedOptionIdx >= 0 ? matchedOptionIdx : null);
      setDetailCondition(hasBoth ? lastSelectionRef.current.condition : singleCond);
      setIncludeTradeIn(lastSelectionRef.current.tradeIn);
    } else {
      const initColor = colors.length === 1 ? 0 : null;
      const initOption = options.length <= 1 ? 0 : null;
      const initCondition: 'Lacrado' | 'Seminovo' | null = !hasBoth
        ? singleCond
        : conditionFilter === 'seminovo'
        ? 'Seminovo'
        : conditionFilter === 'lacrado'
        ? 'Lacrado'
        : null;

      setDetailColorIdx(initColor);
      setDetailOptionIdx(initOption);
      setDetailCondition(initCondition);
      setIncludeTradeIn(null);
      setTradeInDevice('');
      setShowModelHelp(false);
      setShowStorageHelp(false);

      lastSelectionRef.current = {
        colorName: initColor !== null ? colors[initColor]?.name ?? null : null,
        optionName: initOption !== null ? options[initOption] ?? null : null,
        condition: initCondition,
        tradeIn: null,
      };
    }

    window.setTimeout(() => {
      hasHydratedBuyConfigRef.current = true;
    }, 0);
    setGalleryIdx(0);
    setJustAddedToBag(false);
    setHighlightedStep(null);
  }, [activeProduct, initialNavTick]);

  useEffect(() => {
    if (!open || !activeProduct || productViewMode !== 'buy' || !hasHydratedBuyConfigRef.current) return;
    patchSessionSnapshot({
      buyConfig: {
        productUid: activeProduct.uid,
        colorIdx: detailColorIdx,
        optionIdx: detailOptionIdx,
        condition: detailCondition,
        tradeIn: includeTradeIn,
        galleryIdx,
      },
    });
  }, [open, activeProduct, productViewMode, detailColorIdx, detailOptionIdx, detailCondition, includeTradeIn, galleryIdx]);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) window.clearTimeout(highlightTimerRef.current);
      if (modalScrollSaveTimerRef.current) window.clearTimeout(modalScrollSaveTimerRef.current);
    };
  }, []);

  const scrollToStep = (step: 'color' | 'storage' | 'condition' | 'tradein') => {
    const refMap = {
      color: colorSectionRef,
      storage: storageSectionRef,
      condition: conditionSectionRef,
      tradein: tradeInSectionRef,
    };
    refMap[step].current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setHighlightedStep(step);
    if (highlightTimerRef.current) window.clearTimeout(highlightTimerRef.current);
    highlightTimerRef.current = window.setTimeout(() => setHighlightedStep(null), 1600);
  };

  const activeReadiness = useMemo(() => {
    if (!activeProduct) return null;
    const colors = activeProduct.variant.colors;
    const options = activeProduct.variant.options;
    const previewColorIdx = detailColorIdx ?? 0;
    const previewColor = colors[previewColorIdx] ?? {
      name: 'Padrão',
      hex: '#1D1D1F',
      image: activeProduct.variant.image,
      aura: 'rgba(29, 29, 31, 0.14)',
    };
    const chosenColor = detailColorIdx !== null ? colors[detailColorIdx] : null;
    const chosenOption = detailOptionIdx !== null ? options[detailOptionIdx] : null;
    const supportsBothConditions = activeProduct.supportsLacrado && activeProduct.supportsSeminovo;
    const resolvedCondition: 'Lacrado' | 'Seminovo' | null = supportsBothConditions
      ? detailCondition
      : activeProduct.supportsLacrado
      ? 'Lacrado'
      : 'Seminovo';
    const optionCopy = getOptionStepCopy(activeProduct.category);

    const missingSteps: Array<{ key: 'color' | 'storage' | 'condition' | 'tradein'; label: string }> = [];
    if (colors.length > 0 && detailColorIdx === null) {
      missingSteps.push({ key: 'color', label: 'cor' });
    }
    if (options.length > 0 && detailOptionIdx === null) {
      missingSteps.push({ key: 'storage', label: optionCopy.missingLabel });
    }
    if (supportsBothConditions && detailCondition === null) {
      missingSteps.push({ key: 'condition', label: 'modalidade' });
    }
    if (includeTradeIn === null) {
      missingSteps.push({ key: 'tradein', label: 'troca' });
    }

    const totalRequiredCount =
      (colors.length > 0 ? 1 : 0) +
      (options.length > 0 ? 1 : 0) +
      (supportsBothConditions ? 1 : 0) +
      1;
    const completedCount = totalRequiredCount - missingSteps.length;

    return {
      colors,
      previewColor,
      chosenColor,
      chosenOption,
      supportsBothConditions,
      resolvedCondition,
      missingSteps,
      totalRequiredCount,
      completedCount,
      isReadyToBuy: missingSteps.length === 0,
    };
  }, [activeProduct, detailColorIdx, detailOptionIdx, detailCondition, includeTradeIn]);

  const handleAddToBagForActive = () => {
    if (!activeProduct || !activeReadiness) return;
    if (!activeReadiness.isReadyToBuy) {
      const firstMissing = activeReadiness.missingSteps[0];
      if (firstMissing) scrollToStep(firstMissing.key);
      return;
    }
    addItemToBag({
      productUid: activeProduct.uid,
      title: activeProduct.variant.title,
      category: activeProduct.category,
      colorName: activeReadiness.chosenColor?.name ?? activeReadiness.previewColor.name,
      colorHex: activeReadiness.chosenColor?.hex ?? activeReadiness.previewColor.hex,
      image: activeReadiness.chosenColor?.image ?? activeReadiness.previewColor.image,
      storage: activeReadiness.chosenOption ?? '',
      condition: activeReadiness.resolvedCondition ?? (activeProduct.supportsLacrado ? 'Lacrado' : 'Seminovo'),
      includeTradeIn: Boolean(includeTradeIn),
      tradeInDevice: includeTradeIn && tradeInDevice.trim() ? tradeInDevice.trim() : undefined,
    });
    setJustAddedToBag(true);
  };

  const currentModalKey = useMemo(() => {
    if (compareOpen) return buildModalKey({ view: 'compare', compareUids });
    if (activeProduct) {
      return buildModalKey({
        view: productViewMode === 'explore' ? 'explore' : 'buy',
        productUid: activeProduct.uid,
      });
    }
    return buildModalKey({ view: 'catalog', category: selectedCategory });
  }, [compareOpen, compareUids, activeProduct, productViewMode, selectedCategory]);

  // Persiste scroll interno do modal no sessionStorage + hysteresis da Sticky Bar
  const handleContainerScroll = () => {
    const el = scrollContainerRef.current;
    if (el && open) {
      if (modalScrollSaveTimerRef.current) window.clearTimeout(modalScrollSaveTimerRef.current);
      const topNow = Math.round(el.scrollTop);
      modalScrollSaveTimerRef.current = window.setTimeout(() => {
        patchSessionSnapshot({ modalKey: currentModalKey, modalScrollTop: topNow });
      }, 140);
    }

    if (!el || !activeProduct || compareOpen || productViewMode === 'explore') {
      if (showStickyBuyBar) setShowStickyBuyBar(false);
      return;
    }
    if (!showStickyBuyBar && el.scrollTop > 220) {
      setShowStickyBuyBar(true);
    } else if (showStickyBuyBar && el.scrollTop < 160) {
      setShowStickyBuyBar(false);
    }
  };

  const filteredItems = useMemo(() => {
    return searchCatalogItems(query, {
      category: selectedCategory,
      condition: conditionFilter,
    });
  }, [query, selectedCategory, conditionFilter]);

  // Renderiza primeiros 12 cards imediatamente ao abrir/filtrar e expande o restante após o primeiro paint (zero freeze)
  useEffect(() => {
    if (!open || activeProductUid || compareOpen) return;
    if (filteredItems.length <= 12) {
      setVisibleGridCount(filteredItems.length);
      return;
    }
    setVisibleGridCount(12);
    let cancelled = false;
    const rafId = window.requestAnimationFrame(() => {
      if (cancelled) return;
      startTransition(() => {
        setVisibleGridCount(filteredItems.length);
      });
    });
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [open, activeProductUid, compareOpen, filteredItems.length]);

  useEffect(() => {
    if (!open || activeProductUid || compareOpen) return;
    onSyncNavState?.(
      {
        view: 'catalog',
        category: selectedCategory,
        query: query.trim() || undefined,
        condition: conditionFilter,
      },
      'replace'
    );
  }, [open, activeProductUid, compareOpen, selectedCategory, conditionFilter, query, onSyncNavState]);

  const compareItems = useMemo(() => {
    return compareUids
      .map((uid) => FLAT_CATALOG_ITEMS.find((item) => item.uid === uid))
      .filter((item): item is FlatCatalogItem => Boolean(item));
  }, [compareUids]);

  // 8 opções diversificadas do ecossistema para o carrossel horizontal (sem repetir o mesmo modelo)
  const ecosystemCarouselItems = useMemo(() => {
    if (!activeProduct) return [];
    const seenFamily = new Set<string>([activeProduct.familyId]);
    const picked: FlatCatalogItem[] = [];

    // Prioriza outras categorias para variedade real (Mac, iPad, Watch, AirPods, Acessórios)
    for (const item of FLAT_CATALOG_ITEMS) {
      if (item.category !== activeProduct.category && !seenFamily.has(item.familyId)) {
        picked.push(item);
        seenFamily.add(item.familyId);
        if (picked.length >= 6) break;
      }
    }
    // Completa com modelos diferentes até 8 itens
    for (const item of FLAT_CATALOG_ITEMS) {
      if (!seenFamily.has(item.familyId) && item.uid !== activeProduct.uid) {
        picked.push(item);
        seenFamily.add(item.familyId);
        if (picked.length >= 8) break;
      }
    }
    return picked;
  }, [activeProduct]);

  const toggleCompare = (uid: string) => {
    setCompareUids((prev) => {
      if (prev.includes(uid)) return prev.filter((id) => id !== uid);
      if (prev.length >= 3) return [...prev.slice(1), uid];
      return [...prev, uid];
    });
  };

  const openProductStudio = (
    item: FlatCatalogItem,
    scrollTop = true,
    opts?: { colorName?: string; storage?: string; condition?: 'todos' | 'lacrado' | 'seminovo' }
  ) => {
    skipNextScrollResetRef.current = !scrollTop;
    setCompareOpen(false);
    setProductViewMode('buy');
    const selectedGridColorIdx = cardColorByUid[item.uid];
    const resolvedColorName =
      opts?.colorName ??
      (typeof selectedGridColorIdx === 'number'
        ? item.variant.colors[selectedGridColorIdx]?.name
        : undefined);
    const resolvedCond =
      opts?.condition ??
      (conditionFilter === 'lacrado' || conditionFilter === 'seminovo' ? conditionFilter : undefined);
    if (resolvedColorName || opts?.storage || resolvedCond) {
      pendingPresetRef.current = {
        productUid: item.uid,
        colorName: resolvedColorName,
        storage: opts?.storage,
        condition: resolvedCond,
      };
    }
    setActiveProductUid(item.uid);
    onSyncNavState?.(
      {
        view: 'buy',
        productUid: item.uid,
        colorName: resolvedColorName,
        storage: opts?.storage,
        condition: resolvedCond,
        category: selectedCategory,
        query: query.trim() || undefined,
      },
      scrollTop ? 'push' : 'replace'
    );
  };

  const openProductSpotlight = (item: FlatCatalogItem) => {
    skipNextScrollResetRef.current = false;
    setCompareOpen(false);
    setProductViewMode('explore');
    setActiveProductUid(item.uid);
    onSyncNavState?.(
      {
        view: 'explore',
        productUid: item.uid,
        category: selectedCategory,
      },
      'push'
    );
  };

  const backToCatalogList = (mode: 'push' | 'replace' = 'push') => {
    skipNextScrollResetRef.current = false;
    setCompareOpen(false);
    setProductViewMode('buy');
    setActiveProductUid(null);
    onSyncNavState?.(
      {
        view: 'catalog',
        category: selectedCategory,
        query: query.trim() || undefined,
        condition: conditionFilter,
      },
      mode
    );
  };

  const scrollEcoCarousel = (dir: -1 | 1) => {
    const el = ecoCarouselRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  const isExploreSurface = Boolean(activeProduct && productViewMode === 'explore' && !compareOpen);

  const modalContent = open ? (
        <div
          ref={modalRootRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label="Catálogo Oficial iPlease"
          className={`fixed inset-0 z-[900] isolate overflow-hidden flex flex-col outline-none ${
            isExploreSurface ? 'bg-[#000000] text-[#F5F5F7]' : 'bg-[#FBFBFD] text-[#1D1D1F]'
          }`}
        >
          <div className="flex-1 min-h-0 flex flex-col relative">
          {/* Sticky Top Bar Apple Store (oculta no modo Explorar escuro, que possui sua própria sub-barra sticky estilo Apple) */}
          {!(activeProduct && productViewMode === 'explore' && !compareOpen) && (
          <header
            className="shrink-0 h-14 sm:h-12 px-3.5 sm:px-6 border-b border-black/[0.07] flex items-center justify-between gap-2 sm:gap-3 z-30 bg-[rgba(251,251,253,0.97)] md:bg-[rgba(251,251,253,0.92)] md:backdrop-blur-[20px] md:backdrop-saturate-[1.8]"
          >
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              {activeProduct || compareOpen ? (
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => backToCatalogList('push')}
                    className="h-8 px-2.5 -ml-1 rounded-full hover:bg-black/[0.05] inline-flex items-center gap-1 text-[13px] font-medium text-[#0071E3] shrink-0 transition-colors cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4 stroke-[2]" />
                    <span>Catálogo</span>
                  </button>
                  <span className="hidden md:inline text-black/15 select-none">|</span>
                  <span
                    aria-label="iPlease"
                    className="hidden md:flex items-baseline text-[15px] tracking-[-0.035em] text-[#1D1D1F] whitespace-nowrap shrink-0 select-none"
                  >
                    <span aria-hidden="true" className="font-light text-[#00A82D]">i</span>
                    <span aria-hidden="true" className="font-semibold">Please</span>
                    <sup aria-hidden="true" className="text-[0.52em] opacity-45 ml-0.5 font-normal">®</sup>
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-2 sm:gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={onClose}
                    className="h-8 px-2.5 -ml-1 rounded-full hover:bg-black/[0.05] inline-flex items-center gap-1 text-[13px] font-medium text-[#0071E3] shrink-0 transition-colors cursor-pointer"
                    aria-label="Voltar para a página inicial"
                  >
                    <ChevronLeft className="w-4 h-4 stroke-[2.2]" />
                    <span>Início</span>
                  </button>
                  <span className="hidden sm:inline text-black/15 select-none">|</span>
                  <button
                    type="button"
                    onClick={onClose}
                    className="hidden sm:flex items-baseline text-[16px] tracking-[-0.035em] text-[#1D1D1F] whitespace-nowrap shrink-0 select-none cursor-pointer"
                    aria-label="iPlease — Voltar para a página inicial"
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
                  </button>
                </div>
              )}

              <span className="hidden md:inline text-black/20 select-none">/</span>

              <span className="hidden md:inline text-[13px] font-medium text-[#6E6E73] truncate">
                {compareOpen
                  ? `Comparador (${compareItems.length})`
                  : activeProduct
                  ? `Configurar ${activeProduct.variant.title}`
                  : 'Catálogo'}
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {!activeProduct && !compareOpen && (
                <div className="hidden md:flex items-center relative w-[240px] lg:w-[270px] mr-1">
                  <Search className="w-3.5 h-3.5 text-[#86868B] absolute left-3 pointer-events-none" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={`Buscar em ${FLAT_CATALOG_ITEMS.length} modelos...`}
                    aria-label="Filtrar catálogo"
                    className="w-full h-8 pl-8 pr-7 rounded-full bg-black/[0.045] hover:bg-black/[0.065] focus:bg-white border border-transparent focus:border-black/[0.14] text-[16px] lg:text-[12.5px] text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none transition-colors"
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

              {/* Botão Salvos (destino real do "Salvar para depois") */}
              <button
                type="button"
                onClick={() => onOpenBag('saved')}
                aria-label="Ver itens salvos"
                className="relative h-9 px-2.5 sm:px-3 rounded-full hover:bg-black/[0.05] text-[#1D1D1F] inline-flex items-center gap-1.5 text-[12px] font-medium transition-colors cursor-pointer"
              >
                <Bookmark className="w-4 h-4 stroke-[1.7]" />
                <span className="hidden sm:inline">Salvos</span>
                {savedIds.length > 0 && (
                  <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#1D1D1F] text-white text-[10px] font-semibold inline-flex items-center justify-center tabular-nums">
                    {savedIds.length}
                  </span>
                )}
              </button>

              {/* Botão Sacola / Carrinho */}
              <button
                type="button"
                onClick={() => onOpenBag('bag')}
                aria-label="Abrir sacola"
                className="relative h-9 px-2.5 sm:px-3 rounded-full hover:bg-black/[0.05] text-[#1D1D1F] inline-flex items-center gap-1.5 text-[12px] font-medium transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 stroke-[1.7]" />
                <span className="hidden sm:inline">Sacola</span>
                {bagCount > 0 && (
                  <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#0071E3] text-white text-[10px] font-semibold inline-flex items-center justify-center tabular-nums">
                    {bagCount}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={onClose}
                aria-label="Sair do catálogo e voltar ao site"
                className="h-9 px-3 rounded-full bg-[#1D1D1F]/[0.07] hover:bg-[#1D1D1F]/[0.13] text-[#1D1D1F] inline-flex items-center gap-1.5 text-[12px] font-medium transition-colors cursor-pointer"
              >
                <span className="hidden sm:inline">Fechar</span>
                <X className="w-4 h-4 stroke-[2.2]" />
              </button>
            </div>
          </header>
          )}

          {/* Sticky Mini Summary Bar POSICIONADA EM ABSOLUTE (ZERO PULO DE SCROLL!) */}
          <AnimatePresence>
            {activeProduct && activeReadiness && !compareOpen && productViewMode === 'buy' && showStickyBuyBar && (() => {
              const { chosenColor, chosenOption, missingSteps, isReadyToBuy } = activeReadiness;
              const missingCount = missingSteps.length;

              const handleStickyAction = () => {
                if (justAddedToBag) {
                  onOpenBag('bag');
                  return;
                }
                if (!isReadyToBuy) {
                  const first = missingSteps[0];
                  if (first) scrollToStep(first.key);
                  return;
                }
                handleAddToBagForActive();
                checkoutSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
              };

              const stickyCond: PricingCondition =
                activeReadiness.resolvedCondition?.toLowerCase().includes('seminovo')
                  ? 'seminovo'
                  : activeProduct.supportsLacrado
                  ? 'lacrado'
                  : 'seminovo';
              const stickyPrice = chosenOption
                ? getCapacityPrice(activeProduct.variant.title, chosenOption, stickyCond)
                : resolveProductStartingPrice(activeProduct.variant.title, stickyCond, true)?.price ?? null;
              const stickyOptCopy = getOptionStepCopy(activeProduct.category);

              return (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0, transition: { duration: 0.2, ease: APPLE_EASE } }}
                  exit={{ opacity: 0, y: -10, transition: { duration: 0.16, ease: APPLE_EASE } }}
                  className="absolute top-14 sm:top-12 inset-x-0 px-4 sm:px-6 py-2.5 border-b border-black/[0.08] z-20 shadow-[0_6px_20px_rgba(0,0,0,0.04)] bg-[rgba(251,251,253,0.98)] md:bg-[rgba(251,251,253,0.94)] md:backdrop-blur-[20px] md:backdrop-saturate-[1.8]"
                >
                  <div className="max-w-[1160px] mx-auto flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[14px] sm:text-[15px] font-semibold tracking-[-0.02em] text-[#1D1D1F] truncate">
                        {activeProduct.variant.title}
                        {stickyPrice?.precoPix ? (
                          <span className="ml-2 text-[12.5px] font-semibold text-[#1D1D1F] tabular-nums">
                            · {formatBRL(stickyPrice.precoPix)} Pix
                          </span>
                        ) : null}
                      </div>
                      <div className="text-[11px] sm:text-[12px] text-[#6E6E73] truncate">
                        {[
                          chosenColor?.name ?? 'Escolha a cor',
                          chosenOption ?? (activeProduct.variant.options.length > 0 ? stickyOptCopy.stickyHint : null),
                          includeTradeIn === true ? 'Com Troca' : includeTradeIn === false ? 'Sem troca' : null,
                          stickyPrice?.precoCartao ? formatInstallment(stickyPrice.precoCartao, PAYMENT_TERMS.maxInstallments) : null,
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={handleStickyAction}
                      className={`h-8 px-4 rounded-[8px] text-[12px] font-medium shrink-0 transition-all cursor-pointer ${
                        justAddedToBag
                          ? 'bg-[#00A82D] hover:bg-[#009427] text-white'
                          : isReadyToBuy
                          ? 'bg-[#0071E3] hover:bg-[#0077ED] text-white'
                          : 'bg-[#1D1D1F]/[0.08] hover:bg-[#1D1D1F]/[0.14] text-[#1D1D1F]'
                      }`}
                    >
                      {justAddedToBag
                        ? 'Ver Sacola'
                        : isReadyToBuy
                        ? 'Adicionar à Sacola'
                        : `Faltam ${missingCount} ${missingCount === 1 ? 'escolha' : 'escolhas'}`}
                    </button>
                  </div>
                </motion.div>
              );
            })()}
          </AnimatePresence>

          {/* Área principal com scroll independente (sem scroll-smooth para zerar instantaneamente ao trocar de tela) */}
          <div
            ref={scrollContainerRef}
            onScroll={handleContainerScroll}
            className="flex-1 overflow-y-auto overscroll-contain"
          >
            {compareOpen ? (
              /* ==================== MODO COMPARADOR LADO A LADO ==================== */
              <div className="max-w-[1120px] mx-auto px-5 sm:px-8 py-8 sm:py-12 pb-24">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                  <h2 className="text-[28px] sm:text-[38px] font-semibold tracking-[-0.03em] leading-[1.08]">
                    Compare lado a lado.
                  </h2>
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
                    const itemCond: PricingCondition =
                      item.condition === 'seminovo' ? 'seminovo' : 'lacrado';
                    const startPrice = resolveProductStartingPrice(item.variant.title, itemCond)?.price ?? null;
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
                              className="relative before:content-[''] before:absolute before:-inset-2 text-[#86868B] hover:text-[#1D1D1F] cursor-pointer"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>

                          <div className="h-44 rounded-2xl bg-[#F5F5F7] flex items-center justify-center p-4 mb-5">
                            <img
                              src={thumb}
                              alt={item.variant.title}
                              loading="lazy"
                              decoding="async"
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>

                          <div className="text-[11px] text-[#6E6E73] font-medium">{item.category}</div>
                          <h3 className="text-[20px] font-semibold tracking-[-0.025em] mt-0.5">
                            {item.variant.title}
                          </h3>
                          <div className="mt-2 text-[13px] text-[#1D1D1F]">
                            {startPrice?.precoPix ? (
                              <>
                                A partir de{' '}
                                <strong className="font-semibold tabular-nums">
                                  {formatBRL(startPrice.precoPix)}
                                </strong>{' '}
                                <span className="text-[#6E6E73]">no Pix</span>
                                {startPrice.precoCartao && (
                                  <div className="text-[11.5px] text-[#6E6E73] tabular-nums">
                                    ou {formatInstallment(startPrice.precoCartao, PAYMENT_TERMS.maxInstallments)}
                                  </div>
                                )}
                              </>
                            ) : (
                              <span className="text-[#0066CC] font-medium">Confirmar via WhatsApp</span>
                            )}
                          </div>

                          <div className="mt-4 pt-4 border-t border-black/[0.06] space-y-3 text-[13px]">
                            <div>
                              <div className="text-[11px] text-[#6E6E73] mb-0.5">Especificações</div>
                              <div className="font-medium text-[#1D1D1F]">{item.variant.specLine}</div>
                            </div>
                            <div>
                              <div className="text-[11px] text-[#6E6E73] mb-0.5">
                                {item.category === 'Mac'
                                  ? 'Memória / Armazenamento'
                                  : item.category === 'Apple Watch'
                                  ? 'Tamanhos / Conectividade'
                                  : 'Capacidades / Versões'}
                              </div>
                              <div className="font-medium text-[#1D1D1F]">
                                {formatOptionsSummaryForCategory(item.category, item.variant.options)}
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

                        <button
                          type="button"
                          onClick={() => openProductStudio(item)}
                          className="w-full h-10 rounded-[10px] bg-[#1D1D1F] hover:bg-[#323236] text-white text-[13px] font-medium transition-colors cursor-pointer"
                        >
                          Configurar e cotar
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : activeProduct && productViewMode === 'explore' ? (
              /* ==================== PÁGINA EXPLORAR CINEMATOGRÁFICA (SOMENTE DESTAQUES APPLE) ==================== */
              <AppleSpotlightPage
                item={activeProduct}
                scrollContainerRef={scrollContainerRef}
                hasPendingRestoreScroll={initialRestoreScrollTop !== null && initialRestoreScrollTop !== undefined}
                onBackToCatalog={() => backToCatalogList('push')}
                onSwitchToBuy={(preferredColorIdx) => {
                  skipNextScrollResetRef.current = false;
                  setProductViewMode('buy');
                  if (typeof preferredColorIdx === 'number' && activeProduct.variant.colors[preferredColorIdx]) {
                    setDetailColorIdx(preferredColorIdx);
                    lastSelectionRef.current.colorName = activeProduct.variant.colors[preferredColorIdx].name;
                  }
                  onSyncNavState?.(
                    {
                      view: 'buy',
                      productUid: activeProduct.uid,
                      category: selectedCategory,
                      query: query.trim() || undefined,
                    },
                    'push'
                  );
                }}
                onCloseModal={onClose}
              />
            ) : activeProduct && activeReadiness ? (
              /* ==================== PÁGINA DE COMPRA NÍVEL APPLE ==================== */
              (() => {
                const {
                  colors,
                  previewColor,
                  chosenColor,
                  chosenOption,
                  supportsBothConditions,
                  resolvedCondition,
                  totalRequiredCount,
                  completedCount,
                  isReadyToBuy,
                } = activeReadiness;
                const optionCopy = getOptionStepCopy(activeProduct.category);
                const currentSavedId = buildSavedId({
                  productUid: activeProduct.uid,
                  colorName: chosenColor?.name ?? previewColor.name,
                  storage: chosenOption ?? undefined,
                  condition: resolvedCondition ?? undefined,
                });
                const isSaved = savedIds.includes(currentSavedId);

                const activePricingCond: PricingCondition =
                  resolvedCondition?.toLowerCase().includes('seminovo')
                    ? 'seminovo'
                    : activeProduct.supportsLacrado
                    ? 'lacrado'
                    : 'seminovo';
                const resolvedStart = resolveProductStartingPrice(activeProduct.variant.title, activePricingCond, true);
                const startPriceForCond = resolvedStart?.price ?? null;
                const effectiveCondForPrice = activePricingCond;
                const selectedCapPrice = chosenOption
                  ? getCapacityPrice(activeProduct.variant.title, chosenOption, effectiveCondForPrice)
                  : null;
                const displayPrice = chosenOption ? selectedCapPrice : startPriceForCond;
                const baseCapPrice = getCapacityPrice(
                  activeProduct.variant.title,
                  activeProduct.variant.options[0] ?? '',
                  effectiveCondForPrice
                );
                const tradeInEval = evaluateTradeIn({
                  targetModel: activeProduct.variant.title,
                  targetCondition: effectiveCondForPrice,
                  targetPix: displayPrice?.precoPix ?? null,
                  targetCartao: displayPrice?.precoCartao ?? null,
                  rawTradeInDevice: includeTradeIn ? tradeInDevice : '',
                });

                // Galeria diversificada com fotos oficiais Apple (recorte + fotos editoriais reais!)
                const editorialSlides = getProductEditorialSlides(
                  activeProduct.variant.title,
                  activeProduct.category
                );
                const totalSlides = 1 + editorialSlides.length;
                const safeSlideIdx = galleryIdx % totalSlides;
                const activeEditorial = safeSlideIdx > 0 ? editorialSlides[safeSlideIdx - 1] : null;
                const boxAccessory = getBoxAccessory(activeProduct.category, activeProduct.variant.title);

                const handleSaveForLater = () => {
                  toggleSavedItem({
                    productUid: activeProduct.uid,
                    title: activeProduct.variant.title,
                    category: activeProduct.category,
                    specLine: activeProduct.variant.specLine,
                    image: previewColor.image,
                    colorName: chosenColor?.name ?? previewColor.name,
                    storage: chosenOption ?? undefined,
                    condition: resolvedCondition ?? undefined,
                  });
                };

                return (
                  <div className="max-w-[1160px] mx-auto px-5 sm:px-8 pt-6 sm:pt-10 pb-24">
                    {/* Cabeçalho oficial de compra estilo Apple */}
                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-7 sm:pb-9 border-b border-black/[0.06]">
                      <div>
                        {isNewRelease(activeProduct.variant.title) && (
                          <div className="text-[12px] sm:text-[13px] font-semibold text-[#BF4800] mb-1">
                            Novo
                          </div>
                        )}
                        <h1 className="text-[32px] sm:text-[44px] font-semibold tracking-[-0.035em] leading-[1.04] text-[#1D1D1F]">
                          Configurar {activeProduct.variant.title}
                        </h1>
                        <p className="text-[13px] sm:text-[14px] text-[#6E6E73] mt-2">
                          {displayPrice?.precoPix ? (
                            <>
                              {chosenOption ? 'Total estimado:' : 'A partir de'}{' '}
                              <strong className="text-[#1D1D1F] font-semibold tabular-nums">
                                {formatBRL(displayPrice.precoPix)} no Pix
                              </strong>
                              {displayPrice.precoCartao
                                ? ` · ou ${formatInstallment(displayPrice.precoCartao, PAYMENT_TERMS.maxInstallments)} (todas as bandeiras)`
                                : ''}{' '}
                              · Retirada SP ou envio segurado
                            </>
                          ) : (
                            'Confirmar via WhatsApp · Parcelamento em até 18× em todas as bandeiras · Retirada SP ou envio segurado'
                          )}
                        </p>
                      </div>

                      {hasSpotlightPage(activeProduct) && (
                        <div className="shrink-0">
                          <button
                            type="button"
                            onClick={() => openProductSpotlight(activeProduct)}
                            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-[10px] bg-[#1D1D1F] hover:bg-[#323236] text-white text-[12px] font-medium transition-colors cursor-pointer"
                          >
                            <span>Explorar {activeProduct.variant.title}</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Grid Split-Screen Estilo Apple Store */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start pt-7 sm:pt-10">
                      {/* Coluna Esquerda: Galeria Multi-Ângulo Sticky com Fotos Editoriais Oficiais */}
                      <div className="lg:col-span-7 lg:sticky lg:top-20 space-y-4">
                        <div
                          className={`relative rounded-[28px] sm:rounded-[34px] border border-black/[0.06] aspect-[4/3.5] sm:aspect-[16/11.5] flex items-center justify-center overflow-hidden transition-colors duration-500 ${
                            activeEditorial?.darkBg ? 'bg-[#08080A]' : 'bg-[#F5F5F7]'
                          }`}
                        >
                          {safeSlideIdx === 0 ? (
                            <div className="w-full h-full flex items-center justify-center p-8 sm:p-14 relative">
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 transition-all duration-700"
                                style={{
                                  background: `radial-gradient(circle at 50% 52%, ${previewColor.aura} 0%, transparent 66%)`,
                                }}
                              />
                              {(() => {
                                const scaleInfo = getDevicePhysicalScale(
                                  activeProduct.variant.title,
                                  activeProduct.variant.specLine
                                );
                                return (
                                  <>
                                    <div
                                      className="w-full h-full flex items-center justify-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                                      style={{
                                        transform: `scale(${scaleInfo.scale})`,
                                        transformOrigin: 'center bottom',
                                      }}
                                    >
                                      <AppleColorMorphImage
                                        src={previewColor.image}
                                        alt={`${activeProduct.variant.title} — ${previewColor.name}`}
                                        accentHex={previewColor.hex}
                                        preloadUrls={colors.map((c) => c.image)}
                                        imgClassName="max-h-[250px] sm:max-h-[370px] drop-shadow-[0_24px_40px_rgba(0,0,0,0.12)]"
                                      />
                                    </div>
                                    {scaleInfo.sizeBadge && familySiblings.length > 1 && (
                                      <div className="absolute top-4 left-4 z-10 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/95 md:backdrop-blur-md border border-black/[0.07] shadow-sm">
                                        <span className="text-[12px] font-semibold text-[#1D1D1F] tabular-nums">
                                          {scaleInfo.sizeBadge}
                                        </span>
                                        {scaleInfo.ergonomicsLabel && (
                                          <span className="text-[11px] text-[#6E6E73] hidden sm:inline">
                                            · {scaleInfo.ergonomicsLabel}
                                            {scaleInfo.heightMm ? ` (${scaleInfo.heightMm} mm)` : ''}
                                          </span>
                                        )}
                                      </div>
                                    )}
                                  </>
                                );
                              })()}
                            </div>
                          ) : (
                            <img
                              src={activeEditorial?.src}
                              alt={activeEditorial?.caption ?? activeProduct.variant.title}
                              decoding="async"
                              className="w-full h-full object-cover"
                            />
                          )}

                          {/* Setas da Galeria */}
                          {totalSlides > 1 && (
                            <>
                              <button
                                type="button"
                                onClick={() => setGalleryIdx((prev) => (prev - 1 + totalSlides) % totalSlides)}
                                aria-label="Foto anterior"
                                className="absolute left-3.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-[#1D1D1F] shadow-md flex items-center justify-center transition-colors cursor-pointer"
                              >
                                <ChevronLeft className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setGalleryIdx((prev) => (prev + 1) % totalSlides)}
                                aria-label="Próxima foto"
                                className="absolute right-3.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/85 hover:bg-white text-[#1D1D1F] shadow-md flex items-center justify-center transition-colors cursor-pointer"
                              >
                                <ChevronRight className="w-4 h-4" />
                              </button>
                            </>
                          )}

                        </div>

                        {/* Indicadores e legenda discreta abaixo do palco (sem pílula sobre a foto) */}
                        {totalSlides > 1 && (
                          <div className="flex items-center justify-center gap-2">
                            {Array.from({ length: totalSlides }).map((_, i) => (
                              <button
                                key={i}
                                type="button"
                                onClick={() => setGalleryIdx(i)}
                                aria-label={`Ver foto ${i + 1}`}
                                className={`relative before:content-[''] before:absolute before:-inset-y-3 before:-inset-x-1.5 h-2 rounded-full transition-all cursor-pointer ${
                                  safeSlideIdx === i
                                    ? 'w-6 bg-[#1D1D1F]'
                                    : 'w-2 bg-black/20 hover:bg-black/40'
                                }`}
                              />
                            ))}
                          </div>
                        )}

                        <div className="text-[12px] text-[#6E6E73] text-center">
                          {safeSlideIdx === 0
                            ? detailColorIdx === null
                              ? `Prévia em ${previewColor.name} · selecione a cor ao lado`
                              : `${activeProduct.variant.title} · ${previewColor.name}`
                            : activeEditorial?.caption}
                        </div>

                        <p className="text-[13px] text-[#6E6E73] leading-relaxed px-1">
                          {activeProduct.variant.description}
                        </p>
                      </div>

                      {/* Coluna Direita: Configurador Passo a Passo Fiel à Apple */}
                      <div className="lg:col-span-5 space-y-8">
                        {/* PASSO 1: MODELO */}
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
                                const sibStart = resolveProductStartingPrice(
                                  sibling.variant.title,
                                  activePricingCond
                                )?.price ?? null;
                                const badgeText = getDevicePhysicalScale(
                                  sibling.variant.title,
                                  sibling.variant.specLine
                                ).sizeBadge;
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
                                        {badgeText ? `Tela ${badgeText} · ` : ''}
                                        {sibling.variant.specLine}
                                      </div>
                                    </div>
                                    <div className="text-right shrink-0 tabular-nums">
                                      <div className="text-[12.5px] font-semibold text-[#1D1D1F]">
                                        {sibStart?.precoPix
                                          ? `Desde ${formatBRL(sibStart.precoPix)}`
                                          : 'Sob consulta'}
                                      </div>
                                      {sibStart?.precoCartao && (
                                        <div className="text-[10.5px] text-[#6E6E73]">
                                          {formatInstallment(sibStart.precoCartao, PAYMENT_TERMS.maxInstallments)}
                                        </div>
                                      )}
                                    </div>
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
                          <section
                            ref={colorSectionRef}
                            className={`${familySiblings.length > 1 ? 'pt-6 border-t border-black/[0.07]' : ''} transition-all duration-300 ${
                              highlightedStep === 'color'
                                ? 'ring-2 ring-[#0071E3]/45 bg-[#0071E3]/[0.025] rounded-2xl p-3 -mx-3'
                                : ''
                            }`}
                          >
                            <div className="flex items-baseline justify-between gap-3 mb-1.5">
                              <h2 className="text-[20px] sm:text-[22px] font-semibold tracking-[-0.025em] leading-snug">
                                Cor.{' '}
                                <span className="text-[#6E6E73] font-medium">
                                  Escolha sua favorita.
                                </span>
                              </h2>
                              {detailColorIdx !== null ? (
                                <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#00A82D] shrink-0">
                                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                                  <span>Selecionado</span>
                                </span>
                              ) : (
                                <span className="text-[12px] font-medium text-[#BF4800] shrink-0">
                                  Obrigatório
                                </span>
                              )}
                            </div>
                            <div className="text-[14px] font-medium text-[#1D1D1F] mb-3.5">
                              {chosenColor ? `Cor — ${chosenColor.name}` : 'Selecione uma cor abaixo'}
                            </div>
                            <div className="flex flex-wrap items-center gap-3">
                              {colors.map((color, idx) => {
                                const isSelected = detailColorIdx === idx;
                                return (
                                  <button
                                    key={color.name}
                                    type="button"
                                    onClick={() => {
                                      setDetailColorIdx(idx);
                                      lastSelectionRef.current.colorName = color.name;
                                      if (highlightedStep === 'color') setHighlightedStep(null);
                                      setGalleryIdx(0);
                                      setJustAddedToBag(false);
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

                        {/* PASSO 3: ARMAZENAMENTO */}
                        {activeProduct.variant.options.length > 0 && (
                          <section
                            ref={storageSectionRef}
                            className={`pt-6 border-t border-black/[0.07] transition-all duration-300 ${
                              highlightedStep === 'storage'
                                ? 'ring-2 ring-[#0071E3]/45 bg-[#0071E3]/[0.025] rounded-2xl p-3 -mx-3'
                                : ''
                            }`}
                          >
                            <div className="flex items-baseline justify-between gap-3 mb-3.5">
                              <h2 className="text-[20px] sm:text-[22px] font-semibold tracking-[-0.025em] leading-snug">
                                {optionCopy.stepTitle}{' '}
                                <span className="text-[#6E6E73] font-medium">
                                  {optionCopy.stepSubtitle}
                                </span>
                              </h2>
                              {detailOptionIdx !== null ? (
                                <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#00A82D] shrink-0">
                                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                                  <span>Selecionado</span>
                                </span>
                              ) : (
                                <span className="text-[12px] font-medium text-[#BF4800] shrink-0">
                                  Obrigatório
                                </span>
                              )}
                            </div>
                            <div className="space-y-2.5">
                              {activeProduct.variant.options.map((opt, idx) => {
                                const isSelected = detailOptionIdx === idx;
                                const capEntry = getCapacityPrice(
                                  activeProduct.variant.title,
                                  opt,
                                  activePricingCond
                                );
                                const deltaFromBase =
                                  idx > 0 &&
                                  capEntry?.precoPix &&
                                  baseCapPrice?.precoPix
                                    ? capEntry.precoPix - baseCapPrice.precoPix
                                    : null;
                                return (
                                  <button
                                    key={opt}
                                    type="button"
                                    onClick={() => {
                                      setDetailOptionIdx(idx);
                                      lastSelectionRef.current.optionName = opt;
                                      if (highlightedStep === 'storage') setHighlightedStep(null);
                                      setJustAddedToBag(false);
                                    }}
                                    className={`w-full p-4 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 cursor-pointer ${
                                      isSelected
                                        ? 'border-[#0071E3] bg-[#0071E3]/[0.04] shadow-[0_0_0_1px_#0071E3]'
                                        : 'border-black/[0.14] bg-white hover:border-black/[0.3]'
                                    }`}
                                  >
                                      <div className="min-w-0">
                                        <div className="text-[16px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
                                          {activeProduct.category === 'Mac' ? formatMacOptionReadable(opt) : opt}
                                        </div>
                                        <div className="text-[11px] text-[#6E6E73] mt-0.5">
                                          {getStorageHint(opt)}
                                        </div>
                                      </div>
                                    <div className="text-right shrink-0 tabular-nums">
                                      {capEntry?.precoPix ? (
                                        <>
                                          <div className="text-[13px] font-semibold text-[#1D1D1F]">
                                            {formatBRL(capEntry.precoPix)} Pix
                                          </div>
                                          <div className="text-[10.5px] text-[#6E6E73]">
                                            {deltaFromBase !== null && deltaFromBase !== 0
                                              ? `${formatDeltaBRL(deltaFromBase)} vs base`
                                              : capEntry.precoCartao
                                              ? formatInstallment(capEntry.precoCartao, PAYMENT_TERMS.maxInstallments)
                                              : ''}
                                          </div>
                                        </>
                                      ) : (
                                        <span className="text-[11.5px] font-medium text-[#0066CC]">
                                          Confirmar via WhatsApp
                                        </span>
                                      )}
                                    </div>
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
                          <section
                            ref={conditionSectionRef}
                            className={`pt-6 border-t border-black/[0.07] transition-all duration-300 ${
                              highlightedStep === 'condition'
                                ? 'ring-2 ring-[#0071E3]/45 bg-[#0071E3]/[0.025] rounded-2xl p-3 -mx-3'
                                : ''
                            }`}
                          >
                            <div className="flex items-baseline justify-between gap-3 mb-3.5">
                              <h2 className="text-[20px] sm:text-[22px] font-semibold tracking-[-0.025em] leading-snug">
                                Modalidade.{' '}
                                <span className="text-[#6E6E73] font-medium">
                                  Lacrado ou seminovo auditado.
                                </span>
                              </h2>
                              {detailCondition !== null ? (
                                <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#00A82D] shrink-0">
                                  <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                                  <span>Selecionado</span>
                                </span>
                              ) : (
                                <span className="text-[12px] font-medium text-[#BF4800] shrink-0">
                                  Obrigatório
                                </span>
                              )}
                            </div>
                            <div className="grid grid-cols-2 gap-2.5">
                              {(['Lacrado', 'Seminovo'] as const).map((mode) => {
                                const isSelected = detailCondition === mode;
                                const modeCond: PricingCondition = mode === 'Lacrado' ? 'lacrado' : 'seminovo';
                                const modePrice = chosenOption
                                  ? getCapacityPrice(activeProduct.variant.title, chosenOption, modeCond)
                                  : getStartingPrice(activeProduct.variant.title, modeCond);
                                return (
                                  <button
                                    key={mode}
                                    type="button"
                                    onClick={() => {
                                      setDetailCondition(mode);
                                      lastSelectionRef.current.condition = mode;
                                      if (highlightedStep === 'condition') setHighlightedStep(null);
                                      setJustAddedToBag(false);
                                    }}
                                    className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                                      isSelected
                                        ? 'border-[#0071E3] bg-[#0071E3]/[0.04] shadow-[0_0_0_1px_#0071E3]'
                                        : 'border-black/[0.14] bg-white hover:border-black/[0.3]'
                                    }`}
                                  >
                                    <div className="flex items-baseline justify-between gap-1.5 flex-wrap">
                                      <span className="text-[14px] font-semibold text-[#1D1D1F]">{mode}</span>
                                      <span className="text-[11.5px] font-semibold text-[#1D1D1F] tabular-nums">
                                        {modePrice?.precoPix
                                          ? `${chosenOption ? '' : 'A partir de '}${formatBRL(modePrice.precoPix)} no Pix`
                                          : 'Confirmar via WhatsApp'}
                                      </span>
                                    </div>
                                    <div className="text-[11px] text-[#6E6E73] mt-0.5 leading-snug">
                                      {mode === 'Lacrado'
                                        ? 'Caixa selada · Garantia Apple 1 ano'
                                        : '6 meses de garantia · Bateria conforme estoque'}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </section>
                        )}

                        {/* PASSO 5: TROCA INTELIGENTE */}
                        <section
                          ref={tradeInSectionRef}
                          className={`pt-6 border-t border-black/[0.07] transition-all duration-300 ${
                            highlightedStep === 'tradein'
                              ? 'ring-2 ring-[#0071E3]/45 bg-[#0071E3]/[0.025] rounded-2xl p-3 -mx-3'
                              : ''
                          }`}
                        >
                          <div className="flex items-baseline justify-between gap-3 mb-3.5">
                            <h2 className="text-[20px] sm:text-[22px] font-semibold tracking-[-0.025em] leading-snug">
                              Troca Inteligente.{' '}
                              <span className="text-[#6E6E73] font-medium">
                                Tem um Apple para abater?
                              </span>
                            </h2>
                            {includeTradeIn !== null ? (
                              <span className="inline-flex items-center gap-1 text-[12px] font-medium text-[#00A82D] shrink-0">
                                <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                                <span>Selecionado</span>
                              </span>
                            ) : (
                              <span className="text-[12px] font-medium text-[#BF4800] shrink-0">
                                Obrigatório
                              </span>
                            )}
                          </div>
                          <div className="grid grid-cols-2 gap-2.5">
                            <button
                              type="button"
                              onClick={() => {
                                setIncludeTradeIn(true);
                                lastSelectionRef.current.tradeIn = true;
                                if (highlightedStep === 'tradein') setHighlightedStep(null);
                                setJustAddedToBag(false);
                              }}
                              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                                includeTradeIn === true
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
                              onClick={() => {
                                setIncludeTradeIn(false);
                                lastSelectionRef.current.tradeIn = false;
                                if (highlightedStep === 'tradein') setHighlightedStep(null);
                                setJustAddedToBag(false);
                              }}
                              className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                                includeTradeIn === false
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

                          {includeTradeIn === true && (
                            <div className="mt-3 p-3.5 rounded-2xl bg-[#F5F5F7] border border-black/[0.06] space-y-2.5">
                              <label className="block text-[11.5px] font-medium text-[#1D1D1F]">
                                Qual é o seu aparelho atual? (para estimar o abatimento)
                              </label>
                              <div className="relative">
                                <input
                                  type="text"
                                  value={tradeInDevice}
                                  onChange={(e) => setTradeInDevice(e.target.value)}
                                  placeholder="Ex: iPhone 13 Pro, iPhone 14, iPhone 15..."
                                  className="w-full h-10 pl-3 pr-9 rounded-xl bg-white border border-black/[0.12] text-[16px] sm:text-[13px] text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:border-[#0071E3]"
                                />
                                {tradeInDevice && (
                                  <button
                                    type="button"
                                    onClick={() => setTradeInDevice('')}
                                    aria-label="Limpar aparelho de troca"
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-black/[0.07] hover:bg-black/[0.14] text-[#1D1D1F] flex items-center justify-center cursor-pointer"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                                {TRADE_IN_SUGGESTIONS.slice(0, 7).map((sug) => (
                                  <button
                                    key={sug}
                                    type="button"
                                    onClick={() => setTradeInDevice(sug)}
                                    className={`shrink-0 h-7 px-2.5 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                                      tradeInDevice.trim().toLowerCase() === sug.toLowerCase()
                                        ? 'bg-[#1D1D1F] text-white border-[#1D1D1F]'
                                        : 'bg-white text-[#48484E] border-black/[0.1] hover:border-black/25'
                                    }`}
                                  >
                                    {sug}
                                  </button>
                                ))}
                              </div>

                              <div
                                className={`text-[12px] space-y-0.5 pt-1 ${
                                  tradeInEval.status === 'same-model'
                                    ? 'text-[#7C4D00]'
                                    : tradeInEval.status === 'exceeds-target'
                                    ? 'text-[#004499]'
                                    : 'text-[#1D1D1F]'
                                }`}
                              >
                                <div className="font-semibold">{tradeInEval.headline}</div>
                                <div className="text-[11.5px] opacity-90 tabular-nums">
                                  {tradeInEval.detail}
                                </div>
                                <div className="text-[10.5px] text-[#6E6E73]">
                                  {tradeInEval.disclaimer}
                                </div>
                              </div>
                            </div>
                          )}
                        </section>
                      </div>
                    </div>

                    {/* ==================== FECHAMENTO + SACOLA (Botão opaco se não selecionou!) ==================== */}
                    <section
                      ref={checkoutSectionRef}
                      className="mt-14 sm:mt-16 rounded-[30px] bg-[#F5F5F7] border border-black/[0.06] p-6 sm:p-10"
                    >
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                        {/* Foto Editorial diversificada (não repete o recorte!) */}
                        <div className="lg:col-span-4 flex flex-col items-center text-center lg:items-start lg:text-left">
                          <h2 className="text-[24px] sm:text-[28px] font-semibold tracking-[-0.03em] leading-[1.12] text-[#1D1D1F]">
                            Seu novo {activeProduct.variant.title}.{' '}
                            <span className="text-[#6E6E73] font-medium">
                              Mais pessoal do que nunca.
                            </span>
                          </h2>
                          <div className="mt-5 w-full max-w-[240px] aspect-[16/10] rounded-2xl overflow-hidden bg-white border border-black/[0.06]">
                            <img
                              src={editorialSlides[0]?.src ?? previewColor.image}
                              alt={activeProduct.variant.title}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-full object-cover"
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
                          <ul className="space-y-2 text-[#48484E]">
                            {colors.length > 0 && (
                              <li className="flex items-center justify-between gap-2">
                                <span>
                                  Cor:{' '}
                                  {chosenColor ? (
                                    <strong className="text-[#1D1D1F] inline-flex items-center gap-1">
                                      <Check className="w-3.5 h-3.5 text-[#00A82D] stroke-[2.5]" />
                                      {chosenColor.name}
                                    </strong>
                                  ) : (
                                    <span className="text-[#86868B]">Pendente</span>
                                  )}
                                </span>
                                {!chosenColor && (
                                  <button
                                    type="button"
                                    onClick={() => scrollToStep('color')}
                                    className="text-[12px] font-medium text-[#0066CC] hover:underline inline-flex items-center gap-0.5 shrink-0 cursor-pointer"
                                  >
                                    <span>Selecionar</span>
                                    <ChevronRight className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </li>
                            )}
                            {activeProduct.variant.options.length > 0 && (
                              <li className="flex items-center justify-between gap-2">
                                <span>
                                  {optionCopy.summaryLabel}:{' '}
                                  {chosenOption ? (
                                    <strong className="text-[#1D1D1F] inline-flex items-center gap-1">
                                      <Check className="w-3.5 h-3.5 text-[#00A82D] stroke-[2.5]" />
                                      {activeProduct.category === 'Mac'
                                        ? formatMacOptionReadable(chosenOption)
                                        : chosenOption}
                                    </strong>
                                  ) : (
                                    <span className="text-[#86868B]">Pendente</span>
                                  )}
                                </span>
                                {!chosenOption && (
                                  <button
                                    type="button"
                                    onClick={() => scrollToStep('storage')}
                                    className="text-[12px] font-medium text-[#0066CC] hover:underline inline-flex items-center gap-0.5 shrink-0 cursor-pointer"
                                  >
                                    <span>Selecionar</span>
                                    <ChevronRight className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </li>
                            )}
                            <li className="flex items-center justify-between gap-2">
                              <span>
                                Modalidade:{' '}
                                {resolvedCondition ? (
                                  <strong className="text-[#1D1D1F] inline-flex items-center gap-1">
                                    <Check className="w-3.5 h-3.5 text-[#00A82D] stroke-[2.5]" />
                                    {resolvedCondition}
                                  </strong>
                                ) : (
                                  <span className="text-[#86868B]">Pendente</span>
                                )}
                              </span>
                              {!resolvedCondition && supportsBothConditions && (
                                <button
                                  type="button"
                                  onClick={() => scrollToStep('condition')}
                                  className="text-[12px] font-medium text-[#0066CC] hover:underline inline-flex items-center gap-0.5 shrink-0 cursor-pointer"
                                >
                                  <span>Selecionar</span>
                                  <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </li>
                            <li className="flex items-center justify-between gap-2">
                              <span>
                                Troca Inteligente:{' '}
                                {includeTradeIn !== null ? (
                                  <strong className="text-[#1D1D1F] inline-flex items-center gap-1">
                                    <Check className="w-3.5 h-3.5 text-[#00A82D] stroke-[2.5]" />
                                    {includeTradeIn ? 'Sim (avaliar meu Apple)' : 'Não'}
                                  </strong>
                                ) : (
                                  <span className="text-[#86868B]">Pendente</span>
                                )}
                              </span>
                              {includeTradeIn === null && (
                                <button
                                  type="button"
                                  onClick={() => scrollToStep('tradein')}
                                  className="text-[12px] font-medium text-[#0066CC] hover:underline inline-flex items-center gap-0.5 shrink-0 cursor-pointer"
                                >
                                  <span>Selecionar</span>
                                  <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </li>
                          </ul>
                        </div>

                        <div className="lg:col-span-4 space-y-3">
                          <div className="p-3.5 rounded-2xl bg-white border border-black/[0.06] space-y-1">
                            {displayPrice?.precoPix ? (
                              <>
                                <div className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#6E6E73]">
                                  {chosenOption ? 'Total estimado' : 'A partir de'}
                                </div>
                                <div className="text-[20px] font-semibold tracking-[-0.025em] text-[#1D1D1F] tabular-nums">
                                  {formatBRL(displayPrice.precoPix)}{' '}
                                  <span className="text-[12.5px] font-medium text-[#6E6E73]">no Pix</span>
                                </div>
                                {displayPrice.precoCartao && (
                                  <div className="text-[12px] text-[#48484E] tabular-nums">
                                    ou {formatInstallment(displayPrice.precoCartao, PAYMENT_TERMS.maxInstallments)} ({formatBRL(displayPrice.precoCartao)})
                                  </div>
                                )}
                                {includeTradeIn === true && tradeInEval.status !== 'empty' && (
                                  <div className="text-[11.5px] font-medium text-[#007A22] pt-1 border-t border-black/[0.05] tabular-nums">
                                    {tradeInEval.diffPixMin !== null && tradeInEval.diffPixMax !== null
                                      ? `Com ${tradeInEval.tradeIn?.modelo ?? tradeInDevice.trim()}: dif. ${formatRangeBRL(tradeInEval.diffPixMin, tradeInEval.diffPixMax)} no Pix`
                                      : tradeInEval.headline}
                                  </div>
                                )}
                              </>
                            ) : (
                              <div className="text-[13px] font-semibold text-[#0066CC]">
                                Confirmar valor via WhatsApp
                              </div>
                            )}
                            <div className="text-[10.5px] text-[#6E6E73] leading-snug pt-0.5">
                              Todas as bandeiras · {PAYMENT_TERMS.referenceDisclaimer}
                            </div>
                          </div>

                          {justAddedToBag ? (
                            <div className="p-4 rounded-2xl bg-white border border-[#00A82D]/30 space-y-3">
                              <div className="flex items-center gap-2 text-[14px] font-semibold text-[#00A82D]">
                                <Check className="w-4 h-4 stroke-[2.5]" />
                                <span>Adicionado à sua Sacola</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => onOpenBag('bag')}
                                className="w-full h-11 rounded-[12px] bg-[#0071E3] hover:bg-[#0077ED] text-white text-[13.5px] font-semibold transition-colors cursor-pointer"
                              >
                                Ver Sacola e enviar pedido
                              </button>
                              <button
                                type="button"
                                onClick={() => backToCatalogList('push')}
                                className="w-full h-10 rounded-[12px] bg-[#F5F5F7] hover:bg-black/[0.08] text-[#1D1D1F] text-[13px] font-medium transition-colors cursor-pointer"
                              >
                                Continuar explorando
                              </button>
                            </div>
                          ) : (
                            <>
                              {!isReadyToBuy && (
                                <p className="text-[12px] font-medium text-[#48484E] text-center">
                                  Selecione todas as opções obrigatórias ({completedCount} de {totalRequiredCount} concluídas)
                                </p>
                              )}

                              <button
                                type="button"
                                aria-disabled={!isReadyToBuy}
                                onClick={handleAddToBagForActive}
                                className={`w-full h-12 rounded-[12px] text-[14px] font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                                  isReadyToBuy
                                    ? 'bg-[#0071E3] hover:bg-[#0077ED] text-white shadow-[0_10px_24px_rgba(0,113,227,0.22)]'
                                    : 'bg-[#0071E3]/35 text-white'
                                }`}
                              >
                                <ShoppingBag className="w-4 h-4" />
                                <span>Adicionar à Sacola</span>
                              </button>
                            </>
                          )}

                          <div className="flex items-center justify-between gap-2 pt-2 text-[12px]">
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={handleSaveForLater}
                                className="inline-flex items-center gap-1.5 font-medium text-[#0071E3] hover:underline cursor-pointer"
                              >
                                {isSaved ? (
                                  <>
                                    <BookmarkCheck className="w-3.5 h-3.5" />
                                    <span>Salvo</span>
                                  </>
                                ) : (
                                  <>
                                    <Bookmark className="w-3.5 h-3.5" />
                                    <span>Salvar para depois</span>
                                  </>
                                )}
                              </button>
                              {isSaved && (
                                <button
                                  type="button"
                                  onClick={() => onOpenBag('saved')}
                                  className="text-[#6E6E73] hover:text-[#1D1D1F] underline cursor-pointer"
                                >
                                  Ver salvos
                                </button>
                              )}
                            </div>

                            <a
                              href={buildWhatsAppUrl(
                                `Olá especialista iPlease! Tenho uma dúvida sobre o ${activeProduct.variant.title}.`
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 font-medium text-[#48484E] hover:text-[#1D1D1F]"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>Especialista</span>
                            </a>
                          </div>
                        </div>
                      </div>
                    </section>

                    {/* ==================== CONTEÚDO DA CAIXA (Foto real do Cabo USB-C Apple!) ==================== */}
                    <section className="mt-14 sm:mt-16 pt-10 border-t border-black/[0.07]">
                      <h2 className="text-[24px] sm:text-[30px] font-semibold tracking-[-0.03em] text-center mb-8">
                        Conteúdo da caixa
                      </h2>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-[780px] mx-auto">
                        <div className="rounded-[24px] bg-[#F5F5F7] p-7 flex flex-col items-center text-center">
                          <div className="h-36 flex items-center justify-center mb-4">
                            <img
                              src={previewColor.image}
                              alt={activeProduct.variant.title}
                              loading="lazy"
                              decoding="async"
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                          <div className="text-[14px] font-semibold text-[#1D1D1F]">
                            {activeProduct.variant.title}
                          </div>
                          <div className="text-[12px] text-[#6E6E73] mt-1 inline-flex items-center justify-center gap-1.5">
                            <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#00A82D] shrink-0" />
                            <span>Selo de Procedência iPlease® · Garantia oficial</span>
                          </div>
                        </div>

                        <div className="rounded-[24px] bg-[#F5F5F7] p-7 flex flex-col items-center justify-center text-center">
                          <div className="h-36 w-full flex items-center justify-center mb-4">
                            <img
                              src={boxAccessory.image}
                              alt={boxAccessory.title}
                              loading="lazy"
                              decoding="async"
                              className="max-h-full max-w-[220px] object-contain rounded-xl mix-blend-multiply"
                            />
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

                    {/* ==================== PERGUNTAS FREQUENTES ==================== */}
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
                                className="w-full py-[18px] flex items-center justify-between gap-4 text-left cursor-pointer"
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

                    {/* ==================== CARROSSEL "COMBINE COM O SEU ECOSSISTEMA" (8 opções passando!) ==================== */}
                    {ecosystemCarouselItems.length > 0 && (
                      <section className="mt-16 pt-10 border-t border-black/[0.07]">
                        <div className="flex items-center justify-between gap-4 mb-6">
                          <h2 className="text-[22px] sm:text-[26px] font-semibold tracking-[-0.025em]">
                            Combine com o seu ecossistema
                          </h2>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => scrollEcoCarousel(-1)}
                              aria-label="Opções anteriores"
                              className="w-9 h-9 rounded-full bg-[#F5F5F7] hover:bg-black/[0.08] flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <ChevronLeft className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => scrollEcoCarousel(1)}
                              aria-label="Próximas opções"
                              className="w-9 h-9 rounded-full bg-[#F5F5F7] hover:bg-black/[0.08] flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <div
                          ref={ecoCarouselRef}
                          className="flex gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2 -mx-5 px-5 sm:mx-0 sm:px-0"
                        >
                          {ecosystemCarouselItems.map((rel) => {
                            const relStart = resolveProductStartingPrice(
                              rel.variant.title,
                              rel.condition === 'seminovo' ? 'seminovo' : 'lacrado'
                            )?.price;
                            return (
                            <button
                              key={rel.uid}
                              type="button"
                              onClick={() => openProductStudio(rel)}
                              className="group snap-start shrink-0 w-[230px] sm:w-[260px] p-4 rounded-[22px] bg-white border border-black/[0.06] hover:border-black/[0.15] hover:shadow-[0_12px_30px_rgba(0,0,0,0.06)] transition-all text-left flex flex-col gap-3 cursor-pointer"
                            >
                              <div className="h-36 rounded-2xl bg-[#F5F5F7] flex items-center justify-center p-3">
                                <img
                                  src={rel.variant.colors[0]?.image ?? rel.variant.image}
                                  alt={rel.variant.title}
                                  className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                                  loading="lazy"
                                  decoding="async"
                                />
                              </div>
                              <div>
                                <div className="text-[10.5px] font-medium text-[#6E6E73]">
                                  {rel.category}
                                </div>
                                <div className="text-[15px] font-semibold tracking-[-0.02em] text-[#1D1D1F] mt-0.5">
                                  {rel.variant.title}
                                </div>
                                <div className="text-[11.5px] text-[#6E6E73] line-clamp-1 mt-0.5">
                                  {relStart?.precoPix
                                    ? `A partir de ${formatBRL(relStart.precoPix)} no Pix`
                                    : rel.variant.specLine}
                                </div>
                              </div>
                            </button>
                            );
                          })}
                        </div>
                      </section>
                    )}
                  </div>
                );
              })()
            ) : (
              /* ==================== MODO GRADE DO CATÁLOGO (LIMPO SEM TEXTO VERDE DE IA) ==================== */
              <div className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-8 sm:pt-12 pb-28">
                {invalidNotice && (
                  <div
                    role="status"
                    className="mb-6 px-4 py-3 rounded-2xl bg-[#F5F5F7] border border-black/[0.08] flex items-center justify-between gap-3 text-[13px] text-[#1D1D1F]"
                  >
                    <span>{invalidNotice}</span>
                    <button
                      type="button"
                      onClick={() => setInvalidNotice(null)}
                      aria-label="Dispensar aviso"
                      className="text-[#6E6E73] hover:text-[#1D1D1F] p-1 cursor-pointer shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 sm:mb-10">
                  <h1 className="text-[32px] sm:text-[46px] font-semibold tracking-[-0.035em] leading-[1.05] text-[#1D1D1F] max-w-2xl">
                    {'Catálogo iPlease. '}
                    <span className="text-[#6E6E73] font-medium">
                      Escolha o seu próximo Apple.
                    </span>
                  </h1>
                  <p className="text-[13px] sm:text-[14px] text-[#6E6E73] max-w-sm leading-relaxed">
                    {CATALOG_CATEGORIES.find((c) => c.key === selectedCategory)?.subtitle ??
                      'Lacrados com garantia Apple de 1 ano, seminovos auditados em 30 pontos e parcelamento em até 18×.'}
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

                {/* Barra de Filtros */}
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
                          className={`h-8 px-3.5 rounded-[10px] text-[12px] font-medium transition-colors cursor-pointer ${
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
                      {filteredItems.length === 1 ? 'modelo' : 'modelos'}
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

                {/* Grade de Produtos Apple Store com transição orgânica ao filtrar */}
                {filteredItems.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filteredItems.slice(0, visibleGridCount).map((item) => {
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
                      const preferredCardCond: PricingCondition =
                        conditionFilter === 'seminovo'
                          ? 'seminovo'
                          : conditionFilter === 'lacrado'
                          ? 'lacrado'
                          : item.supportsLacrado
                          ? 'lacrado'
                          : 'seminovo';
                      const resolvedCardPrice = resolveProductStartingPrice(
                        item.variant.title,
                        preferredCardCond,
                        conditionFilter !== 'todos'
                      );
                      const cardCond: PricingCondition = resolvedCardPrice?.condicao ?? preferredCardCond;
                      const cardStartPrice = resolvedCardPrice?.price ?? null;
                      const cardBadgeLabel =
                        conditionFilter === 'lacrado'
                          ? 'Lacrado'
                          : conditionFilter === 'seminovo'
                          ? 'Seminovo'
                          : item.conditionLabel;

                      return (
                        <article
                          key={item.uid}
                          className="group rounded-[24px] bg-white border border-black/[0.06] hover:border-black/[0.14] hover:shadow-[0_18px_44px_rgba(0,0,0,0.06)] transition-all duration-300 flex flex-col overflow-hidden"
                        >
                          {/* Cabeçalho limpo acima da foto (zero sobreposição sobre o aparelho) */}
                          <div className="px-5 pt-4 pb-1 bg-[#F5F5F7] flex items-center justify-between gap-2">
                            <span className="text-[11px] font-medium text-[#6E6E73]">
                              {cardBadgeLabel}
                            </span>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleCompare(item.uid);
                              }}
                              aria-pressed={isCompared}
                              className={`inline-flex items-center gap-1 text-[11.5px] font-medium transition-colors cursor-pointer ${
                                isCompared
                                  ? 'text-[#0066CC]'
                                  : 'text-[#6E6E73] hover:text-[#1D1D1F]'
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
                          </div>

                          <div
                            onClick={() => openProductStudio(item)}
                            className="relative h-48 sm:h-52 bg-[#F5F5F7] flex items-center justify-center px-6 pb-5 pt-2 cursor-pointer overflow-hidden"
                          >
                            <div
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 opacity-70 group-hover:opacity-100 transition-opacity duration-500"
                              style={{
                                background: `radial-gradient(circle at 50% 54%, ${activeColor.aura} 0%, transparent 68%)`,
                              }}
                            />

                            <img
                              src={activeColor.image}
                              alt={item.variant.title}
                              loading="lazy"
                              decoding="async"
                              draggable={false}
                              className="max-h-[162px] sm:max-h-[176px] max-w-full w-auto h-auto object-contain group-hover:scale-[1.03] transition-transform duration-300"
                            />
                          </div>

                          <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                            <div>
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
                                          className={`relative before:content-[''] before:absolute before:-inset-2.5 w-4 h-4 rounded-full p-[1.5px] transition-transform cursor-pointer ${
                                            active
                                              ? 'ring-[1.5px] ring-[#1D1D1F] ring-offset-1 scale-110'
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
                                <div className="text-[11.5px] text-[#86868B] mt-2 truncate">
                                  {formatOptionsSummaryForCategory(item.category, item.variant.options.slice(0, 4))}
                                </div>
                              )}

                              <div className="mt-3 pt-2.5 border-t border-black/[0.06]">
                                {cardStartPrice?.precoPix ? (
                                  <>
                                    <div className="text-[13px] text-[#1D1D1F] leading-tight">
                                      {'A partir de '}
                                      <strong className="font-semibold tabular-nums">
                                        {formatBRL(cardStartPrice.precoPix)}
                                      </strong>
                                      {' '}
                                      <span className="text-[11.5px] text-[#6E6E73]">no Pix</span>
                                    </div>
                                    {cardStartPrice.precoCartao && (
                                      <div className="text-[11px] text-[#6E6E73] mt-0.5 tabular-nums">
                                        ou {formatInstallment(cardStartPrice.precoCartao, PAYMENT_TERMS.maxInstallments)} no cartão
                                      </div>
                                    )}
                                  </>
                                ) : (
                                  <div className="text-[12px] font-medium text-[#0066CC]">
                                    Confirmar via WhatsApp
                                  </div>
                                )}
                                {cardCond === 'seminovo' && (
                                  <div className="text-[10.5px] font-medium text-[#007A22] mt-1">
                                    Bateria conforme estoque · 6 meses de garantia
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="pt-3 border-t border-black/[0.06] flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => openProductStudio(item)}
                                className="h-8 px-3.5 rounded-[10px] bg-[#1D1D1F] hover:bg-[#323236] text-white text-[12px] font-medium transition-colors cursor-pointer"
                              >
                                Configurar e cotar
                              </button>

                              {hasSpotlightPage(item) ? (
                                <button
                                  type="button"
                                  onClick={() => openProductSpotlight(item)}
                                  className="inline-flex items-center gap-0.5 text-[12.5px] font-normal text-[#0066CC] hover:underline cursor-pointer"
                                >
                                  <span>Explorar</span>
                                  <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onClose();
                                    const condLabel =
                                      cardCond === 'seminovo' ? 'Seminovo' : 'Lacrado';
                                    onOpenDrawer(
                                      [item.variant.title, activeColor.name, condLabel]
                                        .filter(Boolean)
                                        .join(' · ')
                                    );
                                  }}
                                  className="inline-flex items-center gap-0.5 text-[12.5px] font-normal text-[#0066CC] hover:underline cursor-pointer"
                                >
                                  <span>Consultar</span>
                                  <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                              )}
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
                        Mostrar todos os modelos
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenDrawer(query.trim() || undefined);
                        }}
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

          {/* Barra Flutuante do Comparador */}
          <AnimatePresence>
            {!activeProduct && !compareOpen && compareItems.length > 0 && (
              <motion.div
                key="catalog-compare-bar"
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.28, ease: APPLE_EASE } }}
                exit={{ opacity: 0, y: 24, transition: { duration: 0.2, ease: APPLE_EASE } }}
                className="fixed bottom-5 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-2rem)] max-w-[540px] rounded-full bg-[#1D1D1F]/95 md:backdrop-blur-xl text-white px-4 py-2.5 shadow-[0_20px_50px_rgba(0,0,0,0.28)] border border-white/10 flex items-center justify-between gap-3"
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
                          loading="lazy"
                          decoding="async"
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
                    onClick={() => {
                      skipNextScrollResetRef.current = false;
                      setCompareOpen(true);
                      onSyncNavState?.(
                        {
                          view: 'compare',
                          compareUids: compareItems.map((c) => c.uid),
                          category: selectedCategory,
                        },
                        'push'
                      );
                    }}
                    className="h-8 px-4 rounded-full bg-[#0071E3] disabled:bg-white/15 disabled:text-white/40 hover:bg-[#0077ED] text-white text-[12px] font-semibold transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    Comparar agora
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          </div>
        </div>
  ) : null;

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
}
