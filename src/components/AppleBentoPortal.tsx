import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);
import { createPortal } from 'react-dom';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Instagram,
  LayoutGrid,
  Orbit,
  Search,
  X,
} from 'lucide-react';
import {
  CATALOG_PRODUCTS,
  CatalogCondition,
  CatalogProduct,
  CatalogVariant,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  buildWhatsAppUrl,
} from '../data/iplease';
import { dispatchFooterContext, IPLEASE_NAVIGATE_EVENT, type IPleaseNavigateDetail } from '../lib/footerContext';
import { lockPageScroll, unlockPageScroll } from '../lib/scrollLock';
import { AppleDotNavPill } from './AppleDotNavPill';
import { AppleColorMorphImage } from './AppleColorMorphImage';
import { FLAT_CATALOG_ITEMS, findCatalogItemByTitle } from '../lib/catalogSearch';

interface AppleBentoPortalProps {
  onOpenDrawer: (presetModel?: string) => void;
  onOpenCatalog?: (params?: { query?: string; category?: string; productUid?: string }) => void;
}

type FilterKey = 'todos' | CatalogCondition;
type ViewMode = 'carousel' | 'grid';

const IMAGE_PRELOAD_CACHE = new Map<string, HTMLImageElement>();

const FILTER_TABS: { key: FilterKey; label: string; mobileLabel: string }[] = [
  { key: 'todos', label: 'Todos', mobileLabel: 'Todos' },
  { key: 'lacrado', label: 'Lacrados', mobileLabel: 'Lacrados' },
  { key: 'seminovo', label: 'Seminovos', mobileLabel: 'Seminovos' },
  { key: 'ecossistema', label: 'Ecossistema', mobileLabel: 'Ecossistema' },
];

