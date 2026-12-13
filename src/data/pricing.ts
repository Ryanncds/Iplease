/**
 * FONTE ÚNICA DE VERDADE DE PREÇOS — iPlease®
 *
 * Todos os preços exibidos em Vitrine, Catálogo, Configuradores, Busca,
 * Comparador de Troca, Sacola, Ficha Explorar e Assistência Técnica (iPlease Lab)
 * são lidos exclusivamente deste arquivo.
 *
 * Para atualizar qualquer preço no futuro, edite apenas os valores aqui.
 * Valores `null` exibem automaticamente "Confirmar via WhatsApp".
 */

export type StockStatus = 'pronta-entrega' | 'sob-encomenda' | 'esgotado';
export type PricingCondition = 'lacrado' | 'seminovo';

export interface CapacityPrice {
  gb: string;
  precoPix: number | null;
  precoCartao: number | null;
  estoque?: StockStatus;
}

export interface SeminovoMeta {
  bateriaNota: string;
  condicaoDescricao: string;
  garantiaMeses: 6;
}

export interface ProductPricingEntry {
  id: string;
  modelo: string;
  condicao: PricingCondition;
  capacidades: CapacityPrice[];
  seminovo?: SeminovoMeta;
  atualizadoEm: '2026-12-13';
}

export const PAYMENT_TERMS = {
  maxInstallments: 18,
  acceptedBrands: 'Visa, Mastercard, Elo, Amex e Hipercard (todas as bandeiras)',
  pixSummary: 'Condição especial à vista no Pix',
  cardSummary: 'Parcelamento em até 18x em todas as bandeiras',
  // [CONFIRMAR CONDIÇÃO]: taxa real da maquininha / % fixo de desconto Pix negociado sob demanda
  pixDiscountPercent: null as number | null,
  cardInterestNote:
    'Condição personalizada conforme bandeira e número de parcelas — simule no WhatsApp',
  referenceDisclaimer:
    'Valores estimativos de referência para apresentação, sujeitos à cotação do dia e estoque.',
  atualizadoEm: '2026-12-13',
} as const;

const SEMINOVO_DEFAULT_META: SeminovoMeta = {
  bateriaNota: 'Bateria checada conforme estoque',
  condicaoDescricao: 'Revisado em 30 pontos · 6 meses de garantia',
  garantiaMeses: 6,
};

const UPDATED_AT = '2026-12-13' as const;

function cap(
  gb: string,
  precoPix: number | null,
  precoCartao: number | null,
  estoque: StockStatus = 'pronta-entrega'
): CapacityPrice {
  return { gb, precoPix, precoCartao, estoque };
}

function unquotedCaps(gbs: string[], estoque: StockStatus = 'sob-encomenda'): CapacityPrice[] {
  return gbs.map((gb) => cap(gb, null, null, estoque));
}

