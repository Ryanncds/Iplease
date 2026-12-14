import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Instagram,
  MapPin,
  MessageCircle,
  Plus,
} from 'lucide-react';
import { FAQ_ITEMS, buildWhatsAppUrl } from '../data/iplease';
import { DEFAULT_REVIEW_DECK, ReviewCardItem, fetchInstagramReviews } from '../data/reviews';

gsap.registerPlugin(ScrollTrigger);

interface ProofAndFooterProps {
  onOpenDrawer: (presetModel?: string) => void;
}

const FOOTER_NAV = [
  { label: 'Catálogo Apple', href: '#vitrine' },
  { label: 'Ecossistema', href: '#ecossistema' },
  { label: 'Serviços & Upgrade', href: '#servicos' },
  { label: 'Unidades Presenciais', href: '#experiencia' },
  { label: 'Avaliações', href: '#avaliacoes' },
] as const;

export function ProofAndFooter({ onOpenDrawer }: ProofAndFooterProps) {
  const [reviews, setReviews] = useState<ReviewCardItem[]>(DEFAULT_REVIEW_DECK);
  const [cardIdx, setCardIdx] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchInstagramReviews().then(setReviews);
  }, []);

  // Coreografia de entrada escalonada: Avaliações, FAQ, CTA final e assinatura monumental
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add(
        {
          isDesktop: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
          isMobile: '(max-width: 767px) and (prefers-reduced-motion: no-preference)',
          reduce: '(prefers-reduced-motion: reduce)',
        },
        (context) => {
          const { isDesktop, reduce } = context.conditions as Record<string, boolean>;
          const proofItems = gsap.utils.toArray<HTMLElement>('[data-proof-reveal]', root);
          const faqItems = gsap.utils.toArray<HTMLElement>('[data-faq-row]', root);
          const ctaBand = root.querySelector<HTMLElement>('[data-closing-cta]');
          const wordmark = root.querySelector<HTMLElement>('[data-footer-wordmark]');

          if (reduce) {
            gsap.set(
              [...proofItems, ...faqItems, ctaBand, wordmark].filter(Boolean) as HTMLElement[],
              { clearProps: 'opacity,transform' }
            );
            return;
          }

          if (proofItems.length) {
            gsap.from(proofItems, {
              y: isDesktop ? 28 : 20,
              opacity: 0,
              duration: 0.74,
              ease: 'power3.out',
              stagger: 0.08,
              clearProps: 'transform',
              scrollTrigger: { trigger: '#avaliacoes', start: 'top 82%', once: true },
            });
          }

          if (faqItems.length) {
            gsap.from(faqItems, {
              y: isDesktop ? 20 : 14,
              opacity: 0,
              duration: 0.65,
              ease: 'power3.out',
              stagger: 0.06,
              clearProps: 'transform',
              scrollTrigger: { trigger: '#faq', start: 'top 82%', once: true },
            });
          }

          if (ctaBand) {
            gsap.from(ctaBand, {
              y: isDesktop ? 32 : 22,
              opacity: 0,
              scale: isDesktop ? 0.988 : 1,
              duration: 0.8,
              ease: 'power3.out',
              clearProps: 'transform',
              scrollTrigger: { trigger: ctaBand, start: 'top 85%', once: true },
            });
          }

          if (wordmark) {
            gsap.from(wordmark, {
              y: isDesktop ? 26 : 18,
              opacity: 0,
              duration: 0.85,
              ease: 'power3.out',
              clearProps: 'transform',
              scrollTrigger: { trigger: wordmark, start: 'top 92%', once: true },
            });
          }
        }
      );
    }, root);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  const nextCard = () => setCardIdx((i) => (i + 1) % reviews.length);
  const prevCard = () => setCardIdx((i) => (i - 1 + reviews.length) % reviews.length);
  const currentReview = reviews[cardIdx] || DEFAULT_REVIEW_DECK[0];

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div ref={rootRef}>
      {/* SEÇÃO CLARA: Prova Social + Deck de Avaliações */}
      <section
        id="avaliacoes"
        className="relative bg-[#F5F5F7] text-[#111114] py-20 sm:py-28 px-5 sm:px-10 border-t border-black/[0.06]"
      >
        <div className="max-w-[1380px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div data-proof-reveal className="lg:col-span-5 space-y-6">
            <h2 className="text-3xl sm:text-5xl tracking-[-0.035em] leading-[1.0] [text-wrap:balance]">
              <span className="font-semibold text-[#111114]">+600 aparelhos</span>{' '}
              <span className="font-light text-[#58585E]">entregues na região.</span>
            </h2>
            <p className="text-sm sm:text-[15px] text-[#58585E] leading-relaxed max-w-md">
              Clientes em Campo Limpo Paulista, Jundiaí e todo o Brasil que acompanham cada entrega
              real diretamente no Instagram da iPlease.
            </p>

            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://www.instagram.com/ipleaseoficial/"
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-4 rounded-lg border border-black/15 bg-white text-[#111114] hover:border-[#009E2A] hover:text-[#009E2A] hover:-translate-y-0.5 text-xs sm:text-[13px] font-medium inline-flex items-center gap-2 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
              >
                <Instagram className="w-4 h-4" />
                <span>Ver entregas no @ipleaseoficial</span>
              </a>
            </div>
          </div>

          <div data-proof-reveal className="lg:col-span-7">
            <div className="relative bg-white rounded-[24px] border border-black/[0.08] p-7 sm:p-10 min-h-[270px] flex flex-col justify-between transition-[border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-black/[0.14] hover:shadow-[0_20px_44px_-18px_rgba(17,17,20,0.10)]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentReview.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-5"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#009E2A]">
                      {currentReview.tag}
                    </span>
                    <span className="text-xs font-medium tabular-nums text-[#58585E]">
                      0{cardIdx + 1} · 0{reviews.length}
                    </span>
                  </div>

                  <p className="text-lg sm:text-2xl font-medium tracking-[-0.02em] leading-snug text-[#111114]">
                    “{currentReview.quote}”
                  </p>

                  <div className="pt-2">
                    <div className="text-sm font-semibold text-[#111114]">
                      {currentReview.author}
                    </div>
                    <div className="text-xs text-[#58585E]">{currentReview.handle}</div>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="mt-8 pt-5 border-t border-black/[0.08] flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={prevCard}
                    aria-label="Avaliação anterior"
                    className="w-9 h-9 rounded-lg border border-black/14 bg-white hover:border-[#009E2A] hover:text-[#009E2A] active:scale-95 flex items-center justify-center transition-all duration-200 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={nextCard}
                    aria-label="Próxima avaliação"
                    className="w-9 h-9 rounded-lg border border-black/14 bg-white hover:border-[#009E2A] hover:text-[#009E2A] active:scale-95 flex items-center justify-center transition-all duration-200 cursor-pointer"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenDrawer()}
                  className="group h-9 px-4 rounded-lg bg-[#111114] text-white hover:bg-[#009E2A] hover:-translate-y-0.5 text-xs font-medium inline-flex items-center gap-1.5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
                >
                  <span>Fazer minha consulta</span>
                  <ArrowUpRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ EDITORIAL BRANCO — Acordeão suave com grid-template-rows */}
      <section
        id="faq"
        className="bg-white text-[#111114] py-20 sm:py-28 px-5 sm:px-10 border-t border-black/[0.06]"
      >
        <div className="max-w-[1380px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          <div className="lg:col-span-4">
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] leading-[1.04] [text-wrap:balance]">
              Transparência antes da compra.
            </h2>
            <p className="mt-3 text-sm text-[#58585E] leading-relaxed">
              Tudo o que você precisa saber sobre garantia, avaliação de usado na troca e retirada presencial.
            </p>
          </div>

          <div className="lg:col-span-8 border-t border-black/10 divide-y divide-black/10">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} data-faq-row>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full py-5 sm:py-6 flex items-center justify-between gap-4 text-left group cursor-pointer"
                  >
                    <span className="text-base sm:text-lg font-medium text-[#111114] group-hover:text-[#009E2A] transition-colors duration-200">
                      {item.q}
                    </span>
                    <span
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isOpen
                          ? 'border-[#009E2A] bg-[#ECFDF0] text-[#009E2A] rotate-45'
                          : 'border-black/14 text-[#58585E] group-hover:border-[#009E2A]'
                      }`}
                    >
                      <Plus className="w-4 h-4" />
                    </span>
                  </button>
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-[360ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                  >
                    <div className="overflow-hidden">
                      <div className="pb-6 pr-10 text-sm text-[#58585E] leading-relaxed">
                        {item.a}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* RODAPÉ EDITORIAL CLARO — Paleta Verde & Branca */}
      <footer className="bg-[#F5F5F7] text-[#111114] border-t border-black/[0.08] pt-16 sm:pt-20 pb-[max(2.5rem,env(safe-area-inset-bottom))] px-5 sm:px-10">
        <div className="max-w-[1380px] mx-auto">
          {/* Bloco de Contato Branco com Acento Verde iPlease */}
          <div
            data-closing-cta
            className="bg-white rounded-[24px] border border-black/[0.08] p-7 sm:p-10 mb-14 flex flex-col lg:flex-row lg:items-center justify-between gap-6 transition-[border-color,box-shadow] duration-300 hover:border-black/[0.14] hover:shadow-[0_20px_44px_-18px_rgba(17,17,20,0.10)]"
          >
            <div className="max-w-xl">
              <h2 className="text-2xl sm:text-4xl font-semibold tracking-[-0.03em] leading-[1.05] text-[#111114] [text-wrap:balance]">
                Pronto para o seu próximo Apple?
              </h2>
              <p className="mt-2 text-sm text-[#58585E]">
                Consulte estoque atualizado, simule a entrada do seu usado ou agende retirada presencial.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={buildWhatsAppUrl(
                  'Olá iPlease! Vim pelo site e gostaria de consultar disponibilidade e valores.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="h-12 px-6 rounded-lg bg-[#009E2A] text-white hover:bg-[#008222] hover:-translate-y-0.5 text-sm font-medium inline-flex items-center gap-2 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] shadow-sm hover:shadow-md"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chamar no WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={() => onOpenDrawer()}
                className="group h-12 px-5 rounded-lg border border-black/15 bg-white text-[#111114] hover:border-[#009E2A] hover:text-[#009E2A] hover:-translate-y-0.5 text-sm font-medium inline-flex items-center gap-2 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
              >
                <span>Montar consulta</span>
                <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
            </div>
          </div>

          {/* Grid Arquitetônico de 3 Colunas */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-black/[0.08]">
            <div className="md:col-span-5 space-y-4">
              <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#58585E]">
                Unidades Presenciais
              </div>
              <div className="space-y-3 text-sm text-[#111114]">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#009E2A] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold">Golden Office · Jundiaí, SP</div>
                    <div className="text-xs text-[#58585E]">
                      Atendimento consultivo com hora marcada e retirada segura
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#009E2A] shrink-0 mt-0.5" />
                  <div>
                    <div className="font-semibold">Campo Limpo Paulista, SP</div>
                    <div className="text-xs text-[#58585E]">
                      Entrega presencial, migração assistida e envio segurado para todo o Brasil
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="md:col-span-3 space-y-3">
              <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#58585E]">
                Navegação
              </div>
              <ul className="space-y-2.5 text-sm">
                {FOOTER_NAV.map((item) => (
                  <li key={item.href}>
                    <a
                      href={item.href}
                      className="text-[#111114]/80 hover:text-[#009E2A] transition-colors duration-200"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-4 space-y-3">
              <div className="text-[11px] font-medium uppercase tracking-[0.16em] text-[#58585E]">
                Canais Oficiais
              </div>
              <div className="flex flex-col gap-2.5 text-sm">
                <a
                  href="https://wa.me/5511950905981"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#111114] hover:text-[#009E2A] transition-colors duration-200 font-medium"
                >
                  <MessageCircle className="w-4 h-4 text-[#009E2A]" />
                  <span>(11) 95090-5981 · WhatsApp Oficial</span>
                </a>
                <a
                  href="https://www.instagram.com/ipleaseoficial/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[#111114] hover:text-[#009E2A] transition-colors duration-200 font-medium"
                >
                  <Instagram className="w-4 h-4 text-[#009E2A]" />
                  <span>@ipleaseoficial</span>
                </a>
              </div>
            </div>
          </div>

          {/* Assinatura Monumental Verde & Branca + Barra Legal */}
          <div className="pt-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
            <div data-footer-wordmark>
              <div className="text-[clamp(3.2rem,9vw,6.8rem)] leading-[0.88] tracking-[-0.055em] font-semibold select-none">
                <span className="font-normal text-[#009E2A]">i</span>
                <span className="text-[#111114]">Please</span>
                <sup className="text-[0.28em] text-[#58585E] font-medium align-super ml-0.5">®</sup>
              </div>
              <p className="mt-3 text-xs text-[#58585E]">
                © {new Date().getFullYear()} iPlease® · Produtos Apple &amp; Mais. Todos os direitos reservados.
              </p>
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              className="group self-start sm:self-end h-10 px-4 rounded-lg border border-black/14 bg-white text-xs font-medium text-[#111114] hover:border-[#009E2A] hover:text-[#009E2A] hover:-translate-y-0.5 inline-flex items-center gap-2 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] cursor-pointer"
            >
              <span>Voltar ao topo</span>
              <ArrowUp className="w-3.5 h-3.5 transition-transform duration-300 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
