import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SPOTLIGHT_COLUMNS } from '../data/iplease';

gsap.registerPlugin(ScrollTrigger);

export function ExperienceSpotlights() {
  const [activeCol, setActiveCol] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const deckRef = useRef<HTMLDivElement>(null);

  // Coreografia MotionSites: entrada escalonada + parallax de profundidade nas fotografias
  useEffect(() => {
    const section = sectionRef.current;
    const headline = headlineRef.current;
    const deck = deckRef.current;
    if (!section || !headline || !deck) return;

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
          const cards = gsap.utils.toArray<HTMLElement>('[data-spotlight-card]', deck);
          const mediaLayers = gsap.utils.toArray<HTMLElement>('[data-spotlight-parallax]', deck);

          if (reduce) {
            gsap.set([headline, ...cards, ...mediaLayers], {
              clearProps: 'opacity,transform',
            });
            return;
          }

          gsap.from(headline, {
            y: isDesktop ? 32 : 22,
            opacity: 0,
            duration: 0.82,
            ease: 'power3.out',
            scrollTrigger: { trigger: headline, start: 'top 82%', once: true },
          });

          gsap.from(cards, {
            y: isDesktop ? 34 : 24,
            opacity: 0,
            duration: 0.82,
            ease: 'power3.out',
            stagger: 0.1,
            clearProps: 'transform',
            scrollTrigger: { trigger: deck, start: 'top 84%', once: true },
          });

          if (isDesktop) {
            mediaLayers.forEach((layer) => {
              gsap.fromTo(
                layer,
                { yPercent: -6, scale: 1.12 },
                {
                  yPercent: 6,
                  scale: 1.12,
                  ease: 'none',
                  scrollTrigger: {
                    trigger: deck,
                    start: 'top bottom',
                    end: 'bottom top',
                    scrub: true,
                  },
                }
              );
            });
          }
        }
      );
    }, section);

    return () => {
      mm.revert();
      ctx.revert();
    };
  }, []);

  return (
    <section
      id="experiencia"
      ref={sectionRef}
      className="relative bg-white text-[#111114] py-20 sm:py-28 px-5 sm:px-10 border-t border-black/[0.06]"
    >
      <div className="max-w-[1380px] mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 sm:mb-14">
          <div>
            <h2
              ref={headlineRef}
              className="text-3xl sm:text-5xl tracking-[-0.035em] leading-[1.0] [text-wrap:balance]"
            >
              <span className="font-light text-[#58585E]">Onde acontece</span>{' '}
              <span className="font-semibold text-[#111114]">a entrega.</span>
            </h2>
          </div>
          <p className="text-xs font-medium text-[#58585E]">
            Selecione um ambiente para explorar
          </p>
        </div>

        <div ref={deckRef} className="flex flex-col lg:flex-row gap-4 lg:min-h-[520px]">
          {SPOTLIGHT_COLUMNS.map((col, idx) => {
            const isOpen = idx === activeCol;
            return (
              <div
                key={col.num}
                data-spotlight-card
                role="button"
                tabIndex={0}
                aria-expanded={isOpen}
                onMouseEnter={() => setActiveCol(idx)}
                onFocus={() => setActiveCol(idx)}
                onClick={() => setActiveCol(idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveCol(idx);
                  }
                }}
                style={{ flex: isOpen ? 2.15 : 1 }}
                className={`group relative rounded-[22px] overflow-hidden border border-black/[0.08] bg-[#F5F5F7] cursor-pointer transition-[flex,min-height,box-shadow] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] lg:min-h-[520px] ${
                  isOpen
                    ? 'min-h-[340px] shadow-[0_24px_48px_-22px_rgba(17,17,20,0.22)]'
                    : 'min-h-[190px]'
                }`}
              >
                <div
                  data-spotlight-parallax
                  className="absolute inset-0 w-full h-full will-change-transform"
                >
                  <img
                    src={col.image}
                    alt={col.title}
                    loading="lazy"
                    className={`w-full h-full object-cover transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isOpen ? 'scale-[1.03] saturate-100' : 'scale-100 saturate-50 brightness-90'
                    }`}
                  />
                </div>

                {/* Scrim editorial garantindo contraste nítido sobre qualquer fotografia */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none z-[5]"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(10,11,13,0) 35%, rgba(10,11,13,0.78) 100%)',
                  }}
                />

                {/* Leitura editorial limpa na base da fotografia */}
                <div className="absolute inset-x-0 bottom-0 z-10 p-6 sm:p-7 text-white">
                  <div className="inline-flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.16em] text-white/80">
                    <span
                      className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
                        isOpen ? 'bg-[#16C948]' : 'bg-white/50'
                      }`}
                    />
                    <span>
                      {col.num} · {col.role}
                    </span>
                  </div>
                  <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white mt-1.5">
                    {col.title}
                  </h3>
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      isOpen ? 'grid-rows-[1fr] opacity-100 mt-2' : 'grid-rows-[0fr] opacity-0 mt-0'
                    }`}
                  >
                    <p className="overflow-hidden text-xs sm:text-sm text-white/85 leading-relaxed max-w-md">
                      {col.desc}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
