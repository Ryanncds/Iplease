import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';
import { NUMBERED_SERVICES, buildWhatsAppUrl } from '../data/iplease';

gsap.registerPlugin(ScrollTrigger);

export function ServicesNumbered() {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const activeIdx = hoveredIdx ?? 0;

  const sectionRef = useRef<HTMLElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);

  // Hairlines arquitetônicas (scaleX) + entrada editorial das linhas
  useEffect(() => {
    const section = sectionRef.current;
    const list = listRef.current;
    const headline = headlineRef.current;
    if (!section || !list || !headline) return;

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
          const lines = gsap.utils.toArray<HTMLElement>('.ip-hairline', list);
          const rows = gsap.utils.toArray<HTMLElement>('[data-row-content]', list);

          if (reduce) {
            gsap.set([headline, ...lines, ...rows], { clearProps: 'opacity,transform' });
            return;
          }

          gsap.from(headline, {
            y: isDesktop ? 32 : 24,
            opacity: 0,
            duration: 0.82,
            ease: 'power3.out',
            scrollTrigger: { trigger: headline, start: 'top 82%', once: true },
          });

          const tl = gsap.timeline({
            scrollTrigger: { trigger: list, start: 'top 82%', once: true },
          });
          tl.from(lines, {
            scaleX: 0,
            duration: 0.7,
            ease: 'power2.out',
            stagger: 0.07,
          }).from(
            rows,
            {
              y: isDesktop ? 18 : 14,
              opacity: 0,
              duration: 0.75,
              ease: 'power3.out',
              stagger: 0.07,
              clearProps: 'transform',
            },
            0.1
          );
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
      id="servicos"
      ref={sectionRef}
      className="relative bg-[#F5F5F7] text-[#111114] py-20 sm:py-28 px-5 sm:px-10"
    >
      <div className="max-w-[1380px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-8">
          <h2
            ref={headlineRef}
            className="text-3xl sm:text-5xl tracking-[-0.035em] leading-[1.02] mb-10 sm:mb-12"
          >
            <span className="font-light text-[#58585E]">Todo Apple tem</span>{' '}
            <span className="font-semibold text-[#111114]">o seu jeito.</span>
          </h2>

          <div ref={listRef} className="relative" onMouseLeave={() => setHoveredIdx(null)}>
            <span
              aria-hidden="true"
              className="ip-hairline absolute top-0 inset-x-0 h-px bg-[rgba(17,17,20,0.10)]"
            />
            {NUMBERED_SERVICES.map((srv, idx) => {
              const dimmed = hoveredIdx !== null && hoveredIdx !== idx;
              return (
                <a
                  key={srv.num}
                  href={buildWhatsAppUrl(srv.waMessage)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onFocus={() => setHoveredIdx(idx)}
                  style={{ opacity: dimmed ? 0.4 : 1 }}
                  className="ip-row group relative block transition-opacity duration-[320ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
                >
                  {/* Superfície hover-ink (opacity-only, zero layout jump) */}
                  <span
                    aria-hidden="true"
                    className="ip-row-surface pointer-events-none absolute inset-y-1 -inset-x-3 sm:-inset-x-5 rounded-xl bg-white shadow-[0_0_0_1px_rgba(17,17,20,0.06),0_12px_28px_-18px_rgba(17,17,20,0.14)]"
                  />
                  <span
                    aria-hidden="true"
                    className="ip-row-accent pointer-events-none absolute top-5 bottom-5 -left-3 sm:-left-5 w-[2px] rounded-full bg-[#009E2A]"
                  />

                  <div
                    data-row-content
                    className="relative py-6 sm:py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-baseline gap-4 sm:gap-7">
                      <span className="text-xs sm:text-sm font-medium tabular-nums text-[#009E2A] w-8 shrink-0">
                        {srv.num}
                      </span>
                      <div>
                        <div className="ip-row-title flex items-center gap-3">
                          <h3 className="text-xl sm:text-3xl font-semibold tracking-[-0.03em] leading-[1.06]">
                            {srv.title}
                          </h3>
                          <span className="hidden md:inline-block text-[11px] font-medium px-2.5 py-0.5 rounded-md border border-black/10 text-[#58585E] bg-white">
                            {srv.tag}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-[#58585E] mt-1.5 max-w-xl leading-relaxed">
                          {srv.desc}
                        </p>
                      </div>
                    </div>

                    <div className="self-end sm:self-center shrink-0 flex items-center gap-2.5 text-xs font-medium text-[#111114]">
                      <span>{srv.cta}</span>
                      <span className="ip-arrow w-8 h-8 rounded-lg border border-black/15 bg-white flex items-center justify-center group-hover:bg-[#009E2A] group-hover:border-[#009E2A] group-hover:text-white">
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>

                  <span
                    aria-hidden="true"
                    className="ip-hairline absolute bottom-0 inset-x-0 h-px bg-[rgba(17,17,20,0.10)]"
                  />
                </a>
              );
            })}
          </div>
        </div>

        <div className="hidden lg:flex lg:col-span-4 sticky top-28 flex-col items-center justify-center pt-12">
          <div className="relative w-full max-w-[320px] aspect-square flex items-center justify-center">
            {NUMBERED_SERVICES.map((srv, idx) => {
              const show = idx === activeIdx;
              return (
                <img
                  key={srv.num}
                  src={srv.previewImg}
                  alt={srv.title}
                  referrerPolicy="no-referrer"
                  style={{
                    opacity: show ? 1 : 0,
                    transform: show
                      ? 'translate3d(0, 0, 0) scale(1)'
                      : 'translate3d(0, 14px, 0) scale(0.94)',
                    transition:
                      'opacity 380ms cubic-bezier(0.16, 1, 0.3, 1), transform 650ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                  className="absolute inset-0 w-full h-full object-contain drop-shadow-[0_24px_30px_rgba(17,17,20,0.16)] pointer-events-none"
                />
              );
            })}
          </div>
          <div className="mt-4 text-[13px] font-medium text-[#58585E]">
            {NUMBERED_SERVICES[activeIdx].title}
          </div>
        </div>
      </div>
    </section>
  );
}
