export interface BagItem {
  bagId: string;
  productUid: string;
  title: string;
  category: string;
  colorName: string;
  colorHex: string;
  image: string;
  storage: string;
  condition: string;
  includeTradeIn: boolean;
  tradeInDevice?: string;
  quantity: number;
}

export interface SavedItem {
  savedId: string;
  productUid: string;
  title: string;
  category: string;
  specLine: string;
  image: string;
  colorName?: string;
  storage?: string;
  condition?: string;
  savedAt: number;
}

export type BagPaymentPref = 'Pix à vista' | 'Cartão em até 18×';
export type BagDeliveryPref =
  | 'Retirada Golden Office Jundiaí'
  | 'Retirada Campo Limpo Paulista'
  | 'Envio segurado Brasil';

export interface BagPreferences {
  paymentPref: BagPaymentPref;
  deliveryPref: BagDeliveryPref;
}

const BAG_KEY = 'iplease_bag_items_v1';
const SAVED_KEY = 'iplease_saved_items_v2';
const BAG_PREFS_KEY = 'iplease_bag_prefs_v1';
export const STORE_CHANGE_EVENT = 'iplease-store-change';

const UPDATED_CATALOG_V2_FILES = new Set([
  '/catalog/watch-ultra-natural.webp',
  '/catalog/watch-ultra-deserto.webp',
  '/catalog/watch-s12-prateado.webp',
  '/catalog/watch-s12-titanio.webp',
  '/catalog/iphone-14-pro-prateado.webp',
  '/catalog/iphone-15-amarelo.webp',
  '/catalog/iphone-15-pro-branco.webp',
  '/catalog/iphone-15-pro-preto.webp',
  '/catalog/iphone-15-verde.webp',
  '/catalog/iphone-11-pro-cinza.webp',
  '/catalog/iphone-11-pro-prateado.webp',
  '/catalog/iphone-11-pro-verde.webp',
  '/catalog/macbook-air-azul.webp',
  '/catalog/macbook-air-estelar.webp',
  '/catalog/macbook-air-meianoite.webp',
]);

function normKeyPart(value?: string | null): string {
  return (value ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function buildBagId(item: {
  productUid: string;
  colorName?: string;
  storage?: string;
  condition?: string;
  includeTradeIn?: boolean;
  tradeInDevice?: string;
}): string {
  return [
    normKeyPart(item.productUid),
    normKeyPart(item.colorName),
    normKeyPart(item.storage),
    normKeyPart(item.condition),
    item.includeTradeIn ? `troca:${normKeyPart(item.tradeInDevice)}` : 'direto',
  ].join('__');
}

export function buildSavedId(item: {
  productUid: string;
  colorName?: string;
  storage?: string;
  condition?: string;
}): string {
  return [
    normKeyPart(item.productUid),
    normKeyPart(item.colorName),
    normKeyPart(item.storage),
    normKeyPart(item.condition),
  ].join('__');
}

export function normalizeCatalogAssetUrl(url: string): string {
  if (!url) return url;
  const clean = url.split('?')[0];
  if (UPDATED_CATALOG_V2_FILES.has(clean)) {
    return `${clean}?v=2`;
  }
  return url;
}

let memoryBagCache: BagItem[] | null = null;
let memorySavedCache: SavedItem[] | null = null;
let memoryBagPrefsCache: BagPreferences | null = null;

const DEFAULT_BAG_PREFS: BagPreferences = {
  paymentPref: 'Cartão em até 18×',
  deliveryPref: 'Retirada Golden Office Jundiaí',
};

export function readBagPreferences(): BagPreferences {
  if (typeof window === 'undefined') return DEFAULT_BAG_PREFS;
  try {
    const raw = window.localStorage.getItem(BAG_PREFS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<BagPreferences>;
      const paymentPref: BagPaymentPref =
        parsed.paymentPref === 'Pix à vista' || parsed.paymentPref === 'Cartão em até 18×'
          ? parsed.paymentPref
          : DEFAULT_BAG_PREFS.paymentPref;
      const deliveryPref: BagDeliveryPref =
        parsed.deliveryPref === 'Retirada Golden Office Jundiaí' ||
        parsed.deliveryPref === 'Retirada Campo Limpo Paulista' ||
        parsed.deliveryPref === 'Envio segurado Brasil'
          ? parsed.deliveryPref
          : DEFAULT_BAG_PREFS.deliveryPref;
      const next = { paymentPref, deliveryPref };
      memoryBagPrefsCache = next;
      return next;
    }
  } catch {
    // ignore storage read errors
  }
  return memoryBagPrefsCache ?? DEFAULT_BAG_PREFS;
}

export function writeBagPreferences(prefs: BagPreferences): void {
  memoryBagPrefsCache = prefs;
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BAG_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage write errors
  }
}

function notifyStoreChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(STORE_CHANGE_EVENT));
  }
}

