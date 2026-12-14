import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Bookmark,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  X,
} from 'lucide-react';
import { buildWhatsAppUrl } from '../data/iplease';
import { getCapacityPrice, getStartingPrice, PAYMENT_TERMS } from '../data/pricing';
import { formatBRL, formatInstallment } from '../lib/pricingFormat';
import { lockPageScroll, unlockPageScroll } from '../lib/scrollLock';
import { useFocusTrap } from '../hooks/useFocusTrap';
import {
  STORE_CHANGE_EVENT,
  readBagItems,
  readBagPreferences,
  readSavedItems,
  removeBagItem,
  removeSavedItem,
  updateBagItemQuantity,
  writeBagPreferences,
  type BagDeliveryPref,
  type BagItem,
  type BagPaymentPref,
  type SavedItem,
} from '../lib/storeState';

export type BagDrawerTab = 'bag' | 'saved';

export interface BagProductOpenTarget {
  productUid: string;
  colorName?: string;
  storage?: string;
  condition?: 'lacrado' | 'seminovo';
  includeTradeIn?: boolean;
  tradeInDevice?: string;
}

interface AppleBagDrawerProps {
  open: boolean;
  initialTab?: BagDrawerTab;
  onClose: () => void;
  onContinueShopping: () => void;
  onOpenProduct: (target: BagProductOpenTarget) => void;
  onOpenReserveDrawer: (presetModel?: string) => void;
}

const APPLE_EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];

