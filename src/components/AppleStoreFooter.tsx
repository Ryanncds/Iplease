import { useEffect, useState } from 'react';
import { ArrowUpRight, ChevronDown, ChevronRight, RotateCcw } from 'lucide-react';
import { buildWhatsAppUrl, WHATSAPP_DUDA_URL, WHATSAPP_VIP_GROUP_URL } from '../data/iplease';
import { HolidaySantaHat } from './HolidayAccent';
import {
  DEFAULT_FOOTER_CONTEXT,
  dispatchSiteNavigate,
  FooterContextPayload,
  IPLEASE_FOOTER_EVENT,
  type IPleaseNavigateDetail,
} from '../lib/footerContext';

interface AppleStoreFooterProps {
  onOpenDrawer: (model?: string) => void;
}

interface DirectoryItem {
  label: string;
  scrollTo?: string;
  drawerPreset?: string;
  href?: string;
  external?: boolean;
  footnotePreview?: string;
  navigateDetail?: IPleaseNavigateDetail;
}

interface DirectoryGroup {
  title: string;
  items: DirectoryItem[];
}

// Arquitetura exata de 5 colunas com sub-grupos empilhados estilo apple.com/br/
const DIRECTORY_COLUMNS: DirectoryGroup[][] = [
  [
    {
      title: 'Explorar Apple',
      items: [
        { label: 'iPhone 18 Pro Max', scrollTo: '#topo', footnotePreview: 'iPhone 18 Pro Max lacrado com 1 ano de garantia mundial Apple e opção de troca inteligente.' },
        { label: 'iPhone 17 Pro', scrollTo: '#vitrine', navigateDetail: { vitrineFilter: 'todos', vitrineProductId: 'familia-iphone-17', vitrineVariantQuery: 'iPhone 17 Pro' }, footnotePreview: 'iPhone 17 Pro com Chip A19 Pro e sistema triplo de 48 MP disponível sob consulta.' },
        { label: 'iPhone Air', scrollTo: '#vitrine', navigateDetail: { vitrineFilter: 'todos', vitrineProductId: 'familia-iphone-17-air' }, footnotePreview: 'iPhone Air ultrafino em titânio (5,64 mm) com tela ProMotion 120 Hz.' },
        { label: 'iPhone 17', scrollTo: '#vitrine', navigateDetail: { vitrineFilter: 'todos', vitrineProductId: 'familia-iphone-17', vitrineVariantQuery: 'iPhone 17' }, footnotePreview: 'iPhone 17 com tela 120 Hz, 256 GB base e Chip A19.' },
        { label: 'MacBook Pro', scrollTo: '#ecossistema', navigateDetail: { ecosystemPillarId: 'macbook' }, footnotePreview: 'MacBook Pro em Preto Espacial ou Prateado com chip Apple Silicon e tela Liquid Retina XDR.' },
        { label: 'iPad Pro', scrollTo: '#ecossistema', navigateDetail: { ecosystemPillarId: 'ipad' }, footnotePreview: 'iPad Pro com tela Ultra Retina XDR e compatibilidade com Apple Pencil Pro.' },
        { label: 'Apple Watch', scrollTo: '#ecossistema', navigateDetail: { ecosystemPillarId: 'watch' }, footnotePreview: 'Apple Watch Series 12 e Ultra em titânio com GPS de dupla frequência.' },
        { label: 'AirPods Pro 3', scrollTo: '#ecossistema', navigateDetail: { ecosystemPillarId: 'airpods' }, footnotePreview: 'AirPods Pro 3 com Cancelamento Ativo de Ruído 2x e Áudio Espacial.' },
      ],
    },
  ],
  [
    {
      title: 'Modalidades',
      items: [
        { label: 'Lacrados Apple', scrollTo: '#vitrine', navigateDetail: { vitrineFilter: 'lacrado' }, footnotePreview: 'Todos os lacrados acompanham 1 ano de garantia mundial Apple ativada no primeiro uso.' },
        { label: 'Seminovos', scrollTo: '#vitrine', navigateDetail: { vitrineFilter: 'seminovo' }, footnotePreview: 'Seminovos com 6 meses de garantia e revisão de 30 pontos: bateria, tela original, Face ID e câmeras.' },
        { label: 'Troca Inteligente', scrollTo: '#motivos', navigateDetail: { reasonCardId: 'troca-inteligente' }, footnotePreview: 'Use seu iPhone atual como entrada imediata na retirada ou entrega.' },
        { label: 'Comparar modelos', scrollTo: '#upgrade', footnotePreview: 'Compare lado a lado o seu iPhone atual com qualquer modelo da linha.' },
      ],
    },
    {
      title: 'Pagamento',
      items: [
        { label: 'Pix à vista', drawerPreset: 'Simulação Pix à vista', footnotePreview: 'Valores de referência para apresentação sujeitos à cotação diária e estoque; condição diferenciada à vista no Pix negociada na hora via WhatsApp.' },
        { label: 'Cartão em até 18x', drawerPreset: 'Simulação 18x no Cartão', footnotePreview: 'Parcelamento em até 18x em todas as bandeiras (Visa, Mastercard, Elo, Amex e Hipercard) com condição sob medida para você.' },
        { label: 'Entrada com usado', drawerPreset: 'Simulação de entrada com iPhone usado', footnotePreview: 'Combine seu iPhone usado + Pix + parcelamento no cartão na mesma compra.' },
      ],
    },
  ],
  [
    {
      title: 'Loja iPlease®',
      items: [
        { label: 'Vitrine completa', scrollTo: '#vitrine', navigateDetail: { vitrineFilter: 'todos' } },
        { label: 'Ecossistema 3D', scrollTo: '#ecossistema', navigateDetail: { ecosystemPillarId: 'iphone' } },
        { label: 'Assistência Técnica', scrollTo: '#assistencia', footnotePreview: 'Bancada técnica própria para tela, bateria, câmeras, placa lógica e Face ID.' },
        { label: 'Por que iPlease', scrollTo: '#motivos' },
        { label: 'Envio Segurado Brasil', scrollTo: '#motivos', navigateDetail: { reasonCardId: 'retirada-entrega' }, footnotePreview: 'Despacho para todo o Brasil com seguro total e rastreamento passo a passo.' },
      ],
    },
  ],
  [
    {
      title: 'Atendimento Presencial',
      items: [
        { label: 'Golden Office Jundiaí', scrollTo: '#experiencia', footnotePreview: 'Atendimento privativo com hora marcada no Golden Office Jundiaí.' },
        { label: 'Campo Limpo Paulista', drawerPreset: 'Agendar retirada — Campo Limpo Paulista', footnotePreview: 'Retirada rápida com hora marcada em Campo Limpo Paulista.' },
        { label: 'Horário · 09h às 20h', drawerPreset: 'Agendar atendimento presencial (09h às 20h)' },
        { label: 'Transferência Assistida', scrollTo: '#motivos', navigateDetail: { reasonCardId: 'troca-inteligente' }, footnotePreview: 'Migração completa de fotos, WhatsApp e iCloud assistida na hora da entrega.' },
      ],
    },
    {
      title: 'Garantia & Suporte',
      items: [
        { label: 'Garantia Mundial Apple', scrollTo: '#motivos', navigateDetail: { reasonCardId: 'curadoria-garantia' }, footnotePreview: '1 ano de garantia mundial Apple nos lacrados e 6 meses de garantia real iPlease nos seminovos.' },
        { label: 'Inspeção 30 Pontos', scrollTo: '#assistencia', footnotePreview: 'Revisão completa de 30 pontos em bancada técnica própria antes de qualquer entrega.' },
        {
          label: 'Pós-venda WhatsApp',
          href: buildWhatsAppUrl('Olá iPlease! Preciso de suporte pós-venda no meu aparelho.'),
          external: true,
        },
      ],
    },
  ],
  [
    {
      title: 'Canais Oficiais',
      items: [
        {
          label: 'Vendedor Vinicius · (11) 95090-5981',
          href: buildWhatsAppUrl('Olá Vinicius! Vim pelo site da iPlease e quero consultar disponibilidade.'),
          external: true,
        },
        {
          label: 'Vendedora Duda · WhatsApp',
          href: WHATSAPP_DUDA_URL,
          external: true,
        },
        {
          label: 'Grupo VIP no WhatsApp',
          href: WHATSAPP_VIP_GROUP_URL,
          external: true,
        },
        {
          label: 'Instagram @ipleaseoficial',
          href: 'https://www.instagram.com/ipleaseoficial/',
          external: true,
        },
      ],
    },
    {
      title: 'Sobre a iPlease®',
      items: [
        { label: '+900 pedidos realizados', scrollTo: '#experiencia' },
        { label: 'Procedência verificada', scrollTo: '#motivos', navigateDetail: { reasonCardId: 'curadoria-garantia' } },
        { label: 'Atendimento humanizado', scrollTo: '#motivos', navigateDetail: { reasonCardId: 'compra-guiada' } },
      ],
    },
  ],
];