export function readBagItems(): BagItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(BAG_KEY);
    if (!raw) {
      memoryBagCache = [];
      return [];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const normalized = (parsed as BagItem[])
        .filter((entry) => Boolean(entry && typeof entry.productUid === 'string' && entry.quantity > 0))
        .map((entry) => {
          const cleanCondition =
            entry.condition && entry.condition.toLowerCase() === 'ecossistema'
              ? 'Lacrado'
              : entry.condition || 'Lacrado';
          const canonicalBagId = buildBagId({
            productUid: entry.productUid,
            colorName: entry.colorName,
            storage: entry.storage,
            condition: cleanCondition,
            includeTradeIn: entry.includeTradeIn,
            tradeInDevice: entry.tradeInDevice,
          });
          return {
            ...entry,
            bagId: canonicalBagId,
            condition: cleanCondition,
            image: normalizeCatalogAssetUrl(entry.image),
          };
        });
      memoryBagCache = normalized;
      return normalized;
    }
  } catch {
    // ignore private mode / storage read errors
  }
  return memoryBagCache ?? [];
}

export function writeBagItems(items: BagItem[]) {
  memoryBagCache = items;
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BAG_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota/private mode errors
  }
  notifyStoreChange();
}

export function addItemToBag(item: Omit<BagItem, 'bagId' | 'quantity'>): BagItem[] {
  const current = readBagItems();
  const cleanCondition =
    item.condition && item.condition.toLowerCase() === 'ecossistema'
      ? 'Lacrado'
      : item.condition || 'Lacrado';
  const normalizedItem = {
    ...item,
    condition: cleanCondition,
    image: normalizeCatalogAssetUrl(item.image),
  };
  const bagId = buildBagId(normalizedItem);

  const existing = current.find((entry) => entry.bagId === bagId);
  const next = existing
    ? current.map((entry) =>
        entry.bagId === bagId ? { ...entry, quantity: entry.quantity + 1 } : entry
      )
    : [{ ...normalizedItem, bagId, quantity: 1 }, ...current];

  writeBagItems(next);
  return next;
}

export function updateBagItemQuantity(bagId: string, delta: number): BagItem[] {
  const current = readBagItems();
  const next = current
    .map((entry) =>
      entry.bagId === bagId ? { ...entry, quantity: entry.quantity + delta } : entry
    )
    .filter((entry) => entry.quantity > 0);
  writeBagItems(next);
  return next;
}

export function removeBagItem(bagId: string): BagItem[] {
  const next = readBagItems().filter((entry) => entry.bagId !== bagId);
  writeBagItems(next);
  return next;
}

export function clearBag(): BagItem[] {
  writeBagItems([]);
  return [];
}

export function readSavedItems(): SavedItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SAVED_KEY);
    if (!raw) {
      memorySavedCache = [];
      return [];
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const normalized = (parsed as Partial<SavedItem>[])
        .filter((entry): entry is SavedItem => Boolean(entry && typeof entry.productUid === 'string'))
        .map((entry) => ({
          ...entry,
          savedId: entry.savedId || buildSavedId(entry),
          image: normalizeCatalogAssetUrl(entry.image),
        }));
      memorySavedCache = normalized;
      return normalized;
    }
  } catch {
    // ignore private mode / storage read errors
  }
  return memorySavedCache ?? [];
}