export const PRODUCT_PRICING: ProductPricingEntry[] = [
  // ================= IPHONES LACRADOS (+ REDUNDÂNCIA SEMINOVO NAS LINHAS 16–18 / DUO / AIR) =================
  {
    id: 'iphone-18-pro-max__lacrado',
    modelo: 'iPhone 18 Pro Max',
    condicao: 'lacrado',
    capacidades: [
      cap('256 GB', 11699, 12999),
      cap('512 GB', 13049, 14499),
      cap('1 TB', 15749, 17499, 'sob-encomenda'),
      cap('2 TB', 19799, 21999, 'sob-encomenda'),
    ],
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-18-pro-max__seminovo',
    modelo: 'iPhone 18 Pro Max',
    condicao: 'seminovo',
    capacidades: unquotedCaps(['256 GB', '512 GB', '1 TB', '2 TB']),
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-18-pro__lacrado',
    modelo: 'iPhone 18 Pro',
    condicao: 'lacrado',
    capacidades: [
      cap('256 GB', 10799, 11999),
      cap('512 GB', 12149, 13499),
      cap('1 TB', 14849, 16499, 'sob-encomenda'),
      cap('2 TB', 18899, 20999, 'sob-encomenda'),
    ],
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-18-pro__seminovo',
    modelo: 'iPhone 18 Pro',
    condicao: 'seminovo',
    capacidades: unquotedCaps(['256 GB', '512 GB', '1 TB', '2 TB']),
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-duo-fold__lacrado',
    modelo: 'iPhone Duo Fold',
    condicao: 'lacrado',
    capacidades: [
      cap('256 GB', 19799, 21999),
      cap('512 GB', 21149, 23499),
      cap('1 TB', 23849, 26499, 'sob-encomenda'),
      cap('2 TB', 27899, 30999, 'sob-encomenda'),
    ],
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-duo-fold__seminovo',
    modelo: 'iPhone Duo Fold',
    condicao: 'seminovo',
    capacidades: unquotedCaps(['256 GB', '512 GB', '1 TB', '2 TB']),
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-air__lacrado',
    modelo: 'iPhone Air',
    condicao: 'lacrado',
    capacidades: [
      cap('256 GB', 7299, 8110),
      cap('512 GB', 10034, 11149),
      cap('1 TB', 12149, 13499, 'sob-encomenda'),
    ],
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-air__seminovo',
    modelo: 'iPhone Air',
    condicao: 'seminovo',
    capacidades: unquotedCaps(['256 GB', '512 GB', '1 TB']),
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-17-pro-max__lacrado',
    modelo: 'iPhone 17 Pro Max',
    condicao: 'lacrado',
    capacidades: [
      cap('256 GB', 7999, 8888),
      cap('512 GB', 9399, 10443),
      cap('1 TB', 13950, 15500, 'sob-encomenda'),
      cap('2 TB', null, null, 'sob-encomenda'),
    ],
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-17-pro-max__seminovo',
    modelo: 'iPhone 17 Pro Max',
    condicao: 'seminovo',
    capacidades: unquotedCaps(['256 GB', '512 GB', '1 TB', '2 TB']),
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-17-pro__lacrado',
    modelo: 'iPhone 17 Pro',
    condicao: 'lacrado',
    capacidades: [
      cap('256 GB', 7899, 8777),
      cap('512 GB', 9138, 10153),
      cap('1 TB', 10354, 11504, 'sob-encomenda'),
    ],
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-17-pro__seminovo',
    modelo: 'iPhone 17 Pro',
    condicao: 'seminovo',
    capacidades: unquotedCaps(['256 GB', '512 GB', '1 TB']),
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-17__lacrado',
    modelo: 'iPhone 17',
    condicao: 'lacrado',
    capacidades: [
      cap('256 GB', 5599, 6200),
      cap('512 GB', 8549, 9499, 'sob-encomenda'),
    ],
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-17__seminovo',
    modelo: 'iPhone 17',
    condicao: 'seminovo',
    capacidades: unquotedCaps(['256 GB', '512 GB']),
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-17e__lacrado',
    modelo: 'iPhone 17e',
    condicao: 'lacrado',
    capacidades: [
      cap('256 GB', 4499, 4999),
      cap('512 GB', 5100, 5667, 'sob-encomenda'),
    ],
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-17e__seminovo',
    modelo: 'iPhone 17e',
    condicao: 'seminovo',
    capacidades: unquotedCaps(['256 GB', '512 GB']),
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-16-pro-max__lacrado',
    modelo: 'iPhone 16 Pro Max',
    condicao: 'lacrado',
    capacidades: [
      cap('256 GB', 8500, 9444),
      cap('512 GB', 9500, 10556, 'sob-encomenda'),
      cap('1 TB', null, null, 'sob-encomenda'),
    ],
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-16-pro-max__seminovo',
    modelo: 'iPhone 16 Pro Max',
    condicao: 'seminovo',
    capacidades: [
      cap('256 GB', 5799, 6443),
      cap('512 GB', 6300, 7000, 'sob-encomenda'),
      cap('1 TB', null, null, 'sob-encomenda'),
    ],
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-16-pro__lacrado',
    modelo: 'iPhone 16 Pro',
    condicao: 'lacrado',
    capacidades: unquotedCaps(['128 GB', '256 GB', '512 GB', '1 TB']),
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-16-pro__seminovo',
    modelo: 'iPhone 16 Pro',
    condicao: 'seminovo',
    capacidades: [
      cap('128 GB', 4999, 5554),
      cap('256 GB', null, null, 'sob-encomenda'),
      cap('512 GB', null, null, 'sob-encomenda'),
      cap('1 TB', null, null, 'sob-encomenda'),
    ],
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-16-plus__lacrado',
    modelo: 'iPhone 16 Plus',
    condicao: 'lacrado',
    capacidades: [
      cap('128 GB', 5819, 6465),
      cap('256 GB', 5819, 6465),
      cap('512 GB', null, null, 'sob-encomenda'),
    ],
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-16-plus__seminovo',
    modelo: 'iPhone 16 Plus',
    condicao: 'seminovo',
    capacidades: unquotedCaps(['128 GB', '256 GB', '512 GB']),
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-16__lacrado',
    modelo: 'iPhone 16',
    condicao: 'lacrado',
    capacidades: [
      cap('128 GB', 4599, 5110),
      cap('256 GB', 5200, 5778),
      cap('512 GB', 6300, 7000, 'sob-encomenda'),
    ],
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-16__seminovo',
    modelo: 'iPhone 16',
    condicao: 'seminovo',
    capacidades: [
      cap('128 GB', 3699, 4110),
      cap('256 GB', null, null, 'sob-encomenda'),
      cap('512 GB', null, null, 'sob-encomenda'),
    ],
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-16e__lacrado',
    modelo: 'iPhone 16e',
    condicao: 'lacrado',
    capacidades: [
      cap('128 GB', 3299, 3665),
      cap('256 GB', 3800, 4222),
      cap('512 GB', null, null, 'sob-encomenda'),
    ],
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-16e__seminovo',
    modelo: 'iPhone 16e',
    condicao: 'seminovo',
    capacidades: [
      cap('128 GB', 2999, 3332),
      cap('256 GB', null, null, 'sob-encomenda'),
      cap('512 GB', null, null, 'sob-encomenda'),
    ],
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },

  // ================= IPHONES SEMINOVOS (LINHAS 15 AO 11) =================
  {
    id: 'iphone-15-pro-max__seminovo',
    modelo: 'iPhone 15 Pro Max',
    condicao: 'seminovo',
    capacidades: [
      cap('256 GB', 4699, 5221),
      cap('512 GB', 4999, 5554),
      cap('1 TB', 5299, 5888, 'sob-encomenda'),
    ],
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-15-pro__seminovo',
    modelo: 'iPhone 15 Pro',
    condicao: 'seminovo',
    capacidades: [
      cap('128 GB', 3999, 4443),
      cap('256 GB', null, null, 'sob-encomenda'),
      cap('512 GB', null, null, 'sob-encomenda'),
      cap('1 TB', null, null, 'sob-encomenda'),
    ],
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-15-plus__seminovo',
    modelo: 'iPhone 15 Plus',
    condicao: 'seminovo',
    capacidades: [
      cap('128 GB', 3300, 3667),
      cap('256 GB', 3500, 3889),
      cap('512 GB', null, null, 'sob-encomenda'),
    ],
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-15__seminovo',
    modelo: 'iPhone 15',
    condicao: 'seminovo',
    capacidades: [
      cap('128 GB', 3199, 3554),
      cap('256 GB', 3399, 3777),
      cap('512 GB', null, null, 'sob-encomenda'),
    ],
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-14-pro-max__seminovo',
    modelo: 'iPhone 14 Pro Max',
    condicao: 'seminovo',
    capacidades: [
      cap('128 GB', 3699, 4110),
      cap('256 GB', null, null, 'sob-encomenda'),
      cap('512 GB', null, null, 'sob-encomenda'),
      cap('1 TB', null, null, 'sob-encomenda'),
    ],
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-14-pro__seminovo',
    modelo: 'iPhone 14 Pro',
    condicao: 'seminovo',
    capacidades: [
      cap('128 GB', 3396, 3773),
      cap('256 GB', null, null, 'sob-encomenda'),
      cap('512 GB', null, null, 'sob-encomenda'),
      cap('1 TB', null, null, 'sob-encomenda'),
    ],
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-14-plus__seminovo',
    modelo: 'iPhone 14 Plus',
    condicao: 'seminovo',
    capacidades: [
      cap('128 GB', 2600, 2889),
      cap('256 GB', null, null, 'sob-encomenda'),
      cap('512 GB', null, null, 'sob-encomenda'),
    ],
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-14__seminovo',
    modelo: 'iPhone 14',
    condicao: 'seminovo',
    capacidades: [
      cap('128 GB', 2499, 2777),
      cap('256 GB', null, null, 'sob-encomenda'),
      cap('512 GB', null, null, 'sob-encomenda'),
    ],
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-13-pro-max__seminovo',
    modelo: 'iPhone 13 Pro Max',
    condicao: 'seminovo',
    capacidades: [
      cap('128 GB', 2999, 3332),
      cap('256 GB', null, null, 'sob-encomenda'),
      cap('512 GB', null, null, 'sob-encomenda'),
      cap('1 TB', null, null, 'sob-encomenda'),
    ],
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-13-pro__seminovo',
    modelo: 'iPhone 13 Pro',
    condicao: 'seminovo',
    capacidades: [
      cap('128 GB', null, null, 'sob-encomenda'),
      cap('256 GB', 2999, 3332),
      cap('512 GB', null, null, 'sob-encomenda'),
      cap('1 TB', null, null, 'sob-encomenda'),
    ],
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-13__seminovo',
    modelo: 'iPhone 13',
    condicao: 'seminovo',
    capacidades: [
      cap('128 GB', 2299, 2554),
      cap('256 GB', null, null, 'sob-encomenda'),
      cap('512 GB', null, null, 'sob-encomenda'),
    ],
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-13-mini__seminovo',
    modelo: 'iPhone 13 mini',
    condicao: 'seminovo',
    capacidades: [
      cap('128 GB', 2000, 2222),
      cap('256 GB', 2600, 2889),
      cap('512 GB', null, null, 'sob-encomenda'),
    ],
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-12-pro-max__seminovo',
    modelo: 'iPhone 12 Pro Max',
    condicao: 'seminovo',
    capacidades: [
      cap('128 GB', 2699, 2999),
      cap('256 GB', null, null, 'sob-encomenda'),
      cap('512 GB', null, null, 'sob-encomenda'),
    ],
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-12-pro__seminovo',
    modelo: 'iPhone 12 Pro',
    condicao: 'seminovo',
    capacidades: [
      cap('128 GB', 2049, 2277),
      cap('256 GB', 2499, 2777),
      cap('512 GB', null, null, 'sob-encomenda'),
    ],
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-12__seminovo',
    modelo: 'iPhone 12',
    condicao: 'seminovo',
    capacidades: [
      cap('64 GB', 1599, 1777),
      cap('128 GB', 1799, 1999),
      cap('256 GB', null, null, 'sob-encomenda'),
    ],
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-12-mini__seminovo',
    modelo: 'iPhone 12 mini',
    condicao: 'seminovo',
    capacidades: [
      cap('64 GB', 1400, 1556),
      cap('128 GB', 1900, 2111),
      cap('256 GB', null, null, 'sob-encomenda'),
    ],
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-11-pro-max__seminovo',
    modelo: 'iPhone 11 Pro Max',
    condicao: 'seminovo',
    capacidades: [
      cap('64 GB', 1499, 1666),
      cap('256 GB', null, null, 'sob-encomenda'),
      cap('512 GB', null, null, 'sob-encomenda'),
    ],
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-11-pro__seminovo',
    modelo: 'iPhone 11 Pro',
    condicao: 'seminovo',
    capacidades: [
      cap('64 GB', 1400, 1556),
      cap('256 GB', 1900, 2111),
      cap('512 GB', null, null, 'sob-encomenda'),
    ],
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'iphone-11__seminovo',
    modelo: 'iPhone 11',
    condicao: 'seminovo',
    capacidades: [
      cap('64 GB', 999, 1110),
      cap('128 GB', 1399, 1554),
      cap('256 GB', null, null, 'sob-encomenda'),
    ],
    seminovo: SEMINOVO_DEFAULT_META,
    atualizadoEm: UPDATED_AT,
  },

  // ================= ECOSSISTEMA APPLE (MACBOOK, IPAD, WATCH, AIRPODS, ACESSÓRIOS) =================
  {
    id: 'macbook-pro__lacrado',
    modelo: 'MacBook Pro',
    condicao: 'lacrado',
    capacidades: [
      cap('16 GB · 512 GB', 22499, 24999),
      cap('24 GB · 1 TB', 27899, 30999, 'sob-encomenda'),
      cap('36 GB · 1 TB', null, null, 'sob-encomenda'),
      cap('48 GB · 2 TB', null, null, 'sob-encomenda'),
    ],
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'macbook-air__lacrado',
    modelo: 'MacBook Air',
    condicao: 'lacrado',
    capacidades: [
      cap('16 GB · 256 GB', 11999, 12999),
      cap('16 GB · 512 GB', 14399, 15999),
      cap('24 GB · 512 GB', null, null, 'sob-encomenda'),
    ],
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'ipad-pro__lacrado',
    modelo: 'iPad Pro',
    condicao: 'lacrado',
    capacidades: [
      cap('256 GB', 13499, 14999),
      cap('512 GB', null, null, 'sob-encomenda'),
      cap('1 TB', null, null, 'sob-encomenda'),
      cap('2 TB', null, null, 'sob-encomenda'),
    ],
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'ipad-air__lacrado',
    modelo: 'iPad Air',
    condicao: 'lacrado',
    capacidades: [
      cap('128 GB', 8099, 8999),
      cap('256 GB', 9179, 10199),
      cap('512 GB', 11339, 12599, 'sob-encomenda'),
    ],
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'ipad-mini__lacrado',
    modelo: 'iPad mini',
    condicao: 'lacrado',
    capacidades: [
      cap('128 GB', 7649, 8499),
      cap('256 GB', null, null, 'sob-encomenda'),
      cap('512 GB', null, null, 'sob-encomenda'),
    ],
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'ipad-11__lacrado',
    modelo: 'iPad (11ª geração)',
    condicao: 'lacrado',
    capacidades: [
      cap('128 GB', 3225, 3583),
      cap('256 GB', 4300, 4778),
    ],
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'apple-watch-series-12__lacrado',
    modelo: 'Apple Watch Series 12',
    condicao: 'lacrado',
    capacidades: [
      cap('42 mm GPS', 4949, 5499),
      cap('46 mm GPS', 5489, 6099),
      cap('46 mm Cellular', 6659, 7399, 'sob-encomenda'),
    ],
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'apple-watch-ultra__lacrado',
    modelo: 'Apple Watch Ultra',
    condicao: 'lacrado',
    capacidades: [cap('49 mm GPS + Cellular', 9449, 10499)],
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'apple-watch-se__lacrado',
    modelo: 'Apple Watch SE',
    condicao: 'lacrado',
    capacidades: [
      cap('40 mm GPS', 2969, 3299),
      cap('44 mm GPS', 3329, 3699),
    ],
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'airpods-pro-3__lacrado',
    modelo: 'AirPods Pro 3',
    condicao: 'lacrado',
    capacidades: [cap('Estojo MagSafe USB-C', 2399, 2699)],
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'airpods-4__lacrado',
    modelo: 'AirPods 4',
    condicao: 'lacrado',
    capacidades: [
      cap('Com ANC · USB-C', 1799, 1999),
      cap('Padrão · USB-C', 1349, 1499),
    ],
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'airpods-max-2__lacrado',
    modelo: 'AirPods Max 2',
    condicao: 'lacrado',
    capacidades: [cap('USB-C · Lacrado', 5931, 6590)],
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'apple-pencil-pro__lacrado',
    modelo: 'Apple Pencil Pro',
    condicao: 'lacrado',
    capacidades: [cap('Lacrado · Original Apple', 1349, 1499)],
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'airtag__lacrado',
    modelo: 'AirTag',
    condicao: 'lacrado',
    capacidades: [
      cap('Unidade · Lacrado', 320, 369),
      cap('Kit com 4 · Lacrado', 1124, 1249),
    ],
    atualizadoEm: UPDATED_AT,
  },
  {
    id: 'carregador-magsafe__lacrado',
    modelo: 'Carregador MagSafe',
    condicao: 'lacrado',
    capacidades: [
      cap('1 metro · USB-C', 431, 479),
      cap('2 metros · USB-C', 539, 599),
    ],
    atualizadoEm: UPDATED_AT,
  },
];

