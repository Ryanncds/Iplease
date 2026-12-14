import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, Check, ChevronDown, MapPin, Search, ShieldCheck, ShoppingBag, Truck, X } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/iplease';
import { FLAT_CATALOG_ITEMS, normalizeQuery } from '../lib/catalogSearch';
import {
  PAYMENT_TERMS,
  TRADE_IN_SUGGESTIONS,
  evaluateTradeIn,
  getCapacityPrice,
  getDefaultPricedStorage,
  resolveProductStartingPrice,
  type PricingCondition,
} from '../data/pricing';
import {
  formatBRL,
  formatDeltaBRL,
  formatInstallment,
  formatRangeBRL,
} from '../lib/pricingFormat';
import { lockPageScroll, unlockPageScroll } from '../lib/scrollLock';
import { addItemToBag } from '../lib/storeState';
import { useFocusTrap } from '../hooks/useFocusTrap';
import { AppleColorMorphImage } from './AppleColorMorphImage';

interface ReserveDrawerProps {
  open: boolean;
  initialModel?: string;
  onClose: () => void;
  onOpenBag?: () => void;
}

type FamilyKey = 'iphone' | 'mac' | 'ipad' | 'audio';

interface ColorOption {
  name: string;
  hex: string;
  image: string;
}

interface QuoteModelOption {
  uid: string;
  category: string;
  label: string;
  family: FamilyKey;
  tier: 'Lacrado' | 'Seminovo' | 'Lacrado · Seminovo';
  storages: string[];
  subtitle: string;
  colors: ColorOption[];
}

const FAMILY_TABS: Array<{ key: FamilyKey; label: string }> = [
  { key: 'iphone', label: 'iPhone' },
  { key: 'mac', label: 'Mac' },
  { key: 'ipad', label: 'iPad' },
  { key: 'audio', label: 'Watch & Áudio' },
];

function getFamilyTabLabel(key: FamilyKey): string {
  return FAMILY_TABS.find((t) => t.key === key)?.label ?? 'Apple';
}

function getModelCategoryLabel(opt: QuoteModelOption): string {
  if (opt.family === 'iphone') return 'iPhone';
  if (opt.family === 'mac') return 'Mac';
  if (opt.family === 'ipad') return 'iPad';
  const low = opt.label.toLowerCase();
  if (low.includes('watch')) return 'Apple Watch';
  if (low.includes('airpods')) return 'AirPods';
  return 'Acessórios';
}

const QUOTE_MODELS: QuoteModelOption[] = FLAT_CATALOG_ITEMS.map((item) => {
  const family: FamilyKey =
    item.category === 'iPhone'
      ? 'iphone'
      : item.category === 'Mac'
      ? 'mac'
      : item.category === 'iPad'
      ? 'ipad'
      : 'audio';
  const tier: QuoteModelOption['tier'] =
    item.supportsLacrado && item.supportsSeminovo
      ? 'Lacrado · Seminovo'
      : item.supportsSeminovo
      ? 'Seminovo'
      : 'Lacrado';
  return {
    uid: item.uid,
    category: item.category,
    label: item.variant.title,
    family,
    tier,
    storages: item.variant.options.length > 0 ? item.variant.options : ['Padrão'],
    subtitle: item.variant.specLine,
    colors: item.variant.colors.map((c) => ({
      name: c.name,
      hex: c.hex,
      image: c.image,
    })),
  };
});

function getOptionLabelForModel(opt: QuoteModelOption): string {
  if (opt.category === 'Apple Watch') return 'Tamanho e conectividade';
  if (opt.category === 'Mac') return 'Memória e armazenamento';
  if (opt.category === 'AirPods' || opt.category === 'Acessórios') return 'Versão';
  return 'Armazenamento';
}