export function toggleSavedItem(item: Omit<SavedItem, 'savedAt' | 'savedId'>): {
  items: SavedItem[];
  saved: boolean;
} {
  const current = readSavedItems();
  const savedId = buildSavedId(item);
  const exists = current.some((entry) => entry.savedId === savedId);
  const next = exists
    ? current.filter((entry) => entry.savedId !== savedId)
    : [{ ...item, savedId, image: normalizeCatalogAssetUrl(item.image), savedAt: Date.now() }, ...current];

  memorySavedCache = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(SAVED_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    notifyStoreChange();
  }

  return { items: next, saved: !exists };
}

export function removeSavedItem(savedIdOrUid: string): SavedItem[] {
  const next = readSavedItems().filter(
    (entry) => entry.savedId !== savedIdOrUid && entry.productUid !== savedIdOrUid
  );
  memorySavedCache = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(SAVED_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
    notifyStoreChange();
  }
  return next;
}

export interface EditorialSlide {
  src: string;
  caption: string;
  darkBg?: boolean;
}

/**
 * Galeria oficial exclusiva por modelo Apple em public/editorial/
 * (3 fotos reais da Apple Store / Apple Newsroom por produto, sem repetições entre gerações).
 */
const EDITORIAL_GALLERIES: Record<string, EditorialSlide[]> = {
  'iphone-18-pro': [
    { src: '/editorial/iphone-18-pro-gal-1.webp', caption: 'iPhone 18 Pro e 18 Pro Max em mãos reais', darkBg: false },
    { src: '/editorial/iphone-18-pro-gal-2.webp', caption: 'Estrutura unibody e acabamento Bordô Profundo', darkBg: false },
    { src: '/editorial/iphone-18-pro-camera.webp', caption: 'Sistema de câmeras Fusion Pro 48 MP (zoom 8x)', darkBg: true },
  ],
  'iphone-duo': [
    { src: '/editorial/iphone-duo-gal-1.webp', caption: 'iPhone Duo Fold aberto e fechado lado a lado', darkBg: false },
    { src: '/editorial/iphone-duo-gal-2.webp', caption: 'Tela interna 7,6" OLED ProMotion em multitarefa', darkBg: false },
    { src: '/editorial/iphone-duo-gal-3.webp', caption: 'Tela externa de 5,4" para uso com uma mão', darkBg: false },
  ],
  'iphone-17-air': [
    { src: '/editorial/iphone-17-air-gal-1.webp', caption: 'Linha completa iPhone Air em titânio polido', darkBg: false },
    { src: '/editorial/iphone-17-air-gal-2.webp', caption: 'Perfil ultrafino de apenas 5,64 mm', darkBg: false },
    { src: '/editorial/iphone-17-air-gal-3.webp', caption: 'Leveza extrema de 165 g na palma da mão', darkBg: false },
  ],
  'iphone-17-pro': [
    { src: '/editorial/iphone-17-pro-gal-1.webp', caption: 'Plateau de câmeras Fusion Pro 48 MP', darkBg: true },
    { src: '/editorial/iphone-17-pro-gal-2.webp', caption: 'iPhone 17 Pro em Laranja Cósmico frente e verso', darkBg: true },
    { src: '/editorial/iphone-17-pro-gal-3.webp', caption: 'Azul Profundo, Laranja Cósmico e Prateado', darkBg: true },
  ],
  'iphone-17e': [
    { src: '/editorial/iphone-17e-gal-1.webp', caption: 'Cores oficiais do iPhone 17e com chip A19', darkBg: false },
    { src: '/editorial/iphone-17e-gal-2.webp', caption: 'iPhone 17e frente, verso e câmera Fusion 48 MP', darkBg: false },
    { src: '/editorial/iphone-17e-gal-3.webp', caption: 'Design compacto de 6,1" com Ceramic Shield 2', darkBg: false },
  ],
  'iphone-17': [
    { src: '/editorial/iphone-17-gal-1.webp', caption: 'Cinco acabamentos oficiais do iPhone 17', darkBg: false },
    { src: '/editorial/iphone-17-gal-2.webp', caption: 'Tela Super Retina XDR 120 Hz de 6,3"', darkBg: false },
    { src: '/editorial/iphone-17-gal-3.webp', caption: 'Sistema Dual Fusion de 48 MP em perfil fino', darkBg: false },
  ],
  'iphone-16-pro': [
    { src: '/editorial/iphone-16-pro-gal-1.webp', caption: 'iPhone 16 Pro em Titânio Deserto frente e verso', darkBg: true },
    { src: '/editorial/iphone-16-pro-gal-2.webp', caption: 'Quatro acabamentos em titânio grau 5', darkBg: true },
    { src: '/editorial/iphone-16-pro-gal-3.webp', caption: 'Câmera tripla Pro de 48 MP com vídeo 4K 120 fps', darkBg: true },
  ],
  'iphone-16e': [
    { src: '/editorial/iphone-16e-gal-1.webp', caption: 'iPhone 16e com tela OLED 6,1" e Face ID', darkBg: false },
    { src: '/editorial/iphone-16e-gal-2.webp', caption: 'Moldura em alumínio aeroespacial e USB-C', darkBg: false },
    { src: '/editorial/iphone-16e-gal-3.webp', caption: 'Acabamentos Branco e Preto com câmera 48 MP', darkBg: false },
  ],
  'iphone-16': [
    { src: '/editorial/iphone-16-gal-1.webp', caption: 'iPhone 16 Ultramarino com Controle da Câmera', darkBg: false },
    { src: '/editorial/iphone-16-gal-2.webp', caption: 'Cinco cores vibrantes da família iPhone 16', darkBg: false },
    { src: '/editorial/iphone-16-gal-3.webp', caption: 'Câmera dupla vertical 48 MP pronta para foto espacial', darkBg: false },
  ],
  'iphone-15-pro': [
    { src: '/editorial/iphone-15-pro-gal-1.webp', caption: 'iPhone 15 Pro em Titânio Natural com Botão de Ação', darkBg: true },
    { src: '/editorial/iphone-15-pro-gal-2.webp', caption: 'Linha Pro em Titânio Natural, Azul, Branco e Preto', darkBg: false },
    { src: '/editorial/iphone-15-pro-gal-3.webp', caption: 'Sistema Pro de 48 MP em bordas contornadas', darkBg: true },
  ],
  'iphone-15': [
    { src: '/editorial/iphone-15-gal-1.webp', caption: 'iPhone 15 com Dynamic Island e vidro colorido', darkBg: false },
    { src: '/editorial/iphone-15-gal-2.webp', caption: 'Cores foscas texturizadas da geração iPhone 15', darkBg: false },
    { src: '/editorial/iphone-15-gal-3.webp', caption: 'Detalhe de tela Super Retina XDR e câmera 48 MP', darkBg: false },
  ],
  'iphone-14-pro': [
    { src: '/editorial/iphone-14-pro-gal-1.webp', caption: 'iPhone 14 Pro com Dynamic Island e ProMotion 120 Hz', darkBg: true },
    { src: '/editorial/iphone-14-pro-gal-2.webp', caption: 'Sistema Pro de 48 MP em aço inoxidável cirúrgico', darkBg: false },
    { src: '/editorial/iphone-14-pro-gal-3.webp', caption: 'Roxo-profundo em frente e verso oficial Apple', darkBg: false },
  ],
  'iphone-14': [
    { src: '/editorial/iphone-14-gal-1.webp', caption: 'iPhone 14 e 14 Plus lado a lado em uso real', darkBg: false },
    { src: '/editorial/iphone-14-gal-2.webp', caption: 'Geração iPhone 14 revisada em 30 pontos iPlease®', darkBg: false },
    { src: '/editorial/iphone-14-gal-3.webp', caption: 'Câmera dupla avançada com Photonic Engine', darkBg: false },
  ],
  'iphone-13-pro': [
    { src: '/editorial/iphone-13-pro-gal-1.webp', caption: 'iPhone 13 Pro em Azul-Sierra com tela 120 Hz', darkBg: false },
    { src: '/editorial/iphone-13-pro-gal-2.webp', caption: 'Cinco acabamentos clássicos da linha 13 Pro', darkBg: false },
    { src: '/editorial/iphone-13-pro-gal-3.webp', caption: 'Câmera tripla Pro com foco macro a 2 cm', darkBg: false },
  ],
  'iphone-13': [
    { src: '/editorial/iphone-13-gal-1.webp', caption: 'iPhone 13 e 13 mini em vidro Ceramic Shield', darkBg: false },
    { src: '/editorial/iphone-13-gal-2.webp', caption: 'Cinco cores oficiais da linha iPhone 13', darkBg: false },
    { src: '/editorial/iphone-13-gal-3.webp', caption: 'Câmeras diagonais com estabilização óptica', darkBg: false },
  ],
  'iphone-12-pro': [
    { src: '/editorial/iphone-12-pro-gal-1.webp', caption: 'iPhone 12 Pro em Azul-Pacífico com bordas retas', darkBg: true },
    { src: '/editorial/iphone-12-pro-gal-2.webp', caption: 'Perfil fino em aço inoxidável cirúrgico', darkBg: true },
    { src: '/editorial/iphone-12-pro-gal-3.webp', caption: 'Sistema triplo de 12 MP com scanner LiDAR', darkBg: false },
  ],
  'iphone-12': [
    { src: '/editorial/iphone-12-gal-1.webp', caption: 'Linha completa iPhone 12 com tela OLED 5G', darkBg: false },
    { src: '/editorial/iphone-12-gal-2.webp', caption: 'iPhone 12 frente e verso em alumínio aeroespacial', darkBg: false },
    { src: '/editorial/iphone-12-gal-3.webp', caption: 'Design de bordas planas com compatibilidade MagSafe', darkBg: false },
  ],
  'iphone-11-pro': [
    { src: '/editorial/iphone-11-pro-gal-1.webp', caption: 'Câmera tripla ultra-angular, grande-angular e tele', darkBg: true },
    { src: '/editorial/iphone-11-pro-gal-2.webp', caption: 'Acabamentos clássicos da série iPhone 11 Pro', darkBg: false },
    { src: '/editorial/iphone-11-pro-gal-3.webp', caption: 'Vidro traseiro fosco texturizado em peça única', darkBg: true },
  ],
  'iphone-11': [
    { src: '/editorial/iphone-11-gal-1.webp', caption: 'Cores clássicas do iPhone 11 com tela 6,1"', darkBg: false },
    { src: '/editorial/iphone-11-gal-2.webp', caption: 'Tela Liquid Retina HD com True Tone preservado', darkBg: false },
    { src: '/editorial/iphone-11-gal-3.webp', caption: 'Câmera dupla 12 MP com Modo Noite e resistência IP68', darkBg: false },
  ],
  'macbook-pro': [
    { src: '/editorial/macbook-pro-gal-1.webp', caption: 'MacBook Pro 14" e 16" com tela Liquid Retina XDR', darkBg: false },
    { src: '/editorial/macbook-pro-gal-2.webp', caption: 'Portas HDMI, leitor SDXC, Thunderbolt e MagSafe 3', darkBg: false },
    { src: '/editorial/macbook-pro-gal-3.webp', caption: 'Estação profissional silenciosa com Apple Silicon', darkBg: false },
  ],
  'macbook-air': [
    { src: '/editorial/macbook-air-gal-1.webp', caption: 'MacBook Air 13" e 15" em alumínio 100% reciclado', darkBg: false },
    { src: '/editorial/macbook-air-gal-2.webp', caption: 'Espessura ultrafina sem ventoinhas e até 18h de uso', darkBg: false },
    { src: '/editorial/macbook-air-gal-3.webp', caption: 'Portabilidade e autonomia para trabalho e estudo', darkBg: true },
  ],
  'ipad-pro': [
    { src: '/editorial/ipad-pro-gal-1.webp', caption: 'iPad Pro 11" e 13" com tela Ultra Retina XDR OLED', darkBg: false },
    { src: '/editorial/ipad-pro-gal-2.webp', caption: 'Frente e verso em Preto-espacial e Prateado', darkBg: false },
    { src: '/editorial/ipad-pro-gal-3.webp', caption: 'Perfil de apenas 5,1 mm — o Apple mais fino já feito', darkBg: false },
  ],
  'ipad-air': [
    { src: '/editorial/ipad-air-gal-1.webp', caption: 'iPad Air em 11" e 13" com chip Apple Silicon', darkBg: false },
    { src: '/editorial/ipad-air-gal-2.webp', caption: 'Cores oficiais do iPad Air para criação e faculdade', darkBg: false },
    { src: '/editorial/ipad-air-gal-3.webp', caption: 'Compatível com Magic Keyboard e Apple Pencil Pro', darkBg: false },
  ],
  'ipad-mini': [
    { src: '/editorial/ipad-mini-gal-1.webp', caption: 'iPad mini 8,3" com chip A17 Pro e Apple Intelligence', darkBg: false },
    { src: '/editorial/ipad-mini-gal-2.webp', caption: 'Portátil na palma da mão em Estelar e Cinza-espacial', darkBg: false },
    { src: '/editorial/ipad-mini-gal-3.webp', caption: 'Design leve com USB-C e suporte ao Apple Pencil Pro', darkBg: false },
  ],
  'ipad-11': [
    { src: '/editorial/ipad-11-gal-1.webp', caption: 'iPad (11ª geração) em quatro cores vibrantes', darkBg: false },
    { src: '/editorial/ipad-11-gal-2.webp', caption: 'Tela Liquid Retina 11" com chip A16', darkBg: false },
    { src: '/editorial/ipad-11-gal-3.webp', caption: 'Acabamento em alumínio fino com câmera horizontal', darkBg: false },
  ],
  'watch-ultra': [
    { src: '/editorial/watch-ultra-gal-1.webp', caption: 'Caixa de titânio 49 mm em Natural e Preto', darkBg: false },
    { src: '/editorial/watch-ultra-gal-2.webp', caption: 'Botão de Ação e cristal de safira plano', darkBg: false },
    { src: '/editorial/watch-ultra-gal-3.webp', caption: 'Coroa Digital protegida e autonomia de vários dias', darkBg: false },
  ],
  'watch-se': [
    { src: '/editorial/watch-se-gal-1.webp', caption: 'Apple Watch SE em 40 mm e 44 mm leve no pulso', darkBg: false },
    { src: '/editorial/watch-se-gal-2.webp', caption: 'Acabamento Meia-noite com detecção de queda e sono', darkBg: false },
    { src: '/editorial/watch-se-gal-3.webp', caption: 'Caixa Estelar em alumínio reciclado com Apple Pay', darkBg: false },
  ],
  'watch-s12': [
    { src: '/editorial/watch-s12-gal-1.webp', caption: 'Apple Watch Series 12 em alumínio e titânio polido', darkBg: false },
    { src: '/editorial/watch-s12-gal-2.webp', caption: 'Caixa mais fina da série com tela OLED de borda a borda', darkBg: false },
    { src: '/editorial/watch-s12-gal-3.webp', caption: 'Acabamento em titânio com pulseira Estilo Milanês', darkBg: false },
  ],
  'airpods-pro-3': [
    { src: '/editorial/airpods-pro-3-gal-1.webp', caption: 'AirPods Pro 3 com ponteiras de ajuste acústico', darkBg: false },
    { src: '/editorial/airpods-pro-3-gal-2.webp', caption: 'Cancelamento Ativo de Ruído 2× mais eficiente', darkBg: false },
    { src: '/editorial/airpods-pro-3-gal-3.webp', caption: 'Estojo MagSafe USB-C com alto-falante Buscar', darkBg: false },
  ],
  'airpods-max': [
    { src: '/editorial/airpods-max-gal-1.webp', caption: 'Almofadas acústicas em espuma viscoelástica', darkBg: false },
    { src: '/editorial/airpods-max-gal-2.webp', caption: 'Arco em malha respirável que distribui o peso', darkBg: false },
    { src: '/editorial/airpods-max-gal-3.webp', caption: 'Digital Crown de precisão em alumínio anodizado', darkBg: false },
  ],
  'airpods-4': [
    { src: '/editorial/airpods-4-gal-1.webp', caption: 'AirPods 4 ao lado da linha de áudio Apple', darkBg: false },
    { src: '/editorial/airpods-4-gal-2.webp', caption: 'Novo estojo ultracompacto USB-C dos AirPods 4', darkBg: false },
    { src: '/editorial/airpods-4-gal-3.webp', caption: 'Conforto aberto com opção de Cancelamento Ativo', darkBg: true },
  ],
  'apple-pencil-pro': [
    { src: '/editorial/apple-pencil-pro-gal-1.webp', caption: 'Apple Pencil Pro com retorno tátil e Buscar integrado', darkBg: true },
    { src: '/editorial/apple-pencil-pro-gal-2.webp', caption: 'Gesto de apertar abre a paleta de ferramentas na hora', darkBg: true },
    { src: '/editorial/apple-pencil-pro-gal-3.webp', caption: 'Rotação giroscópica de precisão em pincéis e canetas', darkBg: true },
  ],
  'airtag': [
    { src: '/editorial/airtag-gal-1.webp', caption: 'Acabamento em aço inoxidável com Busca Precisa', darkBg: false },
    { src: '/editorial/airtag-gal-2.webp', caption: 'AirTag frente e verso com bateria substituível', darkBg: false },
    { src: '/editorial/airtag-gal-3.webp', caption: 'Compatível com chaveiros e laços oficiais Apple', darkBg: false },
  ],
  'magsafe': [
    { src: '/editorial/magsafe-gal-1.webp', caption: 'Base magnética MagSafe de alinhamento instantâneo', darkBg: false },
    { src: '/editorial/magsafe-gal-2.webp', caption: 'Cabo USB-C trançado de 1 metro para recarga rápida', darkBg: false },
    { src: '/editorial/magsafe-gal-3.webp', caption: 'Conector USB-C oficial certificado pela Apple', darkBg: false },
  ],
};

