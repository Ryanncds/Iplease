import { useEffect, useRef } from 'react';

export type RgbPaletteKey =
  | 'intelligence'
  | 'macbook'
  | 'ipad'
  | 'watch'
  | 'airpods'
  | 'upgrade';

const PALETTES: Record<RgbPaletteKey, string[]> = {
  // Paleta oficial Apple Intelligence (#intelligence do Apple Store Online BR)
  intelligence: ['#fd9700', '#ff4400', '#ff2469', '#c65cff', '#0092ff', '#fd9700'],
  // Paleta MacBook Pro (verde assinatura iPlease + azul Apple)
  macbook: ['#008F26', '#00B86B', '#0284C7', '#337AE5', '#00A82D', '#008F26'],
  // Paleta iPad Pro OLED (índigo + violeta + magenta + ciano Apple)
  ipad: ['#4F46E5', '#8B5CF6', '#EC4899', '#0092FF', '#6D5CE7', '#4F46E5'],
  // Paleta Apple Watch (azul oceano + laranja Ultra + azul Apple Holiday)
  watch: ['#0284C7', '#0EA5E9', '#F97316', '#EA6B2E', '#337AE5', '#0284C7'],
  // Paleta AirPods Pro 3 (âmbar + coral + magenta + lilás Apple)
  airpods: ['#EA580C', '#F97316', '#FF2469', '#C65CFF', '#EA6B2E', '#EA580C'],
  // Paleta Upgrade (Apple Holiday + Apple Upgrade)
  upgrade: ['#337AE5', '#7230C1', '#FF2469', '#EA6B2E', '#0092FF', '#337AE5'],
};

interface PhysicsRgbTextProps {
  children: React.ReactNode;
  palette?: RgbPaletteKey;
  className?: string;
}

/**
 * Tipografia com RGB passante guiado por física real:
 * - Combina 3 osciladores harmônicos incomensuráveis (nunca repete exatamente o mesmo padrão)
 * - Reage com inércia amortecida (mola) à velocidade do scroll e ao movimento do cursor
 * - Atualiza CSS custom properties diretamente no nó DOM (60fps, zero re-renders React)
 * - Pausa fora da viewport e respeita prefers-reduced-motion
 */
export function PhysicsRgbText({
  children,
  palette = 'intelligence',
  className = '',
}: PhysicsRgbTextProps) {
  const spanRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = spanRef.current;
    if (!el || typeof window === 'undefined') return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobileViewport =
      window.innerWidth < 768 ||
      (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    if (prefersReduced || isMobileViewport) {
      el.style.setProperty('--rgb-pos-x', '35%');
      el.style.setProperty('--rgb-pos-y', '50%');
      el.style.setProperty('--rgb-angle', '96deg');
      return;
    }

    let rafId = 0;
    let isVisible = true;
    let lastTime = performance.now();

    // Estado físico contínuo (posição, velocidade e inércia de ângulo)
    let phase = Math.random() * 100;
    let driftX = 40;
    let velX = 11.5;
    let angle = 96;
    let angleVel = 0;
    let lastScrollY = window.scrollY;
    let lastPointerX = 0;
    let hasPointer = false;

    const onScroll = () => {
      const currY = window.scrollY;
      const dy = currY - lastScrollY;
      lastScrollY = currY;
      // Impulso físico sutil proporcional ao scroll
      velX += Math.max(-28, Math.min(28, dy * 0.22));
      angleVel += Math.max(-14, Math.min(14, dy * 0.09));
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!hasPointer) {
        lastPointerX = e.clientX;
        hasPointer = true;
        return;
      }
      const dx = e.clientX - lastPointerX;
      lastPointerX = e.clientX;
      velX += Math.max(-14, Math.min(14, dx * 0.08));
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const startLoop = () => {
      if (rafId) return;
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (!rafId) return;
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries.some((entry) => entry.isIntersecting);
              if (isVisible) {
                startLoop();
              } else {
                stopLoop();
              }
            },
            { rootMargin: '120px 0px' }
          )
        : null;

    observer?.observe(el);

    const tick = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(tick);

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      phase += dt;

      // Força orgânica não-periódica (frequências irracionais entre si: 0.41, 0.67, 0.29)
      const harmonicDrive =
        Math.sin(phase * 0.41) * 14 +
        Math.sin(phase * 0.67 + 1.37) * 9.5 +
        Math.cos(phase * 0.29 + 2.81) * 6.5;

      // Velocidade alvo sempre em fluxo contínuo + amortecimento de mola
      const targetVel = 15 + harmonicDrive;
      velX += (targetVel - velX) * Math.min(1, dt * 2.4);
      driftX = (driftX + velX * dt) % 300;
      if (driftX < 0) driftX += 300;

      // Ângulo com mola amortecida suave (oscila organicamente entre ~80° e ~126°)
      const targetAngle =
        102 +
        Math.sin(phase * 0.37 + 0.5) * 14 +
        Math.cos(phase * 0.59 + 1.9) * 8;
      const springForce = (targetAngle - angle) * 6.0;
      angleVel = (angleVel + springForce * dt) * Math.exp(-3.4 * dt);
      angle += angleVel * dt;

      const posY = 50 + Math.sin(phase * 0.53 + 0.8) * 18;

      el.style.setProperty('--rgb-pos-x', `${driftX.toFixed(2)}%`);
      el.style.setProperty('--rgb-pos-y', `${posY.toFixed(2)}%`);
      el.style.setProperty('--rgb-angle', `${angle.toFixed(2)}deg`);
    };

    startLoop();

    return () => {
      stopLoop();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      observer?.disconnect();
    };
  }, []);

  const stops = PALETTES[palette] ?? PALETTES.intelligence;
  const gradientString = `linear-gradient(var(--rgb-angle, 96deg), ${stops[0]} 0%, ${stops[1]} 20%, ${stops[2]} 42%, ${stops[3]} 64%, ${stops[4]} 84%, ${stops[5]} 100%)`;

  return (
    <span
      ref={spanRef}
      className={`bg-clip-text text-transparent inline-block pt-[0.16em] -mt-[0.16em] pb-[0.08em] -mb-[0.08em] will-change-[background-position] ${className}`}
      style={{
        backgroundImage: gradientString,
        backgroundSize: '280% 280%',
        backgroundPosition: 'var(--rgb-pos-x, 35%) var(--rgb-pos-y, 50%)',
      }}
    >
      {children}
    </span>
  );
}
