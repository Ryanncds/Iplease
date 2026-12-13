export interface FooterFootnote {
  symbol: string;
  text: string;
}

export interface FooterQuickLink {
  label: string;
  href?: string;
  scrollTo?: string;
  drawerPreset?: string;
  external?: boolean;
}

export interface FooterContextPayload {
  id: string;
  section: string;
  breadcrumb: string[];
  highlightLabel: string;
  footnotes: FooterFootnote[];
  quickLinks: FooterQuickLink[];
}

export interface IPleaseNavigateDetail {
  vitrineFilter?: 'todos' | 'lacrado' | 'seminovo' | 'ecossistema';
  vitrineProductId?: string;
  vitrineVariantQuery?: string;
  ecosystemPillarId?: 'iphone' | 'macbook' | 'ipad' | 'watch' | 'airpods';
  reasonCardId?:
    | 'troca-inteligente'
    | 'retirada-entrega'
    | 'pagamento-flexivel'
    | 'curadoria-garantia'
    | 'compra-guiada';
}

export const IPLEASE_FOOTER_EVENT = 'iplease:footer-context';
export const IPLEASE_NAVIGATE_EVENT = 'iplease:navigate';

export const DEFAULT_FOOTER_CONTEXT: FooterContextPayload = {
  id: 'default',
  section: 'Visão geral',
  breadcrumb: ['iPlease®', 'Loja Apple'],
  highlightLabel: 'Loja Oficial iPlease® · Jundiaí & Campo Limpo Paulista',
  footnotes: [
    {
      symbol: '*',
      text: 'Preços exibidos são valores de referência para apresentação, sujeitos à cotação diária e estoque. Parcelamento em até 18x em todas as bandeiras (Visa, Mastercard, Elo, Amex e Hipercard) e condições personalizadas no WhatsApp (11) 95090-5981.',
    },
    {
      symbol: '1.',
      text: 'Lacrados acompanham 1 ano de garantia mundial Apple. Seminovos contam com 6 meses de garantia iPlease®, revisão de 30 pontos e bateria conforme disponibilidade do estoque. Troca Inteligente tem avaliação final realizada presencialmente na loja.',
    },
    {
      symbol: '2.',
      text: 'iPlease Lab: assistência técnica independente especializada em produtos Apple (não homologada pela Apple), com peças de alta qualidade e garantia conforme fabricante da peça. Atendimento em Jundiaí e Campo Limpo Paulista (09h às 20h).',
    },
  ],
  quickLinks: [
    { label: 'Vitrine', scrollTo: '#vitrine' },
    { label: 'Comparar troca', scrollTo: '#upgrade' },
    { label: 'Assistência', scrollTo: '#assistencia' },
    { label: 'Falar no WhatsApp', drawerPreset: 'Atendimento Especialista iPlease' },
  ],
};

export function dispatchFooterContext(payload: FooterContextPayload): void {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new CustomEvent<FooterContextPayload>(IPLEASE_FOOTER_EVENT, { detail: payload }));
  } catch {
    // ignore in restricted environments
  }
}

export function dispatchSiteNavigate(detail: IPleaseNavigateDetail): void {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new CustomEvent<IPleaseNavigateDetail>(IPLEASE_NAVIGATE_EVENT, { detail }));
  } catch {
    // ignore in restricted environments
  }
}
