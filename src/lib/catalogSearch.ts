import { CATALOG_PRODUCTS, type CatalogCondition, type CatalogProduct, type CatalogVariant } from '../data/iplease';

export interface FlatCatalogItem {
  uid: string;
  familyId: string;
  familyTitle: string;
  category: string;
  condition: CatalogCondition;
  conditionLabel: string;
  variantIndex: number;
  variant: CatalogVariant;
  searchHaystack: string;
  isFeatured: boolean;
}

export interface CatalogCategoryMeta {
  key: string;
  label: string;
  shortLabel: string;
  image: string;
  count: number;
}

export function normalizeQuery(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function expandPortugueseAliases(raw: string): string {
  return raw
    .replace(/(\d{2})\s*pm\b/g, '$1 pro max')
    .replace(/\biphone(\d{2})/g, 'iphone $1')
    .replace(/\b(relogio|relogios)\b/g, 'apple watch')
    .replace(/\b(fone|fones|headphone|headphones)\b/g, 'airpods')
    .replace(/\b(notebook|notebooks|laptop|computador)\b/g, 'macbook')
    .replace(/\b(tablet|tablets)\b/g, 'ipad')
    .replace(/\b(caneta|lapis)\b/g, 'pencil')
    .replace(/\b(carregador|inducao)\b/g, 'magsafe')
    .replace(/\b(rastreador|localizador|chaveiro)\b/g, 'airtag')
    .replace(/\b(dobravel|fold|flip)\b/g, 'duo');
}

const FEATURED_TITLES = new Set([
  'iPhone 18 Pro Max',
  'iPhone 17 Pro Max',
  'iPhone 17 Air',
  'MacBook Air M4',
  'MacBook Pro M4',
  'iPad Pro M4',
  'Apple Watch Ultra 2',
  'AirPods Pro 3',
]);

function slugify(value: string): string {
  return normalizeQuery(value).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export const FLAT_CATALOG_ITEMS: FlatCatalogItem[] = CATALOG_PRODUCTS.flatMap((product: CatalogProduct) =>
  product.variants.map((variant: CatalogVariant, variantIndex: number) => {
    const colorNames = variant.colors.map((c) => c.name).join(' ');
    const optionsText = variant.options.join(' ');
    const searchHaystack = normalizeQuery(
      [
        variant.title,
        variant.label,
        product.familyTitle,
        product.category,
        product.conditionLabel,
        variant.specLine,
        variant.description,
        optionsText,
        colorNames,
        product.keywords ?? '',
      ].join(' ')
    );

    return {
      uid: `${product.id}__${slugify(variant.title)}__${variantIndex}`,
      familyId: product.id,
      familyTitle: product.familyTitle,
      category: product.category,
      condition: product.condition,
      conditionLabel: product.conditionLabel,
      variantIndex,
      variant,
      searchHaystack,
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
      image: '/catalog/iphone-18-pro-glacial.webp',
      count: FLAT_CATALOG_ITEMS.length,
    },
    {
      key: 'iPhone',
      label: 'iPhone',
      shortLabel: 'iPhone',
      image: '/catalog/iphone-18-pro-bordo.webp',
      count: counts.get('iPhone') ?? 0,
    },
    {
      key: 'Mac',
      label: 'Mac',
      shortLabel: 'Mac',
      image: '/catalog/macbook-air-prateado.webp',
      count: counts.get('Mac') ?? 0,
    },
    {
      key: 'iPad',
      label: 'iPad',
      shortLabel: 'iPad',
      image: '/catalog/ipad-pro-preto.webp',
      count: counts.get('iPad') ?? 0,
    },
    {
      key: 'Apple Watch',
      label: 'Apple Watch',
      shortLabel: 'Watch',
      image: '/catalog/watch-ultra-natural.webp',
      count: counts.get('Apple Watch') ?? 0,
    },
    {
      key: 'AirPods',
      label: 'AirPods',
      shortLabel: 'AirPods',
      image: '/catalog/airpods-pro-3.webp',
      count: counts.get('AirPods') ?? 0,
    },
    {
      key: 'Acessórios',
      label: 'Acessórios',
      shortLabel: 'Acessórios',
      image: '/catalog/apple-pencil-pro.webp',
      count: counts.get('Acessórios') ?? 0,
    },
  ];
})();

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
      const lbl = normalizeQuery(item.conditionLabel);
      if (item.condition !== 'lacrado' && !lbl.includes('lacrado')) return false;
    } else if (condition === 'seminovo') {
      const lbl = normalizeQuery(item.conditionLabel);
      if (item.condition !== 'seminovo' && !lbl.includes('seminovo')) return false;
    }
    return true;
  });

  if (tokens.length === 0) {
    return options?.limit ? pool.slice(0, options.limit) : pool;
  }

  const scored: Array<{ item: FlatCatalogItem; score: number }> = [];

  for (const item of pool) {
    const titleNorm = normalizeQuery(item.variant.title);
    const familyNorm = normalizeQuery(item.familyTitle);
    const catNorm = normalizeQuery(item.category);

    let matchedAll = true;
    let score = 0;

    if (titleNorm === normalized) score += 200;
    else if (titleNorm.startsWith(normalized)) score += 130;
    else if (titleNorm.includes(normalized)) score += 90;

    for (const token of tokens) {
      if (!item.searchHaystack.includes(token)) {
        matchedAll = false;
        break;
      }
      if (titleNorm.includes(token)) score += 35;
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