// Grupos compactos exclusivos para Mobile 9:16 (Desktop mantém exatamente as 5 colunas originais)
const MOBILE_DIRECTORY_GROUPS: DirectoryGroup[] = [
  {
    title: 'Explorar Apple',
    items: DIRECTORY_COLUMNS[0][0].items,
  },
  {
    title: 'Modalidades e Pagamento',
    items: [...DIRECTORY_COLUMNS[1][0].items, ...DIRECTORY_COLUMNS[1][1].items],
  },
  {
    title: 'Loja iPlease®',
    items: DIRECTORY_COLUMNS[2][0].items,
  },
  {
    title: 'Atendimento e Garantia',
    items: [...DIRECTORY_COLUMNS[3][0].items, ...DIRECTORY_COLUMNS[3][1].items],
  },
  {
    title: 'Canais Oficiais',
    items: [...DIRECTORY_COLUMNS[4][0].items, ...DIRECTORY_COLUMNS[4][1].items],
  },
];

const LEGAL_LINKS: DirectoryItem[] = [
  { label: 'Garantia', scrollTo: '#motivos', navigateDetail: { reasonCardId: 'curadoria-garantia' } },
  { label: 'Assistência', scrollTo: '#assistencia' },
  { label: 'Envio Brasil', scrollTo: '#motivos', navigateDetail: { reasonCardId: 'retirada-entrega' } },
  { label: 'Unidades', scrollTo: '#experiencia' },
];

