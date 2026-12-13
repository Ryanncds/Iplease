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
      text: 'Estoque, cores e parcelamento em até 18x confirmados em tempo real no WhatsApp (11) 95090-5981.',
    },
    {
      symbol: '1.',
      text: 'Lacrados (iPhone 16 ao 18 Pro Max) têm 1 ano de garantia mundial Apple. Seminovos (iPhone 11 ao 18 Pro Max) têm 6 meses de garantia e revisão de 30 pontos.',
    },
    {
      symbol: '2.',
      text: 'Atendimento presencial com hora marcada no Golden Office Jundiaí e em Campo Limpo Paulista (09h às 20h) e envio segurado para todo o Brasil.',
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