function resolveColorIdxFromRaw(opt: QuoteModelOption, raw?: string): number {
  if (!raw || opt.colors.length === 0) return 0;
  const targetPart = raw.split(/\(Upgrade de |— Com Troca/i)[0] ?? raw;
  const normRaw = normalizeQuery(targetPart);
  if (!normRaw) return 0;

  // Match exact full color name first (longest first)
  const indexed = opt.colors
    .map((c, idx) => ({ idx, norm: normalizeQuery(c.name) }))
    .sort((a, b) => b.norm.length - a.norm.length);
  for (const c of indexed) {
    if (c.norm && normRaw.includes(c.norm)) return c.idx;
  }
  // Common shorthand aliases (e.g., "Prata" -> "Prateado", "Glacial" -> "Azul Glacial")
  const aliases: Array<[RegExp, RegExp]> = [
    [/\bglacial\b/, /glacial/],
    [/\bprata\b/, /pratead|prata/],
    [/\bbordo\b/, /bordo/],
    [/\bpreto\b/, /preto|meia-noite|grafite|cinza/],
    [/\bbranco\b/, /branco|estelar/],
    [/\bdourado\b/, /dourad|deserto/],
    [/\bazul\b/, /azul/],
    [/\bverde\b/, /verde|salvia/],
    [/\brosa\b/, /rosa/],
    [/\broxo\b/, /roxo|lavanda/],
    [/\blaranja\b/, /laranja/],
  ];
  for (const [rawRe, colorRe] of aliases) {
    if (rawRe.test(normRaw)) {
      const hit = indexed.find((c) => colorRe.test(c.norm));
      if (hit) return hit.idx;
    }
  }
  return 0;
}

function resolveStorageFromRaw(opt: QuoteModelOption, raw?: string): string | null {
  if (!raw || opt.storages.length === 0) return null;
  const targetPart = raw.split(/\(Upgrade de |— Com Troca/i)[0] ?? raw;
  const normRaw = normalizeQuery(targetPart);
  if (!normRaw) return null;
  for (const st of opt.storages) {
    const normSt = normalizeQuery(st);
    if (normSt && normRaw.includes(normSt)) return st;
  }
  return null;
}

const CONDITIONS = [
  { id: 'lacrado', label: 'Novo Lacrado', desc: '1 ano de garantia mundial Apple' },
  { id: 'seminovo', label: 'Seminovo', desc: '6 meses de garantia · bateria conforme estoque' },
  { id: 'troca', label: 'Troca Inteligente', desc: 'Use seu usado como entrada' },
] as const;

const LOCATIONS = [
  { id: 'jundiai', label: 'Golden Office Jundiaí', desc: 'Retirada privativa · 09h às 20h', icon: MapPin },
  { id: 'campolimpo', label: 'Campo Limpo Paulista', desc: 'Retirada rápida · 09h às 20h', icon: MapPin },
  { id: 'brasil', label: 'Entrega Jundiaí/Região & Brasil', desc: 'Entrega na sua casa ou envio segurado', icon: Truck },
] as const;

function extractTradeInFromRaw(raw?: string): string {
  if (!raw) return '';
  const match = raw.match(/\(Upgrade de ([^)]+)\)/i);
  return match ? match[1].trim() : '';
}

const QUOTE_MODELS_BY_LENGTH = [...QUOTE_MODELS].sort((a, b) => b.label.length - a.label.length);

function resolveExplicitOption(raw?: string): QuoteModelOption | null {
  if (!raw) return null;
  // Usa apenas o trecho do modelo alvo (antes de "(Upgrade de ...)" ou "— Com Troca") para o usado nunca sobrescrever o novo
  const targetOnly = raw.split(/\(Upgrade de |— Com Troca/i)[0].trim();
  const lower = targetOnly.toLowerCase();
  if (!lower) return null;

  const exact = QUOTE_MODELS_BY_LENGTH.find((m) => lower.includes(m.label.toLowerCase()));
  if (exact) return exact;

  if (lower.includes('macbook air')) {
    return QUOTE_MODELS.find((m) => m.label.toLowerCase().includes('macbook air')) ?? QUOTE_MODELS.find((m) => m.family === 'mac') ?? null;
  }
  if (lower.includes('macbook') || lower.includes('mac')) {
    return QUOTE_MODELS.find((m) => m.family === 'mac') ?? null;
  }
  if (lower.includes('ipad air')) {
    return QUOTE_MODELS.find((m) => m.label.toLowerCase().includes('ipad air')) ?? null;
  }
  if (lower.includes('ipad mini')) {
    return QUOTE_MODELS.find((m) => m.label.toLowerCase().includes('ipad mini')) ?? null;
  }
  if (lower.includes('ipad')) {
    return QUOTE_MODELS.find((m) => m.family === 'ipad') ?? null;
  }
  if (lower.includes('watch series') || lower.includes('s12') || lower.includes('series 1')) {
    return QUOTE_MODELS.find((m) => m.label.toLowerCase().includes('watch series')) ?? QUOTE_MODELS.find((m) => m.label.includes('Watch')) ?? null;
  }
  if (lower.includes('watch se')) {
    return QUOTE_MODELS.find((m) => m.label.toLowerCase().includes('watch se')) ?? null;
  }
  if (lower.includes('watch')) {
    return QUOTE_MODELS.find((m) => m.label.includes('Watch')) ?? null;
  }
  if (lower.includes('airpods max')) {
    return QUOTE_MODELS.find((m) => m.label.includes('AirPods Max')) ?? null;
  }
  if (lower.includes('airpods 4')) {
    return QUOTE_MODELS.find((m) => m.label === 'AirPods 4') ?? null;
  }
  if (lower.includes('airpods')) {
    return QUOTE_MODELS.find((m) => m.label.includes('AirPods Pro')) ?? null;
  }
  if (lower.includes('pencil')) return QUOTE_MODELS.find((m) => m.label.includes('Pencil')) ?? null;
  if (lower.includes('airtag')) return QUOTE_MODELS.find((m) => m.label.includes('AirTag')) ?? null;
  if (lower.includes('magsafe')) return QUOTE_MODELS.find((m) => m.label.includes('MagSafe')) ?? null;
  if (lower.includes('duo')) return QUOTE_MODELS.find((m) => m.label.includes('Duo')) ?? null;
  if (lower.includes('18 pro max')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 18 Pro Max') ?? null;
  if (lower.includes('18 pro') || lower.includes('iphone 18')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 18 Pro') ?? null;
  if (lower.includes('iphone air') || lower.includes('17 air')) return QUOTE_MODELS.find((m) => m.label === 'iPhone Air') ?? null;
  if (lower.includes('17e')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 17e') ?? null;
  if (lower.includes('17 pro max')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 17 Pro Max') ?? null;
  if (lower.includes('17 pro')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 17 Pro') ?? null;
  if (lower.includes('17')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 17') ?? null;
  if (lower.includes('16e')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 16e') ?? null;
  if (lower.includes('16 pro max')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 16 Pro Max') ?? null;
  if (lower.includes('16 pro')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 16 Pro') ?? null;
  if (lower.includes('16 plus')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 16 Plus') ?? null;
  if (lower.includes('16')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 16') ?? null;
  if (lower.includes('15 pro max')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 15 Pro Max') ?? null;
  if (lower.includes('15 pro')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 15 Pro') ?? null;
  if (lower.includes('15 plus')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 15 Plus') ?? null;
  if (lower.includes('15')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 15') ?? null;
  if (lower.includes('14 pro max')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 14 Pro Max') ?? null;
  if (lower.includes('14 pro')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 14 Pro') ?? null;
  if (lower.includes('14 plus')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 14 Plus') ?? null;
  if (lower.includes('14')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 14') ?? null;
  if (lower.includes('13 pro max')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 13 Pro Max') ?? null;
  if (lower.includes('13 pro')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 13 Pro') ?? null;
  if (lower.includes('13 mini')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 13 mini') ?? null;
  if (lower.includes('13')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 13') ?? null;
  if (lower.includes('12 pro max')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 12 Pro Max') ?? null;
  if (lower.includes('12 pro')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 12 Pro') ?? null;
  if (lower.includes('12 mini')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 12 mini') ?? null;
  if (lower.includes('12')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 12') ?? null;
  if (lower.includes('11 pro max')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 11 Pro Max') ?? null;
  if (lower.includes('11 pro')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 11 Pro') ?? null;
  if (lower.includes('11')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 11') ?? null;
  return null;
}

export function ReserveDrawer({ open, initialModel, onClose, onOpenBag }: ReserveDrawerProps) {
  const initialExplicit = useMemo(() => resolveExplicitOption(initialModel), [initialModel]);
  const initialOpt = initialExplicit ?? QUOTE_MODELS[0];
  const [step, setStep] = useState<'choose' | 'configure'>(initialExplicit ? 'configure' : 'choose');
  const [family, setFamily] = useState<FamilyKey>(initialOpt.family);
  const [selectedLabel, setSelectedLabel] = useState<string>(initialOpt.label);
  const [colorIdx, setColorIdx] = useState<number>(() => resolveColorIdxFromRaw(initialOpt, initialModel));
  const [storage, setStorage] = useState<string>(() => resolveStorageFromRaw(initialOpt, initialModel) ?? initialOpt.storages[0]);
  const [modality, setModality] = useState<PricingCondition>('lacrado');
  const [includeTradeIn, setIncludeTradeIn] = useState<boolean>(false);
  const [tradeInDevice, setTradeInDevice] = useState<string>('');
  const [locationId, setLocationId] = useState<(typeof LOCATIONS)[number]['id']>('jundiai');
  const [pickerOpen, setPickerOpen] = useState<boolean>(false);
  const [pickerSearch, setPickerSearch] = useState<string>('');
  const [addedFeedback, setAddedFeedback] = useState<boolean>(false);
  const pickerRef = useRef<HTMLDivElement | null>(null);
  const dialogSectionRef = useRef<HTMLElement | null>(null);

  useFocusTrap(dialogSectionRef, open);

  const presetMode = useMemo(() => {
    const low = normalizeQuery(initialModel ?? '');
    if (low.includes('pix')) return 'pix' as const;
    if (low.includes('18x') || low.includes('cartao')) return 'card' as const;
    if (low.includes('entrada com') || low.includes('troca')) return 'tradein' as const;
    return 'default' as const;
  }, [initialModel]);

  useEffect(() => {
    if (!open) return;
    const explicit = resolveExplicitOption(initialModel);
    const resolved = explicit ?? QUOTE_MODELS[0];
    setStep(explicit ? 'configure' : 'choose');
    setFamily(explicit ? resolved.family : 'iphone');
    setSelectedLabel(resolved.label);
    setColorIdx(resolveColorIdxFromRaw(resolved, initialModel));
    setPickerOpen(false);
    setPickerSearch('');
    setAddedFeedback(false);
    const rawLower = (initialModel ?? '').toLowerCase();
    const extractedTradeIn = extractTradeInFromRaw(initialModel);
    setTradeInDevice(extractedTradeIn);
    if (rawLower.includes('envio segurado') || rawLower.includes('envio brasil')) {
      setLocationId('brasil');
    } else if (rawLower.includes('campo limpo')) {
      setLocationId('campolimpo');
    } else {
      setLocationId('jundiai');
    }
    const wantsSeminovo =
      resolved.tier === 'Seminovo' ||
      (rawLower.includes('seminovo') && !rawLower.includes('lacrado'));
    const wantsTradeIn = rawLower.includes('troca') || rawLower.includes('upgrade') || rawLower.includes('entrada com');
    const finalCond: PricingCondition =
      resolved.tier === 'Seminovo'
        ? 'seminovo'
        : resolved.tier === 'Lacrado'
        ? 'lacrado'
        : wantsSeminovo
        ? 'seminovo'
        : 'lacrado';

    setModality(finalCond);
    setIncludeTradeIn(wantsTradeIn);
    const explicitStorage = resolveStorageFromRaw(resolved, initialModel);
    setStorage(explicitStorage ?? getDefaultPricedStorage(resolved.label, resolved.storages, finalCond));
  }, [initialModel, open]);

  useEffect(() => {
    if (!open) return;
    lockPageScroll();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (pickerOpen) setPickerOpen(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      unlockPageScroll();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, pickerOpen, onClose]);

  useEffect(() => {
    if (!pickerOpen) return;
    const onDocClick = (e: PointerEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPickerOpen(false);
      }
    };
    document.addEventListener('pointerdown', onDocClick);
    return () => document.removeEventListener('pointerdown', onDocClick);
  }, [pickerOpen]);

  const familyModels = useMemo(() => {
    const base = QUOTE_MODELS.filter((m) => m.family === family);
    const q = pickerSearch.trim().toLowerCase();
    if (!q) return base;
    return QUOTE_MODELS.filter(
      (m) => m.label.toLowerCase().includes(q) || m.subtitle.toLowerCase().includes(q)
    );
  }, [family, pickerSearch]);

  const currentModel = useMemo(
    () => QUOTE_MODELS.find((m) => m.label === selectedLabel) ?? QUOTE_MODELS[0],
    [selectedLabel]
  );

  const activeColor = currentModel.colors[colorIdx] ?? currentModel.colors[0];
  const allowsLacrado = currentModel.tier !== 'Seminovo';
  const allowsSeminovo = currentModel.tier !== 'Lacrado';
  const availableModalities = useMemo(
    () =>
      CONDITIONS.filter((c) => {
        if (c.id === 'lacrado') return allowsLacrado;
        if (c.id === 'seminovo') return allowsSeminovo;
        return false;
      }),
    [allowsLacrado, allowsSeminovo]
  );

  useEffect(() => {
    if (!allowsLacrado && modality === 'lacrado') {
      setModality('seminovo');
    } else if (!allowsSeminovo && modality === 'seminovo') {
      setModality('lacrado');
    }
  }, [allowsLacrado, allowsSeminovo, modality]);

  const handleFamilySwitch = (nextFamily: FamilyKey) => {
    setFamily(nextFamily);
    setPickerSearch('');
    setPickerOpen(false);
    setAddedFeedback(false);
    const first = QUOTE_MODELS.find((m) => m.family === nextFamily) ?? QUOTE_MODELS[0];
    const effectiveNextCond: PricingCondition = first.tier === 'Seminovo' ? 'seminovo' : 'lacrado';
    setSelectedLabel(first.label);
    setColorIdx(0);
    setModality(effectiveNextCond);
    setStorage(getDefaultPricedStorage(first.label, first.storages, effectiveNextCond));
  };

  const handleModelSelect = (opt: QuoteModelOption) => {
    const effectiveNextCond: PricingCondition = opt.tier === 'Seminovo' ? 'seminovo' : 'lacrado';
    setFamily(opt.family);
    setSelectedLabel(opt.label);
    setColorIdx(0);
    setModality(effectiveNextCond);
    setStorage(getDefaultPricedStorage(opt.label, opt.storages, effectiveNextCond));
    setPickerOpen(false);
    setPickerSearch('');
    setAddedFeedback(false);
    setStep('configure');
  };

  const selectedModalityMeta =
    availableModalities.find((c) => c.id === modality) ?? availableModalities[0];
  const selectedLocation = LOCATIONS.find((l) => l.id === locationId) ?? LOCATIONS[0];

  const activePricingCond: PricingCondition = !allowsLacrado
    ? 'seminovo'
    : !allowsSeminovo
    ? 'lacrado'
    : modality;
  const baseCapPrice = getCapacityPrice(
    currentModel.label,
    currentModel.storages[0] ?? '',
    activePricingCond
  );
  const currentCapPrice = getCapacityPrice(currentModel.label, storage, activePricingCond);

  const handleAddToBag = () => {
    addItemToBag({
      productUid: currentModel.uid,
      title: currentModel.label,
      category: currentModel.category,
      colorName: activeColor.name,
      colorHex: activeColor.hex,
      image: activeColor.image,
      storage,
      condition: activePricingCond === 'seminovo' ? 'Seminovo' : 'Lacrado',
      includeTradeIn,
      tradeInDevice: includeTradeIn && tradeInDevice.trim() ? tradeInDevice.trim() : undefined,
    });
    setAddedFeedback(true);
    if (onOpenBag) {
      onClose();
      onOpenBag();
    }
  };

  const tradeInEval = useMemo(
    () =>
      evaluateTradeIn({
        targetModel: currentModel.label,
        targetCondition: activePricingCond,
        targetPix: currentCapPrice?.precoPix ?? null,
        targetCartao: currentCapPrice?.precoCartao ?? null,
        rawTradeInDevice: includeTradeIn ? tradeInDevice : '',
      }),
    [currentModel.label, activePricingCond, currentCapPrice, includeTradeIn, tradeInDevice]
  );

  const quickTradeInOptions = useMemo(() => {
    const base = TRADE_IN_SUGGESTIONS.filter((m) =>
      activePricingCond === 'seminovo'
        ? m.toLowerCase() !== currentModel.label.toLowerCase()
        : true
    );
    return base.slice(0, 6);
  }, [activePricingCond, currentModel.label]);

  const handleConfirm = () => {
    const priceLine = currentCapPrice?.precoPix
      ? `\n• Ref. site: ${formatBRL(currentCapPrice.precoPix)} Pix${
          currentCapPrice.precoCartao
            ? ` ou ${formatInstallment(currentCapPrice.precoCartao, PAYMENT_TERMS.maxInstallments)} (${formatBRL(currentCapPrice.precoCartao)})`
            : ''
        }`
      : '';
    const tradeLine = includeTradeIn
      ? tradeInDevice.trim()
        ? `\n• Aparelho na troca: ${tradeInDevice.trim()} (${tradeInEval.headline}${
            tradeInEval.diffPixMin !== null && tradeInEval.diffPixMax !== null
              ? ` · ${tradeInEval.detail}`
              : ''
          })`
        : '\n• Troca Inteligente: Sim (aparelho a informar)'
      : '';

    const msg = `Olá iPlease! Quero receber o orçamento de hoje para:\n• Produto: ${currentModel.label} · ${activeColor.name} (${storage})\n• Condição: ${selectedModalityMeta?.label ?? (activePricingCond === 'seminovo' ? 'Seminovo' : 'Novo Lacrado')}${priceLine}${tradeLine}\n• Atendimento: ${selectedLocation.label}`;
    window.open(buildWhatsAppUrl(msg), '_blank', 'noopener,noreferrer');
    onClose();
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    open ? (
      <motion.div
        key="reserve-drawer-root"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.2 } }}
        style={{ pointerEvents: 'auto' }}
        className="fixed inset-0 z-[1100] flex items-end md:items-center justify-center md:p-6"
      >
        {/* Backdrop cinematográfico */}
        <motion.div
          key="reserve-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          onClick={onClose}
          className="fixed inset-0 bg-[#0B0C10]/45 md:backdrop-blur-md"
        />

        {/* Apple Atelier Split-Stage Configurator (sem cara de checkout Stripe) */}
        <motion.section
          ref={dialogSectionRef}
          key="reserve-atelier"
          role="dialog"
          aria-modal="true"
          aria-label="Configurar orçamento iPlease"
          initial={{ opacity: 0, y: 28, scale: 0.975 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.32, ease: [0.32, 0.72, 0, 1] }}
          className={`relative z-10 w-full max-w-[940px] max-h-[92dvh] md:max-h-[680px] md:h-[660px] bg-white rounded-t-[28px] md:rounded-[32px] shadow-[0_-10px_40px_rgba(0,0,0,0.18)] md:shadow-[0_40px_120px_-24px_rgba(0,0,0,0.45)] flex flex-col overflow-hidden text-[#1D1D1F] ${
            step === 'configure' ? 'md:grid md:grid-cols-12' : ''
          }`}
        >
            {step === 'choose' ? (
              /* ==================== ETAPA 1: SELETOR VISUAL APPLE STORE ==================== */
              <div className="flex-1 min-h-0 flex flex-col bg-white">
                {/* Topo limpo */}
                <div className="px-5 sm:px-7 pt-5 pb-3.5 border-b border-black/[0.06] flex items-start justify-between gap-4 shrink-0">
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6E6E73]">
                      <span className="font-semibold text-[#1D1D1F]">
                        <span className="text-[#00A82D]">i</span>Please
                      </span>
                      <span>·</span>
                      <span>{pickerSearch.trim() ? 'Busca' : getFamilyTabLabel(family)}</span>
                    </div>
                    <h2 className="mt-1 text-[20px] sm:text-[26px] font-semibold tracking-[-0.035em] text-[#1D1D1F] leading-tight">
                      {presetMode === 'pix'
                        ? 'Simulação à vista no Pix — escolha o modelo'
                        : presetMode === 'card'
                        ? 'Simulação em até 18× — escolha o modelo'
                        : presetMode === 'tradein'
                        ? 'Simular entrada com usado — escolha o modelo'
                        : 'Qual modelo você procura hoje?'}
                    </h2>
                    {presetMode === 'pix' && (
                      <p className="mt-0.5 text-[12px] text-[#6E6E73]">
                        Valores estimativos de referência à vista no Pix · condição final confirmada no WhatsApp.
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Fechar configurador"
                    className="w-10 h-10 rounded-full bg-[#F5F5F7] hover:bg-[#E8E8ED] text-[#1D1D1F] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4 stroke-[2.2]" />
                  </button>
                </div>

                {/* Abas de família + busca rápida */}
                <div className="px-5 sm:px-7 py-3 border-b border-black/[0.05] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0 bg-[#FBFBFD]">
                  <div className="flex items-center gap-1 p-1 rounded-full bg-[#EFEFF3] overflow-x-auto no-scrollbar">
                    {FAMILY_TABS.map((tab) => {
                      const active = tab.key === family && !pickerSearch.trim();
                      return (
                        <button
                          key={`choose-${tab.key}`}
                          type="button"
                          onClick={() => {
                            setFamily(tab.key);
                            setPickerSearch('');
                          }}
                          className={`relative h-8 px-3.5 rounded-full text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-white text-[#1D1D1F] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.12)] font-semibold'
                              : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative sm:w-[240px]">
                    <Search className="w-3.5 h-3.5 text-[#6E6E73] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      aria-label="Buscar modelo de aparelho Apple"
                      value={pickerSearch}
                      onChange={(e) => setPickerSearch(e.target.value)}
                      placeholder="Buscar modelo (ex: iPhone 15)"
                      className="w-full h-9 pl-9 pr-3.5 rounded-full bg-white border border-black/[0.09] text-[16px] sm:text-[12.5px] text-[#1D1D1F] placeholder:text-[#6E6E73] focus:outline-none focus:border-[#1D1D1F]/35"
                    />
                  </div>
                </div>

                {/* Grade visual de modelos */}
                <div className="flex-1 overflow-y-auto overscroll-contain px-5 sm:px-7 py-4 sm:py-5">
                  {familyModels.length === 0 ? (
                    <div className="py-12 px-4 text-center flex flex-col items-center justify-center gap-3">
                      <p className="text-[14px] font-medium text-[#1D1D1F]">
                        Nenhum modelo encontrado para &ldquo;{pickerSearch.trim()}&rdquo;.
                      </p>
                      <p className="text-[12.5px] text-[#6E6E73] max-w-xs">
                        Limpe a busca ou chame direto no WhatsApp que a gente verifica o estoque na hora.
                      </p>
                      <button
                        type="button"
                        onClick={() => setPickerSearch('')}
                        className="mt-1 h-10 px-5 rounded-full bg-[#1D1D1F] text-white text-[12.5px] font-medium hover:bg-[#0071E3] transition-colors cursor-pointer"
                      >
                        Limpar busca
                      </button>
                    </div>
                  ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3.5">
                    {familyModels.map((opt) => {
                      const tileCond: PricingCondition = opt.tier === 'Seminovo' ? 'seminovo' : 'lacrado';
                      const tileStart = resolveProductStartingPrice(opt.label, tileCond)?.price ?? null;
                      return (
                      <button
                        key={`tile-${opt.label}`}
                        type="button"
                        onClick={() => handleModelSelect(opt)}
                        className="group rounded-2xl bg-[#F5F5F7]/85 hover:bg-[#ECECF1] border border-black/[0.05] hover:border-black/15 p-3 sm:p-4 flex flex-col items-center text-center transition-all duration-200 cursor-pointer"
                      >
                        <div className="h-[82px] sm:h-[98px] w-full flex items-center justify-center mb-2.5">
                          <img
                            src={opt.colors[0].image}
                            alt={opt.label}
                            loading="lazy"
                            decoding="async"
                            className="max-h-full max-w-[85%] object-contain drop-shadow-[0_12px_18px_rgba(15,23,42,0.14)] transition-transform duration-300 group-hover:scale-[1.06]"
                          />
                        </div>

                        <div className="flex items-center justify-center gap-1 mb-1.5">
                          {opt.colors.slice(0, 4).map((c) => (
                            <span
                              key={c.name}
                              className="w-2 h-2 rounded-full border border-black/15"
                              style={{ backgroundColor: c.hex }}
                            />
                          ))}
                        </div>

                        <span className="text-[12.5px] sm:text-[13px] font-semibold tracking-[-0.015em] text-[#1D1D1F] leading-snug">
                          {opt.label}
                        </span>
                        <span className="mt-0.5 text-[10.5px] text-[#6E6E73]">
                          {tileStart?.precoPix ? `Desde ${formatBRL(tileStart.precoPix)} Pix` : opt.tier}
                        </span>
                      </button>
                      );
                    })}
                  </div>
                  )}
                </div>

                {/* Rodapé de ajuda para quem ainda está em dúvida */}
                <div className="px-5 sm:px-7 py-3.5 pb-[max(16px,env(safe-area-inset-bottom))] border-t border-black/[0.06] bg-[#FBFBFD] flex flex-col sm:flex-row items-center justify-between gap-2.5 shrink-0">
                  <span className="text-[12px] text-[#6E6E73] text-center sm:text-left">
                    Ainda em dúvida qual combina com o seu uso?
                  </span>
                  <a
                    href={buildWhatsAppUrl('Olá iPlease! Estou em dúvida sobre qual modelo Apple escolher. Pode me ajudar?')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-9 px-4 rounded-full bg-[#1D1D1F] hover:bg-black text-white text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <span>Pedir recomendação no WhatsApp</span>
                    <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.2]" />
                  </a>
                </div>
              </div>
            ) : (
            <>
            {/* ==================== MOBILE COMPACT HEADER (< md: apenas) ==================== */}
            <div className="md:hidden shrink-0 bg-white border-b border-black/[0.06]">
              <div className="flex justify-center pt-2 pb-1">
                <span aria-hidden="true" className="w-9 h-1 rounded-full bg-black/15" />
              </div>
              <div className="px-5 pb-4 pt-1.5 flex items-center gap-3.5">
                <div className="w-14 h-14 shrink-0 rounded-2xl bg-[#F5F5F7] p-1.5 flex items-center justify-center">
                  <img
                    src={activeColor.image}
                    alt={`${currentModel.label} ${activeColor.name}`}
                    decoding="async"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[17px] font-semibold tracking-[-0.025em] text-[#1D1D1F] truncate leading-tight">
                      {currentModel.label}
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setPickerOpen(false);
                        setStep('choose');
                      }}
                      className="text-[12.5px] font-medium text-[#0071E3] hover:underline shrink-0 cursor-pointer"
                    >
                      Trocar
                    </button>
                  </div>
                  <p className="text-[12px] text-[#6E6E73] truncate mt-0.5">
                    {activeColor.name}
                  </p>
                  {currentModel.colors.length > 0 && (
                    <div className="mt-2 flex items-center gap-2.5 pl-0.5">
                      {currentModel.colors.map((c, idx) => {
                        const picked = idx === colorIdx;
                        return (
                          <button
                            key={`mob-${c.name}`}
                            type="button"
                            onClick={() => setColorIdx(idx)}
                            aria-label={`Acabamento ${c.name}`}
                            className={`relative before:content-[''] before:absolute before:-inset-1.5 w-[18px] h-[18px] rounded-full transition-all cursor-pointer ${
                              picked
                                ? 'ring-[2px] ring-offset-[2px] ring-offset-white ring-[#1D1D1F]'
                                : 'ring-1 ring-black/15 opacity-90'
                            }`}
                            style={{ backgroundColor: c.hex }}
                          />
                        );
                      })}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fechar configurador"
                  className="w-8 h-8 shrink-0 rounded-full bg-[#F5F5F7] hover:bg-[#E8E8ED] text-[#1D1D1F] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4 stroke-[2.2]" />
                </button>
              </div>
            </div>

            {/* ==================== COLUNA ESQUERDA: PALCO VIVO DE ESTÚDIO (DESKTOP) ==================== */}
            <div
              className="hidden md:flex relative md:col-span-5 shrink-0 flex-col justify-between px-5 pt-4 pb-3.5 md:p-8 overflow-hidden border-b md:border-b-0 md:border-r border-black/[0.06]"
              style={{
                background: 'linear-gradient(180deg, #F7F8FA 0%, #EFF1F6 58%, #E6E9F0 100%)',
              }}
            >
              {/* Key-light superior de estúdio */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(ellipse 90% 55% at 50% 0%, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0) 70%)',
                }}
              />

              {/* Aura cromática viva sincronizada com o acabamento escolhido */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-all duration-700 ease-out"
                style={{
                  background: `radial-gradient(circle at 50% 48%, ${activeColor.hex}2B 0%, ${activeColor.hex}0D 42%, transparent 72%)`,
                }}
              />

              {/* Topo do palco: assinatura minimalista + fechar no mobile */}
              <div className="relative z-20 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[12px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
                    <span className="text-[#00A82D]">i</span>Please
                  </span>
                  <span className="text-[11px] text-[#6E6E73]">·</span>
                  <span className="text-[11px] font-medium text-[#6E6E73]">
                    <span className="text-[#1D1D1F] font-semibold">
                      {getModelCategoryLabel(currentModel)}
                    </span>{' '}
                    | {currentModel.tier}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fechar configurador"
                  className="md:hidden w-8 h-8 rounded-full bg-white/85 hover:bg-white border border-black/[0.08] text-[#1D1D1F] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4 stroke-[2.2]" />
                </button>
              </div>

              {/* Palco central com Apple Color Morph */}
              <div className="relative z-10 my-2 md:my-0 h-[124px] sm:h-[168px] md:h-[310px] w-full flex items-center justify-center px-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-1 md:bottom-4 left-1/2 -translate-x-1/2 w-[56%] h-4 rounded-full blur-[10px]"
                  style={{
                    background: 'radial-gradient(ellipse at center, rgba(17,17,20,0.20) 0%, transparent 74%)',
                  }}
                />
                <AppleColorMorphImage
                  src={activeColor.image}
                  alt={`${currentModel.label} ${activeColor.name}`}
                  accentHex={activeColor.hex}
                  preloadUrls={currentModel.colors.map((c) => c.image)}
                  imgClassName="drop-shadow-[0_22px_34px_rgba(15,23,42,0.18)]"
                />
              </div>

              {/* Swatches Apple físicos + Nome do acabamento animado */}
              <div className="relative z-20 flex flex-col items-center text-center">
                {currentModel.colors.length > 0 && (
                  <div className="flex items-center justify-center gap-2.5">
                    {currentModel.colors.map((c, idx) => {
                      const picked = idx === colorIdx;
                      return (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => setColorIdx(idx)}
                          title={c.name}
                          aria-label={`Acabamento ${c.name}`}
                          className={`relative before:content-[''] before:absolute before:-inset-1.5 w-[22px] h-[22px] rounded-full transition-all duration-200 cursor-pointer ${
                            picked
                              ? 'scale-110 ring-[2px] ring-offset-[2.5px] ring-offset-[#EAEDF3] ring-[#1D1D1F]'
                              : 'ring-1 ring-black/15 hover:scale-105 opacity-90 hover:opacity-100'
                          }`}
                          style={{
                            backgroundColor: c.hex,
                            boxShadow:
                              'inset 0 1.5px 3px rgba(0,0,0,0.24), inset 0 -1px 1.5px rgba(255,255,255,0.36)',
                          }}
                        />
                      );
                    })}
                  </div>
                )}

                <div className="mt-2.5 h-5 overflow-hidden flex items-center justify-center">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={`${currentModel.label}-${activeColor.name}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="text-[12.5px] font-medium text-[#1D1D1F]"
                    >
                      {activeColor.name}
                    </motion.span>
                  </AnimatePresence>
                </div>

                <p className="mt-1 text-[11.5px] text-[#6E6E73] max-w-[290px] leading-snug">
                  {currentModel.subtitle}
                </p>
              </div>
            </div>

            {/* ==================== COLUNA DIREITA: CONFIGURADOR EDITORIAL ==================== */}
            <div className="md:col-span-7 flex-1 min-h-0 flex flex-col bg-white">
              {/* Topo: abas de família estilo segmented Apple + fechar desktop */}
              <div className="hidden md:flex px-4 sm:px-6 md:px-8 pt-3 md:pt-6 pb-2.5 md:pb-3.5 border-b border-black/[0.06] items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-1 p-1 rounded-full bg-[#F5F5F7] overflow-x-auto no-scrollbar">
                  {FAMILY_TABS.map((tab) => {
                    const active = tab.key === family;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => handleFamilySwitch(tab.key)}
                        className={`relative h-8 px-3.5 rounded-full text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          active ? 'text-[#1D1D1F]' : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="atelier-family-pill"
                            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                            className="absolute inset-0 rounded-full bg-white shadow-[0_2px_8px_-2px_rgba(0,0,0,0.12)]"
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fechar configurador"
                  className="hidden md:flex w-9 h-9 rounded-full bg-[#F5F5F7] hover:bg-[#E8E8ED] text-[#1D1D1F] items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4 stroke-[2.2]" />
                </button>
              </div>

              {/* Corpo editorial com respiro real */}
              <div className="flex-1 overflow-y-auto overscroll-contain px-5 sm:px-6 md:px-8 py-4 sm:py-5 md:py-6 space-y-5 sm:space-y-6">
                {/* MODELO — Headline editorial + trocador inline elegante (Desktop; no Mobile fica no cabeçalho) */}
                <div ref={pickerRef} className="hidden md:block relative">
                  <div className="flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-[11px] font-medium text-[#6E6E73] block">
                        Modelo selecionado
                      </span>
                      <h3 className="text-[19px] sm:text-[26px] font-semibold tracking-[-0.035em] text-[#1D1D1F] leading-tight truncate mt-0.5">
                        {currentModel.label}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setPickerOpen(false);
                          setStep('choose');
                        }}
                        className="h-8 sm:h-9 px-3 rounded-full bg-[#F5F5F7] hover:bg-[#EBEBF0] text-[#1D1D1F] sm:text-[#515154] hover:text-[#1D1D1F] text-[12px] font-medium inline-flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span className="sm:hidden">Trocar</span>
                        <span className="hidden sm:inline">Todos</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPickerOpen((prev) => !prev)}
                        aria-expanded={pickerOpen}
                        className="hidden sm:inline-flex h-9 px-3.5 rounded-full bg-[#F5F5F7] hover:bg-[#EBEBF0] text-[#1D1D1F] text-[12px] font-medium items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <span>{pickerOpen ? 'Fechar' : 'Trocar'}</span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 text-[#515154] transition-transform duration-200 ${
                            pickerOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Painel de escolha de modelo limpo (estilo Apple Store) */}
                  <AnimatePresence>
                    {pickerOpen && (
                      <motion.div
                        key="reserve-model-picker"
                        initial={{ opacity: 0, y: -6, scale: 0.985 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.985 }}
                        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                        className="mt-3 rounded-2xl bg-[#FBFBFD] border border-black/[0.09] shadow-[0_18px_44px_-16px_rgba(15,23,42,0.2)] overflow-hidden"
                      >
                        <div className="px-3 py-2 border-b border-black/[0.06] flex items-center gap-2 bg-white">
                          <Search className="w-3.5 h-3.5 text-[#6E6E73] shrink-0" />
                          <input
                            type="text"
                            aria-label="Buscar aparelho Apple na lista"
                            value={pickerSearch}
                            onChange={(e) => setPickerSearch(e.target.value)}
                            placeholder={`Buscar em +${QUOTE_MODELS.length} aparelhos Apple...`}
                            className="w-full h-8 text-[16px] sm:text-[13px] bg-transparent text-[#1D1D1F] placeholder:text-[#6E6E73] focus:outline-none"
                          />
                        </div>
                        <div className="max-h-[195px] overflow-y-auto overscroll-contain p-1.5 space-y-0.5">
                          {familyModels.length === 0 ? (
                            <div className="py-5 px-3 text-center">
                              <p className="text-[12px] text-[#6E6E73]">
                                Nenhum modelo para &ldquo;{pickerSearch.trim()}&rdquo;.
                              </p>
                              <button
                                type="button"
                                onClick={() => setPickerSearch('')}
                                className="mt-2 h-8 px-3.5 rounded-full bg-[#EFEFF3] text-[11.5px] font-medium text-[#1D1D1F] hover:bg-[#E2E2E8] transition-colors cursor-pointer"
                              >
                                Limpar busca
                              </button>
                            </div>
                          ) : familyModels.map((opt) => {
                            const isSel = opt.label === currentModel.label;
                            return (
                              <button
                                key={opt.label}
                                type="button"
                                onClick={() => handleModelSelect(opt)}
                                className={`w-full px-3 py-2 rounded-xl text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                                  isSel
                                    ? 'bg-[#1D1D1F] text-white'
                                    : 'text-[#1D1D1F] hover:bg-black/[0.04]'
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="text-[12.5px] font-medium truncate">{opt.label}</div>
                                  <div
                                    className={`text-[10.5px] truncate ${
                                      isSel ? 'text-white/65' : 'text-[#6E6E73]'
                                    }`}
                                  >
                                    {opt.tier}
                                  </div>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                  {opt.colors.slice(0, 4).map((c) => (
                                    <span
                                      key={c.name}
                                      className="w-2.5 h-2.5 rounded-full border border-black/15"
                                      style={{ backgroundColor: c.hex }}
                                    />
                                  ))}
                                  {isSel && <Check className="w-3.5 h-3.5 ml-1 text-white" />}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* ARMAZENAMENTO — Controle segmentado iOS/Apple */}
                <div>
                  <div className="flex items-baseline justify-between mb-2 gap-2">
                    <span className="text-[12.5px] font-semibold tracking-[-0.01em] text-[#1D1D1F]">
                      {getOptionLabelForModel(currentModel)}
                    </span>
                    <span className="text-[11px] text-[#6E6E73] tabular-nums">
                      {currentCapPrice?.precoPix
                        ? `${formatBRL(currentCapPrice.precoPix)} Pix`
                        : 'Confirmar via WhatsApp'}
                    </span>
                  </div>
                  <div
                    className="p-1 rounded-[12px] bg-[#F2F2F7] grid gap-1"
                    style={{
                      gridTemplateColumns: `repeat(${Math.min(currentModel.storages.length, 3)}, minmax(0, 1fr))`,
                    }}
                  >
                    {currentModel.storages.map((cap, capIdx) => {
                      const active = cap === storage;
                      const capP = getCapacityPrice(currentModel.label, cap, activePricingCond);
                      const delta =
                        capIdx > 0 && capP?.precoPix && baseCapPrice?.precoPix
                          ? capP.precoPix - baseCapPrice.precoPix
                          : null;
                      return (
                        <button
                          key={cap}
                          type="button"
                          onClick={() => setStorage(cap)}
                          className={`min-h-[42px] py-1 px-1.5 rounded-[9px] text-center transition-all cursor-pointer ${
                            active
                              ? 'bg-white text-[#1D1D1F] shadow-[0_1px_4px_rgba(0,0,0,0.08)]'
                              : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                          }`}
                        >
                          <div className="text-[12.5px] font-medium tracking-[-0.01em] leading-tight">
                            {cap}
                          </div>
                          {capP?.precoPix ? (
                            <div className="text-[10px] text-[#6E6E73] tabular-nums leading-tight mt-0.5">
                              {delta !== null && delta !== 0 ? formatDeltaBRL(delta) : formatBRL(capP.precoPix)}
                            </div>
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* MODALIDADE + TROCA INTELIGENTE — Desacoplados para total clareza */}
                <div>
                  <div className="flex items-baseline justify-between mb-2 gap-2">
                    <span className="text-[12.5px] font-semibold tracking-[-0.01em] text-[#1D1D1F]">
                      Condição do aparelho
                    </span>
                    <span className="text-[11px] text-[#86868B] truncate">
                      {selectedModalityMeta?.desc ?? ''}
                    </span>
                  </div>
                  <div
                    className={`p-1 rounded-[12px] bg-[#F2F2F7] grid gap-1 ${
                      availableModalities.length === 1 ? 'grid-cols-1' : 'grid-cols-2'
                    }`}
                  >
                    {availableModalities.map((item) => {
                      const active = item.id === activePricingCond;
                      const shortLabel = item.id === 'lacrado' ? 'Novo Lacrado' : 'Seminovo';
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            const nextM: PricingCondition =
                              item.id === 'seminovo' ? 'seminovo' : 'lacrado';
                            setModality(nextM);
                            if (!currentModel.storages.includes(storage)) {
                              setStorage(
                                getDefaultPricedStorage(currentModel.label, currentModel.storages, nextM)
                              );
                            }
                          }}
                          className={`h-9 px-2 rounded-[9px] text-[12.5px] font-medium tracking-[-0.01em] transition-all cursor-pointer ${
                            active
                              ? 'bg-white text-[#1D1D1F] shadow-[0_1px_4px_rgba(0,0,0,0.08)]'
                              : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                          }`}
                        >
                          {shortLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* TROCA INTELIGENTE */}
                <div>
                  <div className="flex items-baseline justify-between mb-2 gap-2">
                    <span className="text-[12.5px] font-semibold tracking-[-0.01em] text-[#1D1D1F]">
                      Troca Inteligente
                    </span>
                    <span className="text-[11px] text-[#86868B] truncate">
                      {includeTradeIn ? 'Abatimento estimado na loja' : 'Compra direta'}
                    </span>
                  </div>
                  <div className="p-1 rounded-[12px] bg-[#F2F2F7] grid grid-cols-2 gap-1">
                    <button
                      type="button"
                      onClick={() => setIncludeTradeIn(false)}
                      className={`h-9 px-2 rounded-[9px] text-[12.5px] font-medium tracking-[-0.01em] transition-all cursor-pointer ${
                        !includeTradeIn
                          ? 'bg-white text-[#1D1D1F] shadow-[0_1px_4px_rgba(0,0,0,0.08)]'
                          : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                      }`}
                    >
                      Sem troca
                    </button>
                    <button
                      type="button"
                      onClick={() => setIncludeTradeIn(true)}
                      className={`h-9 px-2 rounded-[9px] text-[12.5px] font-medium tracking-[-0.01em] transition-all cursor-pointer ${
                        includeTradeIn
                          ? 'bg-white text-[#1D1D1F] shadow-[0_1px_4px_rgba(0,0,0,0.08)]'
                          : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                      }`}
                    >
                      Usar meu usado
                    </button>
                  </div>

                  <AnimatePresence>
                    {includeTradeIn && (
                      <motion.div
                        key="reserve-tradein-panel"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="pt-2.5 space-y-2">
                          <div className="relative">
                            <input
                              type="text"
                              aria-label="Modelo e estado do seu aparelho para troca"
                              value={tradeInDevice}
                              onChange={(e) => setTradeInDevice(e.target.value)}
                              placeholder="Digite seu aparelho (ex: iPhone 15 Pro)"
                              className="w-full h-11 pl-3.5 pr-9 rounded-[12px] bg-[#F5F5F7] border border-black/[0.06] text-[16px] sm:text-[13px] text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:bg-white focus:border-[#0071E3]/45 transition-colors"
                            />
                            {tradeInDevice && (
                              <button
                                type="button"
                                onClick={() => setTradeInDevice('')}
                                aria-label="Limpar aparelho de troca"
                                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-black/[0.08] hover:bg-black/[0.15] text-[#1D1D1F] flex items-center justify-center cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
                            {quickTradeInOptions.map((sug) => {
                              const activeSug =
                                tradeInDevice.trim().toLowerCase() === sug.toLowerCase();
                              return (
                                <button
                                  key={sug}
                                  type="button"
                                  onClick={() => setTradeInDevice(sug)}
                                  className={`shrink-0 h-7 px-2.5 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
                                    activeSug
                                      ? 'bg-[#1D1D1F] text-white border-[#1D1D1F]'
                                      : 'bg-white text-[#48484E] border-black/[0.1] hover:border-black/25'
                                  }`}
                                >
                                  {sug}
                                </button>
                              );
                            })}
                          </div>

                          {tradeInEval.status !== 'empty' && (
                            <div
                              className={`px-3.5 py-2.5 rounded-xl text-[11.5px] space-y-1 border ${
                                tradeInEval.status === 'same-model'
                                  ? 'bg-[#FFF8EB] border-[#E5B85C]/40 text-[#4A3800]'
                                  : tradeInEval.status === 'exceeds-target'
                                  ? 'bg-[#F0F7FF] border-[#0071E3]/25 text-[#1D1D1F]'
                                  : 'bg-[#F5F5F7] border-black/[0.06] text-[#1D1D1F]'
                              }`}
                            >
                              <div className="font-semibold leading-snug">
                                {tradeInEval.headline}
                              </div>
                              <div className="text-[#48484E] leading-snug tabular-nums">
                                {tradeInEval.detail}
                                {tradeInEval.diffCartaoMin !== null &&
                                  tradeInEval.diffCartaoMax !== null &&
                                  ` (${formatInstallment(tradeInEval.diffCartaoMin)} a ${formatInstallment(tradeInEval.diffCartaoMax)})`}
                              </div>
                              <div className="text-[10.5px] text-[#6E6E73] leading-snug">
                                {tradeInEval.disclaimer}
                              </div>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* ATENDIMENTO — Controle segmentado iOS/Apple */}
                <div>
                  <div className="flex items-baseline justify-between mb-2 gap-2">
                    <span className="text-[12.5px] font-semibold tracking-[-0.01em] text-[#1D1D1F]">
                      Recebimento
                    </span>
                    <span className="text-[11px] text-[#86868B] truncate">
                      {selectedLocation.desc}
                    </span>
                  </div>
                  <div className="p-1 rounded-[12px] bg-[#F2F2F7] grid grid-cols-3 gap-1">
                    {LOCATIONS.map((loc) => {
                      const active = loc.id === locationId;
                      const Icon = loc.icon;
                      const shortTitle =
                        loc.id === 'jundiai'
                          ? 'Jundiaí'
                          : loc.id === 'campolimpo'
                          ? 'Campo Limpo'
                          : 'Entrega';
                      return (
                        <button
                          key={loc.id}
                          type="button"
                          onClick={() => setLocationId(loc.id)}
                          className={`h-9 px-2 rounded-[9px] flex items-center justify-center gap-1 sm:gap-1.5 text-[11.5px] sm:text-[12px] font-medium tracking-[-0.01em] transition-all cursor-pointer ${
                            active
                              ? 'bg-white text-[#1D1D1F] shadow-[0_1px_4px_rgba(0,0,0,0.08)]'
                              : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{shortTitle}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Rodapé Fixo */}
              <div className="px-5 sm:px-6 md:px-8 pt-3.5 pb-[max(20px,env(safe-area-inset-bottom))] border-t border-black/[0.06] bg-white shrink-0">
                <div className="flex items-center justify-between text-[12px] mb-2.5 gap-3">
                  <div className="min-w-0">
                    <div className="font-semibold text-[#1D1D1F] truncate tabular-nums">
                      {includeTradeIn &&
                      tradeInEval.diffPixMin !== null &&
                      tradeInEval.diffPixMax !== null ? (
                        <>
                          <span className="text-[#007A22]">
                            Dif. est. {formatRangeBRL(tradeInEval.diffPixMin, tradeInEval.diffPixMax)} Pix
                          </span>
                          {currentCapPrice?.precoPix && (
                            <span className="text-[11px] font-normal text-[#6E6E73]">
                              {' '}
                              · ref. {formatBRL(currentCapPrice.precoPix)}
                            </span>
                          )}
                        </>
                      ) : includeTradeIn && tradeInEval.status !== 'empty' ? (
                        <>
                          <span>Avaliação na loja</span>
                          {currentCapPrice?.precoPix ? (
                            <span className="text-[11px] font-normal text-[#6E6E73]">
                              {' '}
                              · ref. {formatBRL(currentCapPrice.precoPix)} Pix
                            </span>
                          ) : null}
                        </>
                      ) : (
                        <>
                          {currentCapPrice?.precoPix
                            ? `${formatBRL(currentCapPrice.precoPix)} Pix`
                            : 'Confirmar via WhatsApp'}
                          {currentCapPrice?.precoCartao
                            ? ` · ${formatInstallment(currentCapPrice.precoCartao, PAYMENT_TERMS.maxInstallments)}`
                            : ''}
                        </>
                      )}
                    </div>
                    <div className="text-[11px] text-[#6E6E73] truncate">
                      {currentModel.label} · {activePricingCond === 'seminovo' ? 'Seminovo' : 'Lacrado'} · {activeColor.name} · {storage}
                    </div>
                  </div>
                  <span className="shrink-0 text-[11px] text-[#6E6E73] hidden sm:inline">
                    {selectedLocation.label}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleAddToBag}
                    className="flex-1 h-12 rounded-[12px] bg-[#0071E3] hover:bg-[#0077ED] active:scale-[0.99] text-white font-semibold text-[14px] tracking-[-0.01em] flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4 stroke-[2]" />
                    <span>{addedFeedback ? 'Adicionado à Sacola' : 'Adicionar à Sacola'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirm}
                    className="h-12 px-4 sm:px-5 rounded-[12px] bg-[#1D1D1F] hover:bg-[#000000] active:scale-[0.99] text-white font-semibold text-[13.5px] tracking-[-0.01em] flex items-center justify-center gap-1.5 transition-all cursor-pointer shrink-0"
                  >
                    <span>WhatsApp</span>
                    <ArrowUpRight className="w-4 h-4 stroke-[2.2]" />
                  </button>
                </div>

                <div className="hidden md:flex mt-2 items-center justify-center gap-1.5 text-[11px] text-[#6E6E73]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#00A82D]" />
                  <span>Todas as bandeiras em até 18× · {PAYMENT_TERMS.referenceDisclaimer}</span>
                </div>
              </div>
            </div>
            </>
            )}
        </motion.section>
      </motion.div>
    ) : null,
    document.body
  );
}
