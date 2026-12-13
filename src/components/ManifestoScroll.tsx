import { useRef } from 'react';
import { motion, useScroll, useTransform, MotionValue } from 'framer-motion';

const MANIFESTO_TEXT =
  'Prazer, somos a iPlease. Especialistas em produtos Apple, trabalhamos com transparência, procedência e garantia real em cada atendimento. Mais de 600 aparelhos entregues com envio seguro para todo o Brasil.';

function Char({
  char,
  range,
  progress,
}: {
  char: string;
  range: [number, number];
  progress: MotionValue<number>;
}) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return <motion.span style={{ opacity }}>{char}</motion.span>;
}

export function ManifestoScroll() {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 0.85', 'end 0.35'],
  });

  const words = MANIFESTO_TEXT.split(' ');
  const totalChars = MANIFESTO_TEXT.length;
  let charCursor = 0;

  return (
    <section
      id="manifesto"
      className="relative py-28 sm:py-40 px-5 sm:px-8 max-w-[1220px] mx-auto border-t border-white/[0.08]"
    >
      <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[var(--muted)] mb-6 flex items-center gap-2.5">
        <span className="w-2 h-2 rounded-full bg-[#00F03C]" />
        <span>Quem Somos — Campo Limpo Paulista & Golden Office Jundiaí</span>
      </div>

      <h2 className="word-display text-[clamp(2.2rem,7vw,5.4rem)] leading-[0.94] tracking-[-0.03em] mb-10 sm:mb-14">
        CONFIANÇA É O <span className="text-[#00F03C]">NOVO LUXO.</span>
      </h2>

      <p
        ref={containerRef}
        className="text-[clamp(1.35rem,3vw,2.35rem)] font-medium leading-[1.35] tracking-[-0.015em] max-w-4xl flex flex-wrap gap-x-[0.28em] gap-y-1"
      >
        {words.map((word, wIdx) => {
          const letters = word.split('');
          const wordStart = charCursor;
          charCursor += letters.length + 1;
          return (
            <span key={wIdx} className="inline-flex whitespace-nowrap">
              {letters.map((ch, cIdx) => {
                const start = (wordStart + cIdx) / totalChars;
                const end = Math.min(1, start + 1 / totalChars);
                return <Char key={cIdx} char={ch} range={[start, end]} progress={scrollYProgress} />;
              })}
            </span>
          );
        })}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mt-16 sm:mt-24 pt-10 border-t border-[var(--divider)]">
        <div>
          <div className="word-display text-4xl sm:text-5xl text-[#00F03C]">+600</div>
          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)] mt-2">
            Aparelhos Apple Entregues
          </div>
        </div>
        <div>
          <div className="word-display text-4xl sm:text-5xl">09h–20h</div>
          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)] mt-2">
            Online & Presencial Agendado
          </div>
        </div>
        <div>
          <div className="word-display text-4xl sm:text-5xl">100%</div>
          <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted)] mt-2">
            Procedência & Garantia Real
          </div>
        </div>
      </div>
    </section>
  );
}
