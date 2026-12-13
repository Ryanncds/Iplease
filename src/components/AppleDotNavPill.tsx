import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Pause, Play } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

interface AppleDotNavItem {
  id: string;
  label: string;
}

interface AppleDotNavPillProps {
  items: AppleDotNavItem[];
  activeIndex: number;
  onSelect: (index: number) => void;
  onAdvance: () => void;
  durationMs?: number;
  externalPaused?: boolean;
  pauseSignal?: number;
  defaultPlaying?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  className?: string;
}

/**
 * Controle de navegação com pontinhos + barra de progresso + Play/Pause estilo Apple (iPad Air / iPhone):
 * - Animação de criação via GSAP ScrollTrigger: nasce compacto como uma cápsula central,
 *   expande horizontalmente com física elástica suave enquanto os pontinhos surgem em cascata
 *   e o botão Play/Pause desliza de trás da cápsula para a direita.
 * - Ponto ativo se alonga (8px -> 42px) e preenche suavemente em 60fps.
 */
export function AppleDotNavPill({
  items,
  activeIndex,
  onSelect,
  onAdvance,
  durationMs = 5200,
  externalPaused = false,
  pauseSignal = 0,
  defaultPlaying = true,
  onPlayingChange,
  className = '',
}: AppleDotNavPillProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const pillRef = useRef<HTMLDivElement | null>(null);
  const playBtnRef = useRef<HTMLButtonElement | null>(null);
  const progressBarRef = useRef<HTMLSpanElement | null>(null);
  const elapsedRef = useRef<number>(0);
  const onAdvanceRef = useRef(onAdvance);
  onAdvanceRef.current = onAdvance;

  const [inView, setInView] = useState(false);
  const [isPlaying, setIsPlaying] = useState(defaultPlaying);
  const lastPauseSignalRef = useRef<number>(pauseSignal);

  // Pausa automaticamente assim que o usuário faz qualquer interação (mantendo o dot ativo preenchido e visível!)
  useEffect(() => {
    if (pauseSignal > lastPauseSignalRef.current) {
      lastPauseSignalRef.current = pauseSignal;
      setIsPlaying(false);
      onPlayingChange?.(false);
      elapsedRef.current = 0;
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = 'scaleX(1)';
      }
    }
  }, [pauseSignal, onPlayingChange]);

  // GSAP ScrollTrigger: animação de criação da pílula ao rolar até a seção
  useEffect(() => {
    const root = rootRef.current;
    const pill = pillRef.current;
    const playBtn = playBtnRef.current;
    if (!root || !pill || !playBtn || typeof window === 'undefined') return;

    const reducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) return;

    const ctx = gsap.context(() => {
      const dots = pill.querySelectorAll('[data-apple-dot]');

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: 'top 92%',
          toggleActions: 'play none none reverse',
          fastScrollEnd: true,
        },
      });

      tl.fromTo(
        pill,
        { opacity: 0, y: 18, scaleX: 0.28, scaleY: 0.72 },
        {
          opacity: 1,
          y: 0,
          scaleX: 1,
          scaleY: 1,
          duration: 0.62,
          ease: 'back.out(1.45)',
          clearProps: 'transform',
        },
        0
      )
        .fromTo(
          dots,
          { opacity: 0, scale: 0.25 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.34,
            stagger: { amount: 0.2, from: 'center' },
            ease: 'power3.out',
            clearProps: 'transform',
          },
          0.16
        )
        .fromTo(
          playBtn,
          { opacity: 0, x: -24, scale: 0.5 },
          {
            opacity: 1,
            x: 0,
            scale: 1,
            duration: 0.5,
            ease: 'back.out(1.6)',
            clearProps: 'transform',
          },
          0.18
        );
    }, root);

    return () => ctx.revert();
  }, [items.length]);

  // Pausa o timer automaticamente quando fora da viewport
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => setInView(entries.some((entry) => entry.isIntersecting)),
      { rootMargin: '60px 0px', threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Atualiza preenchimento quando o item ativo ou o estado Play/Pause muda
  useEffect(() => {
    elapsedRef.current = 0;
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = isPlaying ? 'scaleX(0)' : 'scaleX(1)';
    }
  }, [activeIndex, items.length, isPlaying]);

  // Preenchimento 60fps da barra interna do ponto ativo
  useEffect(() => {
    if (typeof window === 'undefined' || items.length <= 1) return;
    const reducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || !isPlaying || externalPaused || !inView) {
      if (progressBarRef.current && (!isPlaying || reducedMotion)) {
        progressBarRef.current.style.transform = 'scaleX(1)';
      }
      return;
    }

    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(80, now - lastTime);
      lastTime = now;
      elapsedRef.current += dt;

      const ratio = Math.min(1, elapsedRef.current / durationMs);
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      if (ratio >= 1) {
        elapsedRef.current = 0;
        onAdvanceRef.current();
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [activeIndex, durationMs, externalPaused, inView, isPlaying, items.length]);

  if (items.length <= 1) return null;

  return (
    <div
      ref={rootRef}
      className={`relative z-30 pointer-events-auto inline-flex items-center justify-center gap-2.5 ${className}`}
    >
      {/* Cápsula de vidro fosco estilo Apple (compacta no mobile para nunca cortar em 375px) */}
      <div
        ref={pillRef}
        role="tablist"
        aria-label="Navegação de itens"
        className="h-11 px-3 sm:px-4 max-w-[calc(100vw-88px)] overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden rounded-full bg-[#E8E8ED]/95 md:bg-[#E8E8ED]/90 md:backdrop-blur-xl border border-black/[0.06] shadow-[0_10px_26px_-14px_rgba(15,23,42,0.22)] inline-flex items-center gap-1.5 sm:gap-2 origin-center will-change-transform"
      >
        {items.map((item, idx) => {
          const isActive = idx === activeIndex;
          const activeW = items.length > 9 ? 28 : 42;
          return (
            <button
              key={item.id}
              data-apple-dot=""
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`Ir para ${item.label}`}
              title={item.label}
              onClick={() => onSelect(idx)}
              className="relative before:content-[''] before:absolute before:-inset-y-2 before:-inset-x-1.5 h-8 inline-flex items-center justify-center shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0071E3] rounded-full"
            >
              <span
                className="relative block h-2 rounded-full overflow-hidden"
                style={{
                  width: isActive ? activeW : 7,
                  backgroundColor: isActive ? 'rgba(29, 29, 31, 0.18)' : 'rgba(29, 29, 31, 0.32)',
                  transition: 'width 460ms cubic-bezier(0.32, 0.72, 0, 1), background-color 220ms ease',
                }}
              >
                {isActive && (
                  <span
                    ref={progressBarRef}
                    aria-hidden="true"
                    className="absolute inset-0 rounded-full bg-[#1D1D1F] origin-left will-change-transform"
                    style={{ transform: isPlaying ? 'scaleX(0)' : 'scaleX(1)' }}
                  />
                )}
              </span>
            </button>
          );
        })}
      </div>

      {/* Botão circular Play / Pause */}
      <button
        ref={playBtnRef}
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          setIsPlaying((prev) => {
            const next = !prev;
            onPlayingChange?.(next);
            return next;
          });
        }}
        aria-label={isPlaying ? 'Pausar apresentação automática' : 'Reproduzir apresentação automática'}
        title={isPlaying ? 'Pausar' : 'Reproduzir'}
        className="w-11 h-11 rounded-full bg-[#E8E8ED]/95 md:bg-[#E8E8ED]/90 hover:bg-[#DCDCE3] active:scale-95 md:backdrop-blur-xl border border-black/[0.06] shadow-[0_10px_26px_-14px_rgba(15,23,42,0.22)] text-[#1D1D1F] inline-flex items-center justify-center transition-all cursor-pointer shrink-0 will-change-transform"
      >
        {isPlaying ? (
          <Pause className="w-4 h-4 fill-[#1D1D1F] stroke-[#1D1D1F]" />
        ) : (
          <Play className="w-4 h-4 fill-[#1D1D1F] stroke-[#1D1D1F] ml-0.5" />
        )}
      </button>
    </div>
  );
}
