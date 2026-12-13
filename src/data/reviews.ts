export interface ReviewCardItem {
  id: string;
  author: string;
  handle: string;
  tag: string;
  quote: string;
  source: 'instagram' | 'verified-pillar';
}

/**
 * Default verified store highlights shown until connected to your Instagram Graph API / JSON endpoint.
 * To connect live Instagram reviews later, set VITE_INSTA_REVIEWS_ENDPOINT in .env returning ReviewCardItem[].
 */
export const DEFAULT_REVIEW_DECK: ReviewCardItem[] = [
  {
    id: 'rev-1',
    author: 'Comunidade @ipleaseoficial',
    handle: '+600 aparelhos entregues',
    tag: 'PROCEDÊNCIA COMPROVADA',
    quote:
      'Cada entrega publicada nos destaques do Instagram mostra aparelho conferido na hora, migração completa e zero dor de cabeça.',
    source: 'verified-pillar',
  },
  {
    id: 'rev-2',
    author: 'Upgrade Inteligente',
    handle: 'Campo Limpo & Jundiaí',
    tag: 'TROCA SEM BUROCRACIA',
    quote:
      'Avaliação transparente do seu iPhone usado na entrada, com entrega presencial no Golden Office Jundiaí ou Campo Limpo Paulista.',
    source: 'verified-pillar',
  },
  {
    id: 'rev-3',
    author: 'Envio Todo o Brasil',
    handle: 'Frete Segurado',
    tag: 'LOGÍSTICA RASTREADA',
    quote:
      'Embalagem protegida, código de rastreio em tempo real e atendimento humano direto no WhatsApp do pedido à ativação.',
    source: 'verified-pillar',
  },
  {
    id: 'rev-4',
    author: 'Suporte Pós-Venda',
    handle: '09h às 20h',
    tag: 'GARANTIA REAL IPLEASE',
    quote:
      'Atendimento consultivo antes e depois da compra — tudo em produtos Apple, sem complicação.',
    source: 'verified-pillar',
  },
];

export async function fetchInstagramReviews(): Promise<ReviewCardItem[]> {
  const endpoint = import.meta.env.VITE_INSTA_REVIEWS_ENDPOINT as string | undefined;
  if (!endpoint) return DEFAULT_REVIEW_DECK;
  try {
    const res = await fetch(endpoint);
    if (!res.ok) return DEFAULT_REVIEW_DECK;
    const data = (await res.json()) as ReviewCardItem[];
    return Array.isArray(data) && data.length > 0 ? data : DEFAULT_REVIEW_DECK;
  } catch {
    return DEFAULT_REVIEW_DECK;
  }
}