export function AppleStoreFooter({ onOpenDrawer }: AppleStoreFooterProps) {
  const [context, setContext] = useState<FooterContextPayload>(DEFAULT_FOOTER_CONTEXT);
  const [openMobileGroup, setOpenMobileGroup] = useState<string | null>(null);
  const [pulseKey, setPulseKey] = useState(0);

  useEffect(() => {
    const handler = (event: Event) => {
      const custom = event as CustomEvent<FooterContextPayload>;
      if (!custom.detail) return;
      setContext(custom.detail);
      setPulseKey((k) => k + 1);
    };
    window.addEventListener(IPLEASE_FOOTER_EVENT, handler);
    return () => window.removeEventListener(IPLEASE_FOOTER_EVENT, handler);
  }, []);

  const handleNavigate = (item: DirectoryItem, groupTitle?: string) => {
    // Atualiza o próprio rodapé dinamicamente quando o item tem nota contextual
    if (item.footnotePreview && groupTitle) {
      setContext({
        id: `footer-${item.label}`,
        section: groupTitle,
        breadcrumb: ['iPlease®', groupTitle, item.label],
        highlightLabel: `${groupTitle} · ${item.label}`,
        footnotes: [
          { symbol: '*', text: item.footnotePreview },
          {
            symbol: '1.',
            text: 'Valores e disponibilidade em estoque são confirmados em tempo real pelo WhatsApp oficial da iPlease® (11) 95090-5981.',
          },
        ],
        quickLinks: [
          {
            label: `Consultar ${item.label}`,
            href: buildWhatsAppUrl(`Olá iPlease! Quero informações sobre ${item.label}.`),
            external: true,
          },
          { label: 'Comparar troca', scrollTo: '#upgrade' },
          { label: 'Explorar Vitrine', scrollTo: '#vitrine' },
          { label: 'Reserva Rápida', drawerPreset: item.label },
        ],
      });
      setPulseKey((k) => k + 1);
    }

    if (item.navigateDetail) {
      dispatchSiteNavigate(item.navigateDetail);
    }
    if (item.drawerPreset) {
      onOpenDrawer(item.drawerPreset);
      return;
    }
    if (item.scrollTo) {
      if (item.scrollTo.startsWith('#')) {
        try {
          const nextUrl =
            item.scrollTo === '#topo'
              ? window.location.pathname || '/'
              : `${window.location.pathname}${item.scrollTo}`;
          window.history.pushState({ ipleaseSection: item.scrollTo }, '', nextUrl);
        } catch {
          // ignore
        }
      }
      const target = document.querySelector(item.scrollTo);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      return;
    }
    if (item.href) {
      window.open(item.href, item.external ? '_blank' : '_self', 'noopener,noreferrer');
    }
  };

  const resetContext = () => {
    setContext(DEFAULT_FOOTER_CONTEXT);
    setPulseKey((k) => k + 1);
  };

  const isCustomContext = context.id !== DEFAULT_FOOTER_CONTEXT.id;

  return (
    <footer
      id="rodape"
      aria-label="Rodapé iPlease"
      className="relative z-10 bg-[#F5F5F7] text-[#1D1D1F]/[0.56] border-t border-black/[0.08]"
    >
      <style>{`
        @keyframes ipleaseAppleFooterFade {
          0% { opacity: 0.35; transform: translateY(3px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .iplease-apple-footer-fade {
          animation: ipleaseAppleFooterFade 240ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      {/* Container oficial Apple Global Footer: max-w-[980px] */}
      <div className="max-w-[980px] mx-auto px-5 sm:px-6 pt-8 pb-20 md:pt-12 md:pb-10">
        {/* 1. LINKS RÁPIDOS (estilo rs-quicklinks do Apple Store Online BR) */}
        <div className="pb-6 md:pb-9">
          <h2 className="text-[20px] sm:text-[28px] font-semibold tracking-[-0.03em] text-[#1D1D1F] leading-tight">
            Links rápidos
          </h2>

          <div
            key={`ql-${pulseKey}`}
            className="mt-3 md:mt-4 flex flex-wrap items-center gap-2 md:gap-2.5 iplease-apple-footer-fade"
          >
            {context.quickLinks.map((ql) => (
              <button
                key={ql.label}
                type="button"
                onClick={() => handleNavigate(ql)}
                className="h-[32px] md:h-[36px] px-3.5 md:px-4 rounded-full border border-[#1D1D1F] text-[#1D1D1F] hover:bg-[#1D1D1F] hover:text-white text-[12px] md:text-[13px] font-normal tracking-[-0.01em] inline-flex items-center gap-1.5 transition-colors duration-150 cursor-pointer"
              >
                <span>{ql.label}</span>
                {ql.external && <ArrowUpRight className="w-3.5 h-3.5 stroke-[1.8]" />}
              </button>
            ))}
          </div>
        </div>

        {/* 2. NOTAS DINÂMICAS (estilo ac-gf-sosumi da Apple.com BR — Desktop) */}
        <section
          aria-label="Notas"
          key={`fn-${pulseKey}`}
          className="hidden md:block py-5 border-t border-b border-black/[0.14] space-y-2 text-[12px] leading-[1.42] text-black/[0.56] iplease-apple-footer-fade"
        >
          {context.footnotes.map((note) => (
            <p key={`${note.symbol}-${note.text.slice(0, 18)}`} className="flex items-start gap-2">
              <span className="text-black/[0.72] shrink-0 min-w-[12px]">{note.symbol}</span>
              <span>{note.text}</span>
            </p>
          ))}
        </section>

        {/* 3. BREADCRUMB DINÂMICO CLICÁVEL (estilo ac-gf-breadcrumbs da Apple.com — Desktop) */}
        <div
          key={`bc-${pulseKey}`}
          className="hidden md:flex py-4 flex-wrap items-center justify-between gap-3 iplease-apple-footer-fade"
        >
          <nav aria-label="Caminho atual" className="flex flex-wrap items-center gap-2 text-[12px]">
            {context.breadcrumb.map((crumb, index) => (
              <span key={`${crumb}-${index}`} className="inline-flex items-center gap-2">
                {index > 0 && <ChevronRight className="w-3.5 h-3.5 text-black/[0.28]" />}
                {index === 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      resetContext();
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-baseline text-[14px] tracking-[-0.03em] text-[#1D1D1F] hover:opacity-75 transition-opacity cursor-pointer"
                  >
                    <span className="font-light text-[#00A82D]">i</span>
                    <span className="font-semibold">Please</span>
                    <sup className="text-[0.55em] opacity-50 ml-0.5 font-normal">®</sup>
                  </button>
                ) : (
                  <span
                    className={
                      index === context.breadcrumb.length - 1
                        ? 'text-black/[0.84] font-normal'
                        : 'text-black/[0.56]'
                    }
                  >
                    {crumb}
                  </span>
                )}
              </span>
            ))}
          </nav>

          {isCustomContext && (
            <button
              type="button"
              onClick={resetContext}
              className="inline-flex items-center gap-1.5 text-[11px] font-medium text-black/[0.56] hover:text-[#1D1D1F] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Visão geral</span>
            </button>
          )}
        </div>

        {/* 4. DIRETÓRIO DE 5 COLUNAS COM SUB-GRUPOS EMPILHADOS (exatamente como apple.com/br/) */}
        <nav aria-label="Diretório iPlease" className="pt-2 pb-7">
          {/* Desktop 5 colunas */}
          <div className="hidden md:grid grid-cols-5 gap-x-5">
            {DIRECTORY_COLUMNS.map((colGroups, colIdx) => (
              <div key={colIdx} className="space-y-6">
                {colGroups.map((group) => (
                  <div key={group.title}>
                    <h3 className="text-[12px] font-semibold text-black/[0.88] tracking-[-0.01em] mb-2.5">
                      {group.title}
                    </h3>
                    <ul className="space-y-[7px]">
                      {group.items.map((item) => (
                        <li key={item.label}>
                          <button
                            type="button"
                            onClick={() => handleNavigate(item, group.title)}
                            className="text-[12px] leading-[1.35] text-black/[0.72] hover:text-black hover:underline text-left transition-colors cursor-pointer"
                          >
                            {item.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ))}
          </div>

          {/* Mobile acordeão compacto (4 grupos essenciais) */}
          <div className="md:hidden divide-y divide-black/[0.14] border-t border-b border-black/[0.14]">
            {MOBILE_DIRECTORY_GROUPS.map((group) => {
              const isOpen = openMobileGroup === group.title;
              return (
                <div key={group.title}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenMobileGroup(isOpen ? null : group.title)}
                    className="w-full min-h-[44px] py-3 flex items-center justify-between text-[12px] font-medium text-black/[0.88] cursor-pointer"
                  >
                    <span>{group.title}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-black/[0.56] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <ul className="pb-3 pl-3 space-y-0.5">
                      {group.items.map((item) => (
                        <li key={item.label}>
                          <button
                            type="button"
                            onClick={() => handleNavigate(item, group.title)}
                            className="w-full min-h-[44px] py-2 flex items-center text-[13px] text-black/[0.76] hover:text-black text-left cursor-pointer"
                          >
                            {item.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </div>
        </nav>

        {/* 5. FAIXA DE COMPRA + BARRA LEGAL ESTILO APPLE.COM */}
        <section className="pt-2 text-[12px] leading-[1.45] text-black/[0.68]">
          <p className="pb-4 border-b border-black/[0.14]">
            Atendimento direto pelo{' '}
            <a
              href={buildWhatsAppUrl('Olá iPlease! Quero atendimento pelo WhatsApp.')}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#0066CC] underline underline-offset-2 hover:text-[#004499]"
            >
              WhatsApp (11) 95090-5981
            </a>
            , estoque diário no{' '}
            <a
              href="https://www.instagram.com/ipleaseoficial/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#0066CC] underline underline-offset-2 hover:text-[#004499]"
            >
              @ipleaseoficial
            </a>{' '}
            ou visita agendada em Jundiaí e Campo Limpo Paulista.
          </p>

          <div className="pt-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-5 flex-wrap">
              <p>
                {`Copyright © ${new Date().getFullYear()} iPlease®. Todos os direitos reservados.`}
              </p>

              <div className="flex flex-wrap items-center gap-y-1">
                {LEGAL_LINKS.map((link, idx) => (
                  <span key={link.label} className="inline-flex items-center">
                    {idx > 0 && (
                      <span aria-hidden="true" className="mx-2.5 text-black/[0.22]">
                        |
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => handleNavigate(link)}
                      className="min-h-[44px] md:min-h-0 py-2 md:py-1.5 inline-flex items-center text-black/[0.76] hover:text-black hover:underline cursor-pointer"
                    >
                      {link.label}
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <span className="text-black/[0.72] shrink-0">Brasil</span>
          </div>
        </section>

        {/* 6. ASSINATURA MONUMENTAL DA MARCA NO FINAL DO SITE */}
        <div className="mt-10 md:mt-14 pt-10 md:pt-14 border-t border-black/[0.08] flex flex-col items-center justify-center overflow-hidden">
          <button
            type="button"
            aria-label="iPlease — Voltar ao topo"
            onClick={() => {
              resetContext();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="group inline-flex items-baseline justify-center leading-[0.86] tracking-[-0.055em] select-none cursor-pointer transition-opacity duration-300 hover:opacity-85"
            style={{ fontSize: 'clamp(4.25rem, 22vw, 12.5rem)' }}
          >
            <span aria-hidden="true" className="font-light text-[#00A82D]">i</span>
            <span aria-hidden="true" className="font-semibold text-[#1D1D1F]">Pleas</span>
            <span aria-hidden="true" className="relative inline-block leading-none font-semibold text-[#1D1D1F]">
              e
              <HolidaySantaHat
                className="absolute rotate-[4deg]"
                style={{
                  width: '0.72em',
                  height: 'auto',
                  top: '-0.05em',
                  right: '-0.26em',
                }}
              />
            </span>
            <sup aria-hidden="true" className="text-[0.24em] font-normal text-[#1D1D1F]/35 ml-2">®</sup>
          </button>
          <span className="mt-2 sm:mt-3 text-[11px] sm:text-[13px] font-medium uppercase tracking-[0.34em] text-[#1D1D1F]/[0.68] select-none">
            PRODUTOS APPLE &amp; MAIS
          </span>
        </div>
      </div>
    </footer>
  );
}
