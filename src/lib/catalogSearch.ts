import { CATALOG_PRODUCTS, type CatalogCondition, type CatalogProduct, type CatalogVariant } from '../data/iplease';
import { getModelConditionSupport } from '../data/pricing';

export interface FlatCatalogItem {
  uid: string;
  familyId: string;
  familyTitle: string;
  category: string;
  condition: CatalogCondition;
  conditionLabel: string;
  supportsLacrado: boolean;
  supportsSeminovo: boolean;
  variantIndex: number;
  variant: CatalogVariant;
  searchHaystack: string;
  searchTokens: string[];
  isFeatured: boolean;
}

export interface SearchableServiceItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  sectionHref: string;
  keywords: string[];
}

export const SEARCHABLE_SERVICES: SearchableServiceItem[] = [
  {
    id: 'service-lab-assistencia',
    title: 'iPlease Lab · Assistência Técnica Especializada',
    subtitle: 'Tela quebrada, bateria, câmeras, placa lógica e Face ID em bancada própria.',
    category: 'Assistência',
    sectionHref: '#assistencia',
    keywords: [
      'assistencia',
      'assistencia tecnica',
      'lab',
      'tela',
      'tela quebrada',
      'vidro',
      'vidro quebrado',
      'trincada',
      'trincado',
      'display',
      'bateria',
      'troca de bateria',
      'conserto',
      'consertar',
      'reparo',
      'manutencao',
      'placa',
      'placa logica',
      'microssoldagem',
      'face id',
      'molhado',
      'molhou',
      'camera quebrada',
      'diagnostico',
    ],
  },
  {
    id: 'service-troca-inteligente',
    title: 'Troca Inteligente · Avaliar seu iPhone usado',
    subtitle: 'Simule a troca do seu iPhone atual com abatimento direto na loja.',
    category: 'Troca',
    sectionHref: '#upgrade',
    keywords: [
      'troca',
      'troca inteligente',
      'trade in',
      'usado',
      'avaliacao',
      'avaliar',
      'upgrade',
      'dar entrada',
    ],
  },
];

export interface CatalogCategoryMeta {
  key: string;
  label: string;
  shortLabel: string;
  subtitle: string;
  image: string;
  count: number;
}

export function normalizeQuery(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/(\d+)\s*(gb|tb|mm)\b/g, '$1 $2')
    .replace(/\s+/g, ' ')
    .trim();
}

export function expandPortugueseAliases(raw: string): string {
  return raw
    .replace(/(\d{2})\s*pm\b/g, '$1 pro max')
    .replace(/\b(ifone|ifones|iphones|iphne|ifhone|ip)\b/g, 'iphone')
    .replace(/\biphone(\d{2})/g, 'iphone $1')
    .replace(/\b(macbooks|macbok|notebooks|notebook|laptop|laptops|computador|computadores)\b/g, 'macbook')
    .replace(/\b(ipads|tablets|tablet)\b/g, 'ipad')
    .replace(/\b(relogio|relogios|watches|smartwatch)\b/g, 'apple watch')
    .replace(/\b(fone|fones|headphone|headphones|airpod|aipod|aipods)\b/g, 'airpods')
    .replace(/\b(caneta|canetas|lapis)\b/g, 'pencil')
    .replace(/\b(carregador|carregadores|inducao)\b/g, 'magsafe')
    .replace(/\b(rastreador|localizador|chaveiro|airtags)\b/g, 'airtag')
    .replace(/\b(acessorio|acessorios)\b/g, 'acessorios')
    .replace(/\b(lacrados)\b/g, 'lacrado')
    .replace(/\b(seminovos|usados|usado)\b/g, 'seminovo')
    .replace(/\b(dobravel|fold|flip)\b/g, 'duo');
}

export function searchServiceShortcuts(query: string): SearchableServiceItem[] {
  const norm = normalizeQuery(query);
  if (!norm || norm.length < 3) return [];
  const tokens = norm.split(' ').filter(Boolean);
  return SEARCHABLE_SERVICES.filter((srv) => {
    const haystack = srv.keywords.join(' ');
    if (srv.keywords.some((kw) => kw === norm || norm.includes(kw) || kw.includes(norm))) {
      return true;
    }
    return tokens.every((t) => t.length >= 3 && haystack.includes(t));
  });
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const prev = new Array<number>(n + 1);
  const curr = new Array<number>(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= n; j++) prev[j] = curr[j];
  }
  return prev[n];
}

export function suggestClosestSearchTerm(rawQuery: string): string | null {
  const norm = expandPortugueseAliases(normalizeQuery(rawQuery));
  if (!norm || norm.length < 2) return null;

  const candidates = [
    ...FLAT_CATALOG_ITEMS.map((item) => item.variant.title),
    'iPhone 18 Pro Max',
    'iPhone 17',
    'iPhone 16',
    'MacBook Air',
    'MacBook Pro',
    'iPad Pro',
    'Apple Watch Ultra',
    'AirPods Pro 3',
    'Assistência Técnica',
  ];

  const uniqueCandidates = Array.from(new Set(candidates));
  let bestTerm: string | null = null;
  let bestScore = Infinity;

  for (const cand of uniqueCandidates) {
    const cNorm = normalizeQuery(cand);
    const dist = levenshtein(norm, cNorm);
    const maxLen = Math.max(norm.length, cNorm.length);
    const ratio = dist / maxLen;
    if (ratio < bestScore) {
      bestScore = ratio;
      bestTerm = cand;
    }
  }

  return bestScore <= 0.45 ? bestTerm : null;
}

