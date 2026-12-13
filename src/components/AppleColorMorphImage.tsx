import { useEffect, useRef, useState } from 'react';

interface AppleColorMorphImageProps {
  src: string;
  alt: string;
  accentHex?: string;
  preloadUrls?: string[];
  blendMultiply?: boolean;
  className?: string;
  imgClassName?: string;
}

const MORPH_STYLE_ID = 'iplease-apple-morph-keyframes';
const MORPH_CSS = `
@keyframes appleMorphOut {
  0% { opacity: 1; transform: scale(1) translateZ(0); filter: blur(0px) saturate(1); }
  100% { opacity: 0; transform: scale(0.972) translateZ(0); filter: blur(5px) saturate(0.92); }
}
@keyframes appleMorphIn {
  0% { opacity: 0; transform: scale(1.036) translateZ(0); filter: blur(6px) brightness(1.06) saturate(1.08); }
  55% { opacity: 1; filter: blur(1px) brightness(1.02) saturate(1.03); }
  100% { opacity: 1; transform: scale(1) translateZ(0); filter: blur(0px) brightness(1) saturate(1); }
}
@keyframes appleMorphWave {
  0% { opacity: 0; transform: scale(0.72) translateZ(0); }
  38% { opacity: 0.42; }
  100% { opacity: 0; transform: scale(1.32) translateZ(0); }
}
@media (prefers-reduced-motion: reduce) {
  .apple-morph-out, .apple-morph-in, .apple-morph-wave {
    animation-duration: 0.01ms !important;
  }
}
`;

function ensureMorphStyles() {
  if (typeof document === 'undefined') return;
  if (document.getElementById(MORPH_STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = MORPH_STYLE_ID;
  style.textContent = MORPH_CSS;
  document.head.appendChild(style);
}

/**
 * Transição óptica de troca de cor inspirada em apple.com/br/shop/buy-iphone:
 * Mantém a camada anterior visível enquanto a nova cor faz cross-dissolve +
 * micro-escala + desfoque óptico sutil + varredura luminosa (morph) no mesmo eixo.
 */
export function AppleColorMorphImage({
  src,
  alt,
  accentHex = '#1D1D1F',
  preloadUrls,
  blendMultiply = false,
  className = '',
  imgClassName = '',
}: AppleColorMorphImageProps) {
  const [currentSrc, setCurrentSrc] = useState<string>(src);
  const [prevSrc, setPrevSrc] = useState<string | null>(null);
  const [isMorphing, setIsMorphing] = useState<boolean>(false);
  const [morphTick, setMorphTick] = useState<number>(0);
  const timerRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    ensureMorphStyles();
  }, []);

  // Só pré-carrega cores irmãs quando o card entra perto da viewport (zero tráfego extra no carregamento inicial)
  useEffect(() => {
    if (!preloadUrls || preloadUrls.length === 0) return;
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    let done = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (done || !entries.some((e) => e.isIntersecting)) return;
        done = true;
        io.disconnect();
        preloadUrls.forEach((url) => {
          if (!url || url === src) return;
          const img = new Image();
          img.decoding = 'async';
          img.src = url;
        });
      },
      { rootMargin: '150px 0px', threshold: 0.01 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [preloadUrls, src]);

  useEffect(() => {
    if (src === currentSrc) return;

    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }

    setPrevSrc(currentSrc);
    setCurrentSrc(src);
    setIsMorphing(true);
    setMorphTick((n) => n + 1);

    timerRef.current = window.setTimeout(() => {
      setPrevSrc(null);
      setIsMorphing(false);
    }, 560);

    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [src, currentSrc]);

  const blendClass = blendMultiply ? 'mix-blend-multiply' : '';

  return (
    <div ref={containerRef} className={`relative w-full h-full flex items-center justify-center ${className}`}>
      {isMorphing && (
        <div
          key={`wave-${morphTick}`}
          aria-hidden="true"
          className="apple-morph-wave pointer-events-none absolute inset-0 rounded-full blur-2xl"
          style={{
            background: `radial-gradient(circle at 50% 50%, ${accentHex}55 0%, ${accentHex}18 46%, transparent 74%)`,
            animation: 'appleMorphWave 540ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
          }}
        />
      )}

      {prevSrc && (
        <img
          key={`prev-${prevSrc}-${morphTick}`}
          src={prevSrc}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          decoding="async"
          draggable={false}
          className={`apple-morph-out pointer-events-none absolute max-h-full max-w-full w-auto h-auto object-contain ${blendClass} ${imgClassName}`}
          style={{
            animation: 'appleMorphOut 460ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
          }}
        />
      )}

      <img
        key={`curr-${currentSrc}`}
        src={currentSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        decoding="async"
        draggable={false}
        className={`apple-morph-in relative z-10 max-h-full max-w-full w-auto h-auto object-contain ${blendClass} ${imgClassName}`}
        style={
          isMorphing
            ? { animation: 'appleMorphIn 520ms cubic-bezier(0.22, 1, 0.36, 1) forwards' }
            : undefined
        }
      />
    </div>
  );
}
