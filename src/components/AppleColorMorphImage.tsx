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

const MORPH_STYLE_ID = 'iplease-apple-morph-keyframes-v2';
const MORPH_CSS = `
@keyframes appleMorphOut {
  0% {
    opacity: 1;
    transform: scale(1) translate3d(0, 0, 0);
  }
  100% {
    opacity: 0;
    transform: scale(0.956) translate3d(0, 3px, 0);
  }
}
@keyframes appleMorphIn {
  0% {
    opacity: 0.12;
    transform: scale(1.048) translate3d(0, -3px, 0);
    clip-path: circle(14% at 50% 48%);
  }
  58% {
    opacity: 1;
    transform: scale(1.006) translate3d(0, 0, 0);
  }
  100% {
    opacity: 1;
    transform: scale(1) translate3d(0, 0, 0);
    clip-path: circle(96% at 50% 48%);
  }
}
@keyframes appleMorphRing {
  0% {
    opacity: 0;
    transform: scale(0.68) translateZ(0);
  }
  32% {
    opacity: 0.45;
  }
  100% {
    opacity: 0;
    transform: scale(1.18) translateZ(0);
  }
}
@media (hover: hover) and (pointer: fine) {
  @keyframes appleMorphOut {
    0% {
      opacity: 1;
      transform: scale(1) translate3d(0, 0, 0);
      filter: blur(0px) saturate(1);
    }
    100% {
      opacity: 0;
      transform: scale(0.958) translate3d(0, 3px, 0);
      filter: blur(4px) saturate(0.92);
    }
  }
  @keyframes appleMorphIn {
    0% {
      opacity: 0.08;
      transform: scale(1.048) translate3d(0, -3px, 0);
      clip-path: circle(14% at 50% 48%);
      filter: blur(5px) brightness(1.06) saturate(1.1);
    }
    55% {
      opacity: 1;
      filter: blur(0.8px) brightness(1.02) saturate(1.04);
    }
    100% {
      opacity: 1;
      transform: scale(1) translate3d(0, 0, 0);
      clip-path: circle(96% at 50% 48%);
      filter: blur(0px) brightness(1) saturate(1);
    }
  }
}
@media (prefers-reduced-motion: reduce) {
  .apple-morph-out, .apple-morph-in, .apple-morph-ring {
    animation-duration: 0.01ms !important;
    clip-path: none !important;
    filter: none !important;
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
 * Aguarda o decode da nova cor antes de disparar o morph líquido (iris radial +
 * cross-dissolve + microescala no mesmo eixo, 60fps no Safari iOS e Desktop).
 */
export const AppleColorMorphImage = memo(function AppleColorMorphImage({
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
  const lastSrcRef = useRef<string>(src);
  const reqIdRef = useRef<number>(0);
  const timerRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const preloadUrlsRef = useRef(preloadUrls);
  preloadUrlsRef.current = preloadUrls;
  const preloadKey = preloadUrls?.length ? preloadUrls.join('|') : '';

  useEffect(() => {
    ensureMorphStyles();
  }, []);

  // Só pré-carrega cores irmãs quando preloadUrls é passado e o card entra perto da viewport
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
          const img = new Image();
          img.decoding = 'async';
          img.onload = () => {
            PRELOADED_IMAGE_URLS.add(url);
          };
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
      reqIdRef.current += 1;
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (src === lastSrcRef.current) return;
    const myReqId = ++reqIdRef.current;

    const commitMorph = () => {
      if (reqIdRef.current !== myReqId) return;
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
      PRELOADED_IMAGE_URLS.add(src);
      setPrevSrc(lastSrcRef.current);
      lastSrcRef.current = src;
      setCurrentSrc(src);
      setIsMorphing(true);
      setMorphTick((n) => n + 1);

      timerRef.current = window.setTimeout(() => {
        setPrevSrc(null);
        setIsMorphing(false);
      }, 560);
    };

    if (PRELOADED_IMAGE_URLS.has(src) || typeof window === 'undefined') {
      commitMorph();
      return;
    }

    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    if (img.complete && img.naturalWidth > 0) {
      commitMorph();
      return;
    }

    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      commitMorph();
    };
    img.onload = () => {
      if (typeof img.decode === 'function') {
        img.decode().then(finish, finish);
      } else {
        finish();
      }
    };
    img.onerror = finish;
  }, [src]);

  const blendClass = blendMultiply ? 'mix-blend-multiply' : '';

  return (
    <div ref={containerRef} className={`relative w-full h-full flex items-center justify-center ${className}`}>
      {isMorphing && (
        <div
          key={`ring-${morphTick}`}
          aria-hidden="true"
          className="apple-morph-ring pointer-events-none absolute inset-4 rounded-full"
          style={{
            background: `radial-gradient(circle at 50% 50%, ${accentHex}2E 0%, ${accentHex}10 44%, transparent 70%)`,
            animation: 'appleMorphRing 520ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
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
        key={`curr-${currentSrc}-${morphTick}`}
        src={currentSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={isMorphing ? 'eager' : 'lazy'}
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
});