const FEATURED_TITLES = new Set([
  'iPhone 18 Pro Max',
  'iPhone Duo Fold',
  'iPhone 17 Pro Max',
  'iPhone Air',
  'MacBook Air',
  'MacBook Pro',
  'iPad Pro',
  'Apple Watch Ultra',
  'Apple Watch Series 12',
  'AirPods Pro 3',
]);

/**
 * Ordem orgânica para a vitrine "Todos" (estilo Apple Store):
 * intercala destaques de iPhone, Mac, Watch, AirPods, iPad e Acessórios logo no topo
 * para que "Todos", "iPhone", "Lacrados" e "Seminovos" nunca pareçam a mesma lista repetida.
 */
const ORGANIC_CURATED_ORDER: string[] = [
  'iPhone 18 Pro Max',
  'MacBook Air',
  'AirPods Pro 3',
  'iPhone Duo Fold',
  'Apple Watch Ultra',
  'iPad Pro',
  'iPhone 17 Pro Max',
  'MacBook Pro',
  'Apple Watch Series 12',
  'iPhone Air',
  'iPad Air',
  'AirPods Max 2',
  'iPhone 16 Pro Max',
  'Apple Pencil Pro',
  'iPhone 15 Pro Max',
];

function slugify(value: string): string {
  return normalizeQuery(value).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export const FLAT_CATALOG_ITEMS: FlatCatalogItem[] = CATALOG_PRODUCTS.flatMap((product: CatalogProduct) =>
  product.variants.map((variant: CatalogVariant, variantIndex: number) => {
    const condSupport = getModelConditionSupport(variant.title);
    const colorNames = variant.colors.map((c) => c.name).join(' ');
    const optionsText = variant.options.join(' ');
    const searchHaystack = normalizeQuery(
      [
        variant.title,
        variant.label,
        product.familyTitle,
        product.category,
        condSupport.conditionLabel,
        variant.specLine,
        variant.description,
        optionsText,
        colorNames,
        product.keywords ?? '',
      ].join(' ')
    );

    const searchTokens = Array.from(
      new Set(searchHaystack.split(/[^a-z0-9]+/).filter(Boolean))
    );

    return {
      uid: `${product.id}__${slugify(variant.title)}__${variantIndex}`,
      familyId: product.id,
      familyTitle: product.familyTitle,
      category: product.category,
      condition: product.condition,
      conditionLabel: condSupport.conditionLabel,
      supportsLacrado: condSupport.lacrado,
      supportsSeminovo: condSupport.seminovo,
      variantIndex,
      variant,
      searchHaystack,
      searchTokens,
      isFeatured: FEATURED_TITLES.has(variant.title),
    };
  })
);

export const CATALOG_CATEGORIES: CatalogCategoryMeta[] = (() => {
  const counts = new Map<string, number>();
  for (const item of FLAT_CATALOG_ITEMS) {
    counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
  }

  return [
    {
      key: 'Todos',
      label: 'Todos os produtos',
      shortLabel: 'Todos',
      subtitle: 'Curadoria completa do ecossistema Apple — dos lançamentos aos seminovos auditados.',
      image: '/catalog/iphone-18-pro-glacial.webp',
      count: FLAT_CATALOG_ITEMS.length,
    },
    {
      key: 'iPhone',
      label: 'iPhone',
      shortLabel: 'iPhone',
      subtitle: 'Do iPhone 18 Pro Max e Duo Fold aos modelos seminovos revisados em 30 pontos.',
      image: '/catalog/iphone-18-pro-bordo.webp',
      count: counts.get('iPhone') ?? 0,
    },
    {
      key: 'Mac',
      label: 'Mac',
      shortLabel: 'Mac',
      subtitle: 'MacBook Air e MacBook Pro com desempenho Apple Silicon e bateria para o dia inteiro.',
      image: '/catalog/macbook-pro-preto.webp',
      count: counts.get('Mac') ?? 0,
    },
    {
      key: 'iPad',
      label: 'iPad',
      shortLabel: 'iPad',
      subtitle: 'iPad Pro, iPad Air, mini e 11ª geração para produtividade, estudo e criação.',
      image: '/catalog/ipad-pro-preto.webp',
      count: counts.get('iPad') ?? 0,
    },
    {
      key: 'Apple Watch',
      label: 'Apple Watch',
      shortLabel: 'Watch',
      subtitle: 'Series 12, Ultra e SE — saúde, treino e conectividade no seu pulso.',
      image: '/catalog/watch-ultra-natural.webp?v=2',
      count: counts.get('Apple Watch') ?? 0,
    },
    {
      key: 'AirPods',
      label: 'AirPods',
      shortLabel: 'AirPods',
      subtitle: 'AirPods Pro 3, AirPods 4 e AirPods Max 2 com Áudio Espacial e Cancelamento Ativo.',
      image: '/catalog/airpods-pro-3.webp',
      count: counts.get('AirPods') ?? 0,
    },
    {
      key: 'Acessórios',
      label: 'Acessórios',
      shortLabel: 'Acessórios',
      subtitle: 'Apple Pencil Pro, AirTag e carregadores MagSafe originais Apple.',
      image: '/catalog/apple-pencil-pro.webp',
      count: counts.get('Acessórios') ?? 0,
    },
  ];
})();

const ORGANIC_RANK_INDEX = new Map(
  ORGANIC_CURATED_ORDER.map((entry, idx) => [normalizeQuery(entry), idx])
);

function getOrganicRank(title: string): number {
  return ORGANIC_RANK_INDEX.get(normalizeQuery(title)) ?? 999;
}

export function searchCatalogItems(
  query: string,
  options?: {
    category?: string;
    condition?: 'todos' | 'lacrado' | 'seminovo';
    limit?: number;
  }
): FlatCatalogItem[] {
  const category = options?.category ?? 'Todos';
  const condition = options?.condition ?? 'todos';
  const normalized = expandPortugueseAliases(normalizeQuery(query));
  const tokens = normalized ? normalized.split(' ').filter(Boolean) : [];

  const pool = FLAT_CATALOG_ITEMS.filter((item) => {
    if (category !== 'Todos' && item.category !== category) return false;
    if (condition === 'lacrado') {
      if (!item.supportsLacrado) return false;
    } else if (condition === 'seminovo') {
      if (!item.supportsSeminovo) return false;
    }
    return true;
  });

  if (tokens.length === 0) {
    let ordered = [...pool];

    if (condition === 'seminovo') {
      // Prioriza os seminovos puros primeiro (15 Pro, 14 Pro, 13 Pro...) para diferenciar claramente do filtro Lacrados
      ordered.sort((a, b) => {
        const aPure = a.condition === 'seminovo' ? 0 : 1;
        const bPure = b.condition === 'seminovo' ? 0 : 1;
        return aPure - bPure;
      });
    } else if (condition === 'lacrado') {
      // Prioriza lacrados exclusivos + lançamentos mais recentes
      const rankByUid = new Map(ordered.map((item) => [item.uid, getOrganicRank(item.variant.title)]));
      ordered.sort((a, b) => {
        const aPure = a.condition === 'lacrado' ? 0 : 1;
        const bPure = b.condition === 'lacrado' ? 0 : 1;
        if (aPure !== bPure) return aPure - bPure;
        return (rankByUid.get(a.uid) ?? 999) - (rankByUid.get(b.uid) ?? 999);
      });
    } else if (category === 'Todos') {
      // Na visão "Todos", intercala categorias organicamente (iPhone, Mac, AirPods, Watch, iPad...)
      const rankByUid = new Map(ordered.map((item) => [item.uid, getOrganicRank(item.variant.title)]));
      ordered.sort((a, b) => {
        const ra = rankByUid.get(a.uid) ?? 999;
        const rb = rankByUid.get(b.uid) ?? 999;
        if (ra !== rb) return ra - rb;
        return 0;
      });
    }

    return options?.limit ? ordered.slice(0, options.limit) : ordered;
  }

  const scored: Array<{ item: FlatCatalogItem; score: number }> = [];

  for (const item of pool) {
    const titleNorm = normalizeQuery(item.variant.title);
    const familyNorm = normalizeQuery(item.familyTitle);
    const catNorm = normalizeQuery(item.category);
    const titleTokens = titleNorm.split(/[^a-z0-9]+/).filter(Boolean);

    let matchedAll = true;
    let score = 0;

    if (titleNorm === normalized) score += 200;
    else if (titleNorm.startsWith(normalized)) score += 130;
    else if (titleNorm.includes(normalized)) score += 90;

    for (const token of tokens) {
      const isNumeric = /^\d+$/.test(token);
      const tokenMatches = isNumeric
        ? item.searchTokens.includes(token)
        : item.searchTokens.some((st) => st.startsWith(token)) || item.searchHaystack.includes(token);

      if (!tokenMatches) {
        matchedAll = false;
        break;
      }
      if (titleTokens.includes(token) || (!isNumeric && titleNorm.includes(token))) score += 45;
      else if (familyNorm.includes(token)) score += 22;
      else if (catNorm.includes(token)) score += 18;
      else score += 8;
    }

    if (matchedAll) {
      if (item.isFeatured) score += 6;
      scored.push({ item, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  const results = scored.map((entry) => entry.item);
  return options?.limit ? results.slice(0, options.limit) : results;
}

export function findCatalogItemByTitle(title: string): FlatCatalogItem | undefined {
  const norm = normalizeQuery(title);
  return FLAT_CATALOG_ITEMS.find((item) => normalizeQuery(item.variant.title) === norm);
}
