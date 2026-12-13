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
  quantity: number;
}

export interface SavedItem {
  productUid: string;
  title: string;
  category: string;
  specLine: string;
  image: string;
  colorName?: string;
  storage?: string;
  savedAt: number;
}

const BAG_KEY = 'iplease_bag_items_v1';
const SAVED_KEY = 'iplease_saved_items_v2';
export const STORE_CHANGE_EVENT = 'iplease-store-change';

function notifyStoreChange() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(STORE_CHANGE_EVENT));
  }
}

export function readBagItems(): BagItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(BAG_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeBagItems(items: BagItem[]) {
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
  const bagId = [
    item.productUid,
    item.colorName,
    item.storage,
    item.condition,
    item.includeTradeIn ? 'troca' : 'direto',
  ]
    .join('__')
    .toLowerCase();

  const existing = current.find((entry) => entry.bagId === bagId);
  const next = existing
    ? current.map((entry) =>
        entry.bagId === bagId ? { ...entry, quantity: entry.quantity + 1 } : entry
      )
    : [{ ...item, bagId, quantity: 1 }, ...current];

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
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function toggleSavedItem(item: Omit<SavedItem, 'savedAt'>): {
  items: SavedItem[];
  saved: boolean;
} {
  const current = readSavedItems();
  const exists = current.some((entry) => entry.productUid === item.productUid);
  const next = exists
    ? current.filter((entry) => entry.productUid !== item.productUid)
    : [{ ...item, savedAt: Date.now() }, ...current];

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

export function removeSavedItem(productUid: string): SavedItem[] {
  const next = readSavedItems().filter((entry) => entry.productUid !== productUid);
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
 * Fotos editoriais oficiais baixadas do Apple Newsroom / Apple Store em public/editorial/
 * para diversificar a galeria de cada produto e eliminar repetições visuais.
 */
export function getProductEditorialSlides(title: string, category: string): EditorialSlide[] {
  const low = title.toLowerCase();

  if (low.includes('duo')) {
    return [
      {
        src: '/editorial/iphone-duo-editorial.webp',
        caption: 'iPhone Duo aberto em uso real',
        darkBg: false,
      },
      {
        src: '/editorial/iphone-18-pro-editorial.webp',
        caption: 'Engenharia de precisão da linha Pro',
        darkBg: true,
      },
    ];
  }

  if (low.includes('18')) {
    return [
      {
        src: '/editorial/iphone-18-pro-editorial.webp',
        caption: 'Acabamento Pro sob iluminação de estúdio',
        darkBg: true,
      },
      {
        src: '/editorial/iphone-duo-editorial.webp',
        caption: 'Nova geração Apple disponível na iPlease®',
        darkBg: false,
      },
    ];
  }

  if (low.includes('17') || category === 'iPhone') {
    return [
      {
        src: '/editorial/iphone-17-pro-editorial.webp',
        caption: 'Detalhe do sistema de câmeras Fusion 48 MP',
        darkBg: true,
      },
      {
        src: '/editorial/ecosystem-lineup-editorial.webp',
        caption: 'Integração nativa com Watch e AirPods',
        darkBg: false,
      },
    ];
  }

  if (low.includes('macbook pro')) {
    return [
      {
        src: '/editorial/macbook-pro-editorial.webp',
        caption: 'MacBook Pro com tela Liquid Retina XDR',
        darkBg: true,
      },
      {
        src: '/editorial/macbook-air-editorial.webp',
        caption: 'Linha Mac com desempenho Apple Silicon',
        darkBg: false,
      },
    ];
  }

  if (category === 'Mac') {
    return [
      {
        src: '/editorial/macbook-air-editorial.webp',
        caption: 'Design ultrafino em alumínio reciclado',
        darkBg: false,
      },
      {
        src: '/editorial/macbook-pro-editorial.webp',
        caption: 'Portabilidade e potência no ecossistema Mac',
        darkBg: true,
      },
    ];
  }

  if (category === 'iPad') {
    return [
      {
        src: '/editorial/ipad-pro-editorial.webp',
        caption: 'Tela Ultra Retina XDR em destaque',
        darkBg: false,
      },
      {
        src: '/editorial/macbook-air-editorial.webp',
        caption: 'Continuidade instantânea com Mac e iPhone',
        darkBg: false,
      },
    ];
  }

  if (category === 'Apple Watch') {
    return [
      {
        src: '/editorial/watch-ultra-editorial.webp',
        caption: 'Caixa em titânio projetada para alta performance',
        darkBg: true,
      },
      {
        src: '/editorial/airpods-pro-3-editorial.webp',
        caption: 'Sincronia direta com AirPods no treino',
        darkBg: false,
      },
    ];
  }

  if (category === 'AirPods') {
    return [
      {
        src: '/editorial/airpods-pro-3-editorial.webp',
        caption: 'Acústica de precisão e Cancelamento Ativo',
        darkBg: false,
      },
      {
        src: '/editorial/watch-ultra-editorial.webp',
        caption: 'Troca automática entre iPhone, Watch e Mac',
        darkBg: true,
      },
    ];
  }

  return [
    {
      src: '/editorial/apple-usbc-cable.webp',
      caption: 'Acessórios originais Apple certificados',
      darkBg: false,
    },
    {
      src: '/editorial/ecosystem-lineup-editorial.webp',
      caption: 'Compatível com toda a linha Apple',
      darkBg: false,
    },
  ];
}