function resolveEditorialKey(title: string, category: string): string {
  const low = title.toLowerCase();
  if (low.includes('iphone 18')) return 'iphone-18-pro';
  if (low.includes('duo')) return 'iphone-duo';
  if (low.includes('iphone air') || low.includes('17 air')) return 'iphone-17-air';
  if (low.includes('17 pro')) return 'iphone-17-pro';
  if (low.includes('17e')) return 'iphone-17e';
  if (low.includes('iphone 17')) return 'iphone-17';
  if (low.includes('16 pro')) return 'iphone-16-pro';
  if (low.includes('16e')) return 'iphone-16e';
  if (low.includes('iphone 16')) return 'iphone-16';
  if (low.includes('15 pro')) return 'iphone-15-pro';
  if (low.includes('iphone 15')) return 'iphone-15';
  if (low.includes('14 pro')) return 'iphone-14-pro';
  if (low.includes('iphone 14')) return 'iphone-14';
  if (low.includes('13 pro')) return 'iphone-13-pro';
  if (low.includes('iphone 13')) return 'iphone-13';
  if (low.includes('12 pro')) return 'iphone-12-pro';
  if (low.includes('iphone 12')) return 'iphone-12';
  if (low.includes('11 pro')) return 'iphone-11-pro';
  if (low.includes('iphone 11')) return 'iphone-11';
  if (low.includes('macbook pro')) return 'macbook-pro';
  if (low.includes('macbook air') || category === 'Mac') return 'macbook-air';
  if (low.includes('ipad pro')) return 'ipad-pro';
  if (low.includes('ipad air')) return 'ipad-air';
  if (low.includes('ipad mini')) return 'ipad-mini';
  if (low.includes('ipad') || category === 'iPad') return 'ipad-11';
  if (low.includes('watch ultra')) return 'watch-ultra';
  if (low.includes('watch series')) return 'watch-s12';
  if (/\bwatch\s+se\b/.test(low)) return 'watch-se';
  if (low.includes('watch') || category === 'Apple Watch') return 'watch-s12';
  if (low.includes('airpods pro')) return 'airpods-pro-3';
  if (low.includes('airpods max')) return 'airpods-max';
  if (low.includes('airpods') || category === 'AirPods') return 'airpods-4';
  if (low.includes('pencil')) return 'apple-pencil-pro';
  if (low.includes('airtag')) return 'airtag';
  return 'magsafe';
}

export function getProductEditorialSlides(title: string, category: string): EditorialSlide[] {
  return EDITORIAL_GALLERIES[resolveEditorialKey(title, category)] ?? EDITORIAL_GALLERIES['magsafe'];
}
