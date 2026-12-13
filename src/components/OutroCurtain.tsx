import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Instagram, MapPin } from 'lucide-react';

interface OutroCurtainProps {
  onOpenDrawer: (presetModel?: string) => void;
}

export function OutroCurtain({ onOpenDrawer }: OutroCurtainProps) {
  const ref = useRef<HTMLElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setRevealed(true);
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <footer
      ref={ref}
      className="relative overflow-hidden border-t border-[var(--divider)] bg-[#050507] pt-28 pb-12 px-5 sm:px-8"
    >
      {/* 12 Vertical Curtain Slices collapsing symmetrically from center */}
      <div aria-hidden="true" className="absolute inset-0 z-20 pointer-events-none grid grid-cols-12">
        {Array.from({ length: 12 }).map((_, i) => {
          const distFromCenter = Math.abs(i - 5.5);
          return (
            <div
              key={i}
              style={{
                transformOrigin: 'top',
                transform: revealed ? 'scaleY(0)' : 'scaleY(1)',
                transition: `transform 0.85s cubic-bezier(0.77, 0, 0.18, 1) ${distFromCenter * 55}ms`,
              }}
              className="w-full h-full bg-[#050507]"
            />
          );
        })}
      </div>

      <div className="max-w-[1280px] mx-auto relative z-10">
        <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#00F03C] mb-5">
          Atendimento Direto · 09h às 20h
        </div>

        <h2 className="word-display text-[clamp(2.4rem,7.5vw,6.2rem)] leading-[0.92] tracking-[-0.03em] max-w-5xl">
          SEU PRÓXIMO APPLE TÁ NA <span className="text-[#00F03C]">IPLEASE.</span>
        </h2>

        <div className="flex flex-wrap items-center gap-3.5 mt-10">
          <button
            type="button"
            onClick={() => onOpenDrawer()}
            className="h-12 sm:h-14 px-7 sm:px-9 rounded-full bg-[#00F03C] text-[#06140A] font-semibold text-sm sm:text-base flex items-center gap-2 hover:brightness-110 active:scale-[0.98] transition-all"
          >
            <span>Reservar no WhatsApp</span>
            <ArrowUpRight className="w-4 h-4 stroke-[2.4]" />
          </button>

          <a
            href="https://www.instagram.com/ipleaseoficial/"
            target="_blank"
            rel="noopener noreferrer"
            className="h-12 sm:h-14 px-6 sm:px-8 rounded-full border border-[var(--divider)] hover:border-[#00F03C] text-sm sm:text-base font-medium flex items-center gap-2 transition-colors"
          >
            <Instagram className="w-4 h-4" />
            <span>@ipleaseoficial</span>
          </a>
        </div>

        <div className="mt-20 pt-8 border-t border-[var(--divider)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#00F03C]" />
            <span>Campo Limpo Paulista · Golden Office Jundiaí</span>
          </div>
          <div>23°12′23″S 46°47′04″W · ©2026 iPlease®</div>
        </div>
      </div>
    </footer>
  );
}
