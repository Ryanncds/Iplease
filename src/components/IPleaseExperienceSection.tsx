import { useState } from 'react';
import { ArrowUpRight, ChevronDown, ChevronRight } from 'lucide-react';
import { PhysicsRgbText } from './PhysicsRgbText';
import { buildWhatsAppUrl, FAQ_ITEMS } from '../data/iplease';
import { dispatchFooterContext } from '../lib/footerContext';

interface IPleaseExperienceSectionProps {
  onOpenDrawer: (model?: string) => void;
}

export function IPleaseExperienceSection({ onOpenDrawer }: IPleaseExperienceSectionProps) {
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const emitClosingContext = () => {
    dispatchFooterContext({
      id: 'closing-iplease',
      section: 'Unidades & Atendimento',
      breadcrumb: ['iPlease®', 'Unidades & Atendimento'],
      highlightLabel: 'Golden Office Jundiaí · Campo Limpo Paulista · Envio Brasil',
      footnotes: [
        {
          symbol: '*',
          text: 'Atendimento presencial com hora marcada no Golden Office Jundiaí e em Campo Limpo Paulista, das 09h às 20h.',
        },
        {
          symbol: '1.',
          text: 'Envio nacional com seguro total e rastreamento completo. Consulte disponibilidade em tempo real pelo WhatsApp (11) 95090-5981.',
        },
      ],
      quickLinks: [
        {
          label: 'Falar no WhatsApp',
          href: buildWhatsAppUrl('Olá iPlease! Quero consultar disponibilidade e agendar meu atendimento.'),
          external: true,
        },
        {
          label: 'Instagram @ipleaseoficial',
          href: 'https://www.instagram.com/ipleaseoficial/',
          external: true,
        },
        { label: 'Comparar troca', scrollTo: '#upgrade' },
        { label: 'Explorar Vitrine', scrollTo: '#vitrine' },
      ],
    });
  };

  return (
    <section
      id="experiencia"
      className="relative z-10 bg-white border-t border-black/[0.06] py-14 sm:py-28 text-[#1D1D1F]"
    >
      <div className="max-w-[920px] mx-auto px-5 sm:px-8 text-center">
        {/* Chamada editorial limpa estilo fechamento Apple.com */}
        <h2 className="text-[36px] sm:text-[54px] lg:text-[64px] font-semibold tracking-[-0.042em] leading-[1.03] text-[#1D1D1F]">
          Escolha o seu Apple.{' '}
          <span className="text-[#6E6E73]">O resto a gente resolve.</span>
        </h2>

        {/* 3 números diretos sem redundância nem caixas poluídas */}
        <div className="mt-8 sm:mt-14 grid grid-cols-3 gap-2 sm:gap-0 divide-x divide-black/[0.08] py-5 sm:py-8 border-y border-black/[0.08]">
          <div className="px-2 sm:px-6">
            <p className="text-[22px] sm:text-[38px] font-semibold tracking-[-0.035em] text-[#1D1D1F] leading-none">
              +900
            </p>
            <p className="mt-1.5 sm:mt-2 text-[11px] sm:text-[13px] text-[#6E6E73] leading-snug">
              pedidos realizados
            </p>
          </div>

          <div className="px-2 sm:px-6">
            <p className="text-[22px] sm:text-[38px] font-semibold tracking-[-0.035em] text-[#1D1D1F] leading-none">
              <span className="sm:hidden">2 lojas</span>
              <span className="hidden sm:inline">2 lojas físicas</span>
            </p>
            <p className="mt-1.5 sm:mt-2 text-[11px] sm:text-[13px] text-[#6E6E73] leading-snug">
              Campo Limpo &amp; Jundiaí
            </p>
          </div>

          <div className="px-2 sm:px-6">
            <p className="text-[22px] sm:text-[38px] font-semibold tracking-[-0.035em] text-[#1D1D1F] leading-none">
              Brasil
            </p>
            <p className="mt-1.5 sm:mt-2 text-[11px] sm:text-[13px] text-[#6E6E73] leading-snug">
              envio segurado
            </p>
          </div>
        </div>

        {/* 2 lojas físicas em formato editorial minimalista */}
        <div className="mt-8 sm:mt-10 grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
          <div className="rounded-[22px] bg-[#F5F5F7] border border-black/[0.05] p-6 sm:p-7 flex flex-col justify-between gap-4">
            <div>
              <h3 className="text-[19px] sm:text-[21px] font-semibold tracking-[-0.025em] text-[#1D1D1F]">
                Golden Office Jundiaí
              </h3>
              <div className="mt-1 text-[12px] font-medium text-[#6E6E73]">
                Jundiaí · SP · Seg a Sáb, 09h às 20h
              </div>
              <p className="mt-3 text-[13.5px] leading-[1.52] text-[#58585E]">
                Atendimento privativo com hora marcada, conferência completa e transferência
                assistida na retirada.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                emitClosingContext();
                onOpenDrawer('Retirada — Golden Office Jundiaí');
              }}
              className="inline-flex items-center gap-0.5 text-[13.5px] font-medium text-[#0066CC] hover:underline self-start cursor-pointer"
            >
              <span>Agendar em Jundiaí</span>
              <ChevronRight className="w-4 h-4 stroke-[2]" />
            </button>
          </div>

          <div className="rounded-[22px] bg-[#F5F5F7] border border-black/[0.05] p-6 sm:p-7 flex flex-col justify-between gap-4">
            <div>
              <h3 className="text-[19px] sm:text-[21px] font-semibold tracking-[-0.025em] text-[#1D1D1F]">
                Campo Limpo Paulista
              </h3>
              <div className="mt-1 text-[12px] font-medium text-[#6E6E73]">
                Loja Física iPlease® · Seg a Sáb, 09h às 20h
              </div>
              <p className="mt-3 text-[13.5px] leading-[1.52] text-[#58585E]">
                Avaliação do seu usado na hora, vitrine presencial de lacrados e seminovos e
                bancada técnica própria.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                emitClosingContext();
                onOpenDrawer('Retirada — Campo Limpo Paulista');
              }}
              className="inline-flex items-center gap-0.5 text-[13.5px] font-medium text-[#0066CC] hover:underline self-start cursor-pointer"
            >
              <span>Agendar em Campo Limpo</span>
              <ChevronRight className="w-4 h-4 stroke-[2]" />
            </button>
          </div>
        </div>

        {/* Ações diretas */}
        <div className="mt-7 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-3.5">
          <a
            href={buildWhatsAppUrl(
              'Olá iPlease! Vim pelo site e quero consultar disponibilidade ou agendar atendimento.'
            )}
            target="_blank"
            rel="noopener noreferrer"
            onClick={emitClosingContext}
            className="h-12 px-7 rounded-full bg-[#1D1D1F] hover:bg-[#0071E3] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors duration-200 whitespace-nowrap"
          >
            <span>Falar no WhatsApp</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>

          <button
            type="button"
            onClick={() => {
              emitClosingContext();
              onOpenDrawer('Agendamento · iPlease');
            }}
            className="h-12 px-6 rounded-full bg-[#F5F5F7] hover:bg-[#E8E8ED] text-[#1D1D1F] text-sm font-medium inline-flex items-center justify-center transition-colors cursor-pointer whitespace-nowrap"
          >
            Agendar retirada
          </button>

          <a
            href="https://www.instagram.com/ipleaseoficial/"
            target="_blank"
            rel="noopener noreferrer"
            className="group h-12 px-4 text-sm font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-transform duration-200 hover:scale-[1.03]"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="url(#iplease-ig-argb)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-4 h-4 shrink-0"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="iplease-ig-argb" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fd9700" />
                  <stop offset="35%" stopColor="#ff2469" />
                  <stop offset="70%" stopColor="#c65cff" />
                  <stop offset="100%" stopColor="#0092ff" />
                </linearGradient>
              </defs>
              <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
            </svg>
            <PhysicsRgbText palette="intelligence">@ipleaseoficial</PhysicsRgbText>
          </a>
        </div>

        {/* FAQ direto na home (mesmos dados do configurador, padrão editorial limpo) */}
        <div className="mt-12 sm:mt-16 pt-8 sm:pt-10 border-t border-black/[0.08] text-left max-w-[760px] mx-auto">
          <div className="text-center mb-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#6E6E73]">
              Dúvidas frequentes
            </p>
            <h3 className="mt-1.5 text-[22px] sm:text-[26px] font-semibold tracking-[-0.03em] text-[#1D1D1F]">
              Preços, troca, garantia e assistência.
            </h3>
          </div>

          <div className="divide-y divide-black/[0.08] border-y border-black/[0.08]">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaqIdx === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                    className="w-full min-h-[48px] py-3.5 sm:py-4 flex items-center justify-between gap-4 text-left text-[14px] sm:text-[15px] font-medium text-[#1D1D1F] hover:text-black cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 shrink-0 text-[#6E6E73] transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-4 pr-6 text-[13px] sm:text-[14px] leading-relaxed text-[#6E6E73]">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