function normText(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

const PRICING_BY_MODEL_AND_COND = new Map<string, ProductPricingEntry>();
const PRICING_BY_MODEL = new Map<string, ProductPricingEntry[]>();

for (const entry of PRODUCT_PRICING) {
  const key = `${normText(entry.modelo)}__${entry.condicao}`;
  PRICING_BY_MODEL_AND_COND.set(key, entry);
  const arr = PRICING_BY_MODEL.get(normText(entry.modelo)) ?? [];
  arr.push(entry);
  PRICING_BY_MODEL.set(normText(entry.modelo), arr);
}

export function getProductPricing(
  modelo: string,
  condicao?: PricingCondition
): ProductPricingEntry | undefined {
  const norm = normText(modelo);
  if (condicao) {
    return PRICING_BY_MODEL_AND_COND.get(`${norm}__${condicao}`);
  }
  const entries = PRICING_BY_MODEL.get(norm);
  if (!entries || entries.length === 0) return undefined;
  return entries.find((e) => e.condicao === 'lacrado') ?? entries[0];
}

export function getStartingPrice(
  modelo: string,
  condicao?: PricingCondition
): CapacityPrice | null {
  const entry = getProductPricing(modelo, condicao);
  if (!entry) return null;
  const priced = entry.capacidades.filter((c) => typeof c.precoPix === 'number' && c.precoPix > 0);
  if (priced.length === 0) return null;
  return priced.reduce((best, curr) =>
    (curr.precoPix ?? Infinity) < (best.precoPix ?? Infinity) ? curr : best
  );
}

export function getCapacityPrice(
  modelo: string,
  storage: string,
  condicao?: PricingCondition
): CapacityPrice | null {
  const entry = getProductPricing(modelo, condicao);
  if (!entry) return null;
  const target = normText(storage);
  const match = entry.capacidades.find((c) => normText(c.gb) === target);
  if (match) return match;
  return null;
}

export function getSeminovoMeta(modelo: string): SeminovoMeta | null {
  return getProductPricing(modelo, 'seminovo')?.seminovo ?? null;
}

/**
 * Resolve o preço inicial respeitando a condição preferida e fazendo fallback
 * para a condição alternativa (lacrado <-> seminovo) quando uma delas estiver sem cotação.
 */
export function resolveProductStartingPrice(
  modelo: string,
  preferredCond: PricingCondition = 'lacrado'
): { condicao: PricingCondition; price: CapacityPrice } | null {
  const primary = getStartingPrice(modelo, preferredCond);
  if (primary) {
    return { condicao: preferredCond, price: primary };
  }
  const fallbackCond: PricingCondition = preferredCond === 'lacrado' ? 'seminovo' : 'lacrado';
  const fallback = getStartingPrice(modelo, fallbackCond);
  if (fallback) {
    return { condicao: fallbackCond, price: fallback };
  }
  return null;
}

/**
 * Retorna a primeira opção de armazenamento em `options` que possui preço cotado
 * (priorizando a capacidade do menor preço inicial), evitando iniciar em opção sem preço.
 */
export function getDefaultPricedStorage(
  modelo: string,
  options: string[],
  condicao: PricingCondition
): string {
  if (options.length === 0) return '';
  const start = getStartingPrice(modelo, condicao);
  if (start) {
    const target = normText(start.gb);
    const matchingStart = options.find((opt) => normText(opt) === target);
    if (matchingStart) return matchingStart;
  }
  const firstPriced = options.find((opt) => {
    const cap = getCapacityPrice(modelo, opt, condicao);
    return typeof cap?.precoPix === 'number' && cap.precoPix > 0;
  });
  return firstPriced ?? options[0];
}

/**
 * Faixas estimadas conservadoras para abatimento de aparelho usado na troca.
 * Baseadas em 55%–70% do valor médio de revenda seminovo (sujeito a avaliação presencial).
 */
export interface TradeInEstimate {
  modelo: string;
  min: number;
  max: number;
}

const TRADE_IN_TABLE: Array<{ keys: string[]; modelo: string; min: number; max: number }> = [
  { keys: ['iphone 17 pro max'], modelo: 'iPhone 17 Pro Max', min: 4800, max: 5800 },
  { keys: ['iphone 17 pro'], modelo: 'iPhone 17 Pro', min: 4400, max: 5400 },
  { keys: ['iphone air', 'iphone 17 air'], modelo: 'iPhone Air', min: 3900, max: 4800 },
  { keys: ['iphone 17'], modelo: 'iPhone 17', min: 3200, max: 3900 },
  { keys: ['iphone 16 pro max'], modelo: 'iPhone 16 Pro Max', min: 3600, max: 4300 },
  { keys: ['iphone 16 pro'], modelo: 'iPhone 16 Pro', min: 3100, max: 3700 },
  { keys: ['iphone 16 plus'], modelo: 'iPhone 16 Plus', min: 2500, max: 3100 },
  { keys: ['iphone 16e'], modelo: 'iPhone 16e', min: 1700, max: 2200 },
  { keys: ['iphone 16'], modelo: 'iPhone 16', min: 2200, max: 2700 },
  { keys: ['iphone 15 pro max'], modelo: 'iPhone 15 Pro Max', min: 2800, max: 3400 },
  { keys: ['iphone 15 pro'], modelo: 'iPhone 15 Pro', min: 2400, max: 2900 },
  { keys: ['iphone 15 plus'], modelo: 'iPhone 15 Plus', min: 1950, max: 2400 },
  { keys: ['iphone 15'], modelo: 'iPhone 15', min: 1850, max: 2300 },
  { keys: ['iphone 14 pro max'], modelo: 'iPhone 14 Pro Max', min: 2150, max: 2650 },
  { keys: ['iphone 14 pro'], modelo: 'iPhone 14 Pro', min: 1950, max: 2450 },
  { keys: ['iphone 14 plus'], modelo: 'iPhone 14 Plus', min: 1500, max: 1900 },
  { keys: ['iphone 14'], modelo: 'iPhone 14', min: 1400, max: 1800 },
  { keys: ['iphone 13 pro max'], modelo: 'iPhone 13 Pro Max', min: 1700, max: 2150 },
  { keys: ['iphone 13 pro'], modelo: 'iPhone 13 Pro', min: 1650, max: 2050 },
  { keys: ['iphone 13 mini'], modelo: 'iPhone 13 mini', min: 1150, max: 1450 },
  { keys: ['iphone 13'], modelo: 'iPhone 13', min: 1300, max: 1650 },
  { keys: ['iphone 12 pro max'], modelo: 'iPhone 12 Pro Max', min: 1450, max: 1850 },
  { keys: ['iphone 12 pro'], modelo: 'iPhone 12 Pro', min: 1150, max: 1500 },
  { keys: ['iphone 12 mini'], modelo: 'iPhone 12 mini', min: 800, max: 1050 },
  { keys: ['iphone 12'], modelo: 'iPhone 12', min: 900, max: 1200 },
  { keys: ['iphone 11 pro max'], modelo: 'iPhone 11 Pro Max', min: 850, max: 1100 },
  { keys: ['iphone 11 pro'], modelo: 'iPhone 11 Pro', min: 800, max: 1050 },
  { keys: ['iphone 11'], modelo: 'iPhone 11', min: 580, max: 820 },
  { keys: ['iphone se'], modelo: 'iPhone SE', min: 550, max: 850 },
  { keys: ['iphone xs'], modelo: 'iPhone XS / XS Max', min: 480, max: 720 },
  { keys: ['iphone xr'], modelo: 'iPhone XR', min: 420, max: 620 },
];

export const TRADE_IN_SUGGESTIONS: string[] = [
  'iPhone 11',
  'iPhone 12',
  'iPhone 12 Pro',
  'iPhone 13',
  'iPhone 13 Pro Max',
  'iPhone 14',
  'iPhone 14 Pro',
  'iPhone 14 Pro Max',
  'iPhone 15',
  'iPhone 15 Pro',
  'iPhone 15 Pro Max',
  'iPhone 16',
  'iPhone 16 Pro Max',
];

export function getTradeInEstimate(query: string): TradeInEstimate | null {
  const norm = normText(query);
  if (!norm) return null;
  for (const row of TRADE_IN_TABLE) {
    if (row.keys.some((k) => norm.includes(k))) {
      return { modelo: row.modelo, min: row.min, max: row.max };
    }
  }
  return null;
}

// ================= ASSISTÊNCIA TÉCNICA INDEPENDENTE — iPlease Lab =================

export interface LabServiceRow {
  familia: string;
  aPartirDe: number | null;
  prazo: string;
  garantia: string;
}

export interface LabServicePricingGroup {
  id: 'tela' | 'bateria' | 'cameras' | 'placa';
  title: string;
  subtitle: string;
  rows: LabServiceRow[];
}

export const LAB_REPAIR_DISCLAIMER =
  'Assistência técnica independente especializada em produtos Apple (não autorizada pela Apple). Valores estimativos de referência para apresentação — peça, prazo e garantia variam conforme o fabricante da peça e diagnóstico em bancada.';

export const LAB_REPAIR_PRICING: LabServicePricingGroup[] = [
  {
    id: 'tela',
    title: 'Tela e vidro',
    subtitle: 'Troca de tela ou vidro preservando True Tone, brilho e toque original.',
    rows: [
      { familia: 'iPhone 11', aPartirDe: 399, prazo: '~40 min', garantia: 'Conforme fabricante da peça' },
      { familia: 'iPhone 12 / 12 Pro', aPartirDe: 499, prazo: '~40 min', garantia: 'Conforme fabricante da peça' },
      { familia: 'iPhone 13 / 13 Pro', aPartirDe: 699, prazo: '~40 min', garantia: 'Conforme fabricante da peça' },
      { familia: 'iPhone 14 / 14 Pro', aPartirDe: 799, prazo: '~40 min', garantia: 'Conforme fabricante da peça' },
      { familia: 'iPhone 15 / 15 Pro', aPartirDe: 999, prazo: '~40 min', garantia: 'Conforme fabricante da peça' },
      { familia: 'iPhone 16 / 16 Pro', aPartirDe: 1299, prazo: '~40 min', garantia: 'Conforme fabricante da peça' },
      { familia: 'iPhone 17 / 18', aPartirDe: 2499, prazo: 'Sob diagnóstico', garantia: 'Conforme fabricante da peça' },
    ],
  },
  {
    id: 'bateria',
    title: 'Bateria',
    subtitle: 'Peças de alta qualidade com troca rápida em bancada e calibração limpa.',
    rows: [
      { familia: 'iPhone 11', aPartirDe: 299, prazo: '~40 min', garantia: 'Conforme fabricante da peça' },
      { familia: 'iPhone 12 / 13', aPartirDe: 349, prazo: '~40 min', garantia: 'Conforme fabricante da peça' },
      { familia: 'iPhone 14 / 15', aPartirDe: 449, prazo: '~40 min', garantia: 'Conforme fabricante da peça' },
      { familia: 'iPhone 16', aPartirDe: 499, prazo: '~40 min', garantia: 'Conforme fabricante da peça' },
      { familia: 'iPhone 17 / 18', aPartirDe: null, prazo: 'Sob diagnóstico', garantia: 'Conforme fabricante da peça' },
    ],
  },
  {
    id: 'cameras',
    title: 'Câmeras',
    subtitle: 'Reparo de foco, estabilização óptica e troca do cristal de safira.',
    rows: [
      { familia: 'iPhone 11 ao 16+', aPartirDe: 299, prazo: '~40 min', garantia: 'Conforme fabricante da peça' },
      { familia: 'iPhone 17 / 18', aPartirDe: null, prazo: 'Sob diagnóstico', garantia: 'Conforme fabricante da peça' },
    ],
  },
  {
    id: 'placa',
    title: 'Placa Lógica e Face ID',
    subtitle: 'Diagnóstico eletrônico e microssoldagem para aparelhos molhados ou sem sinal.',
    rows: [
      { familia: 'Placa Lógica (microssoldagem)', aPartirDe: 498, prazo: '5 a 10 dias úteis', garantia: 'Conforme diagnóstico' },
      { familia: 'Reparo de Face ID', aPartirDe: 698, prazo: 'Sob diagnóstico', garantia: 'Conforme diagnóstico' },
      { familia: 'Conector de carga', aPartirDe: 249, prazo: '~40 min', garantia: 'Conforme fabricante da peça' },
    ],
  },
];