function getCircularOffset(index: number, activeIndex: number, total: number): number {
  if (total <= 1) return 0;
  let diff = index - activeIndex;
  const half = total / 2;
  if (diff > half) diff -= total;
  if (diff < -half) diff += total;
  return diff;
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function formatCardVariantPill(label: string, familyTitle: string): string {
  const base = label.split('·')[0].trim();
  const genMatch = familyTitle.match(/^iPhone\s+(\d{2})$/i);
  if (genMatch) {
    const gen = genMatch[1];
    if (base === gen) return gen;
    const stripped = base.replace(new RegExp(`^${gen}\s+`, 'i'), '').trim();
    if (stripped) return stripped;
  }
  return base;
}

export function AppleBentoPortal({ onOpenDrawer, onOpenCatalog }: AppleBentoPortalProps) {
  const [activeFilter, setActiveFilter] = useState<FilterKey>('todos');
  const [isFilterSwitching, setIsFilterSwitching] = useState(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<ViewMode>('carousel');
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [activeProduct, setActiveProduct] = useState<CatalogProduct | null>(null);
  const [selectedStorage, setSelectedStorage] = useState<string>('');
  const [variantByProduct, setVariantByProduct] = useState<Record<string, number>>({});
  const [colorByVariantKey, setColorByVariantKey] = useState<Record<string, number>>({});
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );
  const [dragOffsetPx, setDragOffsetPx] = useState<number>(0);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isStageHovered, setIsStageHovered] = useState<boolean>(false);
  const [isVitrineVisible, setIsVitrineVisible] = useState<boolean>(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.from('[data-vitrine-reveal]', {
        y: 30,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: el,
          start: 'top 84%',
          once: true,
          fastScrollEnd: true,
        },
      });
    }, el);

    return () => ctx.revert();
  }, []);
  const lastManualInteractRef = useRef<number>(0);
  const [interactionPauseNonce, setInteractionPauseNonce] = useState<number>(0);

  const markManualInteract = useCallback(() => {
    lastManualInteractRef.current = Date.now();
    setInteractionPauseNonce((n) => n + 1);
  }, []);

  const pointerStateRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startY: number;
    lastX: number;
    lastTime: number;
    vx: number;
    dx: number;
    lockedAxis: 'none' | 'x' | 'y';
    moved: boolean;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    lastX: 0,
    lastTime: 0,
    vx: 0,
    dx: 0,
    lockedAxis: 'none',
    moved: false,
  });
  const lastDragEndRef = useRef<number>(0);
  const lastWheelStepRef = useRef<number>(0);
  const dragRafRef = useRef<number | null>(null);
  const pendingDragPxRef = useRef<number>(0);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = (matches: boolean) => setIsMobile(matches);
    sync(mq.matches);
    const onChange = (e: MediaQueryListEvent) => sync(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const filteredProducts = useMemo(() => {
    const raw = normalizeText(searchQuery.trim());
    if (!raw) {
      if (activeFilter === 'todos') return CATALOG_PRODUCTS;
      if (activeFilter === 'ecossistema') {
        // Ecossistema completo Apple: iPhone como centro + MacBook, iPad, Apple Watch e AirPods
        return CATALOG_PRODUCTS.filter(
          (item) => item.condition === 'ecossistema' || item.id === 'familia-iphone-18'
        );
      }
      return CATALOG_PRODUCTS.filter((item) => item.condition === activeFilter);
    }

    // Expande abreviações comuns de busca ("17pm", "ip 12", "ifone", "mac", "ap", "aw", "fold")
    const expanded = raw
      .replace(/(\d{2})\s*pm\b/g, '$1 pro max')
      .replace(/\bpm\b/g, 'pro max')
      .replace(/\b(ip|ifone|iph)\b/g, 'iphone')
      .replace(/\bmac\b/g, 'macbook')
      .replace(/\bap\b/g, 'airpods')
      .replace(/\baw\b/g, 'apple watch')
      .replace(/\b(fold|dobravel)\b/g, 'duo fold');

    const tokens = expanded.split(/\s+/).filter(Boolean);
    const isPureGenNumber = /^\d{1,2}$/.test(raw);
    const hasWord = (text: string, tok: string) =>
      new RegExp(`(^|[^a-z0-9])${tok.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}([^a-z0-9]|$)`).test(text);

    // Quando o usuário digita uma busca, pesquisa no catálogo inteiro (não trava na aba Lacrado/Seminovo!)
    const scored = CATALOG_PRODUCTS.map((item) => {
      const fam = normalizeText(item.familyTitle);
      const cat = normalizeText(item.category);
      const cond = normalizeText(item.conditionLabel);
      const varTitles = normalizeText(item.variants.map((v) => `${v.label} ${v.title}`).join(' '));
      const varColors = normalizeText(
        item.variants.map((v) => v.colors.map((c) => c.name).join(' ')).join(' ')
      );
      const keywords = normalizeText(item.keywords ?? '');
      const isIphoneItem = fam.startsWith('iphone') || cat.includes('iphone');

      // Caso 1: usuário digitou apenas um número (ex.: "12", "18", "11", "6")
      // Deve casar ESTRITAMENTE com a geração do iPhone (sem puxar iPad 11", 128 GB, Series 12, etc.)
      if (isPureGenNumber) {
        if (!isIphoneItem) return { item, score: 0 };
        if (hasWord(fam, raw)) return { item, score: 120 };
        if (hasWord(varTitles, raw)) return { item, score: 90 };
        return { item, score: 0 };
      }

      // Caso 2: busca multi-palavra ou por nome/modelo/cor (ex.: "iphone", "iphone 12", "17 pro max", "ipad 11", "macbook")
      let score = 0;
      for (const tok of tokens) {
        const isNumTok = /^\d{1,2}$/.test(tok);
        let tokScore = 0;

        if (fam === tok || hasWord(fam, tok)) tokScore = 60;
        else if (hasWord(varTitles, tok)) tokScore = 45;
        else if (!isNumTok && (fam.includes(tok) || varTitles.includes(tok))) tokScore = 32;
        else if (!isNumTok && (cat.includes(tok) || hasWord(keywords, tok))) tokScore = 24;
        else if (!isNumTok && (varColors.includes(tok) || cond.includes(tok))) tokScore = 16;
        else if (isNumTok && hasWord(keywords, tok) && !isIphoneItem) tokScore = 20;

        if (tokScore === 0) return { item, score: 0 };
        score += tokScore;
      }

      // Bônus sutil se bater também com o filtro de aba ativo
      if (activeFilter !== 'todos' && item.condition === activeFilter) {
        score += 4;
      }

      return { item, score };
    })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score);

    return scored.map((entry) => entry.item);
  }, [activeFilter, searchQuery]);

  useEffect(() => {
    setActiveIndex(0);
    const raw = normalizeText(searchQuery.trim());
    if (!raw) return;

    const expanded = raw
      .replace(/(\d{2})\s*pm\b/g, '$1 pro max')
      .replace(/\bpm\b/g, 'pro max');
    const tokens = expanded.split(/\s+/).filter(Boolean);
    const wantsProMax = expanded.includes('pro max');
    const wantsPro = !wantsProMax && /\bpro\b/.test(expanded);
    const wantsPlus = /\bplus\b/.test(expanded);
    const wantsMini = /\bmini\b/.test(expanded);
    const wantsE = /\b1[67]e\b/.test(expanded);
    const wantsBaseOnly =
      !wantsProMax &&
      !wantsPro &&
      !wantsPlus &&
      !wantsMini &&
      !wantsE &&
      tokens.some((t) => /^(1[1-8])$/.test(t));

    const updates: Record<string, number> = {};
    filteredProducts.forEach((prod) => {
      if (prod.variants.length <= 1) return;
      let matchIdx = -1;
      if (wantsProMax) {
        matchIdx = prod.variants.findIndex((v) => normalizeText(v.title).includes('pro max'));
      } else if (wantsPro) {
        matchIdx = prod.variants.findIndex((v) => {
          const t = normalizeText(v.title);
          return t.includes('pro') && !t.includes('pro max');
        });
      } else if (wantsPlus) {
        matchIdx = prod.variants.findIndex((v) => normalizeText(v.title).includes('plus'));
      } else if (wantsMini) {
        matchIdx = prod.variants.findIndex((v) => normalizeText(v.title).includes('mini'));
      } else if (wantsE) {
        matchIdx = prod.variants.findIndex((v) => /1[67]e\b/.test(normalizeText(v.title)));
      } else if (wantsBaseOnly) {
        // Se o usuário digitou "iphone 16" ou "11", prioriza o modelo exato se existir, senão mantém 0
        const exactTitle = `iphone ${tokens.find((t) => /^(1[1-8])$/.test(t))}`;
        const exactIdx = prod.variants.findIndex((v) => normalizeText(v.title) === exactTitle);
        if (exactIdx >= 0 && raw.includes('iphone')) matchIdx = exactIdx;
      }
      if (matchIdx >= 0) updates[prod.id] = matchIdx;
    });

    if (Object.keys(updates).length > 0) {
      setVariantByProduct((prev) => ({ ...prev, ...updates }));
    }
  }, [searchQuery, filteredProducts]);

  const total = filteredProducts.length;
  const safeActiveIndex = total > 0 ? ((activeIndex % total) + total) % total : 0;

  // Pré-carrega todas as fotos individuais das cores do card ativo (e vizinhos) para troca instantânea
  useEffect(() => {
    if (total === 0) return;
    const indices = new Set<number>([
      safeActiveIndex,
      (safeActiveIndex + 1) % total,
      (safeActiveIndex - 1 + total) % total,
    ]);
    indices.forEach((idx) => {
      const prod = filteredProducts[idx];
      if (!prod) return;
      prod.variants.forEach((variant) => {
        variant.colors.forEach((c) => {
          if (c.image && !IMAGE_PRELOAD_CACHE.has(c.image)) {
            const img = new Image();
            img.referrerPolicy = 'no-referrer';
            img.src = c.image;
            IMAGE_PRELOAD_CACHE.set(c.image, img);
          }
        });
      });
    });
  }, [filteredProducts, safeActiveIndex, total]);

  const countByFilter = useMemo(
    () => ({
      todos: CATALOG_PRODUCTS.length,
      lacrado: CATALOG_PRODUCTS.filter((p) => p.condition === 'lacrado').length,
      seminovo: CATALOG_PRODUCTS.filter((p) => p.condition === 'seminovo').length,
      ecossistema: CATALOG_PRODUCTS.filter((p) => p.condition === 'ecossistema' || p.id === 'familia-iphone-18').length,
    }),
    []
  );

  const getVariantIdx = (product: CatalogProduct) => {
    const raw = variantByProduct[product.id] ?? 0;
    return raw < product.variants.length ? raw : 0;
  };

  const getActiveVariant = (product: CatalogProduct): CatalogVariant =>
    product.variants[getVariantIdx(product)] ?? product.variants[0];

  const getColorIdx = (product: CatalogProduct, variantIdx: number) => {
    const variant = product.variants[variantIdx] ?? product.variants[0];
    const key = `${product.id}:${variantIdx}`;
    const raw = colorByVariantKey[key] ?? 0;
    return raw < variant.colors.length ? raw : 0;
  };

  const selectVariant = (product: CatalogProduct, nextVariantIdx: number) => {
    markManualInteract();
    setVariantByProduct((prev) => ({ ...prev, [product.id]: nextVariantIdx }));
    if (activeProduct && activeProduct.id === product.id) {
      const nextVariant = product.variants[nextVariantIdx] ?? product.variants[0];
      setSelectedStorage(nextVariant.options[0] ?? '');
    }
  };

  const openInAppleBuyPage = (item: CatalogProduct) => {
    const vIdx = variantByProduct[item.id] ?? 0;
    const activeVariant = item.variants[vIdx] ?? item.variants[0];
    if (onOpenCatalog && activeVariant) {
      const matched = findCatalogItemByTitle(activeVariant.title);
      if (matched) {
        onOpenCatalog({ productUid: matched.uid, category: matched.category });
        return;
      }
      onOpenCatalog({ query: activeVariant.title });
      return;
    }
    openInAppleBuyPage(item);
  };

    const selectColor = (productId: string, variantIdx: number, nextColorIdx: number) => {
    markManualInteract();
    setColorByVariantKey((prev) => ({
      ...prev,
      [`${productId}:${variantIdx}`]: nextColorIdx,
    }));
  };

  const buildSelectionLabel = (item: CatalogProduct) => {
    const vIdx = getVariantIdx(item);
    const variant = item.variants[vIdx] ?? item.variants[0];
    const cIdx = getColorIdx(item, vIdx);
    const color = variant.colors[cIdx] ?? variant.colors[0];
    const parts = [color?.name, item.conditionLabel].filter(Boolean);
    return `${variant.title} (${parts.join(' · ')})`;
  };

  useEffect(() => {
    const onNavigate = (event: Event) => {
      const detail = (event as CustomEvent<IPleaseNavigateDetail>).detail;
      if (!detail) return;
      if (!detail.vitrineFilter && !detail.vitrineProductId) return;
      markManualInteract();
      setIsFilterSwitching(true);
      setSearchQuery('');
      const nextFilter: FilterKey = detail.vitrineFilter ?? 'todos';
      setActiveFilter(nextFilter);
      setDragOffsetPx(0);

      if (detail.vitrineProductId) {
        const list =
          nextFilter === 'todos'
            ? CATALOG_PRODUCTS
            : nextFilter === 'ecossistema'
              ? CATALOG_PRODUCTS.filter((item) => item.condition === 'ecossistema' || item.category === 'ecossistema')
              : CATALOG_PRODUCTS.filter((item) => item.condition === nextFilter);
        const prodIdx = list.findIndex((item) => item.id === detail.vitrineProductId);
        if (prodIdx >= 0) {
          setActiveIndex(prodIdx);
          const prod = list[prodIdx];
          if (detail.vitrineVariantQuery && prod.variants.length > 1) {
            const q = normalizeText(detail.vitrineVariantQuery);
            const vIdx = prod.variants.findIndex(
              (v) => normalizeText(v.label) === q || normalizeText(v.title) === q || normalizeText(v.title).includes(q)
            );
            if (vIdx >= 0) {
              setVariantByProduct((prev) => ({ ...prev, [prod.id]: vIdx }));
            }
          }
        } else {
          setActiveIndex(0);
        }
      } else {
        setActiveIndex(0);
      }

      requestAnimationFrame(() => {
        requestAnimationFrame(() => setIsFilterSwitching(false));
      });
    };
    window.addEventListener(IPLEASE_NAVIGATE_EVENT, onNavigate);
    return () => window.removeEventListener(IPLEASE_NAVIGATE_EVENT, onNavigate);
  }, []);

  const handleFilterChange = (nextFilter: FilterKey) => {
    markManualInteract();
    setIsFilterSwitching(true);
    setActiveFilter(nextFilter);
    setActiveIndex(0);
    setDragOffsetPx(0);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setIsFilterSwitching(false));
    });
    const tabMeta = FILTER_TABS.find((t) => t.key === nextFilter);
    if (tabMeta) {
      dispatchFooterContext({
        id: `vitrine-filter-${nextFilter}`,
        section: 'Vitrine',
        breadcrumb: ['iPlease®', 'Vitrine', tabMeta.label],
        highlightLabel: `Categoria selecionada na Vitrine: ${tabMeta.label}`,
        footnotes: [
          {
            symbol: '*',
            text: `Exibindo modelos de ${tabMeta.label}. Cores, capacidades e valores atualizados diariamente pelo WhatsApp (11) 95090-5981.`,
          },
          {
            symbol: '1.',
            text: 'Lacrados contam com 1 ano de garantia mundial Apple; Seminovos têm 6 meses de garantia e revisão de 30 pontos.',
          },
        ],
        quickLinks: [
          { label: 'Simular Troca Inteligente', scrollTo: '#upgrade' },
          { label: 'Ver Ecossistema 3D', scrollTo: '#ecossistema' },
          { label: `Consultar ${tabMeta.label}`, drawerPreset: `Vitrine · ${tabMeta.label}` },
        ],
      });
    }
  };

  const stepCarousel = useCallback(
    (delta: number, isAuto = false) => {
      if (total <= 1) return;
      if (!isAuto) markManualInteract();
      setActiveIndex((prev) => (((prev + delta) % total) + total) % total);
    },
    [total, markManualInteract]
  );

  // Só ativa a auto-órbita quando a vitrine está visível na tela (garante abrir sempre no iPhone 18 Pro Max!)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsVitrineVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        setIsVitrineVisible(visible);
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [markManualInteract]);

  // Vitrine viva: gira suavemente sozinha apenas quando visível e sem interação manual
  useEffect(() => {
    if (
      !isVitrineVisible ||
      viewMode !== 'carousel' ||
      total <= 1 ||
      searchQuery.trim().length > 0 ||
      activeProduct !== null ||
      isDragging ||
      isStageHovered
    ) {
      return;
    }
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    // Auto-avanço agora é controlado exclusivamente pelo AppleDotNavPill (botão Play/Pause 100% funcional!)
    return undefined;
  }, [isVitrineVisible, viewMode, total, searchQuery, activeProduct, isDragging, isStageHovered, stepCarousel]);

  useEffect(() => {
    if (!activeProduct) return;
    const v = getActiveVariant(activeProduct);
    setSelectedStorage(v.options[0] ?? '');
    lockPageScroll();
    dispatchFooterContext({
      id: `vitrine-prod-${activeProduct.id}`,
      section: 'Vitrine',
      breadcrumb: ['iPlease®', 'Vitrine', activeProduct.familyTitle],
      highlightLabel: `Detalhes do produto: ${activeProduct.familyTitle}`,
      footnotes: [
        {
          symbol: '*',
          text: `${activeProduct.familyTitle} — consulte opções de armazenamento, cores em estoque hoje e condições no Pix ou em até 18x.`,
        },
        {
          symbol: '1.',
          text: 'Você pode usar seu iPhone atual como parte do pagamento na Troca Inteligente iPlease®.',
        },
      ],
      quickLinks: [
        { label: `Reservar ${activeProduct.familyTitle}`, drawerPreset: activeProduct.familyTitle },
        { label: 'Avaliar meu usado', scrollTo: '#upgrade' },
        { label: 'Explorar Ecossistema 3D', scrollTo: '#ecossistema' },
      ],
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveProduct(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      unlockPageScroll();
      window.removeEventListener('keydown', onKeyDown);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeProduct]);

  const handleStageKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stepCarousel(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stepCarousel(-1);
    }
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if ((e.target as HTMLElement).closest('button, a, input')) return;
    const now = performance.now();
    pointerStateRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastTime: now,
      vx: 0,
      dx: 0,
      lockedAxis: 'none',
      moved: false,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const state = pointerStateRef.current;
    if (!state.active) return;

    const dx = e.clientX - state.startX;
    const dy = e.clientY - state.startY;

    if (state.lockedAxis === 'none') {
      if (Math.abs(dx) < 14 && Math.abs(dy) < 14) return;
      if (Math.abs(dx) >= Math.abs(dy) * 1.15) {
        state.lockedAxis = 'x';
        state.moved = true;
        setIsDragging(true);
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // ignore if capture unavailable
        }
      } else {
        state.lockedAxis = 'y';
        state.active = false;
        return;
      }
    }

    if (state.lockedAxis === 'x') {
      const now = performance.now();
      const dt = Math.max(1, now - state.lastTime);
      const instVx = (e.clientX - state.lastX) / dt;
      state.vx = state.vx * 0.45 + instVx * 0.55;
      state.lastX = e.clientX;
      state.lastTime = now;
      state.dx = dx;
      state.moved = true;
      pendingDragPxRef.current = Math.max(-420, Math.min(420, dx));
      if (dragRafRef.current === null) {
        dragRafRef.current = requestAnimationFrame(() => {
          dragRafRef.current = null;
          setDragOffsetPx(pendingDragPxRef.current);
        });
      }
    }
  };

  const finishDrag = (e?: React.PointerEvent<HTMLDivElement>) => {
    const state = pointerStateRef.current;
    if (!state.active && !isDragging) return;

    if (dragRafRef.current !== null) {
      cancelAnimationFrame(dragRafRef.current);
      dragRafRef.current = null;
    }
    if (e && state.pointerId !== null) {
      try {
        if (e.currentTarget.hasPointerCapture(state.pointerId)) {
          e.currentTarget.releasePointerCapture(state.pointerId);
        }
      } catch {
        // ignore
      }
    }

    if (state.lockedAxis === 'x' && Math.abs(state.dx) >= 16) {
      lastDragEndRef.current = performance.now();
      markManualInteract();
      const dx = state.dx;
      const vx = state.vx;
      const threshold = isMobile ? 34 : 46;
      const flickThreshold = 0.32;
      const stepWidth = isMobile ? 220 : 300;

      if (Math.abs(dx) >= stepWidth * 1.05) {
        stepCarousel(dx < 0 ? 2 : -2);
      } else if (dx <= -threshold || (dx <= -20 && vx <= -flickThreshold)) {
        stepCarousel(1);
      } else if (dx >= threshold || (dx >= 20 && vx >= flickThreshold)) {
        stepCarousel(-1);
      }
    }

    pointerStateRef.current = {
      active: false,
      pointerId: null,
      startX: 0,
      startY: 0,
      lastX: 0,
      lastTime: 0,
      vx: 0,
      dx: 0,
      lockedAxis: 'none',
      moved: false,
    };
    setIsDragging(false);
    setDragOffsetPx(0);
  };

  const dragStepFraction = isDragging ? dragOffsetPx / (isMobile ? 220 : 310) : 0;

  return (
    <section
      ref={sectionRef}
      id="vitrine"
      className="relative z-10 bg-[#F5F5F7] text-[#111114] pt-12 sm:pt-14 xl:pt-20 pb-20 sm:pb-28 overflow-x-clip"
    >
      <style>{`
        @keyframes ipleaseFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-5px); }
        }
        @keyframes ipleaseColorReveal {
          0% { opacity: 0.22; transform: scale(0.955); }
          100% { opacity: 1; transform: scale(1); }
        }
      `}</style>
      {/* CABEÇALHO + CONTROLE COMPACTO EM 1 LINHA */}
      <div className="relative z-10 max-w-[1380px] mx-auto px-5 sm:px-10">
        <div data-vitrine-reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-7 sm:mb-9">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-black/[0.07] shadow-[0_2px_10px_rgba(0,0,0,0.03)] text-[11.5px] font-medium text-[#1D1D1F] mb-3.5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00A82D] opacity-70" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#00A82D]" />
              </span>
              <span>Estoque real atualizado hoje · {FLAT_CATALOG_ITEMS.length} configurações oficiais</span>
            </div>
            <h2 className="text-[32px] sm:text-[46px] lg:text-[54px] tracking-[-0.035em] leading-[1.02]">
              <span className="font-semibold text-[#1D1D1F]">Escolha o Apple que muda tudo.</span>{' '}
              <span className="font-light text-[#6E6E73]">Curadoria iPlease®.</span>
            </h2>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-3 text-[12px] sm:text-[13px] text-[#6E6E73]">
              <span>Garantia Apple 1 ano nos lacrados</span>
              <span className="text-black/20">·</span>
              <span>Seminovos auditados em 34 pontos</span>
              <span className="text-black/20">·</span>
              <span>Seu Apple entra na troca</span>
              <span className="text-black/20">·</span>
              <span>Em até 18×</span>
            </div>
          </div>

          {onOpenCatalog && (
            <button
              type="button"
              onClick={() => onOpenCatalog({ category: 'Todos', query: searchQuery.trim() || undefined })}
              className="inline-flex items-center justify-center gap-1.5 h-11 px-5 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white text-[13px] sm:text-[14px] font-semibold shadow-[0_10px_26px_rgba(0,113,227,0.24)] transition-colors self-start lg:self-end shrink-0 cursor-pointer"
            >
              <span>Abrir Catálogo Oficial ({FLAT_CATALOG_ITEMS.length})</span>
              <ChevronRight className="w-4 h-4 stroke-[2.2]" />
            </button>
          )}
        </div>

        {/* Barra Única Limpa: Categorias + Busca + 3D/Grade */}
        <div data-vitrine-reveal className="flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 mb-8 sm:mb-10">
          <div className="overflow-x-auto no-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0">
            <div
              role="tablist"
              aria-label="Filtrar por modalidade"
              className="inline-flex items-center gap-1 p-1 rounded-full bg-black/[0.05] border border-black/[0.06]"
            >
              {FILTER_TABS.map((tab) => {
                const isSelected = activeFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    role="tab"
                    aria-selected={isSelected}
                    type="button"
                    onClick={() => handleFilterChange(tab.key)}
                    className={`shrink-0 h-9 px-3.5 sm:px-4 rounded-full text-xs sm:text-[13px] font-medium transition-colors duration-200 cursor-pointer flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-[#111114] text-white'
                        : 'text-[#48484E] hover:text-[#111114]'
                    }`}
                  >
                    <span className="sm:hidden">{tab.mobileLabel}</span>
                    <span className="hidden sm:inline">{tab.label}</span>
                    <span
                      className={`text-[10px] tabular-nums px-1.5 py-0.5 rounded-full ${
                        isSelected
                          ? 'bg-white/15 text-white/90'
                          : 'bg-black/[0.06] text-[#6E6E73]'
                      }`}
                    >
                      {countByFilter[tab.key]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2.5 w-full lg:w-auto">
            <div className="relative flex-1 lg:w-[290px]">
              <Search className="w-4 h-4 text-[#6E6E73] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder="Buscar modelo (ex: 17 Air, Duo, Watch)"
                aria-label="Buscar modelo Apple"
                className="w-full h-10 pl-10 pr-9 rounded-full bg-white border border-black/[0.09] text-[16px] sm:text-[13px] text-[#111114] placeholder:text-[#6E6E73] focus:outline-none focus:border-[#111114] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveIndex(0);
                  }}
                  aria-label="Limpar busca"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-black/[0.06] hover:bg-black/15 flex items-center justify-center cursor-pointer transition-colors"
                >
                  <X className="w-3 h-3 text-[#111114]" />
                </button>
              )}
            </div>

            <div className="inline-flex items-center p-1 rounded-full bg-black/[0.05] border border-black/[0.06] shrink-0">
              <button
                type="button"
                onClick={() => setViewMode('carousel')}
                aria-label="Visualização 3D"
                className={`h-9 px-3.5 rounded-full text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  viewMode === 'carousel'
                    ? 'bg-[#111114] text-white'
                    : 'text-[#58585E] hover:text-[#111114]'
                }`}
              >
                <Orbit className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">3D</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Visualização em grade"
                className={`h-9 px-3.5 rounded-full text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-[#111114] text-white'
                    : 'text-[#58585E] hover:text-[#111114]'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Grade</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ESTADO VAZIO DE BUSCA */}
      {total === 0 ? (
        <div className="max-w-[600px] mx-auto px-5 py-14 text-center">
          <div className="rounded-[26px] bg-white border border-black/[0.08] p-8 sm:p-10">
            <h3 className="text-2xl font-semibold tracking-[-0.025em] text-[#111114]">
              Procurando &ldquo;{searchQuery}&rdquo;?
            </h3>
            <p className="mt-2 text-sm text-[#6E6E73]">
              Consulte nosso estoque do dia ou encomende direto no WhatsApp.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
              <a
                href={buildWhatsAppUrl(
                  `Olá iPlease! Estou procurando ${searchQuery}. Vocês têm disponível ou sob encomenda hoje?`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="h-11 px-6 rounded-full bg-[#111114] text-white hover:bg-[#2A2A30] text-xs sm:text-[13px] font-medium inline-flex items-center gap-2 transition-colors"
              >
                <span>Consultar no WhatsApp</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveFilter('todos');
                }}
                className="h-11 px-5 rounded-full border border-black/15 text-xs sm:text-[13px] font-medium text-[#111114] hover:border-[#111114] transition-colors cursor-pointer"
              >
                Limpar busca
              </button>
            </div>
          </div>
        </div>
      ) : viewMode === 'grid' ? (
        /* MODO GRADE — FAMÍLIAS EXPANSÍVEIS COM IMAGENS OFICIAIS APPLE */
        <div className="max-w-[1380px] mx-auto px-5 sm:px-10 min-h-[540px] sm:min-h-[600px]">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredProducts.map((item) => {
              const vIdx = getVariantIdx(item);
              const activeVariant = item.variants[vIdx] ?? item.variants[0];
              const cIdx = getColorIdx(item, vIdx);
              const activeColor = activeVariant.colors[cIdx] ?? activeVariant.colors[0];
              const resolvedImage = activeColor?.image || activeVariant.image;
              const resolvedBlend = activeColor?.blendMultiply ?? activeVariant.blendMultiply ?? false;

              return (
                <article
                  key={item.id}
                  tabIndex={0}
                  role="button"
                  aria-label={`Ver ficha técnica de ${activeVariant.title}`}
                  onClick={() => openInAppleBuyPage(item)}
                  onKeyDown={(e) => {
                    if (e.target !== e.currentTarget) return;
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openInAppleBuyPage(item);
                    }
                  }}
                  className="group rounded-[26px] bg-white border border-black/[0.07] overflow-hidden flex flex-col cursor-pointer hover:shadow-[0_22px_50px_-24px_rgba(17,17,20,0.18)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111114] transition-shadow duration-300"
                >
                  <div
                    className="relative h-[248px] flex items-center justify-center overflow-hidden px-5 pt-11 pb-5"
                    style={{
                      background: 'linear-gradient(180deg, #F8F9FB 0%, #EEF0F5 56%, #E5E8F0 100%)',
                    }}
                  >
                    {/* Key-light superior de estúdio Apple */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          'radial-gradient(ellipse 82% 58% at 50% 6%, rgba(255,255,255,0.94) 0%, rgba(255,255,255,0) 70%)',
                      }}
                    />
                    {/* Aura sutil sincronizada com o acabamento escolhido */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 transition-all duration-500"
                      style={{
                        background: `radial-gradient(circle at 50% 52%, ${activeColor.aura} 0%, transparent 64%)`,
                      }}
                    />
                    {/* Plano de horizonte curvo + sombra de contato realista na base */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[34%]"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.52) 48%, rgba(226,230,239,0.55) 100%)',
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-3.5 left-1/2 -translate-x-1/2 w-[60%] h-5 rounded-full"
                      style={{
                        background: 'radial-gradient(ellipse at center, rgba(17,17,20,0.18) 0%, transparent 72%)',
                      }}
                    />
                    <AppleColorMorphImage
                      src={resolvedImage}
                      alt={`${activeVariant.title} — ${activeColor.name}`}
                      accentHex={activeColor.hex}
                      preloadUrls={activeVariant.colors.map((c) => c.image || activeVariant.image)}
                      blendMultiply={resolvedBlend}
                      imgClassName="drop-shadow-[0_12px_20px_rgba(17,17,20,0.10)] transition-transform duration-300 group-hover:scale-[1.035]"
                    />
                    <span className="absolute top-3.5 left-3.5 z-20 px-2.5 py-1 rounded-full bg-white/92 md:backdrop-blur-sm border border-black/[0.06] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#111114] shadow-[0_2px_8px_rgba(17,17,20,0.05)]">
                      {item.conditionLabel}
                    </span>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-[18px] font-semibold tracking-[-0.025em] text-[#111114] truncate">
                          {activeVariant.title}
                        </h3>
                        <span className="text-[11px] text-[#6E6E73] shrink-0">
                          {activeColor.name}
                        </span>
                      </div>

                      <p className="mt-1 text-[11.5px] text-[#6E6E73] truncate">
                        {activeVariant.specLine}
                      </p>

                      {/* Bolinhas de Cor Oficiais */}
                      <div
                        className="mt-3 flex items-center gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {activeVariant.colors.map((c, idx) => {
                          const selected = idx === cIdx;
                          return (
                            <button
                              key={c.name}
                              type="button"
                              title={c.name}
                              aria-label={`Cor ${c.name}`}
                              onClick={() => selectColor(item.id, vIdx, idx)}
                              className={`relative before:content-[''] before:absolute before:-inset-2 w-4 h-4 rounded-full border border-black/15 transition-transform cursor-pointer ${
                                selected
                                  ? 'ring-2 ring-[#111114] ring-offset-1 scale-110'
                                  : 'hover:scale-110'
                              }`}
                              style={{ backgroundColor: c.hex, boxShadow: 'inset 0 1.5px 2.5px rgba(0,0,0,0.22), inset 0 -1px 1px rgba(255,255,255,0.32)' }}
                            />
                          );
                        })}
                      </div>

                      {/* Seletor Apple de Versões da Família (1 linha limpa e deslizável) */}
                      {item.variants.length > 1 && (
                        <div
                          className="mt-3 p-1 rounded-full bg-[#F3F4F6] border border-black/[0.05] flex items-center gap-0.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {item.variants.map((v, idx) => (
                            <button
                              key={v.label}
                              type="button"
                              title={v.title}
                              onClick={() => selectVariant(item, idx)}
                              className={`h-6 px-2.5 rounded-full text-[10.5px] font-medium whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer ${
                                idx === vIdx
                                  ? 'bg-[#111114] text-white shadow-[0_2px_6px_rgba(17,17,20,0.18)]'
                                  : 'text-[#58585E] hover:text-[#111114]'
                              }`}
                            >
                              {formatCardVariantPill(v.label, item.familyTitle)}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenDrawer(buildSelectionLabel(item));
                        }}
                        className="flex-1 h-9 px-3 rounded-xl bg-[#111114] text-white hover:bg-[#2B2B31] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <span>Consultar hoje</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          openInAppleBuyPage(item);
                        }}
                        className="h-9 px-3 rounded-xl border border-black/14 text-[#111114] hover:border-[#111114] text-xs font-medium transition-colors cursor-pointer"
                      >
                        Configurar
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      ) : (
        /* MODO 3D — CARROSSEL CURVO ESTÁVEL (ZERO FLICKER, FOTOS OFICIAIS APPLE CENTRADAS) */
        <div className="relative max-w-[1440px] mx-auto min-h-[540px] sm:min-h-[600px]">
          {total > 1 && (
            <>
              <button
                type="button"
                onClick={() => stepCarousel(-1)}
                aria-label="Modelo anterior"
                className="absolute left-2.5 sm:left-8 top-1/2 -translate-y-1/2 z-40 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/92 md:backdrop-blur-md border border-black/12 shadow-[0_10px_28px_rgba(17,17,20,0.12)] text-[#111114] hover:bg-[#111114] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => stepCarousel(1)}
                aria-label="Próximo modelo"
                className="absolute right-2.5 sm:right-8 top-1/2 -translate-y-1/2 z-40 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/92 md:backdrop-blur-md border border-black/12 shadow-[0_10px_28px_rgba(17,17,20,0.12)] text-[#111114] hover:bg-[#111114] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          <div
            tabIndex={0}
            role="region"
            aria-roledescription="carrossel 3D"
            aria-label="Catálogo Apple iPlease"
            onKeyDown={handleStageKeyDown}
            onPointerDown={onPointerDown}
            onWheel={(e) => {
              const absX = Math.abs(e.deltaX);
              const absY = Math.abs(e.deltaY);
              if (absX > 4 || absY > 12) {
                markManualInteract();
              }
              if (absX > 18 && absX > absY * 1.15) {
                const now = performance.now();
                if (now - lastWheelStepRef.current > 320) {
                  lastWheelStepRef.current = now;
                  stepCarousel(e.deltaX > 0 ? 1 : -1);
                }
              }
            }}
            onPointerMove={onPointerMove}
            onPointerUp={(e) => finishDrag(e)}
            onPointerCancel={(e) => finishDrag(e)}
            onPointerEnter={() => setIsStageHovered(true)}
            onPointerLeave={() => {
              if (!pointerStateRef.current.active) {
                setIsStageHovered(false);
              }
            }}
            className="relative h-[525px] sm:h-[575px] w-full flex items-center justify-center select-none outline-none cursor-grab active:cursor-grabbing"
            style={{
              perspective: isMobile ? '1100px' : '1550px',
              touchAction: 'pan-y',
            }}
          >
            <div
              className="relative w-full h-full flex items-center justify-center"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {filteredProducts.map((item, idx) => {
                const rawOffset = getCircularOffset(idx, safeActiveIndex, total);
                const offset = rawOffset + dragStepFraction;
                const absOffset = Math.abs(offset);
                const isCenter = rawOffset === 0;
                const isVisible = isMobile ? absOffset <= 1.65 : absOffset <= 2.45;

                const xStep = isMobile ? 236 : 338;
                const translateX =
                  offset * xStep -
                  Math.sign(offset) * Math.max(0, absOffset - 1) * (isMobile ? 22 : 40);
                const translateZ = isCenter
                  ? 0
                  : -Math.pow(absOffset, 1.35) * (isMobile ? 105 : 138);
                const rotateY = -Math.max(-42, Math.min(42, offset * (isMobile ? 18 : 20)));
                const scale = Math.max(0.7, 1 - absOffset * (isMobile ? 0.13 : 0.12));
                const opacity = !isVisible
                  ? 0
                  : absOffset < 0.5
                    ? 1
                    : absOffset < 1.5
                      ? isMobile
                        ? 0.56
                        : 0.86
                      : 0.44;
                const zIndex = Math.round(40 - absOffset * 10);

                const vIdx = getVariantIdx(item);
                const activeVariant = item.variants[vIdx] ?? item.variants[0];
                const cIdx = getColorIdx(item, vIdx);
                const activeColor = activeVariant.colors[cIdx] ?? activeVariant.colors[0];
                const resolvedImage = activeColor?.image || activeVariant.image;
              const resolvedBlend = activeColor?.blendMultiply ?? activeVariant.blendMultiply ?? false;

                return (
                  <article
                    key={item.id}
                    tabIndex={isVisible ? 0 : -1}
                    role="button"
                    aria-label={isCenter ? `Ver ficha técnica de ${activeVariant.title}` : `Selecionar ${activeVariant.title}`}
                    onClick={() => {
                      if (pointerStateRef.current.moved || performance.now() - lastDragEndRef.current < 120) return;
                      if (isCenter) {
                        markManualInteract();
                        openInAppleBuyPage(item);
                      } else {
                        markManualInteract();
                        setActiveIndex(idx);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.target !== e.currentTarget) return;
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        markManualInteract();
                        if (isCenter) {
                          openInAppleBuyPage(item);
                        } else {
                          setActiveIndex(idx);
                        }
                      }
                    }}
                    style={{
                      transform: `translate3d(${translateX.toFixed(2)}px, 0px, ${translateZ.toFixed(
                        2
                      )}px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(4)})`,
                      opacity,
                      zIndex,
                      isolation: 'isolate',
                      pointerEvents: isVisible ? 'auto' : 'none',
                      transformStyle: 'flat',
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                      transition: isFilterSwitching
                        ? 'none'
                        : isDragging
                          ? 'opacity 0.2s ease'
                          : 'transform 0.58s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.38s ease',
                      willChange: isVisible ? 'transform, opacity' : 'auto',
                    }}
                    className={`absolute w-[292px] sm:w-[348px] h-[500px] sm:h-[546px] rounded-[28px] overflow-hidden bg-white border border-black/[0.08] flex flex-col text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111114] ${
                      isCenter
                        ? 'shadow-[0_32px_72px_-26px_rgba(17,17,20,0.22)]'
                        : 'shadow-[0_16px_38px_-22px_rgba(17,17,20,0.12)]'
                    }`}
                  >
                    {/* Palco Ciclorama de Estúdio Apple — Luz Superior + Aura da Cor + Sombra de Contato */}
                    <div
                      className="relative h-[53%] w-full flex items-center justify-center overflow-hidden shrink-0 px-6 sm:px-7 pt-11 pb-5"
                      style={{
                        background: 'linear-gradient(180deg, #F8F9FB 0%, #EEF0F5 56%, #E4E8F0 100%)',
                      }}
                    >
                      {/* Softbox superior difuso */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            'radial-gradient(ellipse 84% 56% at 50% 6%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0) 70%)',
                        }}
                      />
                      {/* Brilho sutil sincronizado com a cor selecionada */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 transition-all duration-500"
                        style={{
                          background: `radial-gradient(circle at 50% 50%, ${activeColor.aura} 0%, transparent 64%)`,
                        }}
                      />
                      {/* Arco sutil de estúdio arquitetônico + reflexo de mesa */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-[33%]"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.56) 46%, rgba(224,228,238,0.58) 100%)',
                        }}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-3.5 left-1/2 -translate-x-1/2 w-[62%] h-5 rounded-full"
                        style={{
                          background: 'radial-gradient(ellipse at center, rgba(17,17,20,0.20) 0%, transparent 72%)',
                        }}
                      />

                      <AppleColorMorphImage
                        src={resolvedImage}
                        alt={`${activeVariant.title} — ${activeColor.name}`}
                        accentHex={activeColor.hex}
                        preloadUrls={activeVariant.colors.map((c) => c.image || activeVariant.image)}
                        blendMultiply={resolvedBlend}
                        imgClassName={
                          !isMobile && isCenter && !isDragging
                            ? 'hover:-translate-y-1 transition-transform duration-300'
                            : ''
                        }
                      />

                      <span className="absolute top-4 left-4 z-20 px-2.5 py-1 rounded-full bg-white/92 md:backdrop-blur-sm border border-black/[0.06] text-[10px] font-semibold uppercase tracking-[0.12em] text-[#111114] shadow-[0_2px_8px_rgba(17,17,20,0.05)]">
                        {item.conditionLabel}
                      </span>
                    </div>

                    {/* Base Editorial Branca Pura: Título Dinâmico + Specs + Cores + Sub-modelos + Ações */}
                    <div className="flex-1 bg-white px-5 sm:px-6 py-4 flex flex-col justify-between">
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="text-[20px] sm:text-[22px] font-semibold tracking-[-0.03em] text-[#111114] leading-tight truncate">
                            {activeVariant.title}
                          </h3>
                          <span className="text-[11px] font-medium text-[#6E6E73] shrink-0">
                            {activeColor.name}
                          </span>
                        </div>

                        <p className="mt-1 text-[11.5px] text-[#6E6E73] truncate">
                          {activeVariant.specLine}
                        </p>

                        {/* Seletor de Cores Oficiais Apple */}
                        <div
                          className="mt-2.5 flex items-center gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {activeVariant.colors.map((c, idxColor) => {
                            const selected = idxColor === cIdx;
                            return (
                              <button
                                key={c.name}
                                type="button"
                                title={c.name}
                                aria-label={`Selecionar cor ${c.name}`}
                                onClick={() => selectColor(item.id, vIdx, idxColor)}
                                className={`relative before:content-[''] before:absolute before:-inset-2 w-4 h-4 rounded-full border border-black/15 transition-transform duration-150 cursor-pointer ${
                                  selected
                                    ? 'ring-2 ring-[#111114] ring-offset-2 scale-110'
                                    : 'hover:scale-110 opacity-85 hover:opacity-100'
                                }`}
                                style={{ backgroundColor: c.hex, boxShadow: 'inset 0 1.5px 2.5px rgba(0,0,0,0.22), inset 0 -1px 1px rgba(255,255,255,0.32)' }}
                              />
                            );
                          })}
                        </div>

                        {/* Seletor Apple de Versões da Família (1 linha limpa e deslizável) */}
                        {item.variants.length > 1 && (
                          <div
                            className="mt-3 p-1 rounded-full bg-[#F3F4F6] border border-black/[0.05] flex items-center gap-0.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                            onClick={(e) => e.stopPropagation()}
                            onPointerDown={(e) => e.stopPropagation()}
                          >
                            {item.variants.map((v, idxVar) => {
                              const selected = idxVar === vIdx;
                              return (
                                <button
                                  key={v.label}
                                  type="button"
                                  title={v.title}
                                  onClick={() => selectVariant(item, idxVar)}
                                  className={`h-6 px-2.5 rounded-full text-[10.5px] font-medium whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer ${
                                    selected
                                      ? 'bg-[#111114] text-white shadow-[0_2px_6px_rgba(17,17,20,0.18)]'
                                      : 'text-[#58585E] hover:text-[#111114]'
                                  }`}
                                >
                                  {formatCardVariantPill(v.label, item.familyTitle)}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {(() => {
                        const ctaFocus = isDragging
                          ? Math.max(0, Math.min(1, 1 - absOffset * 1.45))
                          : isCenter
                            ? 1
                            : 0;
                        const ctaOffsetY = ((1 - ctaFocus) * 8).toFixed(2);
                        const ctaScale = (0.96 + ctaFocus * 0.04).toFixed(3);
                        return (
                          <div
                            aria-hidden={!isCenter}
                            className="flex items-center gap-2 pt-2"
                            style={{
                              opacity: ctaFocus,
                              transform: `translate3d(0, ${ctaOffsetY}px, 0) scale(${ctaScale})`,
                              pointerEvents: isCenter ? 'auto' : 'none',
                              transition: isFilterSwitching || isDragging
                                ? 'none'
                                : 'opacity 0.42s cubic-bezier(0.22, 1, 0.36, 1), transform 0.48s cubic-bezier(0.22, 1, 0.36, 1)',
                            }}
                          >
                            <button
                              type="button"
                              tabIndex={isCenter ? 0 : -1}
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenDrawer(buildSelectionLabel(item));
                              }}
                              className="flex-1 h-10 px-3.5 rounded-xl bg-[#111114] text-white hover:bg-[#2A2A30] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                            >
                              <span>Consultar hoje</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </button>

                            <button
                              type="button"
                              tabIndex={isCenter ? 0 : -1}
                              onClick={(e) => {
                                e.stopPropagation();
                                openInAppleBuyPage(item);
                              }}
                              className="h-10 px-3.5 rounded-xl border border-black/14 text-[#111114] hover:border-[#111114] text-xs font-medium transition-colors cursor-pointer"
                            >
                              Configurar
                            </button>
                          </div>
                        );
                      })()}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* Pílula Minimalista Estilo Apple (Zero bolinhas/números poluídos) */}
          <div className="max-w-[1380px] mx-auto px-4 sm:px-10 mt-3 flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4">
            <div className="hidden sm:block w-24" aria-hidden="true" />

            <div className="mx-auto">
              <AppleDotNavPill
                items={filteredProducts.map((item) => ({ id: item.id, label: item.familyTitle }))}
                activeIndex={safeActiveIndex}
                onSelect={(idx) => {
                  markManualInteract();
                  setActiveIndex(idx);
                }}
                onAdvance={() => stepCarousel(1, true)}
                durationMs={8500}
                externalPaused={Boolean(activeProduct) || isDragging || isStageHovered || searchQuery.trim().length > 0}
              />
            </div>

            <button
              type="button"
              onClick={() =>
                onOpenCatalog ? onOpenCatalog({ category: 'Todos' }) : setViewMode('grid')
              }
              className="py-2 px-3 text-xs font-semibold text-[#0071E3] hover:underline inline-flex items-center gap-1 transition-colors cursor-pointer shrink-0"
            >
              <span>Ver todos ({FLAT_CATALOG_ITEMS.length})</span>
              <ChevronRight className="w-3.5 h-3.5 stroke-[2.2]" />
            </button>
          </div>
        </div>
      )}

      {/* BANNER CINEMATOGRÁFICO DE CONVERSÃO → CATÁLOGO OFICIAL APPLE STORE */}
      {onOpenCatalog && (
        <div className="max-w-[1380px] mx-auto px-5 sm:px-10 mt-12 sm:mt-16">
          <div className="relative overflow-hidden rounded-[28px] sm:rounded-[34px] bg-[#0B0B0E] text-white p-7 sm:p-11 lg:p-12 border border-white/[0.08] shadow-[0_28px_70px_-24px_rgba(11,11,14,0.45)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-20 w-[420px] h-[420px] rounded-full opacity-35 blur-3xl"
              style={{
                background:
                  'radial-gradient(circle, rgba(0,113,227,0.55) 0%, rgba(0,168,45,0.22) 48%, transparent 72%)',
              }}
            />

            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 text-[11px] sm:text-[12px] font-semibold uppercase tracking-[0.1em] text-[#30D158]">
                  <span>Catálogo Oficial iPlease® · {FLAT_CATALOG_ITEMS.length} configurações</span>
                </div>
                <h3 className="text-[28px] sm:text-[38px] lg:text-[42px] font-semibold tracking-[-0.035em] leading-[1.06]">
                  Compare modelos, troque cores ao vivo e monte o seu.
                </h3>
                <p className="text-[14px] sm:text-[15px] text-white/70 max-w-xl leading-relaxed">
                  Abra a experiência completa de loja Apple com comparador lado a lado, escolha de acabamento, armazenamento, Troca Inteligente e consulta imediata no WhatsApp.
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => onOpenCatalog({ category: 'Todos' })}
                    className="h-12 px-6 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 transition-colors shadow-[0_12px_30px_rgba(0,113,227,0.38)] cursor-pointer"
                  >
                    <span>Explorar Catálogo Completo</span>
                    <ArrowUpRight className="w-4 h-4 stroke-[2.2]" />
                  </button>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {(['iPhone', 'Mac', 'iPad', 'Apple Watch', 'AirPods', 'Acessórios'] as const).map(
                      (cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => onOpenCatalog({ category: cat })}
                          className="h-9 px-3.5 rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-white/[0.1] text-[12px] font-medium text-white/90 transition-colors cursor-pointer"
                        >
                          {cat}
                        </button>
                      )
                    )}
                  </div>
                </div>
              </div>

              <div
                onClick={() => onOpenCatalog({ category: 'Todos' })}
                className="lg:col-span-5 grid grid-cols-3 gap-3 cursor-pointer group"
              >
                {[
                  { label: 'iPhone 18 Pro', img: '/catalog/iphone-18-pro-bordo.webp' },
                  { label: 'MacBook Air', img: '/catalog/macbook-air-prateado.webp' },
                  { label: 'AirPods Pro 3', img: '/catalog/airpods-pro-3.webp' },
                ].map((tile) => (
                  <div
                    key={tile.label}
                    className="rounded-2xl bg-white/[0.06] border border-white/[0.1] p-3.5 flex flex-col items-center justify-between gap-2.5 group-hover:border-white/[0.2] transition-colors"
                  >
                    <div className="h-24 sm:h-28 w-full flex items-center justify-center">
                      <img
                        src={tile.img}
                        alt={tile.label}
                        className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                        decoding="async"
                      />
                    </div>
                    <span className="text-[11px] font-medium text-white/75 text-center leading-tight">
                      {tile.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BLOCO MONOCROMÁTICO — INSTAGRAM @IPLEASEOFICIAL + TROCA DE USADO */}
      <div className="max-w-[1380px] mx-auto px-5 sm:px-10 mt-14 sm:mt-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group lg:col-span-7 rounded-[26px] bg-[#111114] text-white p-7 sm:p-9 flex flex-col sm:flex-row sm:items-end justify-between gap-6 hover:bg-[#18181D] transition-colors"
          >
            <div className="max-w-md">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-white/70">
                <Instagram className="w-4 h-4" />
                <span>{INSTAGRAM_HANDLE}</span>
              </div>
              <h3 className="mt-3 text-2xl sm:text-[30px] font-semibold tracking-[-0.03em] leading-[1.08]">
                Estoque real nos Stories todos os dias.
              </h3>
              <p className="mt-2 text-sm text-white/65 leading-relaxed">
                Veja os seminovos gravados na mão, chegadas de lacrados e entregas diárias direto
                no nosso Instagram.
              </p>
            </div>

            <span className="shrink-0 h-11 px-5 rounded-full bg-white text-[#111114] group-hover:bg-[#ECEEF2] text-[13px] font-medium inline-flex items-center justify-center gap-2 transition-colors">
              <span>Abrir Instagram</span>
              <ArrowUpRight className="w-4 h-4" />
            </span>
          </a>

          <div className="lg:col-span-5 rounded-[26px] bg-white border border-black/[0.08] p-7 sm:p-9 flex flex-col justify-between gap-6">
            <div>
              <h3 className="text-2xl sm:text-[26px] font-semibold tracking-[-0.03em] text-[#111114] leading-[1.1]">
                Seu iPhone usado entra na troca.
              </h3>
              <p className="mt-2 text-sm text-[#6E6E73] leading-relaxed">
                Avaliação na hora para abater na compra de qualquer lacrado ou seminovo.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onOpenDrawer('Upgrade com Usado — Com Troca')}
                className="h-11 px-5 rounded-full bg-[#111114] text-white hover:bg-[#2A2A30] text-[13px] font-medium inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <span>Avaliar meu usado</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL EDITORIAL — SUB-MODELOS, SPECS, CORES E ARMAZENAMENTO DINÂMICOS */}
      {activeProduct && (() => {
        const vIdx = getVariantIdx(activeProduct);
        const modalVariant = activeProduct.variants[vIdx] ?? activeProduct.variants[0];
        const cIdx = getColorIdx(activeProduct, vIdx);
        const modalColor = modalVariant.colors[cIdx] ?? modalVariant.colors[0];
        const resolvedImage = modalColor?.image || modalVariant.image;
        const resolvedBlend = modalColor?.blendMultiply ?? modalVariant.blendMultiply ?? false;

        const modalNode = (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={modalVariant.title}
            className="fixed inset-0 z-[1000] bg-black/55 md:backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-6"
            onClick={() => setActiveProduct(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="modal-editorial-reveal w-full max-w-4xl max-h-[92dvh] sm:max-h-[88dvh] bg-white text-[#111114] rounded-t-[28px] sm:rounded-[28px] border border-black/10 shadow-2xl flex flex-col overflow-hidden"
            >
              {/* Barra superior fixa (sempre visível e acima da navbar — botão Fechar grande e fácil de tocar no mobile!) */}
              <div className="shrink-0 px-5 sm:px-8 py-3.5 sm:py-4 border-b border-black/[0.08] bg-white/95 md:backdrop-blur-md flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="px-2.5 py-1 rounded-full bg-black/[0.05] text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#111114] shrink-0">
                    {activeProduct.conditionLabel}
                  </span>
                  <span className="hidden sm:inline text-xs font-medium text-[#6E6E73] truncate">
                    {activeProduct.category}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveProduct(null)}
                  aria-label="Fechar ficha do produto"
                  className="h-11 px-4 rounded-full bg-[#111114] text-white hover:bg-[#2A2A30] active:scale-95 text-xs font-medium inline-flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
                >
                  <span>Fechar</span>
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Conteúdo com rolagem interna suave (botão Fechar nunca some!) */}
              <div className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-8 pb-[max(1.5rem,env(safe-area-inset-bottom))] grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-7 items-center">
                <div className="md:col-span-5">
                  <div
                    className="relative w-full aspect-[4/3] md:aspect-[4/5] rounded-2xl overflow-hidden border border-black/[0.06] flex items-center justify-center p-5 sm:p-7"
                    style={{
                      background: 'linear-gradient(180deg, #F8F9FB 0%, #EEF0F5 56%, #E4E8F0 100%)',
                    }}
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          'radial-gradient(ellipse 84% 56% at 50% 6%, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0) 70%)',
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 transition-all duration-500"
                      style={{
                        background: `radial-gradient(circle at 50% 52%, ${modalColor.aura} 0%, transparent 66%)`,
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-3.5 left-1/2 -translate-x-1/2 w-[60%] h-5 rounded-full"
                      style={{
                        background: 'radial-gradient(ellipse at center, rgba(17,17,20,0.18) 0%, transparent 72%)',
                      }}
                    />
                    <AppleColorMorphImage
                      src={resolvedImage}
                      alt={`${modalVariant.title} — ${modalColor.name}`}
                      accentHex={modalColor.hex}
                      preloadUrls={modalVariant.colors.map((c) => c.image || modalVariant.image)}
                      blendMultiply={resolvedBlend}
                      imgClassName="drop-shadow-[0_14px_22px_rgba(17,17,20,0.11)]"
                    />
                  </div>
                </div>

                <div className="md:col-span-7 space-y-5">
                  <div>
                    <h3 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#111114]">
                      {modalVariant.title}
                    </h3>
                    <p className="mt-1 text-xs font-medium text-[#6E6E73]">
                      {modalVariant.specLine}
                    </p>
                    <p className="mt-2.5 text-sm text-[#58585E] leading-relaxed">
                      {modalVariant.description}
                    </p>
                  </div>

                  {/* Versão / Sub-modelo */}
                  {activeProduct.variants.length > 1 && (
                    <div>
                      <div className="text-xs font-medium text-[#6E6E73] mb-2">Modelo</div>
                      <div className="flex flex-wrap gap-2">
                        {activeProduct.variants.map((v, idxVar) => (
                          <button
                            key={v.label}
                            type="button"
                            onClick={() => selectVariant(activeProduct, idxVar)}
                            className={`h-9 px-3.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                              idxVar === vIdx
                                ? 'bg-[#111114] text-white border-[#111114]'
                                : 'bg-white text-[#111114] border-black/14 hover:border-[#111114]'
                            }`}
                          >
                            {v.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Cor */}
                  <div>
                    <div className="text-xs font-medium text-[#6E6E73] mb-2">
                      Cor — <span className="text-[#111114]">{modalColor.name}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      {modalVariant.colors.map((c, idxColor) => (
                        <button
                          key={c.name}
                          type="button"
                          title={c.name}
                          aria-label={c.name}
                          onClick={() => selectColor(activeProduct.id, vIdx, idxColor)}
                          className={`relative before:content-[''] before:absolute before:-inset-2 w-6 h-6 rounded-full border border-black/15 transition-transform cursor-pointer ${
                            idxColor === cIdx
                              ? 'ring-2 ring-[#111114] ring-offset-2 scale-110'
                              : 'hover:scale-110'
                          }`}
                          style={{ backgroundColor: c.hex, boxShadow: 'inset 0 1.5px 2.5px rgba(0,0,0,0.22), inset 0 -1px 1px rgba(255,255,255,0.32)' }}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Capacidade */}
                  {modalVariant.options.length > 0 && (
                    <div>
                      <div className="text-xs font-medium text-[#6E6E73] mb-2">Armazenamento</div>
                      <div className="flex flex-wrap gap-2">
                        {modalVariant.options.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setSelectedStorage(opt)}
                            className={`h-9 px-3.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                              selectedStorage === opt
                                ? 'bg-[#111114] text-white border-[#111114]'
                                : 'bg-white text-[#111114] border-black/14 hover:border-[#111114]'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
                    <a
                      href={buildWhatsAppUrl(
                        `Olá iPlease! Quero consultar disponibilidade e valor do ${modalVariant.title} (${[
                          modalColor.name,
                          selectedStorage,
                          activeProduct.conditionLabel,
                        ]
                          .filter(Boolean)
                          .join(' · ')}) hoje.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full sm:w-auto sm:flex-1 h-12 min-h-[48px] shrink-0 rounded-full bg-[#111114] text-white hover:bg-[#2A2A30] font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <span>Consultar no WhatsApp</span>
                      <ArrowUpRight className="w-4 h-4" />
                    </a>

                    <button
                      type="button"
                      onClick={() => {
                        const label = `${buildSelectionLabel(activeProduct)} — Com Troca`;
                        setActiveProduct(null);
                        onOpenDrawer(label);
                      }}
                      className="h-12 px-5 rounded-full border border-black/15 text-[#111114] hover:border-[#111114] font-medium text-sm inline-flex items-center justify-center transition-colors cursor-pointer"
                    >
                      Simular troca
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

        return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
      })()}
    </section>
  );
}
