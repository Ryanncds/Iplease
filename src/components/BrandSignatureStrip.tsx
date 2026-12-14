import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from '../data/iplease';
import { HolidaySantaHat } from './HolidayAccent';

const APPLE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface AnimatedMetricNumberProps {
  to: number;
  prefix?: string;
}

function AnimatedMetricNumber({ to, prefix = '' }: AnimatedMetricNumberProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const hasCompletedRef = useRef(false);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [displayValue, setDisplayValue] = useState(to);

  useEffect(() => {
    if (!inView || hasCompletedRef.current) return;
    hasCompletedRef.current = true;
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      setDisplayValue(to);
      return;
    }

    let rafId = 0;
    const duration = 950;
    const start = performance.now();
    setDisplayValue(0);

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(to * eased));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      } else {
        setDisplayValue(to);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(rafId);
      setDisplayValue(to);
    };
  }, [inView, to]);

  return (
    <span ref={ref} className="inline-flex items-baseline tabular-nums">
      <span className="sr-only">{`${prefix}${to}`}</span>
      <span aria-hidden="true" className="inline-flex items-baseline">
        {prefix && <span className="text-[#00A82D] mr-0.5">{prefix}</span>}
        <span>{displayValue}</span>
      </span>
    </span>
  );
}

const METRICS = [
  {
    to: 900,
    prefix: '+',
    title: 'Pedidos realizados',
    subtitle: 'Envio para todo o Brasil',
    mobileSubtitle: 'Envio Brasil',
  },
  {
    to: 2,
    title: 'Lojas físicas',
    subtitle: 'Jundiaí e Campo Limpo',
    mobileSubtitle: 'Jundiaí e Campo Limpo',
  },
  {
    to: 30,
    title: 'Pontos de revisão',
    subtitle: 'Bancada técnica própria',
    mobileSubtitle: 'Bancada própria',
  },
] as const;

export function BrandSignatureStrip() {
  return (
    <section
      aria-label="Identidade iPlease"
      className="relative z-10 bg-[#F5F5F7] text-[#1D1D1F] overflow-x-clip"
    >
      <div className="max-w-[980px] mx-auto px-5 sm:px-8 pt-12 pb-14 sm:pt-20 sm:pb-20">
        {/* Linha arquitetônica superior desenhada no scroll */}
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.7, ease: APPLE_EASE }}
          className="h-px bg-black/[0.07] origin-left mb-10 sm:mb-14"
        />

        {/* Assinatura da marca */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: APPLE_EASE }}
          className="inline-flex items-center gap-3.5"
        >
          <div
            aria-label="iPlease"
            className="inline-flex items-baseline text-[20px] sm:text-[22px] tracking-[-0.038em] text-[#1D1D1F] leading-none select-none"
          >
            <span aria-hidden="true" className="font-light text-[#00A82D]">i</span>
            <span aria-hidden="true" className="font-semibold">Pleas</span>
            <span aria-hidden="true" className="relative inline-block leading-none font-semibold">
              e
              <HolidaySantaHat
                className="absolute rotate-[4deg]"
                style={{ width: '0.74em', height: 'auto', top: '-0.06em', right: '-0.26em' }}
              />
            </span>
            <sup aria-hidden="true" className="text-[0.46em] font-normal text-[#1D1D1F]/45 ml-1">®</sup>
          </div>
          <motion.span
            aria-hidden="true"
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, delay: 0.14, ease: APPLE_EASE }}
            className="w-7 h-[2px] rounded-full bg-[#00A82D] origin-left"
          />
        </motion.div>

        {/* Manifesto Keynote em 2 tons */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, delay: 0.06, ease: APPLE_EASE }}
          className="mt-5 sm:mt-6 font-display text-[26px] sm:text-[38px] lg:text-[44px] font-semibold tracking-[-0.036em] leading-[1.1] text-[#1D1D1F]"
        >
          Aqui te ajudamos a realizar o seu sonho.{' '}
          <span className="text-[#6E6E73] font-medium">
            Lacrados com garantia Apple, seminovos revisados em bancada própria e atendimento
            presencial em SP.
          </span>
        </motion.p>

        {/* Linha divisória média animada */}
        <motion.div
          aria-hidden="true"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7, delay: 0.1, ease: APPLE_EASE }}
          className="h-px bg-black/[0.08] origin-left mt-8 sm:mt-12 mb-7 sm:mb-9"
        />

        {/* 3 métricas monumentais simétricas com Count-Up */}
        <div className="grid grid-cols-3 gap-4 sm:gap-10">
          {METRICS.map((item, idx) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55, delay: 0.08 + idx * 0.07, ease: APPLE_EASE }}
            >
              <div className="font-display text-[28px] sm:text-[44px] font-semibold tracking-[-0.04em] leading-none text-[#1D1D1F]">
                <AnimatedMetricNumber to={item.to} prefix={'prefix' in item ? item.prefix : ''} />
              </div>
              <div className="mt-2 sm:mt-2.5 text-[12.5px] sm:text-[14px] font-medium text-[#1D1D1F] leading-snug">
                {item.title}
              </div>
              <div className="mt-0.5 text-[11px] sm:text-[12.5px] text-[#6E6E73] leading-snug">
                <span className="sm:hidden">{item.mobileSubtitle}</span>
                <span className="hidden sm:inline">{item.subtitle}</span>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Link editorial limpo para o Instagram oficial */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, delay: 0.22, ease: APPLE_EASE }}
          className="mt-7 sm:mt-9"
        >
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1.5 text-[13.5px] sm:text-[14.5px] font-medium text-[#1D1D1F] hover:text-[#0071E3] transition-colors"
          >
            <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#00A82D] shrink-0" />
            <span>
              Acompanhe o estoque diário em{' '}
              <span className="font-semibold">{INSTAGRAM_HANDLE}</span>
            </span>
            <ArrowUpRight className="w-4 h-4 text-[#6E6E73] group-hover:text-[#0071E3] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform shrink-0" />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
