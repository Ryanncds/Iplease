import { memo, useEffect, useRef, useState } from 'react';

const PRELOADED_IMAGE_URLS = new Set<string>();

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
  0% { opacity: 1; transform: scale(1) translateZ(0); }
  100% { opacity: 0; transform: scale(0.978) translateZ(0); }
}
@keyframes appleMorphIn {
  0% { opacity: 0; transform: scale(1.028) translateZ(0); }
  100% { opacity: 1; transform: scale(1) translateZ(0); }
}
@media (prefers-reduced-motion: reduce) {
  .apple-morph-out, .apple-morph-in {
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
 * microescala 100% no compositor GPU (opacity + transform, sem repaints de blur).
 */
export const AppleColorMorphImage = memo(function AppleColorMorphImage({
  src,
  alt,
  accentHex: _accentHex = '#1D1D1F',
  preloadUrls,
  blendMultiply = false,
  className = '',
  imgClassName = '',
}: AppleColorMorphImageProps) {
  const [currentSrc, setCurrentSrc] = useState<string>(src);
  const [prevSrc, setPrevSrc] = useState<string | null>(null);
  const [isMorphing, setIsMorphing] = useState<boolean>(false);
  const [morphTick, setMorphTick] = useState<number>(0);
  const lastSrcRef = useRef<string>(src);
  const timerRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const preloadUrlsRef = useRef(preloadUrls);
  preloadUrlsRef.current = preloadUrls;
  const preloadKey = preloadUrls?.length ? preloadUrls.join('|') : '';

  useEffect(() => {
    ensureMorphStyles();
  }, []);

  // Só pré-carrega cores irmãs quando o card entra perto da viewport (zero tráfego extra no carregamento inicial)
  useEffect(() => {
    if (!preloadKey) return;
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    let done = false;
    const io = new IntersectionObserver(
      (entries) => {
        if (done || !entries.some((e) => e.isIntersecting)) return;
        done = true;
        io.disconnect();
        const urls = preloadUrlsRef.current;
        if (!urls) return;
        urls.forEach((url) => {
          if (!url || url === src || PRELOADED_IMAGE_URLS.has(url)) return;
          PRELOADED_IMAGE_URLS.add(url);
          const img = new Image();
          img.decoding = 'async';
          img.src = url;
        });
      },
      { rootMargin: '150px 0px', threshold: 0.01 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [preloadKey, src]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (src === lastSrcRef.current) return;

    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
    }

    setPrevSrc(lastSrcRef.current);
    lastSrcRef.current = src;
    setCurrentSrc(src);
    setIsMorphing(true);
    setMorphTick((n) => n + 1);

    timerRef.current = window.setTimeout(() => {
      setPrevSrc(null);
      setIsMorphing(false);
    }, 360);
  }, [src]);

  const blendClass = blendMultiply ? 'mix-blend-multiply' : '';

  return (
    <div ref={containerRef} className={`relative w-full h-full flex items-center justify-center ${className}`}>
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
            animation: 'appleMorphOut 320ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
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
            ? { animation: 'appleMorphIn 340ms cubic-bezier(0.22, 1, 0.36, 1) forwards' }
            : undefined
        }
      />
    </div>
  );
});