export function AppleBagDrawer({
  open,
  initialTab = 'bag',
  onClose,
  onContinueShopping,
  onOpenProduct,
  onOpenReserveDrawer,
}: AppleBagDrawerProps) {
  const [activeTab, setActiveTab] = useState<BagDrawerTab>(initialTab);
  const [bagItems, setBagItems] = useState<BagItem[]>(() => readBagItems());
  const [savedItems, setSavedItems] = useState<SavedItem[]>(() => readSavedItems());
  const initialPrefs = readBagPreferences();
  const [paymentPref, setPaymentPref] = useState<BagPaymentPref>(initialPrefs.paymentPref);
  const [deliveryPref, setDeliveryPref] = useState<BagDeliveryPref>(initialPrefs.deliveryPref);
  const drawerRootRef = useRef<HTMLDivElement | null>(null);

  useFocusTrap(drawerRootRef, open);

  useEffect(() => {
    writeBagPreferences({ paymentPref, deliveryPref });
  }, [paymentPref, deliveryPref]);

  useEffect(() => {
    if (open) {
      setActiveTab(initialTab);
      setBagItems(readBagItems());
      setSavedItems(readSavedItems());
    }
  }, [open, initialTab]);

  useEffect(() => {
    const sync = () => {
      setBagItems(readBagItems());
      setSavedItems(readSavedItems());
    };
    window.addEventListener(STORE_CHANGE_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(STORE_CHANGE_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    lockPageScroll();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      unlockPageScroll();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const totalUnits = bagItems.reduce((acc, item) => acc + item.quantity, 0);

  const pricedLines = bagItems.map((item) => {
    const cond: 'lacrado' | 'seminovo' =
      item.condition.toLowerCase().includes('seminovo') ? 'seminovo' : 'lacrado';
    const capPrice = item.storage
      ? getCapacityPrice(item.title, item.storage, cond)
      : getStartingPrice(item.title, cond);
    const unitPix = capPrice?.precoPix ?? null;
    const unitCartao = capPrice?.precoCartao ?? null;
    const linePix = unitPix !== null ? unitPix * item.quantity : null;
    const lineCartao = unitCartao !== null ? unitCartao * item.quantity : null;
    return { item, unitPix, unitCartao, linePix, lineCartao };
  });

  const subtotalPix = pricedLines.reduce((acc, p) => acc + (p.linePix ?? 0), 0);
  const subtotalCartao = pricedLines.reduce((acc, p) => acc + (p.lineCartao ?? 0), 0);
  const hasPricedItems = pricedLines.some((p) => p.linePix !== null);
  const unpricedCount = pricedLines.reduce((acc, p) => acc + (p.linePix === null ? p.item.quantity : 0), 0);
  const hasUnpricedItems = unpricedCount > 0;

  const checkoutWhatsAppUrl = (() => {
    const lines = pricedLines.map(({ item, linePix, lineCartao }, idx) => {
      const displayCond =
        item.condition && item.condition.toLowerCase() !== 'ecossistema' ? item.condition : 'Lacrado';
      const specs = [
        item.colorName,
        item.storage,
        displayCond,
        item.includeTradeIn
          ? item.tradeInDevice
            ? `Troca Inteligente (${item.tradeInDevice})`
            : 'Com Troca Inteligente'
          : null,
      ]
        .filter(Boolean)
        .join(' · ');
      const priceText =
        linePix !== null && lineCartao !== null
          ? `${formatBRL(linePix)} no Pix ou ${formatInstallment(lineCartao)} no cartão`
          : 'Confirmar valor via WhatsApp';
      return `${idx + 1}. ${item.quantity}× ${item.title} (${specs}) — ${priceText}`;
    });
    const unpricedSuffix =
      unpricedCount > 0
        ? ` (+ ${unpricedCount} ${unpricedCount === 1 ? 'item' : 'itens'} a confirmar)`
        : '';
    const totalsText = hasPricedItems
      ? `\n\n• Subtotal referência Pix: ${formatBRL(subtotalPix)}${unpricedSuffix}\n• Subtotal referência cartão: ${formatBRL(subtotalCartao)} (${formatInstallment(subtotalCartao)})${unpricedSuffix}`
      : `\n\n• Valor: ${unpricedCount} ${unpricedCount === 1 ? 'item' : 'itens'} a confirmar via WhatsApp`;
    const msg = `Olá equipe iPlease! Montei minha Sacola no site e quero finalizar a consulta/compra:\n\n${lines.join(
      '\n'
    )}${totalsText}\n\n• Pagamento: ${paymentPref}\n• Entrega: ${deliveryPref}\n• Cartões aceitos: ${PAYMENT_TERMS.acceptedBrands}\n\nPodem confirmar disponibilidade e condições de hoje?`;
    return buildWhatsAppUrl(msg);
  })();

  const drawerContent = (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={drawerRootRef}
          key="apple-bag-drawer-root"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          role="dialog"
          aria-modal="true"
          aria-label="Sua Sacola e Itens Salvos"
          style={{ pointerEvents: open ? 'auto' : 'none' }}
          className="fixed inset-0 z-[1050] flex justify-end"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.26, ease: APPLE_EASE } }}
            exit={{ opacity: 0, transition: { duration: 0.2, ease: APPLE_EASE } }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 md:bg-black/35 md:backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0, transition: { duration: 0.36, ease: APPLE_EASE } }}
            exit={{ x: '100%', transition: { duration: 0.26, ease: APPLE_EASE } }}
            className="relative z-10 w-full max-w-[460px] h-full bg-[#FBFBFD] text-[#1D1D1F] shadow-[0_0_60px_rgba(0,0,0,0.22)] flex flex-col"
          >
            {/* Header */}
            <div className="shrink-0 px-5 sm:px-6 pt-5 pb-4 border-b border-black/[0.07]">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-[22px] font-semibold tracking-[-0.03em] leading-tight">
                    {activeTab === 'bag' ? 'Sua Sacola' : 'Itens Salvos'}
                  </h2>
                  <p className="text-[11.5px] text-[#6E6E73] mt-0.5">
                    <span className="font-light text-[#00A82D]">i</span>
                    <span className="font-semibold text-[#1D1D1F]">Please</span>® · Atendimento personalizado
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fechar sacola"
                  className="relative before:content-[''] before:absolute before:-inset-1.5 w-9 h-9 rounded-full bg-black/[0.05] hover:bg-black/[0.1] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4 stroke-[2]" />
                </button>
              </div>

              {/* Abas Sacola / Salvos */}
              <div className="grid grid-cols-2 p-1 rounded-full bg-black/[0.05]">
                <button
                  type="button"
                  onClick={() => setActiveTab('bag')}
                  className={`h-8 rounded-full text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    activeTab === 'bag'
                      ? 'bg-white text-[#1D1D1F] shadow-sm'
                      : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                  }`}
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Sacola ({totalUnits})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('saved')}
                  className={`h-8 rounded-full text-[12.5px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    activeTab === 'saved'
                      ? 'bg-white text-[#1D1D1F] shadow-sm'
                      : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>Salvos ({savedItems.length})</span>
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain px-5 sm:px-6 py-5">
              {activeTab === 'bag' ? (
                bagItems.length > 0 ? (
                  <div className="space-y-6">
                    <div className="space-y-3">
                      {bagItems.map((item) => (
                        <div
                          key={item.bagId}
                          className="p-4 rounded-2xl bg-white border border-black/[0.07] flex gap-3.5"
                        >
                          <div className="w-16 h-16 rounded-xl bg-[#F5F5F7] flex items-center justify-center p-2 shrink-0">
                            <img
                              src={item.image}
                              alt={item.title}
                              loading="lazy"
                              decoding="async"
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onOpenProduct({
                                    productUid: item.productUid,
                                    colorName: item.colorName,
                                    storage: item.storage,
                                    condition: item.condition.toLowerCase().includes('seminovo')
                                      ? 'seminovo'
                                      : 'lacrado',
                                    includeTradeIn: item.includeTradeIn,
                                    tradeInDevice: item.tradeInDevice,
                                  });
                                }}
                                className="text-[15px] font-semibold tracking-[-0.02em] text-left hover:text-[#0071E3] transition-colors cursor-pointer"
                              >
                                {item.title}
                              </button>
                              <button
                                type="button"
                                onClick={() => removeBagItem(item.bagId)}
                                aria-label={`Remover ${item.title}`}
                                className="relative before:content-[''] before:absolute before:-inset-2 text-[#86868B] hover:text-[#1D1D1F] p-1 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            <div className="text-[12px] text-[#6E6E73] mt-0.5 space-y-0.5">
                              <div>
                                {[item.colorName, item.storage].filter(Boolean).join(' · ')}
                              </div>
                              <div>
                                {item.condition.toLowerCase() === 'ecossistema' ? 'Lacrado' : item.condition}
                                {item.includeTradeIn
                                  ? item.tradeInDevice
                                    ? ` · Troca (${item.tradeInDevice})`
                                    : ' · Com Troca Inteligente'
                                  : ''}
                              </div>
                            </div>

                            <div className="flex items-center justify-between gap-2 mt-3">
                              <div className="inline-flex items-center rounded-full border border-black/[0.1] bg-[#F5F5F7]">
                                <button
                                  type="button"
                                  onClick={() => updateBagItemQuantity(item.bagId, -1)}
                                  aria-label="Diminuir quantidade"
                                  className="relative before:content-[''] before:absolute before:-inset-2 w-7 h-7 flex items-center justify-center text-[#1D1D1F] hover:bg-black/[0.06] rounded-full cursor-pointer"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="px-2.5 text-[12px] font-semibold tabular-nums">
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateBagItemQuantity(item.bagId, 1)}
                                  aria-label="Aumentar quantidade"
                                  className="relative before:content-[''] before:absolute before:-inset-2 w-7 h-7 flex items-center justify-center text-[#1D1D1F] hover:bg-black/[0.06] rounded-full cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>

                              {(() => {
                                const cond: 'lacrado' | 'seminovo' =
                                  item.condition.toLowerCase().includes('seminovo') ? 'seminovo' : 'lacrado';
                                const capPrice = item.storage
                                  ? getCapacityPrice(item.title, item.storage, cond)
                                  : getStartingPrice(item.title, cond);
                                if (!capPrice || capPrice.precoPix === null || capPrice.precoCartao === null) {
                                  return (
                                    <span className="text-[11px] font-medium text-[#0066CC] text-right">
                                      Confirmar via WhatsApp
                                    </span>
                                  );
                                }
                                const linePix = capPrice.precoPix * item.quantity;
                                const lineCartao = capPrice.precoCartao * item.quantity;
                                return (
                                  <div className="text-right">
                                    <div className="text-[13px] font-semibold text-[#1D1D1F] tabular-nums">
                                      {formatBRL(linePix)} <span className="text-[11px] font-medium text-[#00A82D]">no Pix</span>
                                    </div>
                                    <div className="text-[10.5px] text-[#6E6E73] tabular-nums">
                                      ou {formatInstallment(lineCartao)}
                                    </div>
                                  </div>
                                );
                              })()}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Preferências para fechamento */}
                    <div className="pt-4 border-t border-black/[0.07] space-y-4">
                      <div>
                        <div className="text-[12px] font-semibold text-[#1D1D1F] mb-2">
                          Forma de pagamento preferida
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          {(['Cartão em até 18×', 'Pix à vista'] as const).map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setPaymentPref(opt)}
                              className={`h-9 px-3 rounded-xl border text-[12px] font-medium transition-colors cursor-pointer ${
                                paymentPref === opt
                                  ? 'border-[#0071E3] bg-[#0071E3]/[0.06] text-[#1D1D1F]'
                                  : 'border-black/[0.12] bg-white text-[#48484E]'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="text-[12px] font-semibold text-[#1D1D1F] mb-2">
                          Retirada ou envio
                        </div>
                        <div className="space-y-1.5">
                          {(
                            [
                              'Retirada Golden Office Jundiaí',
                              'Retirada Campo Limpo Paulista',
                              'Envio segurado Brasil',
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setDeliveryPref(opt)}
                              className={`w-full h-9 px-3.5 rounded-xl border text-left text-[12px] font-medium transition-colors cursor-pointer ${
                                deliveryPref === opt
                                  ? 'border-[#0071E3] bg-[#0071E3]/[0.06] text-[#1D1D1F]'
                                  : 'border-black/[0.12] bg-white text-[#48484E]'
                              }`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="py-16 text-center space-y-4">
                    <div className="w-14 h-14 rounded-2xl bg-[#F5F5F7] flex items-center justify-center mx-auto">
                      <ShoppingBag className="w-6 h-6 text-[#6E6E73]" />
                    </div>
                    <div className="space-y-1">
                      <div className="text-[18px] font-semibold tracking-[-0.02em]">
                        Sua sacola está vazia
                      </div>
                      <p className="text-[13px] text-[#6E6E73] max-w-xs mx-auto">
                        Configure um aparelho no catálogo para adicionar à sacola e enviar seu pedido no WhatsApp de uma vez.
                      </p>
                    </div>
                    <div className="flex flex-col gap-2.5 pt-2 max-w-xs mx-auto">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onContinueShopping();
                        }}
                        className="h-11 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white text-[13px] font-semibold transition-colors cursor-pointer"
                      >
                        Explorar Catálogo
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenReserveDrawer();
                        }}
                        className="h-10 rounded-full border border-black/[0.14] text-[#1D1D1F] text-[13px] font-medium hover:bg-black/[0.03] transition-colors cursor-pointer"
                      >
                        Consulta rápida no WhatsApp
                      </button>
                    </div>
                  </div>
                )
              ) : savedItems.length > 0 ? (
                <div className="space-y-3">
                  {savedItems.map((item) => (
                    <div
                      key={item.savedId}
                      className="p-4 rounded-2xl bg-white border border-black/[0.07] flex gap-3.5"
                    >
                      <div className="w-16 h-16 rounded-xl bg-[#F5F5F7] flex items-center justify-center p-2 shrink-0">
                        <img
                          src={item.image}
                          alt={item.title}
                          loading="lazy"
                          decoding="async"
                          className="max-h-full max-w-full object-contain"
                        />
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <div className="text-[15px] font-semibold tracking-[-0.02em]">
                            {item.title}
                          </div>
                          <button
                            type="button"
                            onClick={() => removeSavedItem(item.savedId)}
                            aria-label={`Remover ${item.title} dos salvos`}
                            className="text-[#86868B] hover:text-[#1D1D1F] p-1 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="text-[12px] text-[#6E6E73] line-clamp-1 mt-0.5">
                          {[item.colorName, item.storage, item.condition].filter(Boolean).join(' · ') || item.specLine}
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenProduct({
                              productUid: item.productUid,
                              colorName: item.colorName,
                              storage: item.storage,
                              condition: item.condition?.toLowerCase().includes('seminovo')
                                ? 'seminovo'
                                : item.condition
                                ? 'lacrado'
                                : undefined,
                            });
                          }}
                          className="mt-3 h-8 px-3.5 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white text-[12px] font-medium transition-colors cursor-pointer"
                        >
                          Configurar e cotar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-16 text-center space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-[#F5F5F7] flex items-center justify-center mx-auto">
                    <Bookmark className="w-6 h-6 text-[#6E6E73]" />
                  </div>
                  <div className="text-[18px] font-semibold tracking-[-0.02em]">
                    Nenhum item salvo ainda
                  </div>
                  <p className="text-[13px] text-[#6E6E73] max-w-xs mx-auto">
                    Quando clicar em &ldquo;Salvar para depois&rdquo; na página de um aparelho, ele aparece aqui para você continuar depois.
                  </p>
                </div>
              )}
            </div>

            {/* Footer fixo com Finalizar Compra / Continuar Comprando */}
            {activeTab === 'bag' && bagItems.length > 0 && (
              <div className="shrink-0 p-5 sm:p-6 pb-[max(20px,env(safe-area-inset-bottom))] border-t border-black/[0.07] bg-white space-y-2.5">
                {(hasPricedItems || hasUnpricedItems) && (
                  <div className="rounded-2xl bg-[#F5F5F7] px-3.5 py-2.5 space-y-1 text-[12px]">
                    {hasPricedItems ? (
                      <>
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-[#6E6E73]">Subtotal à vista no Pix</span>
                          <span className="text-[15px] font-semibold text-[#1D1D1F] tabular-nums shrink-0">
                            {formatBRL(subtotalPix)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-3 text-[11px] text-[#6E6E73]">
                          <span className="min-w-0">Parcelado — todas as bandeiras</span>
                          <span className="font-medium text-[#1D1D1F] tabular-nums shrink-0 text-right">
                            {formatInstallment(subtotalCartao)} ({formatBRL(subtotalCartao)})
                          </span>
                        </div>
                        {hasUnpricedItems && (
                          <div className="text-[11px] font-medium text-[#0066CC] pt-0.5">
                            + {unpricedCount} {unpricedCount === 1 ? 'item' : 'itens'} a confirmar via WhatsApp
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="text-[12px] font-medium text-[#0066CC]">
                        {unpricedCount === 1
                          ? '1 item com valor a confirmar via WhatsApp'
                          : `${unpricedCount} itens com valor a confirmar via WhatsApp`}
                      </div>
                    )}
                    <p className="text-[10px] text-[#86868B] leading-snug pt-0.5">
                      Valores de referência sujeitos à cotação e avaliação presencial de troca.
                    </p>
                  </div>
                )}

                <a
                  href={checkoutWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full h-12 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white text-[14px] font-semibold flex items-center justify-center gap-2 transition-colors shadow-[0_10px_24px_rgba(0,113,227,0.22)]"
                >
                  <span>Enviar pedido no WhatsApp</span>
                  <ArrowUpRight className="w-4 h-4 stroke-[2.2]" />
                </a>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onContinueShopping();
                  }}
                  className="w-full h-11 rounded-full bg-[#F5F5F7] hover:bg-black/[0.08] text-[#1D1D1F] text-[13px] font-medium transition-colors cursor-pointer"
                >
                  Continuar explorando
                </button>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return typeof document !== 'undefined' ? createPortal(drawerContent, document.body) : drawerContent;
}
