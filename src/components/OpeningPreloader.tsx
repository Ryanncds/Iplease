import { useEffect, useState } from 'react';
import gsap from 'gsap';

interface OpeningPreloaderProps {
  ready?: boolean;
  onComplete?: () => void;
}

/**
 * Cinema Keynote Iris Opening:
 * Smooth emerald-white horizon ignition + typographic tracking settle ->
 * seamless opacity/scale dissolve directly into the already-orbiting iPhone.
 */
export function OpeningPreloader({ ready = true, onComplete }: OpeningPreloaderProps) {
  const [done, setDone] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setDone(true);
      onComplete?.();
      return;
    }

    if (!ready) return;

    const tl = gsap.timeline({
      onComplete: () => {
        setDone(true);
        onComplete?.();
      },
    });

    tl.fromTo(
      '.intro-horizon',
      { scaleX: 0, opacity: 0 },
      { scaleX: 1, opacity: 1, duration: 0.55, ease: 'expo.out' },
      0
    )
      .fromTo(
        '.intro-wordmark',
        { opacity: 0, letterSpacing: '0.28em', scale: 0.96 },
        { opacity: 1, letterSpacing: '-0.035em', scale: 1, duration: 0.7, ease: 'expo.out' },
        0.08
      )
      .to(
        '.intro-horizon',
        { scaleX: 1.35, opacity: 0, duration: 0.45, ease: 'power2.in' },
        0.65
      )
      .to(
        '.intro-wordmark',
        { opacity: 0, scale: 1.14, duration: 0.55, ease: 'power3.inOut' },
        0.72
      )
      .to(
        '.intro-curtain',
        { opacity: 0, duration: 0.72, ease: 'power2.inOut' },
        0.78
      );

    return () => {
      tl.kill();
    };
  }, [ready, onComplete]);

  if (done) return null;

  return (
    <div
      aria-hidden="true"
      className="intro-curtain fixed inset-0 z-[120] bg-black pointer-events-none flex flex-col items-center justify-center overflow-hidden will-change-[opacity]"
    >
      {/* Ambient Emerald-White Keynote Halo */}
      <div
        className="absolute w-[680px] h-[360px] rounded-full opacity-35"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(0,240,60,0.22) 0%, rgba(255,255,255,0.08) 40%, transparent 72%)',
        }}
      />

      {/* Precision Light Slit */}
      <div
        className="intro-horizon absolute w-[78vw] max-w-[720px] h-[1px] origin-center will-change-transform"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.55) 30%, #00F03C 50%, rgba(255,255,255,0.55) 70%, transparent 100%)',
        }}
      />

      {/* Brand Lockup */}
      <div className="intro-wordmark relative z-10 flex items-baseline text-4xl sm:text-6xl text-white select-none will-change-transform">
        <span className="font-extralight text-[#00F03C]">i</span>
        <span className="font-semibold">Please</span>
        <sup className="text-[0.38em] opacity-55 ml-1 font-normal">®</sup>
      </div>
    </div>
  );
}
