import { useEffect } from 'react';
import gsap from 'gsap';

// Scroll 100% nativo do navegador (padrão MotionSites AI intelligent-operations.md):
// elimina o conflito de roda do mouse / duplo damping com o lerp do canvas no Hero.
export function useLenis() {
  useEffect(() => {
    gsap.ticker.lagSmoothing(0);
  }, []);
}
