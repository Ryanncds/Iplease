import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, useGLTF, useTexture } from '@react-three/drei';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import * as THREE from 'three';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { ArrowUpRight, ChevronLeft, ChevronRight, MoveHorizontal } from 'lucide-react';
import { HERO_VARIANTS, buildWhatsAppUrl } from '../data/iplease';
import { dispatchFooterContext } from '../lib/footerContext';
import { HolidaySantaHat } from './HolidayAccent';
import { AppleScreenPeelFilm, type ScreenBounds } from './AppleScreenPeelFilm';

interface HeroCinemaProps {
  onOpenDrawer: (presetModel?: string) => void;
}

type ModelId =
  | '18pmaxglacier'
  | '18pmaxsilver'
  | 'iphone-17'
  | 'iphone-17-air'
  | 'iphone-duo-fold';

interface ModelSpec {
  id: ModelId;
  label: string;
  shortLabel: string;
  modelPath: string;
  swatch: string;
  ring: string;
  hasBox: boolean;
  lidDecalPath?: string;
  isLightGlass?: boolean;
  frameFinish: 'matte-aluminum' | 'polished-titanium';
  customWallpaperPath?: string;
  liveClockScreen: boolean;
  unboxTag: string;
  unboxHeadline: string;
  roleHint: string;
  ctaLabel: string;
  specs: [string, string, string];
  chapterTitle: string;
  chapterSubtitle: string;
  showroomHeadline: string;
  showroomPitch: string;
  watermark: string;
  auraPrimary: string;
  auraSecondary: string;
}

const BOX_MODEL_PATH = '/models/iphone_16_box.glb';
const BOX_SHELL_ATLAS_PATH = '/models/box-covers/box16-shell-4k.webp';
const BOX_SLIM_Y = 0.68;
const FIRST_UNBOX_KEY = 'iplease_hero_unboxed_v1';

const IPHONE_MODELS: ModelSpec[] = [
  {
    id: '18pmaxglacier',
    label: '18 Pro Max Glacier',
    frameFinish: 'matte-aluminum',
    shortLabel: '18 PM Glacier',
    modelPath: '/models/18pmaxglacier.glb',
    swatch: '#5B7491',
    ring: '#3E5570',
    hasBox: true,
    lidDecalPath: '/models/box-covers/lid-18pmaxglacier-hd.webp',
    customWallpaperPath: '/models/wallpapers/wallpaper-18pm-glacier.webp',
    liveClockScreen: true,
    unboxTag: '01 / UNBOXING',
    unboxHeadline: 'A tela desperta. O alumínio unibody ganha luz.',
    roleHint: 'O máximo em câmera e potência',
    ctaLabel: 'Garantir meu 18 Pro Max',
    showroomHeadline: 'O topo da Apple. Lacrado nas suas mãos hoje.',
    showroomPitch: 'Garantia oficial Apple de 1 ano, seu iPhone usado na troca e atendimento humano direto na iPlease®.',
    specs: ['Chip A20 Pro · 2 nm', 'Tela 6,9" 120 Hz', '48 MP Pro Fusion'],
    chapterTitle: 'Câmera Pro Fusion 48 MP.',
    chapterSubtitle:
      'Três lentes em cristal de safira com revestimento antirreflexo, abertura variável e zoom de qualidade óptica até 16x.',
    watermark: '18 PRO MAX',
    auraPrimary: 'rgba(122, 165, 218, 0.36)',
    auraSecondary: 'rgba(198, 218, 240, 0.34)',
  },
  {
    id: '18pmaxsilver',
    label: '18 Pro Max Prata',
    frameFinish: 'matte-aluminum',
    shortLabel: '18 PM Prata',
    modelPath: '/models/18pmaxsilver.glb',
    swatch: '#E5E7EB',
    ring: '#B5BAC2',
    hasBox: true,
    lidDecalPath: '/models/box-covers/lid-18pmaxsilver-hd.webp',
    customWallpaperPath: '/models/wallpapers/wallpaper-18pm-silver.webp',
    liveClockScreen: true,
    unboxTag: '01 / UNBOXING',
    unboxHeadline: 'Prateado cirúrgico. Câmara de vapor integrada.',
    roleHint: 'Clássico prateado com câmara de vapor',
    ctaLabel: 'Garantir meu 18 Pro Max Prata',
    showroomHeadline: 'Prata impecável. Upgrade facilitado hoje.',
    showroomPitch: 'Aparelho 100% lacrado com garantia Apple de 1 ano e avaliação justa do seu usado na troca.',
    specs: ['Zoom óptico 16x', 'ProRes RAW', 'Até 43h de vídeo'],
    chapterTitle: 'Câmera Pro Fusion 48 MP.',
    chapterSubtitle:
      'Lentes em cristal de safira com zoom óptico até 16x, gravação ProRes RAW e nitidez cinematográfica em qualquer luz.',
    watermark: '18 PRO MAX',
    auraPrimary: 'rgba(170, 180, 198, 0.36)',
    auraSecondary: 'rgba(232, 236, 242, 0.42)',
  },
  {
    id: 'iphone-17',
    label: 'iPhone 17',
    frameFinish: 'matte-aluminum',
    shortLabel: 'iPhone 17',
    modelPath: '/models/iphone-17.glb',
    swatch: '#DCE4EE',
    ring: '#A8B5C4',
    hasBox: false,
    isLightGlass: true,
    customWallpaperPath: '/models/wallpapers/wallpaper-17.webp',
    liveClockScreen: true,
    unboxTag: '01 / ESSENCIAL',
    unboxHeadline: 'Ceramic Shield 2 e ProMotion 120 Hz de série.',
    roleHint: 'Equilíbrio perfeito com 120 Hz',
    ctaLabel: 'Garantir meu iPhone 17',
    showroomHeadline: 'O salto para 120 Hz. Pronto para retirar hoje.',
    showroomPitch: 'Lacrado com garantia Apple de 1 ano, seu usado na troca e retirada segura sem espera.',
    specs: ['Chip A19', 'Tela 6,3" 120 Hz', 'Dual Fusion 48 MP'],
    chapterTitle: 'Sistema Dual Fusion 48 MP.',
    chapterSubtitle:
      'Duas lentes em cristal de safira com captura avançada em baixa luz, modo macro e vídeo 4K Dolby Vision.',
    watermark: 'iPHONE 17',
    auraPrimary: 'rgba(132, 198, 158, 0.34)',
    auraSecondary: 'rgba(208, 232, 216, 0.34)',
  },
  {
    id: 'iphone-17-air',
    label: 'iPhone 17 Air',
    frameFinish: 'polished-titanium',
    shortLabel: '17 Air',
    modelPath: '/models/iphone-17-air.glb',
    swatch: '#F3F4F6',
    ring: '#C5C9D0',
    hasBox: false,
    isLightGlass: true,
    customWallpaperPath: '/models/wallpapers/wallpaper-17-air.webp',
    liveClockScreen: true,
    unboxTag: '01 / ULTRAFINO',
    unboxHeadline: '5,64 mm em titânio. Leveza que impressiona.',
    roleHint: 'O mais fino em titânio (5,64 mm)',
    ctaLabel: 'Garantir meu iPhone 17 Air',
    showroomHeadline: '5,64 mm de pura leveza. Garanta o seu hoje.',
    showroomPitch: 'Titânio ultrafino 100% lacrado, garantia oficial Apple e seu iPhone atual como parte do pagamento.',
    specs: ['5,64 mm · 165 g', 'Estrutura em Titânio', 'Tela 6,5" 120 Hz'],
    chapterTitle: 'Câmera Fusion 48 MP em 5,64 mm.',
    chapterSubtitle:
      'Engenharia óptica em cristal de safira integrada ao chassi ultrafino em titânio com zoom óptico 2x e retratos de estúdio.',
    watermark: 'iPHONE AIR',
    auraPrimary: 'rgba(178, 194, 222, 0.34)',
    auraSecondary: 'rgba(236, 240, 248, 0.44)',
  },
  {
    id: 'iphone-duo-fold',
    label: 'iPhone Duo Fold',
    frameFinish: 'polished-titanium',
    shortLabel: 'Duo Fold',
    modelPath: '/models/iphone-duo-fold.glb',
    swatch: '#E4E2DC',
    ring: '#B5B2A8',
    hasBox: false,
    customWallpaperPath: '/models/wallpapers/wallpaper-duo-fold.webp',
    liveClockScreen: true,
    unboxTag: '01 / DOBRÁVEL',
    unboxHeadline: 'Titânio articulado que expande a sua tela.',
    roleHint: 'Tela expansível em titânio dobrável',
    ctaLabel: 'Garantir meu iPhone Duo Fold',
    showroomHeadline: 'O primeiro dobrável da Apple. Pronta entrega.',
    showroomPitch: 'Lacrado com garantia Apple de 1 ano, avaliação do seu usado e atendimento VIP na iPlease®.',
    specs: ['Titânio dobrável', 'Ceramic Shield 2', '164,6 × 117,8 mm'],
    chapterTitle: 'Câmeras Pro em titânio dobrável.',
    chapterSubtitle:
      'Sistema óptico de 48 MP em cristal de safira com pré-visualização instantânea na tela externa.',
    watermark: 'iPHONE DUO',
    auraPrimary: 'rgba(214, 190, 156, 0.36)',
    auraSecondary: 'rgba(236, 228, 214, 0.38)',
  },
];

// Pré-carrega TODOS os modelos 3D e texturas durante a tela de carregamento cinemática
// para que a troca de modelos no dial seja 100% instantânea e sem travamentos!
const wallpaperImageCache = new Map<string, HTMLImageElement>();
function loadWallpaperImage(path: string, onLoaded?: (img: HTMLImageElement) => void): HTMLImageElement | null {
  if (typeof window === 'undefined') return null;
  const cached = wallpaperImageCache.get(path);
  if (cached) {
    if (cached.complete && cached.naturalWidth > 0) {
      onLoaded?.(cached);
      return cached;
    }
    if (onLoaded) {
      cached.addEventListener('load', () => onLoaded(cached), { once: true });
    }
    return null;
  }
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.decoding = 'async';
  wallpaperImageCache.set(path, img);
  if (onLoaded) {
    img.addEventListener('load', () => onLoaded(img), { once: true });
  }
  img.src = path;
  return null;
}

const preloadedModels = new Set<string>();
function preloadModelAssets(model: ModelSpec) {
  if (preloadedModels.has(model.id)) return;
  preloadedModels.add(model.id);
  useGLTF.preload(model.modelPath, true);
  if (model.lidDecalPath) useTexture.preload(model.lidDecalPath);
  if (model.customWallpaperPath) loadWallpaperImage(model.customWallpaperPath);
}

// Pré-carregamento dos assets 3D disparado no mount do HeroCinema (useEffect) para manter <head> limpo.

const AXIS_X = new THREE.Vector3(1, 0, 0);
const AXIS_Y = new THREE.Vector3(0, 1, 0);
const Q_LOCAL_FLAT = new THREE.Quaternion()
  .setFromAxisAngle(AXIS_Y, -Math.PI / 2)
  .multiply(new THREE.Quaternion().setFromAxisAngle(AXIS_X, -Math.PI / 2));
const Q_BOX_TMP = new THREE.Quaternion();
const Q_SEATED_TMP = new THREE.Quaternion();
const Q_STAND_TMP = new THREE.Quaternion();
const EULER_TMP = new THREE.Euler();

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function smootherstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

class WebGLBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/**
 * Gera uma versão opticamente desfocada do wallpaper (compatível com Safari iOS sem ctx.filter)
 * e calcula a luminosidade média das zonas de notificação e botões inferiores para vidro adaptativo.
 */
function prepareWallpaperBackdrop(
  origImage: CanvasImageSource | null,
  w: number,
  h: number
): { blurredCanvas: HTMLCanvasElement | null; notifLum: number; bottomLum: number } {
  if (!origImage || typeof document === 'undefined') {
    return { blurredCanvas: null, notifLum: 190, bottomLum: 185 };
  }
  if (
    typeof HTMLImageElement !== 'undefined' &&
    origImage instanceof HTMLImageElement &&
    (!origImage.complete || origImage.naturalWidth === 0)
  ) {
    return { blurredCanvas: null, notifLum: 190, bottomLum: 185 };
  }

  try {
    const bw = Math.max(44, Math.round(w / 14));
    const bh = Math.max(44, Math.round(h / 14));

    const pass1 = document.createElement('canvas');
    pass1.width = bw;
    pass1.height = bh;
    const p1 = pass1.getContext('2d', { willReadFrequently: true });
    if (!p1) return { blurredCanvas: null, notifLum: 190, bottomLum: 185 };
    p1.imageSmoothingEnabled = true;
    p1.imageSmoothingQuality = 'high';
    p1.drawImage(origImage, 0, 0, bw, bh);

    // Amostra luminosidade da zona da notificação (66%–84%) e dos botões inferiores (85%–98%)
    const sampleZone = (y0Frac: number, y1Frac: number) => {
      const x0 = Math.floor(bw * 0.1);
      const x1 = Math.ceil(bw * 0.9);
      const y0 = Math.floor(bh * y0Frac);
      const y1 = Math.ceil(bh * y1Frac);
      const data = p1.getImageData(x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0)).data;
      let sum = 0;
      const count = data.length / 4;
      for (let i = 0; i < data.length; i += 4) {
        sum += 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
      }
      return sum / Math.max(1, count);
    };

    const notifLum = sampleZone(0.66, 0.84);
    const bottomLum = sampleZone(0.85, 0.98);

    const pass2 = document.createElement('canvas');
    pass2.width = Math.max(24, Math.round(bw * 0.52));
    pass2.height = Math.max(24, Math.round(bh * 0.52));
    const p2 = pass2.getContext('2d');
    if (p2) {
      p2.imageSmoothingEnabled = true;
      p2.imageSmoothingQuality = 'high';
      p2.drawImage(pass1, 0, 0, pass2.width, pass2.height);
    }

    const blurredCanvas = document.createElement('canvas');
    blurredCanvas.width = bw * 2;
    blurredCanvas.height = bh * 2;
    const bCtx = blurredCanvas.getContext('2d');
    if (bCtx) {
      bCtx.imageSmoothingEnabled = true;
      bCtx.imageSmoothingQuality = 'high';
      bCtx.drawImage(p2 ? pass2 : pass1, 0, 0, blurredCanvas.width, blurredCanvas.height);
      return { blurredCanvas, notifLum, bottomLum };
    }

    return { blurredCanvas: pass1, notifLum, bottomLum };
  } catch {
    return { blurredCanvas: null, notifLum: 190, bottomLum: 185 };
  }
}

/**
 * Notificação nativa estilo Liquid Glass iOS 26 ("iPlease · agora") em proporção 1:1
 * com refração óptica real do wallpaper, borda especular e física de mola CASpringAnimation.
 */
function drawIosBrandNotification(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  isWideOrSquare: boolean,
  notifProgress: number,
  blurredCanvas: HTMLCanvasElement | null,
  notifLum: number
) {
  const t = clamp01(notifProgress);
  if (t <= 0.005) return;

  const spring = t >= 0.999 ? 1 : 1 - Math.exp(-8.0 * t) * Math.cos(10.2 * t);
  const alpha = clamp01(t / 0.22);
  const scale = 0.89 + 0.11 * spring;
  const offsetY = (1 - spring) * (h * 0.036);

  const cardW = isWideOrSquare ? w * 0.50 : w * 0.90;
  const cardH = isWideOrSquare ? w * 0.105 : w * 0.205;
  const radius = cardH * 0.34;
  const cx = w * 0.5;
  const cy = isWideOrSquare ? h * 0.74 : h * 0.768;
  const isLightBg = notifLum > 145;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy + offsetY);
  ctx.scale(scale, scale);

  // Sombra ambiente externa delicada
  ctx.save();
  ctx.shadowColor = isLightBg ? 'rgba(15, 23, 42, 0.14)' : 'rgba(0, 0, 0, 0.36)';
  ctx.shadowBlur = Math.round(cardH * 0.26);
  ctx.shadowOffsetY = Math.round(cardH * 0.08);
  ctx.fillStyle = isLightBg ? 'rgba(255, 255, 255, 0.18)' : 'rgba(18, 22, 30, 0.24)';
  ctx.beginPath();
  ctx.roundRect(-cardW / 2, -cardH / 2, cardW, cardH, radius);
  ctx.fill();
  ctx.restore();

  // Interior Liquid Glass com refração ampliada (1.06x) do wallpaper borrado
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-cardW / 2, -cardH / 2, cardW, cardH, radius);
  ctx.clip();

  if (blurredCanvas) {
    const zoom = 1.06;
    ctx.drawImage(blurredCanvas, -cx * zoom, -cy * zoom, w * zoom, h * zoom);
  }

  // Tint óptico adaptativo claro/escuro + cáustica luminosa inferior
  const glassTint = ctx.createLinearGradient(0, -cardH / 2, 0, cardH / 2);
  if (isLightBg) {
    glassTint.addColorStop(0, 'rgba(255, 255, 255, 0.58)');
    glassTint.addColorStop(0.5, 'rgba(246, 249, 255, 0.36)');
    glassTint.addColorStop(1, 'rgba(255, 255, 255, 0.50)');
  } else {
    glassTint.addColorStop(0, 'rgba(38, 42, 54, 0.44)');
    glassTint.addColorStop(0.5, 'rgba(20, 24, 32, 0.34)');
    glassTint.addColorStop(1, 'rgba(48, 54, 68, 0.42)');
  }
  ctx.fillStyle = glassTint;
  ctx.fillRect(-cardW / 2, -cardH / 2, cardW, cardH);

  // Feixe especular sutil varrendo o vidro durante a entrada
  if (t > 0.16 && t < 0.84) {
    const sheenT = (t - 0.16) / 0.68;
    const sheenX = -cardW * 0.7 + sheenT * (cardW * 1.4);
    const sheenGrad = ctx.createLinearGradient(
      sheenX - cardW * 0.18,
      -cardH / 2,
      sheenX + cardW * 0.18,
      cardH / 2
    );
    sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    sheenGrad.addColorStop(0.5, isLightBg ? 'rgba(255, 255, 255, 0.34)' : 'rgba(255, 255, 255, 0.16)');
    sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sheenGrad;
    ctx.fillRect(-cardW / 2, -cardH / 2, cardW, cardH);
  }

  // Lábio especular interno fino no topo
  ctx.strokeStyle = isLightBg ? 'rgba(255, 255, 255, 0.65)' : 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = Math.max(1.2, cardW * 0.0018);
  ctx.beginPath();
  ctx.roundRect(
    -cardW / 2 + 1.5,
    -cardH / 2 + 1.5,
    cardW - 3,
    cardH - 3,
    Math.max(4, radius - 1.5)
  );
  ctx.stroke();
  ctx.restore();

  // Borda externa especular Liquid Glass (clara no topo, suave no meio, cáustica embaixo)
  const borderGrad = ctx.createLinearGradient(0, -cardH / 2, 0, cardH / 2);
  if (isLightBg) {
    borderGrad.addColorStop(0, 'rgba(255, 255, 255, 0.96)');
    borderGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.28)');
    borderGrad.addColorStop(1, 'rgba(255, 255, 255, 0.72)');
  } else {
    borderGrad.addColorStop(0, 'rgba(255, 255, 255, 0.56)');
    borderGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.12)');
    borderGrad.addColorStop(1, 'rgba(255, 255, 255, 0.32)');
  }
  ctx.strokeStyle = borderGrad;
  ctx.lineWidth = Math.max(1.8, cardW * 0.0024);
  ctx.beginPath();
  ctx.roundRect(-cardW / 2, -cardH / 2, cardW, cardH, radius);
  ctx.stroke();

  // Ícone de App Squircle grafite Apple oficial (1:1 perfeito)
  const padX = cardH * 0.21;
  const iconSize = cardH * 0.58;
  const iconR = iconSize * 0.235;
  const iconX = -cardW / 2 + padX;
  const iconY = -iconSize / 2;

  ctx.save();
  ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
  ctx.shadowBlur = Math.round(iconSize * 0.16);
  ctx.shadowOffsetY = Math.round(iconSize * 0.05);
  const iconBg = ctx.createLinearGradient(0, iconY, 0, iconY + iconSize);
  iconBg.addColorStop(0, '#222328');
  iconBg.addColorStop(1, '#0E0E11');
  ctx.fillStyle = iconBg;
  ctx.beginPath();
  ctx.roundRect(iconX, iconY, iconSize, iconSize, iconR);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.lineWidth = Math.max(1.2, iconSize * 0.018);
  ctx.beginPath();
  ctx.roundRect(iconX, iconY, iconSize, iconSize, iconR);
  ctx.stroke();

  // Monograma "i" verde (#00D639) + "P" branco (#FFFFFF) centralizado no squircle
  ctx.save();
  ctx.textBaseline = 'middle';
  const monoSize = Math.round(iconSize * 0.52);
  const iFont = `300 ${monoSize}px -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif`;
  const pFont = `700 ${monoSize}px -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif`;
  ctx.font = iFont;
  const wI = ctx.measureText('i').width;
  ctx.font = pFont;
  const wP = ctx.measureText('P').width;
  const totalMonogramW = wI + wP;
  const startMonogramX = iconX + (iconSize - totalMonogramW) * 0.5;

  ctx.textAlign = 'left';
  ctx.font = iFont;
  ctx.fillStyle = '#00D639';
  ctx.fillText('i', startMonogramX, 1);
  ctx.font = pFont;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('P', startMonogramX + wI, 1);
  ctx.restore();

  // Tipografia nativa iOS em 2 linhas limpas
  const tx = iconX + iconSize + cardH * 0.19;
  const rightEdge = cardW / 2 - padX;
  const titleSize = Math.round(cardH * 0.22);
  const timeSize = Math.round(cardH * 0.18);
  const bodySize = Math.round(cardH * 0.215);

  const inkTitle = isLightBg ? 'rgba(29, 29, 31, 0.96)' : 'rgba(255, 255, 255, 0.97)';
  const inkBody = isLightBg ? 'rgba(29, 29, 31, 0.84)' : 'rgba(255, 255, 255, 0.86)';
  const inkTime = isLightBg ? 'rgba(29, 29, 31, 0.48)' : 'rgba(255, 255, 255, 0.56)';

  ctx.textBaseline = 'middle';

  // Linha 1: iPlease + agora
  ctx.textAlign = 'left';
  ctx.fillStyle = inkTitle;
  ctx.font = `600 ${titleSize}px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif`;
  ctx.fillText('iPlease', tx, -cardH * 0.14);

  ctx.textAlign = 'right';
  ctx.fillStyle = inkTime;
  ctx.font = `400 ${timeSize}px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif`;
  ctx.fillText('agora', rightEdge, -cardH * 0.14);

  // Linha 2: mensagem única limpa
  ctx.textAlign = 'left';
  ctx.fillStyle = inkBody;
  ctx.font = `400 ${bodySize}px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif`;
  ctx.fillText('Seu novo Apple chegou.', tx, cardH * 0.15);

  ctx.restore();
}

/**
 * Desenha a tela de bloqueio iOS Retina 1:1 com relógio em TEMPO REAL
 * preservando o papel de parede oficial do modelo 3D.
 */
function paintLiveLockScreen(
  canvas: HTMLCanvasElement,
  origImage: CanvasImageSource | null,
  date: Date,
  hasCustomWallpaper = false,
  notifProgress = 0,
  blurredCanvas: HTMLCanvasElement | null = null,
  notifLum = 190,
  bottomLum = 185
) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const isWideOrSquare = w >= h * 0.85;

  // 1. Papel de parede original do modelo 3D
  if (origImage) {
    ctx.drawImage(origImage, 0, 0, w, h);
    // No iPhone Duo Fold sem wallpaper limpo customizado, apaga o "Wed Apr 1 / 9:41"
    if (isWideOrSquare && !hasCustomWallpaper) {
      try {
        const x0 = Math.floor(w * 0.30);
        const x1 = Math.ceil(w * 0.70);
        const yEnd = Math.ceil(h * 0.415);
        const featherStart = Math.floor(h * 0.36);
        const imgData = ctx.getImageData(0, 0, w, yEnd);
        const d = imgData.data;

        for (let y = 0; y < yEnd; y++) {
          // Amostra média de 5px imediatamente à esquerda e à direita da área do relógio nesta mesma linha Y
          let lr = 0, lg = 0, lb = 0, rr = 0, rg = 0, rb = 0;
          for (let k = 0; k < 5; k++) {
            const li = (y * w + Math.max(0, x0 - 4 - k)) * 4;
            const ri = (y * w + Math.min(w - 1, x1 + 4 + k)) * 4;
            lr += d[li]; lg += d[li + 1]; lb += d[li + 2];
            rr += d[ri]; rg += d[ri + 1]; rb += d[ri + 2];
          }
          lr /= 5; lg /= 5; lb /= 5;
          rr /= 5; rg /= 5; rb /= 5;

          const vFade = y > featherStart ? 1 - (y - featherStart) / Math.max(1, yEnd - featherStart) : 1;
          const vSmooth = vFade * vFade * (3 - 2 * vFade);
          const span = Math.max(1, x1 - x0);

          for (let x = x0; x <= x1; x++) {
            const t = (x - x0) / span;
            // Feather suave nas bordas laterais (8px) para mescla 100% invisível
            const edgeL = Math.min(1, (x - x0) / 14);
            const edgeR = Math.min(1, (x1 - x) / 14);
            const blend = Math.min(edgeL, edgeR) * vSmooth;

            const idx = (y * w + x) * 4;
            const tr = lr + (rr - lr) * t;
            const tg = lg + (rg - lg) * t;
            const tb = lb + (rb - lb) * t;

            d[idx] = d[idx] + (tr - d[idx]) * blend;
            d[idx + 1] = d[idx + 1] + (tg - d[idx + 1]) * blend;
            d[idx + 2] = d[idx + 2] + (tb - d[idx + 2]) * blend;
          }
        }
        ctx.putImageData(imgData, 0, 0);
      } catch {
        // fallback silencioso caso canvas esteja tainted
      }
    }
  } else {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#9FB8D6');
    grad.addColorStop(0.55, '#DCE5F0');
    grad.addColorStop(1, '#B4C6DC');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }

  // Layout específico para o iPhone Duo Fold (preserva montanhas, dunas, ícones e barra originais)
  if (isWideOrSquare) {
    const rawDuoDate = new Intl.DateTimeFormat('pt-BR', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    })
      .format(date)
      .replace(/\./g, '');
    const duoDate = rawDuoDate.charAt(0).toUpperCase() + rawDuoDate.slice(1);
    const hh = String(date.getHours()).padStart(2, '0');
    const mm = String(date.getMinutes()).padStart(2, '0');
    const baseUnit = Math.min(w, h);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
    ctx.shadowBlur = 12;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.font = `600 ${Math.round(baseUnit * 0.056)}px -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif`;
    ctx.fillText(duoDate, w * 0.5, h * 0.082);
    ctx.restore();

    ctx.save();
    ctx.translate(w * 0.5, h * 0.255);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.18)';
    ctx.shadowBlur = 16;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.font = `600 ${Math.round(baseUnit * 0.275)}px -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Rounded", "Inter", sans-serif`;
    ctx.fillText(`${hh}:${mm}`, 0, 0);
    ctx.restore();
    drawIosBrandNotification(ctx, w, h, true, notifProgress, blurredCanvas, notifLum);
    return;
  }

  // Amostra luminosidade da região do relógio para garantir leitura cristalina em qualquer wallpaper
  let avgLum = 180;
  try {
    const sample = ctx.getImageData(Math.floor(w * 0.2), Math.floor(h * 0.14), Math.floor(w * 0.6), Math.floor(h * 0.12)).data;
    let total = 0;
    const count = sample.length / 4;
    for (let i = 0; i < sample.length; i += 4) {
      total += 0.299 * sample[i] + 0.587 * sample[i + 1] + 0.114 * sample[i + 2];
    }
    avgLum = total / Math.max(1, count);
  } catch {
    avgLum = 180;
  }

  // Sutil véu superior para destacar a tipografia Liquid Glass branca estilo iPhone Duo
  const topScrim = ctx.createLinearGradient(0, 0, 0, h * 0.34);
  const scrimAlpha = avgLum > 175 ? 0.10 : 0.04;
  topScrim.addColorStop(0, `rgba(12, 18, 30, ${scrimAlpha})`);
  topScrim.addColorStop(0.65, `rgba(12, 18, 30, ${scrimAlpha * 0.45})`);
  topScrim.addColorStop(1, 'rgba(12, 18, 30, 0)');
  ctx.fillStyle = topScrim;
  ctx.fillRect(0, 0, w, h * 0.34);

  // 2. Barra de status iOS discreta (iPlease à esquerda, 4 barras de sinal + 5G + bateria à direita)
  ctx.save();
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
  ctx.shadowBlur = 4;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  ctx.font = `600 ${Math.round(w * 0.036)}px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText('iPlease', w * 0.105, h * 0.028);

  const batW = w * 0.058;
  const batH = w * 0.027;
  const batX = w * 0.855 - batW * 0.5;
  const batY = h * 0.028 - batH * 0.5;
  const fg5X = batX - w * 0.016;

  // Texto 5G
  ctx.font = `600 ${Math.round(w * 0.031)}px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif`;
  ctx.textAlign = 'right';
  ctx.fillText('5G', fg5X, h * 0.028);

  // 4 barras de sinal progressivas à esquerda do 5G
  const fg5W = ctx.measureText('5G').width;
  const sigRight = fg5X - fg5W - w * 0.014;
  const sigBarW = Math.max(2.5, w * 0.0055);
  const sigGap = Math.max(2, w * 0.0042);
  const sigHeights = [0.42, 0.62, 0.82, 1.0];
  const sigMaxH = w * 0.024;
  for (let i = 0; i < 4; i++) {
    const bhBar = sigMaxH * sigHeights[i];
    const bxBar = sigRight - (4 - i) * sigBarW - (3 - i) * sigGap;
    const byBar = h * 0.028 + sigMaxH * 0.5 - bhBar;
    ctx.beginPath();
    ctx.roundRect(bxBar, byBar, sigBarW, bhBar, sigBarW * 0.45);
    ctx.fill();
  }

  // Ícone de bateria arredondado
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.56)';
  ctx.lineWidth = Math.max(1.5, w * 0.0024);
  ctx.beginPath();
  ctx.roundRect(batX, batY, batW, batH, batH * 0.30);
  ctx.stroke();

  const innerPad = Math.max(2, w * 0.0038);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.beginPath();
  ctx.roundRect(batX + innerPad, batY + innerPad, batW - innerPad * 2, batH - innerPad * 2, batH * 0.18);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(batX + batW + w * 0.0045, h * 0.028, batH * 0.16, -Math.PI / 2, Math.PI / 2);
  ctx.fill();
  ctx.restore();

  const rawDate = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })
    .format(date)
    .replace(/\./g, '');
  const formattedDate = rawDate.charAt(0).toUpperCase() + rawDate.slice(1);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.26)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.font = `600 ${Math.round(w * 0.054)}px -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif`;
  ctx.fillText(formattedDate, w * 0.5, h * 0.122);
  ctx.restore();

  // Micro-sombra uniforme ultra-sutil nos 4 cantos/bordas (sem moldura preta pesada, tela ponta a ponta)
  const edgeAlpha = 'rgba(0, 0, 0, 0.065)';
  const edgeW = w * 0.024;
  const edgeH = h * 0.018;

  const edgeGradL = ctx.createLinearGradient(0, 0, edgeW, 0);
  edgeGradL.addColorStop(0, edgeAlpha);
  edgeGradL.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = edgeGradL;
  ctx.fillRect(0, 0, edgeW, h);

  const edgeGradR = ctx.createLinearGradient(w, 0, w - edgeW, 0);
  edgeGradR.addColorStop(0, edgeAlpha);
  edgeGradR.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = edgeGradR;
  ctx.fillRect(w - edgeW, 0, edgeW, h);

  const edgeGradT = ctx.createLinearGradient(0, 0, 0, edgeH);
  edgeGradT.addColorStop(0, edgeAlpha);
  edgeGradT.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = edgeGradT;
  ctx.fillRect(0, 0, w, edgeH);

  const edgeGradB = ctx.createLinearGradient(0, h, 0, h - edgeH);
  edgeGradB.addColorStop(0, edgeAlpha);
  edgeGradB.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = edgeGradB;
  ctx.fillRect(0, h - edgeH, w, edgeH);

  // 3. Relógio iOS natural em proporção real 1:1 com profundidade de camada (calibrado para 19.5:9!)
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  ctx.save();
  ctx.translate(w * 0.5, h * 0.212);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `600 ${Math.round(w * 0.282)}px -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Rounded", "Inter", sans-serif`;
  // Sombra ambiental ampla para separar o relógio do fundo em 3D
  ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.fillText(`${hh}:${mm}`, 0, 0);
  // Realce especular fino no topo dos dígitos (efeito Liquid Glass iOS)
  ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 2;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.98)';
  ctx.fillText(`${hh}:${mm}`, 0, 0);
  ctx.restore();

  // 4. Botões circulares perfeitos (1:1) em Liquid Glass real com ícones SF Symbols precisos
  ctx.save();
  const btnY = h * 0.902;
  const btnR = w * 0.068;
  const leftX = w * 0.178;
  const rightX = w * 0.822;
  const isLightBottom = bottomLum > 150;
  const iconFill = isLightBottom ? '#1D1D1F' : '#FFFFFF';
  const lensHoleFill = isLightBottom ? 'rgba(245, 246, 250, 0.88)' : 'rgba(20, 24, 34, 0.72)';

  for (const bx of [leftX, rightX]) {
    ctx.save();
    ctx.shadowColor = isLightBottom ? 'rgba(15, 23, 42, 0.14)' : 'rgba(0, 0, 0, 0.34)';
    ctx.shadowBlur = Math.round(btnR * 0.45);
    ctx.shadowOffsetY = Math.round(btnR * 0.16);
    ctx.fillStyle = isLightBottom ? 'rgba(255, 255, 255, 0.18)' : 'rgba(20, 24, 34, 0.28)';
    ctx.beginPath();
    ctx.arc(bx, btnY, btnR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.arc(bx, btnY, btnR, 0, Math.PI * 2);
    ctx.clip();
    if (blurredCanvas) {
      const zoom = 1.08;
      ctx.drawImage(blurredCanvas, bx - bx * zoom, btnY - btnY * zoom, w * zoom, h * zoom);
    }
    ctx.fillStyle = isLightBottom ? 'rgba(255, 255, 255, 0.42)' : 'rgba(24, 28, 38, 0.38)';
    ctx.fillRect(bx - btnR, btnY - btnR, btnR * 2, btnR * 2);
    ctx.restore();

    const btnBorder = ctx.createLinearGradient(0, btnY - btnR, 0, btnY + btnR);
    btnBorder.addColorStop(0, isLightBottom ? 'rgba(255, 255, 255, 0.88)' : 'rgba(255, 255, 255, 0.56)');
    btnBorder.addColorStop(0.5, isLightBottom ? 'rgba(255, 255, 255, 0.26)' : 'rgba(255, 255, 255, 0.14)');
    btnBorder.addColorStop(1, isLightBottom ? 'rgba(255, 255, 255, 0.52)' : 'rgba(255, 255, 255, 0.32)');
    ctx.strokeStyle = btnBorder;
    ctx.lineWidth = Math.max(1.8, w * 0.0028);
    ctx.beginPath();
    ctx.arc(bx, btnY, btnR, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Ícone SF Symbol Lanterna (esquerda): cabeça trapezoidal + pescoço + cabo cilíndrico + botão central
  ctx.save();
  ctx.fillStyle = iconFill;
  const flTopW = btnR * 0.48;
  const flNeckW = btnR * 0.28;
  const flTopY = btnY - btnR * 0.42;
  const flHeadBotY = btnY - btnR * 0.10;
  const flStemBotY = btnY + btnR * 0.44;
  // Topo fino da lente
  ctx.beginPath();
  ctx.roundRect(leftX - flTopW * 0.5, flTopY - btnR * 0.11, flTopW, btnR * 0.075, btnR * 0.035);
  ctx.fill();
  // Corpo trapezoidal da lanterna
  ctx.beginPath();
  ctx.moveTo(leftX - flTopW * 0.5, flTopY);
  ctx.lineTo(leftX + flTopW * 0.5, flTopY);
  ctx.lineTo(leftX + flNeckW * 0.5, flHeadBotY);
  ctx.lineTo(leftX + flNeckW * 0.5, flStemBotY - btnR * 0.06);
  ctx.quadraticCurveTo(leftX + flNeckW * 0.5, flStemBotY, leftX + flNeckW * 0.2, flStemBotY);
  ctx.lineTo(leftX - flNeckW * 0.2, flStemBotY);
  ctx.quadraticCurveTo(leftX - flNeckW * 0.5, flStemBotY, leftX - flNeckW * 0.5, flStemBotY - btnR * 0.06);
  ctx.lineTo(leftX - flNeckW * 0.5, flHeadBotY);
  ctx.closePath();
  ctx.fill();
  // Interruptor central vazado
  ctx.fillStyle = lensHoleFill;
  ctx.beginPath();
  ctx.roundRect(leftX - flNeckW * 0.18, btnY + btnR * 0.03, flNeckW * 0.36, btnR * 0.18, flNeckW * 0.18);
  ctx.fill();
  ctx.restore();

  // Ícone SF Symbol Câmera (direita): corpo arredondado + visor trapezoidal + anel duplo + ponto de flash
  ctx.save();
  ctx.fillStyle = iconFill;
  const camW = btnR * 0.94;
  const camH = btnR * 0.68;
  const camCenterY = btnY + btnR * 0.05;
  ctx.beginPath();
  ctx.roundRect(rightX - camW * 0.5, camCenterY - camH * 0.5, camW, camH, camH * 0.22);
  ctx.fill();
  // Visor superior trapezoidal
  ctx.beginPath();
  ctx.moveTo(rightX - camW * 0.22, camCenterY - camH * 0.48);
  ctx.lineTo(rightX - camW * 0.14, camCenterY - camH * 0.68);
  ctx.lineTo(rightX + camW * 0.14, camCenterY - camH * 0.68);
  ctx.lineTo(rightX + camW * 0.22, camCenterY - camH * 0.48);
  ctx.closePath();
  ctx.fill();
  // Recorte circular da lente + anel interno
  ctx.fillStyle = lensHoleFill;
  ctx.beginPath();
  ctx.arc(rightX, camCenterY + camH * 0.02, camH * 0.29, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = iconFill;
  ctx.beginPath();
  ctx.arc(rightX, camCenterY + camH * 0.02, camH * 0.175, 0, Math.PI * 2);
  ctx.fill();
  // Ponto do flash no canto superior direito
  ctx.fillStyle = lensHoleFill;
  ctx.beginPath();
  ctx.arc(rightX + camW * 0.33, camCenterY - camH * 0.26, camH * 0.055, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 5. Barra Home branca luminosa inferior (proporção exata 19.5:9)
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.20)';
  ctx.shadowBlur = 8;
  ctx.beginPath();
  ctx.roundRect(w * 0.3225, h * 0.974, w * 0.355, w * 0.013, w * 0.0065);
  ctx.fill();
  ctx.restore();

  drawIosBrandNotification(ctx, w, h, false, notifProgress, blurredCanvas, notifLum);
}

/**
 * Cabo USB-C trançado original Apple enrolado estaticamente no nicho oval interno da base.
 */
function AppleCoiledCable({ opacityRef }: { opacityRef: React.MutableRefObject<number> }) {
  const { coilGeos, weaveMap } = useMemo(() => {
    const size = 128;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (ctx) {
      ctx.fillStyle = '#F0F1F4';
      ctx.fillRect(0, 0, size, size);
      ctx.strokeStyle = 'rgba(135, 142, 155, 0.28)';
      ctx.lineWidth = 3;
      for (let i = -size; i < size * 2; i += 10) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i + size, size);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(i + size, 0);
        ctx.lineTo(i, size);
        ctx.stroke();
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(36, 3);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;

    const makeStadiumLoop = (halfStraight: number, radius: number, yOffset: number) => {
      const pts: THREE.Vector3[] = [];
      const steps = 64;
      for (let i = 0; i < steps; i++) {
        const t = (i / steps) * Math.PI * 2;
        const cos = Math.cos(t);
        const sin = Math.sin(t);
        const x = Math.sign(cos) * halfStraight + cos * radius;
        const z = sin * radius;
        pts.push(new THREE.Vector3(x, yOffset, z));
      }
      const curve = new THREE.CatmullRomCurve3(pts, true, 'centripetal');
      return new THREE.TubeGeometry(curve, 96, 0.02, 12, true);
    };

    const geos = [
      makeStadiumLoop(0.34, 0.32, 0.0),
      makeStadiumLoop(0.34, 0.265, 0.002),
      makeStadiumLoop(0.34, 0.21, 0.004),
    ];

    return { coilGeos: geos, weaveMap: tex };
  }, []);

  useEffect(() => {
    return () => {
      weaveMap.dispose();
      coilGeos.forEach((g) => g.dispose());
    };
  }, [weaveMap, coilGeos]);

  const cableGroupRef = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!cableGroupRef.current) return;
    cableGroupRef.current.visible = opacityRef.current > 0.02;
  });

  return (
    <group ref={cableGroupRef} position={[0, -0.09, 0]}>
      {coilGeos.map((geo, idx) => (
        <mesh key={idx} geometry={geo}>
          <meshStandardMaterial
            map={weaveMap}
            color="#F2F3F6"
            roughness={0.86}
            metalness={0.02}
            envMapIntensity={0.35}
          />
        </mesh>
      ))}

      <mesh position={[-0.20, 0.004, 0.265]}>
        <boxGeometry args={[0.145, 0.048, 0.165]} />
        <meshStandardMaterial color="#FAFBFD" roughness={0.92} metalness={0.0} envMapIntensity={0.2} />
      </mesh>
      <mesh position={[0.20, 0.004, -0.265]}>
        <boxGeometry args={[0.145, 0.048, 0.165]} />
        <meshStandardMaterial color="#FAFBFD" roughness={0.92} metalness={0.0} envMapIntensity={0.2} />
      </mesh>

      <group position={[-0.135, 0.008, -0.265]}>
        <mesh>
          <boxGeometry args={[0.13, 0.04, 0.062]} />
          <meshStandardMaterial color="#F6F7F9" roughness={0.42} metalness={0.04} envMapIntensity={0.45} />
        </mesh>
        <mesh position={[-0.088, 0, 0]}>
          <boxGeometry args={[0.05, 0.024, 0.046]} />
          <meshStandardMaterial color="#C8CDD6" roughness={0.28} metalness={0.88} envMapIntensity={0.85} />
        </mesh>
      </group>

      <group position={[0.135, 0.008, 0.265]}>
        <mesh>
          <boxGeometry args={[0.13, 0.04, 0.062]} />
          <meshStandardMaterial color="#F6F7F9" roughness={0.42} metalness={0.04} envMapIntensity={0.45} />
        </mesh>
        <mesh position={[0.088, 0, 0]}>
          <boxGeometry args={[0.05, 0.024, 0.046]} />
          <meshStandardMaterial color="#C8CDD6" roughness={0.28} metalness={0.88} envMapIntensity={0.85} />
        </mesh>
      </group>
    </group>
  );
}

/**
 * Caixa Real Apple com acabamento em papel rígido fosco natural + arte HD 18 Pro Max na tampa.
 */
function RealAppleBox({
  lidDecalPath,
  lidGroupRef,
  baseGroupRef,
  lidOpacityRef,
  baseOpacityRef,
}: {
  lidDecalPath: string;
  lidGroupRef: React.RefObject<THREE.Group>;
  baseGroupRef: React.RefObject<THREE.Group>;
  lidOpacityRef: React.MutableRefObject<number>;
  baseOpacityRef: React.MutableRefObject<number>;
}) {
  const decalMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const lidMatsRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const baseMatsRef = useRef<THREE.MeshStandardMaterial[]>([]);

  // Decalque permanece sólido sem tocar no material 60x por segundo
  const { scene } = useGLTF(BOX_MODEL_PATH, true);
  const shellTex = useTexture(BOX_SHELL_ATLAS_PATH);
  const lidDecalTex = useTexture(lidDecalPath);

  const { gl } = useThree();
  const maxAniso = Math.min(16, gl.capabilities.getMaxAnisotropy());

  useEffect(() => {
    shellTex.flipY = false;
    shellTex.colorSpace = THREE.SRGBColorSpace;
    shellTex.generateMipmaps = true;
    shellTex.minFilter = THREE.LinearMipmapLinearFilter;
    shellTex.magFilter = THREE.LinearFilter;
    shellTex.anisotropy = maxAniso;
    shellTex.needsUpdate = true;
  }, [shellTex, maxAniso]);

  useEffect(() => {
    lidDecalTex.flipY = true;
    lidDecalTex.colorSpace = THREE.SRGBColorSpace;
    lidDecalTex.generateMipmaps = true;
    lidDecalTex.minFilter = THREE.LinearMipmapLinearFilter;
    lidDecalTex.magFilter = THREE.LinearFilter;
    lidDecalTex.anisotropy = maxAniso;
    lidDecalTex.needsUpdate = true;
  }, [lidDecalTex, maxAniso]);

  const { lidScene, baseScene, normScale, centerOffset, lidTopY, decalW, decalH } = useMemo(() => {
    const lidClone = scene.clone(true);
    const baseClone = scene.clone(true);

    const isTopNode = (obj: THREE.Object3D): boolean => {
      let cur: THREE.Object3D | null = obj;
      while (cur) {
        if (cur.name.includes('Top_Box') || cur.name === 'Object_48') return true;
        cur = cur.parent;
      }
      return false;
    };

    const isBottomNode = (obj: THREE.Object3D): boolean => {
      let cur: THREE.Object3D | null = obj;
      while (cur) {
        if (cur.name.includes('Bottom_Box') || cur.name === 'Object_46') return true;
        cur = cur.parent;
      }
      return false;
    };

    lidClone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) obj.visible = isTopNode(obj);
    });

    baseClone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) obj.visible = isBottomNode(obj);
    });

    lidClone.updateMatrixWorld(true);
    baseClone.updateMatrixWorld(true);

    const fullBounds = new THREE.Box3();
    const lidOnlyBounds = new THREE.Box3();
    const expandVisible = (root: THREE.Object3D, target: THREE.Box3) => {
      root.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh && obj.visible) {
          target.expandByObject(obj);
        }
      });
    };
    expandVisible(lidClone, fullBounds);
    expandVisible(baseClone, fullBounds);
    expandVisible(lidClone, lidOnlyBounds);

    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    fullBounds.getSize(size);
    fullBounds.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const targetLength = 2.22;
    const scale = targetLength / maxDim;

    const topY = (lidOnlyBounds.max.y - center.y) * scale * BOX_SLIM_Y + 0.0022;
    const lidWidthScaled = (lidOnlyBounds.max.x - lidOnlyBounds.min.x) * scale;
    const lidLenScaled = (lidOnlyBounds.max.z - lidOnlyBounds.min.z) * scale;

    // Micro-textura procedural de papel rígido fosco Apple (dá relevo tátil e vida real à caixa)
    const paperCanvas = document.createElement('canvas');
    paperCanvas.width = 256;
    paperCanvas.height = 256;
    const pctx = paperCanvas.getContext('2d', { willReadFrequently: true });
    if (pctx) {
      const imgData = pctx.createImageData(256, 256);
      let seed = 1337;
      for (let i = 0; i < imgData.data.length; i += 4) {
        seed = (seed * 16807) % 2147483647;
        const v = 120 + (seed % 18);
        imgData.data[i] = v;
        imgData.data[i + 1] = v;
        imgData.data[i + 2] = v;
        imgData.data[i + 3] = 255;
      }
      pctx.putImageData(imgData, 0, 0);
    }
    const paperBump = new THREE.CanvasTexture(paperCanvas);
    paperBump.wrapS = THREE.RepeatWrapping;
    paperBump.wrapT = THREE.RepeatWrapping;
    paperBump.repeat.set(8, 8);
    paperBump.needsUpdate = true;

    const applyBoxMaterial = (root: THREE.Object3D, isBase: boolean) => {
      root.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh && obj.visible) {
          const mesh = obj as THREE.Mesh;
          mesh.frustumCulled = false;
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          const clonedMats = mats.map((mat) => {
            const c = mat.clone() as THREE.MeshStandardMaterial;
            c.map = shellTex;
            c.bumpMap = paperBump;
            c.bumpScale = 0.014;
            c.color = new THREE.Color(isBase ? '#DCE0EA' : '#EEF1F6');
            c.roughness = 0.91;
            c.metalness = 0.0;
            c.envMapIntensity = isBase ? 0.07 : 0.09;
            c.needsUpdate = true;
            if (isBase) baseMatsRef.current.push(c);
            else lidMatsRef.current.push(c);
            return c;
          });
          mesh.material = Array.isArray(mesh.material) ? clonedMats : clonedMats[0];
        }
      });
    };

    lidMatsRef.current = [];
    baseMatsRef.current = [];
    applyBoxMaterial(lidClone, false);
    applyBoxMaterial(baseClone, true);

    return {
      lidScene: lidClone,
      baseScene: baseClone,
      normScale: scale,
      centerOffset: [
        -center.x * scale,
        -center.y * scale * BOX_SLIM_Y,
        -center.z * scale,
      ] as [number, number, number],
      lidTopY: topY,
      decalW: lidWidthScaled * 0.87,
      decalH: lidLenScaled * 0.91,
    };
  }, [scene, shellTex]);

  return (
    <>
      <group ref={lidGroupRef}>
        <group rotation={[0, Math.PI / 2, 0]}>
          <group position={centerOffset} scale={[normScale, normScale * BOX_SLIM_Y, normScale]}>
            <primitive object={lidScene} />
          </group>
        </group>

        <mesh position={[0, lidTopY, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]}>
          <planeGeometry args={[decalW, decalH]} />
          <meshStandardMaterial
            ref={decalMatRef}
            map={lidDecalTex}
            color="#E2E6EE"
            transparent
            alphaTest={0.02}
            roughness={0.56}
            metalness={0.0}
            envMapIntensity={0.05}
            polygonOffset
            polygonOffsetFactor={-1}
            onBeforeCompile={(shader) => {
              shader.fragmentShader = shader.fragmentShader.replace(
                '#include <map_fragment>',
                `#ifdef USE_MAP
                  // LOD bias -0.75: mantém trilinear + aniso 16x (zero serrilhado) puxando Mip 0 nítido em 100% de zoom!
                  vec4 sampledDiffuseColor = texture2D( map, vMapUv, -0.75 );
                  diffuseColor *= sampledDiffuseColor;
                  // Calibração de impressão Apple Spot-UV: elimina aspecto ofuscado/lavado sob luz de estúdio
                  float lumaLid = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
                  vec3 vividLid = mix(vec3(lumaLid), diffuseColor.rgb, 1.22);
                  diffuseColor.rgb = clamp(pow(max(vividLid, vec3(0.0)), vec3(1.16)) * 1.02, 0.0, 1.0);
                #endif`
              );
            }}
          />
        </mesh>
      </group>

      <group ref={baseGroupRef}>
        <group scale={[0.962, 1.0, 0.962]}>
          <group rotation={[0, Math.PI / 2, 0]}>
            <group position={centerOffset} scale={[normScale, normScale * BOX_SLIM_Y, normScale]}>
              <primitive object={baseScene} />
            </group>
          </group>
          <AppleCoiledCable opacityRef={baseOpacityRef} />
        </group>
      </group>
    </>
  );
}

interface LiveScreenHandle {
  canvas: HTMLCanvasElement;
  origImage: CanvasImageSource | null;
  blurredCanvas: HTMLCanvasElement | null;
  notifLum: number;
  bottomLum: number;
  texture: THREE.CanvasTexture;
}


function PhoneModel({
  modelPath,
  isLightGlass = false,
  frameFinish = 'matte-aluminum',
  customWallpaperPath,
  liveClockScreen = true,
  wakeProgressRef,
  peelProgressRef,
  isActive = true,
  reducedMotion = false,
}: {
  modelPath: string;
  isLightGlass?: boolean;
  frameFinish?: 'matte-aluminum' | 'polished-titanium';
  customWallpaperPath?: string;
  liveClockScreen?: boolean;
  wakeProgressRef: React.MutableRefObject<number>;
  peelProgressRef?: React.MutableRefObject<number>;
  isActive?: boolean;
  reducedMotion?: boolean;
}) {
  const { scene } = useGLTF(modelPath, true);
  const wakeUniformRef = useRef<{ value: number }>({ value: wakeProgressRef.current });
  const notifElapsedRef = useRef(reducedMotion ? 1 : 0);
  const lastPaintedNotifRef = useRef(reducedMotion ? 1 : 0);
  const lastPaintClockMsRef = useRef(0);

  const normalized = useMemo(() => {
    const clone = cloneSkinned(scene);

    const rawBox = new THREE.Box3().setFromObject(clone);
    const rawSize = new THREE.Vector3();
    rawBox.getSize(rawSize);

    const needsStandUp = rawSize.z > rawSize.y * 1.3;
    const wrapper = new THREE.Group();
    if (needsStandUp) {
      clone.rotation.x = Math.PI / 2;
    }
    wrapper.add(clone);
    wrapper.updateMatrixWorld(true);

    const box = new THREE.Box3().setFromObject(wrapper);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const targetHeight = 2.08;
    const scaleFactor = targetHeight / maxDim;

    // Micro-granulação procedural jateada (bead-blasted CNC aluminum + Ceramic Shield fosco real Apple!)
    const grainCanvas = document.createElement('canvas');
    grainCanvas.width = 256;
    grainCanvas.height = 256;
    const gCtx = grainCanvas.getContext('2d');
    if (gCtx) {
      const gImg = gCtx.createImageData(256, 256);
      let gSeed = 48271;
      for (let i = 0; i < gImg.data.length; i += 4) {
        gSeed = (gSeed * 16807) % 2147483647;
        const v = 114 + (gSeed % 28);
        gImg.data[i] = v;
        gImg.data[i + 1] = v;
        gImg.data[i + 2] = v;
        gImg.data[i + 3] = 255;
      }
      gCtx.putImageData(gImg, 0, 0);
    }
    const microGrainBump = new THREE.CanvasTexture(grainCanvas);
    microGrainBump.wrapS = THREE.RepeatWrapping;
    microGrainBump.wrapT = THREE.RepeatWrapping;
    microGrainBump.repeat.set(22, 22);
    microGrainBump.needsUpdate = true;

    const liveScreens: LiveScreenHandle[] = [];
    const screenBox = new THREE.Box3();
    const tmpMeshBox = new THREE.Box3();

    clone.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.frustumCulled = false;

        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        const fixedMats = mats.map((mat) => {
          if (!mat) return mat;
          const srcMat = mat as THREE.MeshStandardMaterial & Partial<THREE.MeshPhysicalMaterial>;

          // Promove qualquer material padrão do GLB para MeshPhysicalMaterial real (Clearcoat + IOR + Specular físico!)
          const std = new THREE.MeshPhysicalMaterial({
            name: srcMat.name,
            color: srcMat.color ? srcMat.color.clone() : new THREE.Color('#FFFFFF'),
            map: srcMat.map || null,
            normalMap: srcMat.normalMap || null,
            normalScale: srcMat.normalScale ? srcMat.normalScale.clone() : new THREE.Vector2(1, 1),
            roughnessMap: srcMat.roughnessMap || null,
            metalnessMap: srcMat.metalnessMap || null,
            aoMap: srcMat.aoMap || null,
            aoMapIntensity: srcMat.aoMapIntensity ?? 1,
            emissive: srcMat.emissive ? srcMat.emissive.clone() : new THREE.Color('#000000'),
            emissiveMap: srcMat.emissiveMap || null,
            emissiveIntensity: srcMat.emissiveIntensity ?? 1,
            roughness: typeof srcMat.roughness === 'number' ? srcMat.roughness : 0.35,
            metalness: typeof srcMat.metalness === 'number' ? srcMat.metalness : 0.0,
            transparent: Boolean(srcMat.transparent),
            opacity: typeof srcMat.opacity === 'number' ? srcMat.opacity : 1,
            alphaTest: srcMat.alphaTest ?? 0,
            side: srcMat.side ?? THREE.FrontSide,
            depthWrite: srcMat.depthWrite ?? true,
          });

          const matName = (std.name || '').toLowerCase();
          const meshName = (mesh.name || '').toLowerCase();

          // Detecta material de tela pelo nome (inclui COLOUR_Blue_Screen, OLED, Screen) ou textura vertical
          const origEmissiveMap = std.emissiveMap as THREE.Texture | null;
          const origDiffuseMap = std.map as THREE.Texture | null;
          const sourceTex = origEmissiveMap || origDiffuseMap;
          const img = sourceTex?.image as { width?: number; height?: number } | undefined;
          const isPortraitWallpaper = Boolean(img?.width && img?.height && img.height > img.width * 1.45);
          const isScreen =
            matName.includes('screen') ||
            matName.includes('display') ||
            matName.includes('wallpaper') ||
            matName.includes('oled') ||
            matName.includes('lcd') ||
            meshName.includes('screen') ||
            meshName.includes('display') ||
            (isPortraitWallpaper && !matName.includes('back') && !matName.includes('body'));
          if (isScreen) {
            tmpMeshBox.setFromObject(mesh);
            if (!tmpMeshBox.isEmpty()) screenBox.union(tmpMeshBox);
          }

          const hasTransmission =
            'transmission' in srcMat && typeof srcMat.transmission === 'number' && srcMat.transmission > 0;
          const isSapphireCoverGlass =
            hasTransmission ||
            matName === 'base_glass' ||
            matName.includes('lens_outer') ||
            matName.includes('cam_glass') ||
            matName.includes('camera_glass') ||
            matName.includes('flash_glass') ||
            matName.includes('sapphire');
          const isInnerCameraLens =
            !isSapphireCoverGlass &&
            (matName.includes('cam_lens') || matName.includes('lens'));
          const isGlossyCameraHousing =
            matName.includes('glass_black') ||
            matName.includes('cam_edge_black') ||
            matName.includes('sensor') ||
            matName === 'base_black' ||
            matName.startsWith('base_grey');
          const isMachinedRing =
            matName.includes('side_panel_gloss') ||
            matName.includes('chrome') ||
            matName.includes('copper') ||
            matName.includes('button_detail') ||
            matName.includes('ring');
          const isAnodizedUnibody =
            matName.includes('aniso') ||
            matName.includes('side_panel');
          const isAppleLogo =
            matName.includes('logo') ||
            matName.includes('apple') ||
            meshName.includes('logo');
          const isMatteTrim =
            matName.includes('antenna') ||
            matName.includes('rubber') ||
            matName.includes('plastic') ||
            matName.includes('speaker') ||
            matName.includes('port') ||
            matName.includes('mic');
          const isBackGlass =
            matName.includes('back') ||
            matName.includes('rear') ||
            matName.includes('frosted') ||
            matName.includes('matte') ||
            meshName.includes('back_glass');
          const isMetalFrame =
            !isBackGlass &&
            !isMatteTrim &&
            !isAppleLogo &&
            !isMachinedRing &&
            !isGlossyCameraHousing &&
            (std.metalness >= 0.55 ||
              matName.includes('metal') ||
              matName.includes('frame') ||
              matName.includes('side_panel') ||
              matName.includes('titanium') ||
              matName.includes('aluminum') ||
              matName.includes('aluminium') ||
              matName.includes('steel') ||
              matName.includes('screw') ||
              matName.includes('button'));

          if (isSapphireCoverGlass) {
            // Cristal de Safira externo sobre as câmeras: vidro óptico limpo e contínuo (zero ruído ou serrilhado!)
            std.transmission = 0;
            std.transparent = true;
            std.opacity = 0.18;
            std.depthWrite = false;
            std.color = new THREE.Color('#0A101C');
            std.roughness = 0.045;
            std.metalness = 0.04;
            std.ior = 1.77;
            std.reflectivity = 0.92;
            std.clearcoat = 1.0;
            std.clearcoatRoughness = 0.035;
            std.iridescence = 0;
            std.specularColor = new THREE.Color('#CBE0FF');
            std.specularIntensity = 0.95;
            std.envMapIntensity = 1.85;
          } else if (isInnerCameraLens) {
            // Elementos ópticos internos da lente Pro: revestimento antirreflexo azul-safira suave e limpo
            std.transparent = false;
            std.opacity = 1;
            std.color = new THREE.Color('#081022');
            std.roughness = 0.075;
            std.metalness = 0.22;
            std.ior = 1.82;
            std.reflectivity = 0.95;
            std.clearcoat = 0.9;
            std.clearcoatRoughness = 0.06;
            std.iridescence = 0.35;
            std.iridescenceIOR = 1.38;
            std.iridescenceThicknessRange = [260, 360];
            std.specularColor = new THREE.Color('#A8CEFF');
            std.specularIntensity = 0.9;
            std.envMapIntensity = 1.65;
          } else if (isGlossyCameraHousing) {
            // Dynamic Island + borda interna das câmeras + LiDAR: preto OLED profundo sem estourar branco de perfil
            const isCamEdge = matName.includes('cam_edge_black');
            std.color = new THREE.Color('#020306');
            std.roughness = isCamEdge ? 0.38 : 0.14;
            std.metalness = 0.02;
            std.ior = 1.52;
            std.reflectivity = isCamEdge ? 0.22 : 0.45;
            std.clearcoat = isCamEdge ? 0.10 : 0.55;
            std.clearcoatRoughness = isCamEdge ? 0.28 : 0.12;
            std.specularColor = new THREE.Color('#D8E6FA');
            std.specularIntensity = isCamEdge ? 0.30 : 0.65;
            std.envMapIntensity = isCamEdge ? 0.28 : 0.55;
          } else if (isMachinedRing) {
            // Aros chanfrados das câmeras: alumínio anodizado escuro acetinado (fiel ao realismo da câmera original!)
            std.metalness = clamp(Math.max(0.76, std.metalness), 0.76, 0.84);
            std.roughness = clamp(Math.max(0.36, std.roughness), 0.36, 0.48);
            std.clearcoat = 0;
            std.clearcoatRoughness = 1.0;
            std.bumpMap = null;
            std.bumpScale = 0;
            std.specularIntensity = 0.48;
            std.envMapIntensity = 0.64;
          } else if (isAnodizedUnibody && frameFinish === 'matte-aluminum') {
            // Alumínio Anodizado Jateado Fosco (fiel à textura rica e profunda da versão original!)
            std.transparent = false;
            std.opacity = 1;
            std.metalness = clamp(Math.max(0.74, std.metalness), 0.74, 0.82);
            std.roughness = clamp(Math.max(0.42, std.roughness), 0.42, 0.56);
            std.clearcoat = 0;
            std.clearcoatRoughness = 1.0;
            std.bumpMap = null;
            std.bumpScale = 0;
            std.specularIntensity = 0.44;
            std.envMapIntensity = 0.58;
            const hslUni = { h: 0, s: 0, l: 0 };
            std.color.getHSL(hslUni);
            if (hslUni.s > 0.04) {
              std.color.setHSL(hslUni.h, Math.min(1, hslUni.s * 1.10), Math.max(0.08, hslUni.l * 0.97));
            }
          } else if (isScreen && liveClockScreen && (sourceTex || customWallpaperPath)) {
            // Tela Super Retina XDR sob Ceramic Shield 2: proporção 1:1 (0.4600 retrato / 1.4222 Duo Fold) + Retina!
            const screenCanvas = document.createElement('canvas');
            const srcW = img?.width || 736;
            const srcH = img?.height || 1600;
            const isMobScreen = typeof window !== 'undefined' && window.innerWidth < 768;
            if (srcW > srcH * 1.2) {
              screenCanvas.width = isMobScreen ? 1024 : 1280;
              screenCanvas.height = isMobScreen ? 720 : 900;
            } else if (srcW >= srcH * 0.85) {
              screenCanvas.width = isMobScreen ? 768 : 1024;
              screenCanvas.height = isMobScreen ? 768 : 1024;
            } else {
              screenCanvas.width = isMobScreen ? 736 : 920;
              screenCanvas.height = isMobScreen ? 1600 : 2000;
            }
            const cachedCustomWall = customWallpaperPath ? loadWallpaperImage(customWallpaperPath) : null;
            const origImgSource: CanvasImageSource | null =
              cachedCustomWall || ((sourceTex?.image as CanvasImageSource | undefined) ?? null);
            const backdrop = prepareWallpaperBackdrop(
              origImgSource,
              screenCanvas.width,
              screenCanvas.height
            );
            paintLiveLockScreen(
              screenCanvas,
              origImgSource,
              new Date(),
              Boolean(cachedCustomWall),
              reducedMotion ? 1 : 0,
              backdrop.blurredCanvas,
              backdrop.notifLum,
              backdrop.bottomLum
            );

            const liveTex = new THREE.CanvasTexture(screenCanvas);
            liveTex.flipY = sourceTex ? sourceTex.flipY : false;
            if (sourceTex) {
              liveTex.offset.copy(sourceTex.offset);
              liveTex.repeat.copy(sourceTex.repeat);
              liveTex.rotation = sourceTex.rotation;
              liveTex.center.copy(sourceTex.center);
            }
            liveTex.colorSpace = THREE.SRGBColorSpace;
            liveTex.generateMipmaps = true;
            liveTex.minFilter = THREE.LinearMipmapLinearFilter;
            liveTex.magFilter = THREE.LinearFilter;
            liveTex.anisotropy = isMobScreen ? 8 : 16;
            liveTex.needsUpdate = true;

            // TODAS as telas (18 Pro Max, 17, 17 Air, Duo) usam OLED auto-emissivo puro sobre substrato preto antirreflexo:
            // elimina 100% o estourado branco ao girar o 17 Air e o aspecto leitoso no iPhone 17!
            std.map = null;
            std.color = new THREE.Color('#06070A');
            std.emissiveMap = liveTex;
            std.emissive = new THREE.Color('#FFFFFF');
            std.emissiveIntensity = 0.96;

            // Vidro Ceramic Shield 2 com revestimento antirreflexo real (reflexo sedoso zero serrilhado/quadriculado!)
            std.roughness = 0.14;
            std.metalness = 0.0;
            std.ior = 1.48;
            std.reflectivity = 0.32;
            std.clearcoat = 0.65;
            std.clearcoatRoughness = 0.14;
            std.specularIntensity = 0.34;
            std.envMapIntensity = 0.26;

            // Shader GPU: Despertar OLED iOS + Saturação/Contraste P3 vívido + Fresnel Glass Glint real!
            const wakeUni = wakeUniformRef.current;
            std.onBeforeCompile = (shader) => {
              shader.uniforms.uWakeProgress = wakeUni;
              shader.fragmentShader = shader.fragmentShader
                .replace(
                  '#include <common>',
                  `#include <common>
                  uniform float uWakeProgress;
                  vec3 enhanceOledP3(vec3 col) {
                    float luma = dot(col, vec3(0.299, 0.587, 0.114));
                    vec3 vivid = mix(vec3(luma), col, 1.24);
                    vec3 contrasted = pow(max(vivid, vec3(0.0)), vec3(1.06)) * 1.07;
                    return clamp(contrasted, 0.0, 1.35);
                  }
                  vec3 applyIosOledWake(vec3 col, float w) {
                    vec3 p3 = enhanceOledP3(col);
                    if (w >= 0.999) return p3;
                    // Despertar OLED iOS autêntico: rampa de brilho uniforme e sóbria em toda a tela (sem recorte quadrado)
                    float ease = smoothstep(0.0, 1.0, clamp(w, 0.0, 1.0));
                    float brightness = pow(ease, 1.45);
                    float luma = dot(p3, vec3(0.299, 0.587, 0.114));
                    vec3 naturalCol = mix(vec3(luma), p3, smoothstep(0.08, 0.85, ease));
                    return naturalCol * brightness;
                  }`
                )
                .replace(
                  '#include <map_fragment>',
                  `#include <map_fragment>
                  #ifdef USE_MAP
                    vec3 awakenedDiff = applyIosOledWake(diffuseColor.rgb, uWakeProgress);
                    diffuseColor.rgb = mix(vec3(0.008, 0.009, 0.013), awakenedDiff, smoothstep(0.0, 0.08, uWakeProgress));
                  #endif`
                )
                .replace(
                  '#include <emissivemap_fragment>',
                  `#ifdef USE_EMISSIVEMAP
                    // Paralaxe óptica ultra-sutil de vidro laminado (sem borda preta pesada!)
                    vec3 vDirOled = normalize(vViewPosition);
                    vec2 depthShift = clamp(vDirOled.xy, -0.35, 0.35) * 0.0035;
                    vec2 oledUv = clamp(vEmissiveMapUv - depthShift, vec2(0.001), vec2(0.999));
                    vec4 emissiveColor = texture2D( emissiveMap, oledUv, -0.6 );
                    // Tela OLED limpa ponta a ponta sem vinheta preta no shader
                    emissiveColor.rgb = applyIosOledWake(emissiveColor.rgb, uWakeProgress);
                    totalEmissiveRadiance *= emissiveColor.rgb;
                  #endif`
                )
                .replace(
                  '#include <dithering_fragment>',
                  `// Reflexo antirreflexo sutil do vidro Ceramic Shield 2 (natural sem estourar branco em ângulo!)
                  vec3 viewDirGlass = normalize(vViewPosition);
                  float fresnelGlass = pow(1.0 - clamp(abs(dot(normal, viewDirGlass)), 0.0, 1.0), 4.4);
                  float specSweep = smoothstep(0.68, 0.98, abs(dot(reflect(-viewDirGlass, normal), normalize(vec3(0.52, 0.66, 0.54)))));
                  gl_FragColor.rgb += vec3(0.94, 0.96, 1.0) * (fresnelGlass * 0.045 + specSweep * 0.055);
                  #include <dithering_fragment>`
                );
            };
            std.customProgramCacheKey = () => 'ios-oled-p3-ceramic-depth-v3';

            liveScreens.push({
              canvas: screenCanvas,
              origImage: origImgSource,
              blurredCanvas: backdrop.blurredCanvas,
              notifLum: backdrop.notifLum,
              bottomLum: backdrop.bottomLum,
              texture: liveTex,
            });
          } else if (isAppleLogo) {
            // Maçã traseira Apple: contraste polido sutil sobre a traseira fosca (fiel ao original!)
            std.clearcoat = 0.32;
            std.clearcoatRoughness = 0.14;
            std.metalness = Math.max(0.65, std.metalness);
            std.roughness = 0.20;
            std.envMapIntensity = 0.92;
          } else if (isMatteTrim) {
            // Bandas de antena, alto-falantes e acabamentos internos foscos
            std.clearcoat = 0;
            std.clearcoatRoughness = 1.0;
            std.metalness = 0.05;
            std.roughness = 0.78;
            std.specularIntensity = 0.18;
            std.envMapIntensity = 0.28;
          } else if (isMetalFrame) {
            if (frameFinish === 'polished-titanium') {
              // Laterais em Titânio Polido natural (iPhone 17 Air / iPhone Duo): gradiente metálico suave sem faixas artificiais
              std.metalness = Math.max(0.86, std.metalness);
              std.roughness = clamp(Math.max(0.18, std.roughness * 0.9), 0.18, 0.28);
              std.clearcoat = 0.15;
              std.clearcoatRoughness = 0.16;
              std.specularIntensity = 0.72;
              std.envMapIntensity = 0.95;
            } else {
              // Alumínio Anodizado Jateado Fosco (iPhone 18 Pro Max unibody / iPhone 17): acetinado suave, ZERO cromo espelhado!
              std.metalness = clamp(Math.max(0.74, std.metalness), 0.74, 0.82);
              std.roughness = clamp(Math.max(0.42, std.roughness), 0.42, 0.56);
              std.clearcoat = 0;
              std.clearcoatRoughness = 1.0;
              std.bumpMap = null;
              std.bumpScale = 0;
              std.specularIntensity = 0.44;
              std.envMapIntensity = 0.58;
            }
            // Mantém a tonalidade anodizada/titânio fiel sem lavar a cor
            const hsl = { h: 0, s: 0, l: 0 };
            std.color.getHSL(hsl);
            if (hsl.s > 0.04) {
              std.color.setHSL(hsl.h, Math.min(1, hsl.s * 1.10), Math.max(0.08, hsl.l * 0.97));
            }
          } else if (isLightGlass) {
            // Vidro traseiro fosco claro (iPhone 17 / 17 Air): acabamento Ceramic Shield jateado fosco, ZERO verniz brilhoso!
            std.clearcoat = 0;
            std.clearcoatRoughness = 1.0;
            std.metalness = Math.min(0.04, std.metalness);
            std.roughness = clamp(Math.max(0.64, std.roughness), 0.64, 0.80);
            std.ior = 1.48;
            std.reflectivity = 0.16;
            std.specularIntensity = 0.22;
            std.envMapIntensity = 0.34;
            if (std.color) std.color.multiplyScalar(0.92);
          } else {
            // Vidro traseiro fosco Ceramic Shield / corpo jateado (18 Pro Max / Duo): toque aveludado fosco Apple real!
            std.transparent = false;
            std.opacity = 1;
            std.depthWrite = true;
            std.clearcoat = 0;
            std.clearcoatRoughness = 1.0;
            std.bumpMap = null;
            std.bumpScale = 0;
            std.metalness = Math.min(0.05, std.metalness);
            std.roughness = clamp(Math.max(0.62, std.roughness), 0.62, 0.78);
            std.ior = 1.48;
            std.reflectivity = 0.16;
            std.specularIntensity = 0.24;
            std.envMapIntensity = 0.38;
            const hsl = { h: 0, s: 0, l: 0 };
            std.color.getHSL(hsl);
            if (hsl.s > 0.04) {
              std.color.setHSL(hsl.h, Math.min(1, hsl.s * 1.10), hsl.l);
            }
          }

          if (std.map) {
            std.map.anisotropy = 16;
            std.map.generateMipmaps = true;
            std.map.minFilter = THREE.LinearMipmapLinearFilter;
            std.map.magFilter = THREE.LinearFilter;
          }
          std.needsUpdate = true;
          return std;
        });

        mesh.material = Array.isArray(mesh.material) ? fixedMats : fixedMats[0];
      }
    });

    // Câmeras originais do modelo 18pmax preservadas (lentes obsidiana profundas e realistas sem sobreposição cinza)

    const phoneW = size.x * scaleFactor;
    const phoneH = size.y * scaleFactor;
    const hasScreenBox = !screenBox.isEmpty();
    // Película original Apple cobre 100% do vidro frontal até a borda do aro metálico (zero borda preta!)
    const screenBounds: ScreenBounds = {
      width: phoneW * 0.978,
      height: phoneH * 0.986,
      centerX: 0,
      centerY: 0,
      frontZ: hasScreenBox
        ? (screenBox.max.z - center.z) * scaleFactor
        : (box.max.z - center.z) * scaleFactor,
    };

    return {
      object: wrapper,
      scale: scaleFactor,
      liveScreens,
      screenBounds,
      offset: [-center.x * scaleFactor, -center.y * scaleFactor, -center.z * scaleFactor] as [
        number,
        number,
        number,
      ],
    };
  }, [scene, modelPath, isLightGlass, frameFinish, customWallpaperPath, liveClockScreen]);

  useFrame((_, delta) => {
    if (!isActive) return;
    const w = wakeProgressRef.current;
    wakeUniformRef.current.value = w;

    if (reducedMotion || normalized.liveScreens.length === 0) return;

    if (w >= 0.72 && lastPaintedNotifRef.current < 1) {
      notifElapsedRef.current = Math.min(0.72, notifElapsedRef.current + Math.min(delta, 0.05));
      const nextT = clamp01(notifElapsedRef.current / 0.72);
      const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (nowMs - lastPaintClockMsRef.current >= 28 || nextT >= 1) {
        const now = new Date();
        for (const s of normalized.liveScreens) {
          paintLiveLockScreen(
            s.canvas,
            s.origImage,
            now,
            Boolean(customWallpaperPath),
            nextT,
            s.blurredCanvas,
            s.notifLum,
            s.bottomLum
          );
          s.texture.needsUpdate = true;
        }
        lastPaintedNotifRef.current = nextT;
        lastPaintClockMsRef.current = nowMs;
      }
    } else if (w < 0.15 && lastPaintedNotifRef.current > 0) {
      notifElapsedRef.current = 0;
      lastPaintedNotifRef.current = 0;
      const now = new Date();
      for (const s of normalized.liveScreens) {
        paintLiveLockScreen(
          s.canvas,
          s.origImage,
          now,
          Boolean(customWallpaperPath),
          0,
          s.blurredCanvas,
          s.notifLum,
          s.bottomLum
        );
        s.texture.needsUpdate = true;
      }
    }
  });

  // Se o wallpaper oficial HD ainda estiver baixando no 1º frame, aplica instantaneamente assim que carregar
  useEffect(() => {
    if (!customWallpaperPath || normalized.liveScreens.length === 0) return;
    let cancelled = false;
    loadWallpaperImage(customWallpaperPath, (loadedImg) => {
      if (cancelled) return;
      const now = new Date();
      for (const s of normalized.liveScreens) {
        s.origImage = loadedImg;
        const backdrop = prepareWallpaperBackdrop(loadedImg, s.canvas.width, s.canvas.height);
        s.blurredCanvas = backdrop.blurredCanvas;
        s.notifLum = backdrop.notifLum;
        s.bottomLum = backdrop.bottomLum;
        paintLiveLockScreen(
          s.canvas,
          loadedImg,
          now,
          true,
          lastPaintedNotifRef.current,
          s.blurredCanvas,
          s.notifLum,
          s.bottomLum
        );
        s.texture.needsUpdate = true;
      }
    });
    return () => {
      cancelled = true;
    };
  }, [customWallpaperPath, normalized.liveScreens]);

  // Só redesenha e envia textura para a GPU quando o minuto realmente vira (zero overhead a cada 10s!)
  useEffect(() => {
    if (normalized.liveScreens.length === 0) return;
    let lastMinuteKey = `${new Date().getHours()}:${new Date().getMinutes()}`;

    const refreshClock = () => {
      const now = new Date();
      const key = `${now.getHours()}:${now.getMinutes()}`;
      if (key === lastMinuteKey) return;
      lastMinuteKey = key;
      for (const s of normalized.liveScreens) {
        paintLiveLockScreen(
          s.canvas,
          s.origImage,
          now,
          Boolean(customWallpaperPath),
          lastPaintedNotifRef.current,
          s.blurredCanvas,
          s.notifLum,
          s.bottomLum
        );
        s.texture.needsUpdate = true;
      }
    };

    const timer = window.setInterval(refreshClock, 5000);
    return () => {
      window.clearInterval(timer);
      for (const s of normalized.liveScreens) {
        s.texture.dispose();
      }
    };
  }, [normalized.liveScreens]);

  return (
    <group>
      <group position={normalized.offset} scale={normalized.scale}>
        <primitive object={normalized.object} />
      </group>
      {peelProgressRef && (
        <AppleScreenPeelFilm
          bounds={normalized.screenBounds}
          peelProgressRef={peelProgressRef}
          isActive={isActive}
        />
      )}
    </group>
  );
}


/**
 * Sombra analítica de estúdio Apple (shader GLSL Gaussiano linear + exponencial).
 * - Para a caixa: retângulo arredondado macio posicionado ABAIXO da quina inferior (zero corte na caixa!).
 * - Para os iPhones: elipse radial exponencial dupla (umbra + penumbra) que responde suavemente
 *   à elevação sem acompanhar/deformar a silhueta 3D ao girar 360°.
 */
function StudioFloorShadow({
  mode,
  opacityRef,
  spreadRef,
}: {
  mode: 'box' | 'phone';
  opacityRef: React.MutableRefObject<number>;
  spreadRef: React.MutableRefObject<number>;
}) {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uOpacity: { value: mode === 'box' ? 0.30 : 0.26 },
      uSpread: { value: 1.0 },
      uIsBox: { value: mode === 'box' ? 1.0 : 0.0 },
      uColor: { value: new THREE.Color('#0E1525') },
    }),
    [mode]
  );

  useFrame(() => {
    if (!matRef.current) return;
    matRef.current.uniforms.uOpacity.value = opacityRef.current;
    matRef.current.uniforms.uSpread.value = spreadRef.current;
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} renderOrder={-1}>
      <planeGeometry args={mode === 'box' ? [2.98, 1.74] : [2.25, 1.45]} />
      <shaderMaterial
        ref={matRef}
        transparent
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={`
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          varying vec2 vUv;
          uniform float uOpacity;
          uniform float uSpread;
          uniform float uIsBox;
          uniform vec3 uColor;

          float sdRoundBox(vec2 p, vec2 b, float r) {
            vec2 q = abs(p) - b + r;
            return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
          }

          void main() {
            vec2 p = (vUv - 0.5) * 2.0;
            float alpha = 0.0;

            if (uIsBox > 0.5) {
              // Sombra de estúdio difusa e sedosa sob a caixa (zero manchas escuras ou quinas duras!)
              vec2 pTight = p / max(0.88, uSpread);
              float dContact = sdRoundBox(pTight, vec2(0.73, 0.62), 0.10);
              float contact = exp(-max(0.0, dContact) * 11.5) * smoothstep(0.28, -0.04, dContact);

              vec2 pCast = (p - vec2(0.0, 0.035)) / max(0.88, uSpread);
              float dCast = sdRoundBox(pCast, vec2(0.72, 0.61), 0.13);
              float mid = exp(-max(0.0, dCast) * 5.8) * smoothstep(0.46, -0.05, dCast);
              float halo = exp(-max(0.0, dCast) * 3.0) * smoothstep(0.72, -0.06, dCast);

              float edgeFade = smoothstep(1.0, 0.70, max(abs(p.x), abs(p.y)));
              alpha = (contact * 0.48 + mid * 0.34 + halo * 0.18) * edgeFade;
            } else {
              // Sombra radial elíptica proporcional e limpa sob o iPhone (linear + exponencial)
              vec2 ep = vec2(p.x / (0.58 * uSpread), p.y / (0.44 * uSpread));
              float r = length(ep);
              float umbra = exp(-pow(r * 2.15, 2.15)) * 0.58;
              float penumbra = exp(-pow(r * 1.18, 1.80)) * 0.42;
              float edgeFade = smoothstep(1.0, 0.58, length(p));
              alpha = (umbra + penumbra) * edgeFade;
            }

            float maxAlpha = uIsBox > 0.5 ? 0.34 : 0.42;
            float finalAlpha = clamp(alpha * uOpacity, 0.0, maxAlpha);
            if (finalAlpha < 0.002) discard;
            gl_FragColor = vec4(uColor, finalAlpha);
          }
        `}
      />
    </mesh>
  );
}

interface StageRigProps {
  activeModel: ModelSpec;
  showBox: boolean;
  targetProgressRef: React.MutableRefObject<number>;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  dragYawRef: React.MutableRefObject<number>;
  isDraggingRef: React.MutableRefObject<boolean>;
  reducedMotion: boolean;
  onProgressTick: (p: number) => void;
  onFirstFrameReady: () => void;
  introActive: boolean;
}

function AssetsMountedPing({ onMounted }: { onMounted: () => void }) {
  useEffect(() => {
    onMounted();
  }, [onMounted]);
  return null;
}

function HeroStageRig({
  activeModel,
  showBox,
  targetProgressRef,
  pointerRef,
  dragYawRef,
  isDraggingRef,
  reducedMotion,
  onProgressTick,
  onFirstFrameReady,
  introActive,
}: StageRigProps) {
  const { camera, size } = useThree();
  const phoneRigRef = useRef<THREE.Group>(null);
  const lidGroupRef = useRef<THREE.Group>(null);
  const baseGroupRef = useRef<THREE.Group>(null);
  const boxShadowRef = useRef<THREE.Group>(null);
  const phoneShadowRef = useRef<THREE.Group>(null);
  const boxShadowOpacityRef = useRef(0.0);
  const boxShadowSpreadRef = useRef(1.0);
  const phoneShadowOpacityRef = useRef(0.0);
  const phoneShadowSpreadRef = useRef(1.0);
  const lidOpacityRef = useRef(1.0);
  const baseOpacityRef = useRef(1.0);

  // Animação elástica 3D ao trocar de modelo na roda (pulo suave + giro 130° + scale com overshoot!)
  const swapProgressRef = useRef(1.0);
  const lastModelIdRef = useRef<ModelId>(activeModel.id);
  const { gl: heroGl, scene: heroRootScene, camera: heroRootCam } = useThree();
  const firstFrameFiredRef = useRef(false);
  const assetsMountedRef = useRef(false);
  const shadersCompiledRef = useRef(false);
  const warmFramesRef = useRef(0);
  const handleAssetsMounted = useCallback(() => {
    assetsMountedRef.current = true;
    const compiler = (
      heroGl as unknown as {
        compileAsync?: (s: THREE.Object3D, c: THREE.Camera) => Promise<void>;
      }
    ).compileAsync;
    if (typeof compiler === 'function') {
      compiler
        .call(heroGl, heroRootScene, heroRootCam)
        .then(() => {
          shadersCompiledRef.current = true;
        })
        .catch(() => {
          shadersCompiledRef.current = true;
        });
    } else {
      shadersCompiledRef.current = true;
    }
  }, [heroGl, heroRootScene, heroRootCam]);
  const fogRef = useRef<THREE.Fog>(null);
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const fillLightRef = useRef<THREE.DirectionalLight>(null);
  const rimLightRef = useRef<THREE.DirectionalLight>(null);
  const lensGlintLightRef = useRef<THREE.PointLight>(null);
  // Motion cinemático de entrada 3D ao abrir o site (camera dolly-in + assentamento suave que se funde ao scroll!)
  const introSweepRef = useRef(0);
  // Progresso do despertar OLED iOS (0 = tela preta desligada na caixa, 1 = tela acesa plena)
  const wakeProgressRef = useRef(0);
  const peelProgressRef = useRef(showBox ? 0 : 1);

  // Física real de corpo rígido da caixa Apple: cai em pé, deita organicamente e dá uma leve quicadinha sutil
  // Cada carregamento gera condições iniciais ligeiramente diferentes (nunca cai exatamente igual duas vezes)
  const createBoxDropState = (skip: boolean, isInitialLoad = true) => {
    if (skip) {
      return {
        x: 0, y: 0, z: 0,
        vx: 0, vy: 0, vz: 0,
        pitch: 0, yaw: 0, roll: 0,
        vPitch: 0, vYaw: 0, vRoll: 0,
        restitution: 0.22,
        slapRestitution: 0.20,
        delayRemaining: 0,
        settled: true,
        elapsed: 0,
      };
    }
    const x = (Math.random() - 0.5) * 0.26;
    const z = (Math.random() - 0.5) * 0.10;
    const yaw = (Math.random() - 0.5) * 0.42;
    const roll = (Math.random() - 0.5) * 0.22;
    return {
      x,
      y: 1.65 + Math.random() * 0.28,
      z,
      vx: -x * (1.05 + Math.random() * 0.35),
      vy: -0.65 - Math.random() * 0.45,
      vz: -z * (1.05 + Math.random() * 0.35),
      pitch: 1.18 + Math.random() * 0.14, // Entra em pé (~68°-76°)
      yaw,
      roll,
      vPitch: -0.45 - Math.random() * 0.35,
      vYaw: -yaw * (1.35 + Math.random() * 0.45),
      vRoll: (Math.random() - 0.5) * 0.95,
      restitution: 0.22 + Math.random() * 0.06,
      slapRestitution: 0.21 + Math.random() * 0.06,
      delayRemaining: isInitialLoad ? 0.68 : 0.04, // Aguarda o título 'O seu novo iPhone está aqui.' concluir antes de soltar a caixa
      settled: false,
      elapsed: 0,
    };
  };

  const boxPhysRef = useRef(createBoxDropState(reducedMotion));

  useEffect(() => {
    if (lastModelIdRef.current !== activeModel.id) {
      lastModelIdRef.current = activeModel.id;
      swapProgressRef.current = 0;
      wakeProgressRef.current = 0;
      peelProgressRef.current = 0;
      if (showBox) {
        boxPhysRef.current = createBoxDropState(reducedMotion, false);
      }
    }
  }, [activeModel.id, showBox, reducedMotion]);

  const smoothPRef = useRef(0);
  const smoothPointerRef = useRef({ x: 0, y: 0 });
  const smoothDragYawRef = useRef(0);
  const floatTimeRef = useRef(0);
  const idleMotionWeightRef = useRef(1.0);

  const aspect = size.width / Math.max(1, size.height);
  const isPortrait = aspect < 0.85;
  const isCompactDesktop = !isPortrait && size.height < 760;

  useFrame((_, rawDelta) => {
    if (assetsMountedRef.current && shadersCompiledRef.current) {
      warmFramesRef.current += 1;
      if (!firstFrameFiredRef.current && warmFramesRef.current >= 6) {
        firstFrameFiredRef.current = true;
        onFirstFrameReady();
      }
    }
    const dt = Math.min(0.033, Math.max(0.001, rawDelta));

    // Avança o motion 3D de entrada assim que a cortina do preloader abre (~1.35s)
    if (introActive && introSweepRef.current < 1) {
      introSweepRef.current = Math.min(1, introSweepRef.current + dt * 0.78);
    }
    const introEase = reducedMotion ? 1 : smootherstep(0, 1, introSweepRef.current);
    const introInv = 1 - introEase;

    // Avança a física spring de troca de modelo (duração ~0.58s com leve overshoot elástico)
    swapProgressRef.current = Math.min(1, swapProgressRef.current + dt * 1.9);
    const sw = swapProgressRef.current;
    const swapSpring = sw >= 1 ? 1 : 1 - Math.exp(-6.2 * sw) * Math.cos(5.1 * sw);
    const swapScaleMult = lerp(0.68, 1.0, swapSpring);
    const swapYOffset = (1 - swapSpring) * -0.42;
    const swapYawOffset = (1 - swapSpring) * -Math.PI * 0.72;
    const targetP = targetProgressRef.current;

    const damp = reducedMotion ? 24 : 8.5;
    const factor = 1 - Math.exp(-damp * dt);
    const nextP =
      Math.abs(targetP - smoothPRef.current) < 0.00015
        ? targetP
        : smoothPRef.current + (targetP - smoothPRef.current) * factor;
    smoothPRef.current = nextP;

    onProgressTick(nextP);

    const pFactor = 1 - Math.exp(-5.5 * dt);
    smoothPointerRef.current.x += (pointerRef.current.x - smoothPointerRef.current.x) * pFactor;
    smoothPointerRef.current.y += (pointerRef.current.y - smoothPointerRef.current.y) * pFactor;

    const orbitFreeWeight = smoothstep(0.75, 0.85, nextP);
    if (orbitFreeWeight < 0.05) {
      dragYawRef.current = 0;
    }

    const dFactor = 1 - Math.exp(-9.0 * dt);
    smoothDragYawRef.current += (dragYawRef.current * orbitFreeWeight - smoothDragYawRef.current) * dFactor;

    if (!reducedMotion) {
      floatTimeRef.current += dt * 1.15;
    }
    const targetIdleWeight = isDraggingRef.current ? 0.0 : 1.0;
    idleMotionWeightRef.current += (targetIdleWeight - idleMotionWeightRef.current) * (1 - Math.exp(-4.5 * dt));

    const p = nextP;
    const hasBox = showBox;

    // Enquadramento Apple equilibrado na abertura (zero colisão no título) e grandioso no macro das câmeras
    const camZBase = isPortrait
      ? clamp(5.55 / Math.max(0.55, aspect * 1.25), 5.95, 6.85)
      : isCompactDesktop
        ? 6.15
        : 5.75;

    if (hasBox) {
      // Coreografia sincronizada (TAMPA + BASE):
      // 1) Tampa levanta só +0.44 para revelar o iPhone
      // 2) TAMPA E BASE deslizam JUNTAS para trás (z -> -1.45) e dissolvem em sincronia enquanto o iPhone sobe limpo!
      // Coreografia MotionSites Spatial Z-Depth (100% sólida, sem fantasma/raio-X):
      // - Tampa abre em colchão de ar (+0.66) revelando o iPhone
      // - Câmera faz push-in suave enquanto iPhone flutua à frente e TAMPA + BASE + CABO
      //   recuam juntos em profundidade Z (-5.6) com leve inclinação de estúdio, fundindo-se na névoa clara do ciclorama!
      // Física real de sucção a vácuo Apple em 3 fases (selo de ar viscoso + base sobe presa + ar entra e base pousa!):
      // 1) p 0.004 -> 0.065: Tampa puxa para cima e o VÁCUO arrasta a base junto (+0.058), com micro-inclinação assimétrica
      // 2) p 0.055 -> 0.115: O ar entra devagar pelo vão; a gravidade vence o vácuo e a base escorrega de volta à mesa
      // 3) p 0.098 -> 0.205: Selo rompe limpo e a tampa desliza suave para cima revelando o iPhone!
      const vacuumPullT = smootherstep(0.004, 0.064, p);
      const vacuumReleaseT = smootherstep(0.058, 0.116, p);
      const suctionHold = reducedMotion ? 0 : vacuumPullT * (1 - vacuumReleaseT);
      // Micro-assentamento amortecido quando a base volta a encostar na mesa
      const baseSettleDip =
        reducedMotion || p < 0.095 || p > 0.145
          ? 0
          : -Math.sin(clamp01((p - 0.095) / 0.05) * Math.PI) * 0.009;
      const baseSuctionPullY = suctionHold * 0.058 + baseSettleDip;

      // Inclinação assimétrica lenta de "um canto cede antes do outro" enquanto o ar luta para entrar
      const sealCreepEnv = reducedMotion ? 0 : Math.sin(clamp01((p - 0.004) / 0.112) * Math.PI);
      const lidStickRoll =
        sealCreepEnv * (0.026 * Math.sin(clamp01((p - 0.004) / 0.112) * Math.PI * 1.35));
      const lidStickPitch = sealCreepEnv * 0.015;
      const baseSuctionRoll = suctionHold * 0.014 - lidStickRoll * 0.18;
      const baseSuctionPitch = suctionHold * 0.010;

      // Subida viscosa inicial da tampa (devagar enquanto o vácuo segura) seguida de abertura limpa
      const viscousCreepLift = smootherstep(0.004, 0.108, p) * 0.105;
      const lidLiftT = smootherstep(0.096, 0.205, p);
      const boxSweepT = smootherstep(0.195, 0.41, p);
      const liftOutT = smootherstep(0.19, 0.32, p);
      const standUpT = smootherstep(0.26, 0.49, p);
      const boxExitT = boxSweepT;
      const orbitBackT = smootherstep(0.49, 0.74, p);
      const orbitFrontT = smootherstep(0.74, 0.92, p);
      const floatStrength = smoothstep(0.38, 0.52, p);

      const boxVisible = boxSweepT < 0.99;
      lidOpacityRef.current = boxVisible ? 1 : 0;
      baseOpacityRef.current = boxVisible ? 1 : 0;

      // Atualiza plano de névoa de estúdio dinamicamente: 0% no iPhone, 100% suave na caixa recuando em Z!
      if (fogRef.current) {
        fogRef.current.near = camZBase + 1.25;
        fogRef.current.far = camZBase + 4.95;
      }

      // Presença viva de estúdio na caixa fechada (paralaxe sutil do mouse + ângulo 3/4 com volume real!)
      const closedPresence = 1 - smoothstep(0.02, 0.18, p);
      const boxPointerYaw = isPortrait || reducedMotion ? 0 : smoothPointerRef.current.x * 0.055 * closedPresence;
      const boxPointerPitch = isPortrait || reducedMotion ? 0 : -smoothPointerRef.current.y * 0.030 * closedPresence;

      // Simulação de corpo rígido em 4 substeps por frame:
      // 1) Aguarda a cortina de carregamento liberar a tela (delayRemaining)
      // 2) Entra em pé com peso cinematográfico -> bate a base -> tomba organicamente -> quicadinha sutil
      // 3) Assentamento contínuo exponencial — ZERO salto/recalculada pós-pouso!
      const phys = boxPhysRef.current;
      const canDrop = introActive && assetsMountedRef.current && warmFramesRef.current >= 3;
      const waitingDrop = !reducedMotion && (!canDrop || phys.delayRemaining > 0);
      if (canDrop && !phys.settled && !reducedMotion) {
        if (phys.delayRemaining > 0) {
          phys.delayRemaining = Math.max(0, phys.delayRemaining - dt);
        } else {
          const subSteps = 4;
          const subDt = dt / subSteps;
          for (let s = 0; s < subSteps; s++) {
            phys.elapsed += subDt;
            phys.vy -= 16.2 * subDt; // Gravidade mais pesada e legível (~1.35s)

            phys.x += phys.vx * subDt;
            phys.y += phys.vy * subDt;
            phys.z += phys.vz * subDt;
            phys.pitch += phys.vPitch * subDt;
            phys.yaw += phys.vYaw * subDt;
            phys.roll += phys.vRoll * subDt;

            // Contato com a superfície do estúdio
            if (phys.y <= 0) {
              phys.y = 0;
              if (phys.vy < 0) {
                const imp = -phys.vy;
                if (phys.pitch > 0.14) {
                  // Borda inferior bateu em pé: leve repique + torque natural para deitar
                  phys.vy = imp > 0.42 ? imp * (phys.restitution * 0.68) : 0;
                  phys.vPitch -= 2.1 + imp * 0.44;
                  phys.vRoll += (phys.roll >= 0 ? -1 : 1) * Math.min(0.95, imp * 0.16);
                } else {
                  // Face plana encostou: quicadinha sutil amortecida
                  phys.vy = imp > 0.36 ? imp * phys.restitution : 0;
                }
              }
              const gFric = Math.exp(-8.5 * subDt);
              phys.vx *= gFric;
              phys.vz *= gFric;
            }

            // Torque gravitacional derrubando a caixa da vertical para horizontal de forma fluida e orgânica
            if (phys.pitch > 0 && phys.y < 0.38) {
              phys.vPitch -= (12.8 * Math.cos(phys.pitch * 0.58) + 3.8) * subDt;
              phys.vPitch *= Math.exp(-1.15 * subDt);
            }

            // Impacto quando a face plana deita completamente na mesa
            if (phys.pitch <= 0) {
              phys.pitch = 0;
              if (phys.vPitch < -0.45) {
                const slapSpeed = -phys.vPitch;
                phys.vPitch = slapSpeed * phys.slapRestitution;
                phys.vy = Math.max(phys.vy, Math.min(0.95, slapSpeed * 0.17));
                phys.vRoll += (phys.roll >= 0 ? -0.26 : 0.26) * Math.min(0.85, slapSpeed * 0.20);
              } else {
                phys.vPitch = 0;
              }
            }

            // Convergência crítica super-amortecida (ZERO overshoot ou recalculada!)
            if (phys.y < 0.26 || phys.elapsed > 0.38) {
              const kPos = 22.0;
              const dPos = 9.4;
              phys.vx += (-kPos * phys.x - dPos * phys.vx) * subDt;
              phys.vz += (-kPos * phys.z - dPos * phys.vz) * subDt;
              phys.vYaw += (-24.0 * phys.yaw - 9.8 * phys.vYaw) * subDt;
              phys.vRoll += (-26.0 * phys.roll - 10.2 * phys.vRoll) * subDt;
            }

            // Cauda exponencial contínua após 1.15s para assentar em zero absoluto sem NENHUM snap visível
            if (phys.elapsed > 1.15 && phys.pitch <= 0.002 && phys.y <= 0.003) {
              const tail = Math.exp(-7.0 * subDt);
              phys.x *= tail;
              phys.z *= tail;
              phys.yaw *= tail;
              phys.roll *= tail;
              phys.vx *= tail;
              phys.vz *= tail;
              phys.vYaw *= tail;
              phys.vRoll *= tail;
            }
          }

          const isImperceptible =
            phys.elapsed > 0.65 &&
            phys.y < 0.0005 &&
            phys.pitch < 0.0006 &&
            Math.abs(phys.vy) < 0.008 &&
            Math.abs(phys.vPitch) < 0.008 &&
            Math.abs(phys.x) < 0.0005 &&
            Math.abs(phys.z) < 0.0005 &&
            Math.abs(phys.yaw) < 0.0006 &&
            Math.abs(phys.roll) < 0.0006;

          if (isImperceptible || phys.elapsed > 3.2) {
            phys.x = 0;
            phys.y = 0;
            phys.z = 0;
            phys.pitch = 0;
            phys.yaw = 0;
            phys.roll = 0;
            phys.vx = 0;
            phys.vy = 0;
            phys.vz = 0;
            phys.vPitch = 0;
            phys.vYaw = 0;
            phys.vRoll = 0;
            phys.settled = true;
          }
        }
      }

      // Se o usuário começar a rolar antes da queda terminar, a física cede suavemente ao scroll
      const physWeight = !reducedMotion && !phys.settled ? 1 - smoothstep(0.005, 0.055, p) : 0;
      // Idle e paralaxe do mouse entram em fade contínuo após o pouso (elimina qualquer salto quando settled vira true!)
      const idleReady = reducedMotion || phys.settled ? 1 : smoothstep(0.85, 1.55, phys.elapsed);
      const physPivotLift =
        0.54 * Math.sin(Math.max(0, phys.pitch)) + 0.16 * Math.abs(Math.sin(phys.roll));
      const physX = phys.x * physWeight;
      const physY = (phys.y + physPivotLift) * physWeight;
      const physZ = phys.z * physWeight;
      const physPitch = phys.pitch * physWeight;
      const physYaw = phys.yaw * physWeight;
      const physRoll = phys.roll * physWeight;

      const depthEase = boxSweepT * boxSweepT * (3 - 2 * boxSweepT);
      const boxScale = (isPortrait ? 0.90 : 0.98) * lerp(1.0, 0.64, depthEase) * lerp(0.86, 1.0, swapSpring);
      const boxPitch = lerp(0.30, 0.43, depthEase) + boxPointerPitch * idleReady + physPitch;
      const boxIdleYaw = reducedMotion ? 0 : Math.sin(floatTimeRef.current * 0.58) * 0.024 * closedPresence * idleReady;
      const boxYaw = lerp(-0.14, 0.24, depthEase) + boxPointerYaw * idleReady + boxIdleYaw + physYaw + swapYawOffset * 0.25 * idleReady;
      const boxRoll = lerp(0.0, -0.06, depthEase) + physRoll;

      const restBaseY = isPortrait ? -0.30 : -0.26;
      const sharedZ = -5.6 * depthEase + physZ;
      const sharedX = (isPortrait ? 0 : -0.35 * depthEase) + physX;
      const baseY = restBaseY - depthEase * 0.65 + swapYOffset * 0.45 * idleReady + physY;

      if (lidGroupRef.current) {
        lidGroupRef.current.visible = boxVisible && !waitingDrop;
        const lidY =
          restBaseY -
          0.026 * (1 - lidLiftT) +
          viscousCreepLift +
          lidLiftT * 0.58 +
          depthEase * 0.32 +
          swapYOffset * 0.45 * idleReady +
          physY;
        const lidPitch = boxPitch + lidStickPitch - 0.14 * lidLiftT - 0.08 * depthEase;
        lidGroupRef.current.position.set(sharedX, lidY, sharedZ);
        lidGroupRef.current.rotation.set(lidPitch, boxYaw, boxRoll + lidStickRoll);
        lidGroupRef.current.scale.setScalar(boxScale);
      }

      if (baseGroupRef.current) {
        baseGroupRef.current.visible = boxVisible && !waitingDrop && (p > 0.004 || physWeight > 0.001);
        baseGroupRef.current.position.set(sharedX, baseY + baseSuctionPullY, sharedZ);
        baseGroupRef.current.rotation.set(boxPitch + baseSuctionPitch, boxYaw, boxRoll + baseSuctionRoll);
        baseGroupRef.current.scale.setScalar(boxScale);
      }

      // Deslocamento suave para a ESQUERDA durante o close das câmeras, deixando o texto da câmera limpo na direita
      const macroEnvBox = Math.sin(orbitBackT * Math.PI);
      const editorialShiftX = isPortrait
        ? 0
        : -macroEnvBox * 0.36;
      const tLive = floatTimeRef.current;
      const liveW = idleMotionWeightRef.current * floatStrength;
      const floatY = reducedMotion ? 0 : (Math.sin(tLive * 1.05) * 0.036 + Math.sin(tLive * 2.1) * 0.007) * floatStrength;
      const floatX = reducedMotion || isPortrait ? 0 : Math.cos(tLive * 0.65) * 0.014 * floatStrength;
      const idleYawLive = reducedMotion ? 0 : (Math.sin(tLive * 0.58) * 0.145 + Math.cos(tLive * 0.33) * 0.045) * liveW;
      const idlePitchLive = reducedMotion ? 0 : Math.sin(tLive * 0.82 + 0.6) * 0.038 * liveW;
      const idleRollLive = reducedMotion ? 0 : Math.cos(tLive * 0.48) * 0.022 * liveW;

      // Despertar OLED real: tela fica 100% desligada na caixa e só liga de forma cinematográfica (~1.6s)
      // quando o iPhone JÁ ESTÁ RETO de frente para o usuário (como se tivesse acabado de apertar o botão lateral!)
      // Película branca fosca original Apple: sai da caixa colada na tela, descola de baixo pra cima
      // com curvatura cilíndrica ao ficar em pé e se desfaz no ar exatamente antes da tela OLED acender!
      peelProgressRef.current = reducedMotion
        ? standUpT >= 0.72
          ? 1
          : 0
        : smootherstep(0.28, 0.47, p);

      if (reducedMotion) {
        wakeProgressRef.current = standUpT >= 0.85 ? 1 : 0;
      } else if (standUpT >= 0.88) {
        wakeProgressRef.current = Math.min(1, wakeProgressRef.current + dt * 0.62);
      } else if (standUpT < 0.55) {
        wakeProgressRef.current = Math.max(0, wakeProgressRef.current - dt * 1.8);
      }

      const traySeatedY = baseY + 0.045 * boxScale;
      const liftedClearY = restBaseY + 0.28;
      // No mobile, desce suavemente no meio do scroll para o texto editorial ficar LIMPO no topo sem cobrir o iPhone,
      // e sobe no final para os botões ficarem limpos embaixo!
      const heroMidY = isPortrait ? -0.32 : 0.10;
      const heroFinalY = isPortrait ? 0.26 : isCompactDesktop ? 0.28 : 0.25;

      const posY =
        lerp(lerp(traySeatedY, liftedClearY, liftOutT), heroMidY, standUpT) +
        lerp(0, heroFinalY - heroMidY, orbitFrontT);
      // Separa no eixo Z enquanto sai da bandeja (+0.44 frente vs -1.75 caixa atras) e volta suave para z = 0 ao ficar em pe
      const phoneZ = lerp(0, 0.44, liftOutT) * (1 - standUpT);

      if (phoneRigRef.current) {
        phoneRigRef.current.visible = p > 0.032;
        const mobileCenterX = 0;
        phoneRigRef.current.position.set(editorialShiftX + floatX + mobileCenterX, posY + floatY + swapYOffset * standUpT, phoneZ);

        EULER_TMP.set(boxPitch, boxYaw, 0, 'XYZ');
        Q_BOX_TMP.setFromEuler(EULER_TMP);
        Q_SEATED_TMP.copy(Q_BOX_TMP).multiply(Q_LOCAL_FLAT);

        // Coreografia cinematográfica calibrada: as 3 lentes Pro sempre inteiras e imponentes na tela (zero corte!)
        const macroSurge = smootherstep(0.10, 0.48, orbitBackT) * (1 - smootherstep(0.0, 0.45, orbitFrontT));
        const macroPeak = Math.sin(orbitBackT * Math.PI);
        const grazingPass = smootherstep(0.58, 0.95, orbitBackT) * (1 - smootherstep(0.0, 0.38, orbitFrontT));

        const rotXStand =
          0.02
          + macroPeak * (isPortrait ? -0.14 : -0.18)
          + grazingPass * (isPortrait ? -0.14 : -0.18)
          + lerp(0, -0.02, orbitFrontT);
        const rotYStand =
          0.16
          + orbitBackT * (Math.PI + 0.18)
          - grazingPass * 0.28
          + orbitFrontT * (Math.PI - 0.34 + grazingPass * 0.28);
        const rotZStand =
          macroPeak * (isPortrait ? -0.20 : -0.32)
          + grazingPass * (isPortrait ? 0.12 : 0.22);

        const mouseTiltY = isPortrait ? 0 : smoothPointerRef.current.x * 0.11 * floatStrength * (1 - macroPeak * 0.55);
        const mouseTiltX = isPortrait ? 0 : -smoothPointerRef.current.y * 0.06 * floatStrength * (1 - macroPeak * 0.55);

        EULER_TMP.set(
          rotXStand + mouseTiltX + idlePitchLive * (1 - macroPeak * 0.6),
          rotYStand + mouseTiltY + idleYawLive * (1 - macroPeak * 0.6) + smoothDragYawRef.current,
          rotZStand + idleRollLive * (1 - macroPeak * 0.6),
          'YXZ'
        );
        Q_STAND_TMP.setFromEuler(EULER_TMP);

        phoneRigRef.current.quaternion.slerpQuaternions(Q_SEATED_TMP, Q_STAND_TMP, standUpT);

        const seatedScale = 0.94 * boxScale;
        const mobileShowroomScale = isPortrait ? lerp(1.0, 0.88, orbitFrontT) : lerp(1.0, 0.93, orbitFrontT);
        const macroScaleBoost = 1 + macroPeak * (isPortrait ? 0.08 : 0.10);
        const heroScale = (isPortrait ? 1.18 : isCompactDesktop ? 1.10 : 1.18) * mobileShowroomScale * macroScaleBoost;
        phoneRigRef.current.scale.setScalar(lerp(seatedScale, heroScale * swapScaleMult, standUpT));
      }

      // Sombra de contato firme na mesa do estúdio — NUNCA aparece antes da caixa começar a cair!
      if (boxShadowRef.current) {
        const boxShadowFade = 1 - smoothstep(0.0, 0.22, boxExitT);
        const effectiveDropY = phys.y * physWeight;
        const dropApproachFade = waitingDrop ? 0 : 1 - smoothstep(0.18, 2.35, effectiveDropY);
        const shadowAlpha = 0.34 * Math.exp(-effectiveDropY * 0.85) * dropApproachFade * (1 - suctionHold * 0.24) * (1 - lidLiftT * 0.12) * boxShadowFade;
        boxShadowRef.current.visible = boxVisible && !waitingDrop && shadowAlpha > 0.004;
        const restPitch = lerp(0.30, 0.43, depthEase);
        const perpDist = 0.172 * boxScale;
        const offY = -Math.cos(restPitch) * perpDist;
        const offZ = -Math.sin(restPitch) * perpDist;
        const shadowFloorY = restBaseY - depthEase * 0.65 + offY;
        boxShadowRef.current.position.set(sharedX, shadowFloorY, sharedZ + offZ);
        boxShadowRef.current.rotation.set(restPitch, boxYaw, 0);
        boxShadowRef.current.scale.setScalar(boxScale * (1 - 0.22 * Math.sin(Math.max(0, physPitch))));
        boxShadowOpacityRef.current = shadowAlpha;
        boxShadowSpreadRef.current = 0.98 + effectiveDropY * 0.24 + suctionHold * 0.06 + lidLiftT * 0.03;
      }

      // Sombra do iPhone: surge de forma linear + exponencial suave ao subir e respira com a altura (sem deformar no giro 360°!)
      if (phoneShadowRef.current) {
        const emergeT = smootherstep(0.28, 0.56, p);
        const elevation = Math.max(0, (posY + floatY) - (heroMidY - 0.12));
        const expAtten = Math.exp(-elevation * 0.85);
        phoneShadowRef.current.visible = emergeT > 0.005;
        phoneShadowRef.current.position.set(editorialShiftX, posY - (isPortrait ? 1.56 : 1.76), 0);
        phoneShadowOpacityRef.current = 0.24 * emergeT * expAtten;
        phoneShadowSpreadRef.current = 0.82 + emergeT * 0.18 + elevation * 0.18;
      }

      const macroPeakCam = Math.sin(orbitBackT * Math.PI);
      const grazingCam = smootherstep(0.58, 0.95, orbitBackT) * (1 - smootherstep(0.0, 0.38, orbitFrontT));

      // Sweet-spot cinematográfico: aproxima até z ≈ 2.85 no desktop (as 3 lentes enormes e inteiras, sem cortar!)
      const macroPull = macroPeakCam * (isPortrait ? -2.25 : -2.65);
      const revealPush = Math.sin(boxSweepT * Math.PI) * -0.48;
      const minMacroZ = isPortrait ? 3.25 : 2.80;
      const finalZ = Math.max(minMacroZ, camZBase + lerp(0.08, -0.14, standUpT) + revealPush + macroPull + introInv * 1.05);
      const camY =
        lerp(isPortrait ? 0.40 : 0.42, isPortrait ? 0.14 : 0.10, standUpT)
        + macroPeakCam * (isPortrait ? 0.36 : 0.46)
        - grazingCam * (isPortrait ? 0.10 : 0.16)
        + introInv * 0.32;
      const camX =
        (isPortrait ? 0 : smoothPointerRef.current.x * 0.07 * floatStrength * (1 - macroPeakCam * 0.6))
        + macroPeakCam * (isPortrait ? -0.04 : -0.14)
        + grazingCam * (isPortrait ? 0.12 : 0.34);

      const pCam = camera as THREE.PerspectiveCamera;
      const targetFov = (isPortrait ? 38 : 34) - macroPeakCam * (isPortrait ? 1.8 : 2.4);
      if (Math.abs(pCam.fov - targetFov) > 0.02) {
        pCam.fov = targetFov;
        pCam.updateProjectionMatrix();
      }

      camera.position.set(camX, camY, finalZ);
      camera.lookAt(
        (isPortrait ? 0 : macroPeakCam * -0.12) + grazingCam * (isPortrait ? 0.02 : 0.08),
        lerp(restBaseY + 0.06, isPortrait ? 0.18 : 0.10, standUpT) + macroPeakCam * (isPortrait ? 0.38 : 0.48),
        0
      );

      // Jogo de luz cinematográfico: feixe especular varrendo lentes de safira e anéis usinados em tempo real!
      const sweepPhase = p * Math.PI * 2.8 + floatTimeRef.current * 0.35;
      if (keyLightRef.current) {
        keyLightRef.current.position.set(
          Math.cos(sweepPhase) * 6.0,
          5.2 + Math.sin(sweepPhase * 0.8) * 1.6,
          4.8 + macroPeakCam * 1.6
        );
        keyLightRef.current.intensity = 1.25 + macroPeakCam * 0.85;
      }
      if (rimLightRef.current) {
        rimLightRef.current.position.set(
          lerp(-4.2, 4.6, orbitBackT),
          3.8 + macroPeakCam * 1.8,
          -4.5 + grazingCam * 2.2
        );
        rimLightRef.current.intensity = 0.95 + macroPeakCam * 1.85;
      }
      if (fillLightRef.current) {
        fillLightRef.current.position.set(-5.0 + macroPeakCam * 2.0, 3.0, 3.2);
        fillLightRef.current.intensity = 0.58 - macroPeakCam * 0.12;
      }
      if (lensGlintLightRef.current) {
        const glintX = lerp(-2.2, 2.2, clamp01(orbitBackT * 1.15));
        const glintY = lerp(1.75, 0.25, orbitBackT);
        lensGlintLightRef.current.position.set(glintX, glintY, 2.25);
        lensGlintLightRef.current.intensity = 1.2 + macroPeakCam * 7.5 + grazingCam * 2.5;
      }
    } else {
      if (fogRef.current) {
        fogRef.current.near = 25;
        fogRef.current.far = 45;
      }
      const orbitBackT = smootherstep(0.16, 0.60, p);
      const orbitFrontT = smootherstep(0.60, 0.90, p);
      const floatStrength = 1.0;

      const macroEnvUnbox = Math.sin(orbitBackT * Math.PI);
      const editorialShiftX = isPortrait
        ? 0
        : -macroEnvUnbox * 0.36;
      const tLive = floatTimeRef.current;
      const liveW = idleMotionWeightRef.current;
      const floatY = reducedMotion ? 0 : (Math.sin(tLive * 1.05) * 0.036 + Math.sin(tLive * 2.1) * 0.007) * floatStrength;
      const floatX = reducedMotion || isPortrait ? 0 : Math.cos(tLive * 0.65) * 0.014 * floatStrength;
      const idleYawLive = reducedMotion ? 0 : (Math.sin(tLive * 0.58) * 0.145 + Math.cos(tLive * 0.33) * 0.045) * liveW;
      const idlePitchLive = reducedMotion ? 0 : Math.sin(tLive * 0.82 + 0.6) * 0.038 * liveW;
      const idleRollLive = reducedMotion ? 0 : Math.cos(tLive * 0.48) * 0.022 * liveW;

      // Despertar OLED cinematográfico (~1.5s): só acende depois que o iPhone assenta reto de frente para o usuário
      if (reducedMotion) {
        peelProgressRef.current = 1;
        wakeProgressRef.current = 1;
      } else if (introActive && introSweepRef.current >= 0.86 && swapProgressRef.current >= 0.58) {
        peelProgressRef.current = 1;
        wakeProgressRef.current = Math.min(1, wakeProgressRef.current + dt * 0.66);
      }

      // Enquadramento limpo sem colisão em cima (com "está aqui.") nem embaixo (com "Role para explorar"!)
      const startY = isPortrait ? -0.10 : -0.18;
      const midY = isPortrait ? -0.30 : 0.04;
      const finalY = isPortrait ? 0.26 : isCompactDesktop ? 0.28 : 0.25;
      const posY = lerp(lerp(startY, midY, orbitBackT), finalY, orbitFrontT) - introInv * 0.28;

      const isWideFold = activeModel.id === 'iphone-duo-fold';

      if (phoneRigRef.current) {
        phoneRigRef.current.visible = true;
        const mobileCenterX = 0;
        phoneRigRef.current.position.set(editorialShiftX + floatX + mobileCenterX, posY + floatY + swapYOffset, 0);

        const macroPeak = Math.sin(orbitBackT * Math.PI);
        const grazingPass = smootherstep(0.58, 0.95, orbitBackT) * (1 - smootherstep(0.0, 0.38, orbitFrontT));

        const rotXStand =
          0.02
          + macroPeak * (isPortrait ? -0.14 : -0.18)
          + grazingPass * (isPortrait ? -0.14 : -0.18);
        const rotYStand =
          -0.18
          + orbitBackT * (Math.PI + 0.18)
          - grazingPass * 0.28
          + orbitFrontT * (Math.PI + 0.0 + grazingPass * 0.28);
        const rotZStand =
          macroPeak * (isPortrait ? -0.20 : -0.32)
          + grazingPass * (isPortrait ? 0.12 : 0.22);

        const mouseTiltY = isPortrait ? 0 : smoothPointerRef.current.x * 0.11 * floatStrength * (1 - macroPeak * 0.55);
        const mouseTiltX = isPortrait ? 0 : -smoothPointerRef.current.y * 0.06 * floatStrength * (1 - macroPeak * 0.55);

        EULER_TMP.set(
          rotXStand + mouseTiltX + idlePitchLive * (1 - macroPeak * 0.6),
          rotYStand + mouseTiltY + idleYawLive * (1 - macroPeak * 0.6) + smoothDragYawRef.current + swapYawOffset - introInv * 0.42,
          rotZStand + idleRollLive * (1 - macroPeak * 0.6),
          'YXZ'
        );
        phoneRigRef.current.quaternion.setFromEuler(EULER_TMP);

        const phoneScale = isPortrait
          ? isWideFold
            ? 1.02
            : 1.18
          : isCompactDesktop
            ? isWideFold
              ? 0.96
              : 1.10
            : isWideFold
              ? 1.04
              : 1.18;
        const openingClearScale = lerp(isPortrait ? 0.88 : 0.85, 1.0, smoothstep(0.02, 0.15, p));
        const mobileShowroomScale = isPortrait ? lerp(1.0, 0.88, orbitFrontT) : lerp(1.0, 0.93, orbitFrontT);
        const macroScaleBoost = 1 + macroPeak * (isPortrait ? 0.08 : 0.10);
        phoneRigRef.current.scale.setScalar(phoneScale * openingClearScale * mobileShowroomScale * macroScaleBoost * swapScaleMult);
      }

      if (boxShadowRef.current) {
        boxShadowRef.current.visible = false;
        boxShadowOpacityRef.current = 0;
      }
      if (phoneShadowRef.current) {
        const elevation = Math.max(0, (posY + floatY) - startY);
        const expAtten = Math.exp(-elevation * 0.72);
        const widthFactor = isWideFold ? 1.26 : 1.0;
        phoneShadowRef.current.visible = true;
        phoneShadowRef.current.position.set(editorialShiftX, posY - (isPortrait ? 1.56 : 1.76), 0);
        phoneShadowRef.current.scale.set(widthFactor, 1, 1);
        phoneShadowOpacityRef.current = 0.24 * expAtten * clamp01(swapSpring);
        phoneShadowSpreadRef.current = (0.96 + elevation * 0.22) * lerp(0.62, 1.0, clamp01(swapSpring));
      }

      const macroPeakCam = Math.sin(orbitBackT * Math.PI);
      const grazingCam = smootherstep(0.58, 0.95, orbitBackT) * (1 - smootherstep(0.0, 0.38, orbitFrontT));

      const macroPull = macroPeakCam * (isPortrait ? -2.25 : -2.65);
      const minMacroZ = isPortrait ? 3.25 : 2.80;
      const camX =
        (isPortrait ? 0 : smoothPointerRef.current.x * 0.07 * floatStrength * (1 - macroPeakCam * 0.6))
        + macroPeakCam * (isPortrait ? -0.04 : -0.14)
        + grazingCam * (isPortrait ? 0.12 : 0.34);

      const pCam = camera as THREE.PerspectiveCamera;
      const targetFov = (isPortrait ? 38 : 34) - macroPeakCam * (isPortrait ? 1.8 : 2.4);
      if (Math.abs(pCam.fov - targetFov) > 0.02) {
        pCam.fov = targetFov;
        pCam.updateProjectionMatrix();
      }

      camera.position.set(
        camX,
        (isPortrait ? 0.14 : 0.10)
          + macroPeakCam * (isPortrait ? 0.36 : 0.46)
          - grazingCam * (isPortrait ? 0.10 : 0.16)
          + introInv * 0.26,
        Math.max(minMacroZ, camZBase - 0.12 + macroPull + introInv * 1.05)
      );
      camera.lookAt(
        (isPortrait ? 0 : macroPeakCam * -0.12) + grazingCam * (isPortrait ? 0.02 : 0.08),
        (isPortrait ? 0.18 : 0.10) + macroPeakCam * (isPortrait ? 0.38 : 0.48),
        0
      );

      // Jogo de luz cinematográfico: feixe especular varrendo lentes de safira e anéis usinados em tempo real!
      const sweepPhase = p * Math.PI * 2.8 + floatTimeRef.current * 0.35;
      if (keyLightRef.current) {
        keyLightRef.current.position.set(
          Math.cos(sweepPhase) * 6.0,
          5.2 + Math.sin(sweepPhase * 0.8) * 1.6,
          4.8 + macroPeakCam * 1.6
        );
        keyLightRef.current.intensity = 1.25 + macroPeakCam * 0.85;
      }
      if (rimLightRef.current) {
        rimLightRef.current.position.set(
          lerp(-4.2, 4.6, orbitBackT),
          3.8 + macroPeakCam * 1.8,
          -4.5 + grazingCam * 2.2
        );
        rimLightRef.current.intensity = 0.95 + macroPeakCam * 1.85;
      }
      if (fillLightRef.current) {
        fillLightRef.current.position.set(-5.0 + macroPeakCam * 2.0, 3.0, 3.2);
        fillLightRef.current.intensity = 0.58 - macroPeakCam * 0.12;
      }
      if (lensGlintLightRef.current) {
        const glintX = lerp(-2.2, 2.2, clamp01(orbitBackT * 1.15));
        const glintY = lerp(1.75, 0.25, orbitBackT);
        lensGlintLightRef.current.position.set(glintX, glintY, 2.25);
        lensGlintLightRef.current.intensity = 1.2 + macroPeakCam * 7.5 + grazingCam * 2.5;
      }
    }
  });

  return (
    <>
      {/* Névoa atmosférica de ciclorama: funde a caixa 100% sólida no fundo ao recuar em Z (zero raio-X!) */}
      <fog ref={fogRef} attach="fog" args={['#E7E9ED', 7.5, 11.8]} />

      {/* Iluminação Natural de Estúdio Difuso Apple (equilibrada, contraste profundo e realista na traseira!) */}
      <hemisphereLight args={['#F9FBFE', '#C7D1DF', 0.46]} />
      <ambientLight intensity={0.18} />

      {/* Key Light principal suave + Fill lateral difuso + Rim suave traseiro */}
      <directionalLight ref={keyLightRef} position={[4.6, 6.2, 5.4]} intensity={1.08} color="#FFFDF9" />
      <directionalLight ref={fillLightRef} position={[-5.6, 3.8, 2.4]} intensity={0.58} color="#ECF2FA" />
      <directionalLight ref={rimLightRef} position={[1.8, 4.0, -6.0]} intensity={0.62} color="#F7F9FC" />
      <pointLight ref={lensGlintLightRef} position={[-1.4, 1.2, 1.85]} intensity={0.0} distance={7.5} decay={2} color="#FFFFFF" />

      {/* Estúdio HDRI Natural com Softboxes Amplos (exato equilíbrio fotográfico da versão original!) */}
      <Environment resolution={isPortrait ? 128 : 256} frames={1} environmentIntensity={0.78}>
        {/* Cúpula difusa de estúdio (evita contraste preto-e-branco artificial no titânio polido!) */}
        <Lightformer
          form="ring"
          intensity={0.72}
          color="#E5EBF3"
          scale={[18, 18, 1]}
          position={[0, 2.0, 0]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        {/* Softbox diagonal amplo principal (reflexo natural suave na tela e nas bordas) */}
        <Lightformer
          form="rect"
          intensity={2.15}
          color="#FFFFFF"
          scale={[3.8, 10.5, 1]}
          position={[4.2, 4.4, 5.4]}
          rotation={[0.32, -0.56, 0.36]}
        />
        {/* Softbox lateral esquerdo amplo e suave */}
        <Lightformer
          form="rect"
          intensity={1.75}
          color="#F0F5FC"
          scale={[3.4, 9.2, 1]}
          position={[-6.4, 1.8, 2.4]}
          rotation={[0, Math.PI / 2.3, 0]}
        />
        {/* Softbox lateral direito levemente morno */}
        <Lightformer
          form="rect"
          intensity={1.55}
          color="#FFF9F0"
          scale={[3.4, 8.8, 1]}
          position={[6.4, 1.4, -2.0]}
          rotation={[0, -Math.PI / 1.7, 0]}
        />
        {/* Softbox de teto amplo */}
        <Lightformer
          form="rect"
          intensity={1.45}
          color="#FFFFFF"
          scale={[8.5, 6.5, 1]}
          position={[0, 7.0, 0.4]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        {/* Painel traseiro suave */}
        <Lightformer
          form="rect"
          intensity={1.15}
          color="#F4F7FC"
          scale={[9.5, 6.0, 1]}
          position={[0, 1.6, -7.2]}
          rotation={[0, 0, 0]}
        />
        {/* Rebatedor claro de chão */}
        <Lightformer
          form="rect"
          intensity={0.95}
          color="#DCE3EE"
          scale={[14, 14, 1]}
          position={[0, -5, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </Environment>

      {/* Caixa + iPhone no mesmo Suspense com sinalizador de prontidão GPU (zero queda travada no Safari!) */}
      <Suspense fallback={null}>
        {showBox && activeModel.lidDecalPath && (
          <RealAppleBox
            key={activeModel.lidDecalPath}
            lidDecalPath={activeModel.lidDecalPath}
            lidGroupRef={lidGroupRef}
            baseGroupRef={baseGroupRef}
            lidOpacityRef={lidOpacityRef}
            baseOpacityRef={baseOpacityRef}
          />
        )}

        <group ref={phoneRigRef} visible={!showBox}>
          {/* Monta apenas o modelo 3D ativo para evitar baixar/compilar 6 GLBs simultâneos no cold load */}
          <Suspense key={activeModel.id} fallback={null}>
            <PhoneModel
              modelPath={activeModel.modelPath}
              isLightGlass={activeModel.isLightGlass}
              frameFinish={activeModel.frameFinish}
              customWallpaperPath={activeModel.customWallpaperPath}
              liveClockScreen={activeModel.liveClockScreen}
              wakeProgressRef={wakeProgressRef}
              peelProgressRef={showBox ? peelProgressRef : undefined}
              isActive={true}
              reducedMotion={reducedMotion}
            />
          </Suspense>
        </group>

        <AssetsMountedPing onMounted={handleAssetsMounted} />
      </Suspense>

      {/* Sombras analíticas de estúdio Apple (Gaussiana linear + exponencial, zero corte na caixa e zero artefato 3D!) */}
      <group ref={boxShadowRef} position={[0, -0.60, 0.04]} visible={false}>
        <StudioFloorShadow
          mode="box"
          opacityRef={boxShadowOpacityRef}
          spreadRef={boxShadowSpreadRef}
        />
      </group>
      <group ref={phoneShadowRef} position={[0, -1.04, 0]} visible={!showBox}>
        <StudioFloorShadow
          mode="phone"
          opacityRef={phoneShadowOpacityRef}
          spreadRef={phoneShadowSpreadRef}
        />
      </group>
    </>
  );
}

/**
 * Dial de Precisão estilo Zoom da Câmera do iPhone (GSAP + Física de Inércia + Snap Magnético):
 * - Arraste horizontal (toque/mouse), rolagem de mouse/trackpad ou clique direto
 * - Régua contínua de ticks verticais com ponteiro central verde iPlease®
 * - Máscara de fade suave nas bordas (zero texto cortado, zero sobreposição, zero inclinação)
 */
function ModelWheelSelector({
  activeId,
  onSelect,
  isMobile,
  nudgeReady = false,
  hasChosenModel = false,
  hideHint = false,
}: {
  activeId: ModelId;
  onSelect: (id: ModelId) => void;
  isMobile: boolean;
  nudgeReady?: boolean;
  hasChosenModel?: boolean;
  hideHint?: boolean;
}) {
  const activeIdx = Math.max(
    0,
    IPHONE_MODELS.findIndex((m) => m.id === activeId)
  );
  const count = IPHONE_MODELS.length;
  const stopPx = isMobile ? 118 : 150;
  const ticksPerSegment = 8;
  const extraPadStops = 2;
  const firstTickIndex = -extraPadStops * ticksPerSegment;
  const lastTickIndex = (count - 1 + extraPadStops) * ticksPerSegment;
  const tickIndices = useMemo(
    () =>
      Array.from(
        { length: lastTickIndex - firstTickIndex + 1 },
        (_, i) => firstTickIndex + i
      ),
    [firstTickIndex, lastTickIndex]
  );

  const dialContainerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const animStateRef = useRef<{ x: number }>({ x: -activeIdx * stopPx });
  const dragRef = useRef<{
    active: boolean;
    startClientX: number;
    startTrackX: number;
    lastClientX: number;
    lastTime: number;
    velocity: number;
    moved: boolean;
  }>({
    active: false,
    startClientX: 0,
    startTrackX: 0,
    lastClientX: 0,
    lastTime: 0,
    velocity: 0,
    moved: false,
  });
  const wheelAccumRef = useRef(0);
  const wheelResetTimerRef = useRef<number | null>(null);
  const [liveIdx, setLiveIdx] = useState(activeIdx);

  const applyTrackX = (x: number) => {
    animStateRef.current.x = x;
    if (trackRef.current) {
      trackRef.current.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0)`;
    }
  };

  const snapToIndex = (targetIdx: number, notify = true) => {
    const clamped = Math.max(0, Math.min(count - 1, targetIdx));
    const targetX = -clamped * stopPx;
    setLiveIdx(clamped);
    preloadModelAssets(IPHONE_MODELS[clamped]);
    if (!isMobile) {
      if (clamped + 1 < count) preloadModelAssets(IPHONE_MODELS[clamped + 1]);
      if (clamped - 1 >= 0) preloadModelAssets(IPHONE_MODELS[clamped - 1]);
    }

    gsap.killTweensOf(animStateRef.current);
    gsap.to(animStateRef.current, {
      x: targetX,
      duration: 0.46,
      ease: 'power3.out',
      onUpdate: () => {
        if (trackRef.current) {
          trackRef.current.style.transform = `translate3d(${animStateRef.current.x.toFixed(2)}px, 0, 0)`;
        }
      },
    });

    if (notify && IPHONE_MODELS[clamped].id !== activeId) {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(8);
        } catch {
          // ignora se vibração não permitida
        }
      }
      onSelect(IPHONE_MODELS[clamped].id);
    }
  };

  // Sincroniza quando activeId ou breakpoint (stopPx) muda
  useEffect(() => {
    snapToIndex(activeIdx, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIdx, stopPx]);

  // Micro-aceno tátil único após a cortina abrir: mostra organicamente que a régua é arrastável sem poluir!
  const nudgedRef = useRef(false);
  useEffect(() => {
    if (!nudgeReady || nudgedRef.current || hasChosenModel) return;
    nudgedRef.current = true;
    const baseX = -activeIdx * stopPx;
    const tl = gsap.timeline({ delay: 0.75 });
    tl.to(animStateRef.current, {
      x: baseX - 24,
      duration: 0.42,
      ease: 'power2.out',
      onUpdate: () => {
        if (trackRef.current) {
          trackRef.current.style.transform = `translate3d(${animStateRef.current.x.toFixed(2)}px, 0, 0)`;
        }
      },
    }).to(animStateRef.current, {
      x: baseX,
      duration: 0.56,
      ease: 'elastic.out(1, 0.72)',
      onUpdate: () => {
        if (trackRef.current) {
          trackRef.current.style.transform = `translate3d(${animStateRef.current.x.toFixed(2)}px, 0, 0)`;
        }
      },
    });
    return () => {
      tl.kill();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nudgeReady]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    gsap.killTweensOf(animStateRef.current);
    dragRef.current = {
      active: true,
      startClientX: e.clientX,
      startTrackX: animStateRef.current.x,
      lastClientX: e.clientX,
      lastTime: performance.now(),
      velocity: 0,
      moved: false,
    };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // fallback silencioso
    }
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active) return;

    const dxTotal = e.clientX - d.startClientX;
    if (Math.abs(dxTotal) > 4) d.moved = true;

    const now = performance.now();
    const dt = Math.max(1, now - d.lastTime);
    d.velocity = (e.clientX - d.lastClientX) / dt;
    d.lastClientX = e.clientX;
    d.lastTime = now;

    const minX = -(count - 1) * stopPx;
    const maxX = 0;
    let nextX = d.startTrackX + dxTotal;

    // Resistência elástica estilo iOS nas extremidades da régua
    if (nextX > maxX) {
      nextX = maxX + (nextX - maxX) * 0.28;
    } else if (nextX < minX) {
      nextX = minX + (nextX - minX) * 0.28;
    }

    applyTrackX(nextX);

    const approxIdx = Math.max(0, Math.min(count - 1, Math.round(-nextX / stopPx)));
    if (approxIdx !== liveIdx) {
      setLiveIdx(approxIdx);
      preloadModelAssets(IPHONE_MODELS[approxIdx]);
    }
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active) return;
    d.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignora
    }

    if (!d.moved) return;

    // Projeção com inércia suave estilo iPhone Camera Zoom
    const projectedX = animStateRef.current.x + d.velocity * 120;
    const targetIdx = Math.max(0, Math.min(count - 1, Math.round(-projectedX / stopPx)));
    snapToIndex(targetIdx, true);
  };

  // Listener nativo non-passive para a rolagem no dial NÃO brigar com o scroll da página!
  useEffect(() => {
    const el = dialContainerRef.current;
    if (!el) return;
    const onNativeWheel = (e: WheelEvent) => {
      const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (Math.abs(delta) < 2) return;
      e.preventDefault();
      e.stopPropagation();

      wheelAccumRef.current += delta;
      if (wheelResetTimerRef.current) {
        window.clearTimeout(wheelResetTimerRef.current);
      }
      wheelResetTimerRef.current = window.setTimeout(() => {
        wheelAccumRef.current = 0;
      }, 160);

      if (Math.abs(wheelAccumRef.current) >= 30) {
        const step = wheelAccumRef.current > 0 ? 1 : -1;
        wheelAccumRef.current = 0;
        snapToIndex(activeIdx + step, true);
      }
    };
    el.addEventListener('wheel', onNativeWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', onNativeWheel);
      if (wheelResetTimerRef.current) window.clearTimeout(wheelResetTimerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIdx, stopPx]);

  const currentSpec = IPHONE_MODELS[liveIdx] ?? IPHONE_MODELS[activeIdx];

  return (
    <div
      ref={dialContainerRef}
      className="pointer-events-auto relative inline-flex flex-col items-center select-none"
      role="radiogroup"
      aria-label="Seletor de precisão estilo zoom do iPhone"
    >
      {/* Legenda limpa acima do dial (oculta no mobile quando os CTAs do Showroom aparecem para zero poluição!) */}
      <div
        className={`mb-1 h-4 flex items-center justify-center overflow-hidden pointer-events-none transition-opacity duration-300 ${
          hideHint ? 'opacity-0 h-0 mb-0' : 'opacity-100'
        }`}
      >
        <AnimatePresence mode="wait">
          <motion.span
            key={hasChosenModel ? currentSpec.id : 'prompt'}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="text-[10.5px] sm:text-[11.5px] font-medium tracking-[-0.01em] text-[#58585E] whitespace-nowrap"
          >
            {isMobile
              ? hasChosenModel
                ? currentSpec.roleHint
                : 'Toque ou deslize para trocar o modelo'
              : hasChosenModel
                ? currentSpec.roleHint
                : `Escolha seu modelo · ${currentSpec.roleHint}`}
          </motion.span>
        </AnimatePresence>
      </div>

      {/* Cápsula translúcida estilo Camera Control iOS — intuitiva por toque nas setas ou arraste */}
      <div className="relative inline-flex items-center gap-1 sm:gap-1.5 rounded-full bg-white/90 md:backdrop-blur-xl border border-black/[0.09] px-1.5 sm:px-2.5 py-1 sm:py-1.5 shadow-[0_10px_30px_rgba(12,16,28,0.10)]">
        <button
          type="button"
          onClick={() => snapToIndex(activeIdx - 1, true)}
          disabled={activeIdx === 0}
          aria-label="Modelo anterior"
          className="w-7 h-7 rounded-full flex items-center justify-center bg-black/[0.04] sm:bg-transparent text-[#2C2C30] hover:text-[#111114] hover:bg-black/[0.08] disabled:opacity-20 disabled:pointer-events-none transition-colors shrink-0"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Janela da Régua com Máscara Fade perfeita nas extremidades (zero corte ou sobreposição!) */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative h-[38px] sm:h-[44px] w-[228px] sm:w-[404px] overflow-hidden cursor-grab active:cursor-grabbing touch-none"
          style={{
            maskImage:
              'linear-gradient(to right, transparent 0%, black 18%, black 82%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0%, black 18%, black 82%, transparent 100%)',
          }}
        >
          {/* Ponteiro central fixo verde iPlease (estilo agulha do zoom do iPhone) */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 w-[2px] h-[12px] rounded-full bg-[#009E2A] z-20"
          />

          {/* Trilho contínuo movido diretamente pelo GSAP (60fps cravado) */}
          <div
            ref={trackRef}
            className="absolute inset-y-0 left-1/2 will-change-transform"
            style={{ transform: `translate3d(${-activeIdx * stopPx}px, 0, 0)` }}
          >
            {/* Régua contínua de ticks de precisão (preenche toda a largura, inclusive à esquerda do 1º item!) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-0.5 left-0"
            >
              {tickIndices.map((t) => {
                const inRange = t >= 0 && t <= (count - 1) * ticksPerSegment;
                const isMajor = inRange && t % ticksPerSegment === 0;
                const isMid = t % (ticksPerSegment / 2) === 0 && !isMajor;
                const leftPx = (t / ticksPerSegment) * stopPx;
                return (
                  <span
                    key={t}
                    style={{ left: `${leftPx}px` }}
                    className={`absolute bottom-0 -translate-x-1/2 rounded-full bg-[#111114] ${
                      isMajor
                        ? 'w-[1.5px] h-[10px] opacity-55'
                        : isMid
                          ? 'w-[1px] h-[7px] opacity-[0.28]'
                          : inRange
                            ? 'w-[1px] h-[5px] opacity-[0.18]'
                            : 'w-[1px] h-[4.5px] opacity-[0.12]'
                    }`}
                  />
                );
              })}
            </div>

            {/* Rótulos dos modelos centralizados exatamente sobre cada parada da régua */}
            {IPHONE_MODELS.map((item, idx) => {
              const isSelected = idx === liveIdx;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onPointerEnter={() => preloadModelAssets(item)}
                  onClick={() => {
                    if (!dragRef.current.moved) snapToIndex(idx, true);
                  }}
                  style={{ left: `${idx * stopPx}px` }}
                  className={`absolute top-1 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 whitespace-nowrap transition-colors duration-200 ${
                    isSelected
                      ? 'bg-[#111114] text-white shadow-[0_4px_14px_rgba(0,0,0,0.20)]'
                      : 'text-[#52525B] hover:text-[#111114]'
                  }`}
                >
                  <span
                    className="w-2 h-2 rounded-full border shrink-0"
                    style={{
                      backgroundColor: item.swatch,
                      borderColor: isSelected ? 'rgba(255,255,255,0.45)' : item.ring,
                    }}
                  />
                  <span className="text-[11px] sm:text-[11.5px] font-medium tracking-[-0.015em]">
                    {isMobile ? item.shortLabel : item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => snapToIndex(activeIdx + 1, true)}
          disabled={activeIdx === count - 1}
          aria-label="Próximo modelo"
          className="w-7 h-7 rounded-full flex items-center justify-center bg-black/[0.04] sm:bg-transparent text-[#2C2C30] hover:text-[#111114] hover:bg-black/[0.08] disabled:opacity-20 disabled:pointer-events-none transition-colors shrink-0"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Micro-dica discreta de arraste no dial (somente acessível/sutil) */}
      <span className="sr-only">{currentSpec.label} selecionado</span>
    </div>
  );
}

/**
 * Fundo Atmosférico Vivo (inspirado no Unicorn Studio + MotionSites Tea House Color-Theming):
 * - Luzes suaves orgânicas que mudam de cor em harmonia com cada modelo de iPhone
 * - Halo arquitetônico sutil + tipografia monumental em 3ª camada atrás do iPhone 3D
 */
function LivingStudioBackdrop({
  model,
  reducedMotion,
}: {
  model: ModelSpec;
  reducedMotion: boolean;
}) {
  return (
    <div aria-hidden="true" className="absolute inset-0 z-0 overflow-hidden pointer-events-none select-none">
      {/* Orbe principal de luz difusa reativa ao acabamento do iPhone */}
      <motion.div
        animate={{
          background: `radial-gradient(circle at 50% 45%, ${model.auraPrimary} 0%, rgba(235,237,241,0) 68%)`,
          scale: reducedMotion ? 1 : [1, 1.06, 1],
          x: reducedMotion ? 0 : ['-2%', '2%', '-2%'],
          y: reducedMotion ? 0 : ['-1%', '2%', '-1%'],
        }}
        transition={{
          background: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
          scale: { duration: 14, repeat: Infinity, ease: 'easeInOut' },
          x: { duration: 18, repeat: Infinity, ease: 'easeInOut' },
          y: { duration: 16, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="absolute -inset-[12%] will-change-transform"
      />

      {/* Faixa de luz lateral tipo softbox / Aurora sutil (Unicorn Studio Light Mode) */}
      <motion.div
        animate={{
          background: `radial-gradient(ellipse 62% 48% at 72% 28%, ${model.auraSecondary} 0%, rgba(235,237,241,0) 70%)`,
          x: reducedMotion ? 0 : ['3%', '-3%', '3%'],
          y: reducedMotion ? 0 : ['1%', '-2%', '1%'],
        }}
        transition={{
          background: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
          x: { duration: 22, repeat: Infinity, ease: 'easeInOut' },
          y: { duration: 19, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="absolute -inset-[10%] will-change-transform"
      />

      {/* Feixe diagonal suave de luz arquitetônica (como luz solar rasante em parede Apple Store) */}
      <motion.div
        animate={reducedMotion ? {} : { x: ['-6%', '6%', '-6%'], opacity: [0.45, 0.72, 0.45] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -inset-y-24 -inset-x-32 will-change-transform"
        style={{
          background:
            'linear-gradient(118deg, rgba(255,255,255,0) 32%, rgba(255,255,255,0.52) 48%, rgba(255,255,255,0) 64%)',
        }}
      />

      {/* Anéis arquitetônicos hairline de estúdio */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(82vw,680px)] h-[min(82vw,680px)] rounded-full border border-black/[0.038]" />
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(114vw,980px)] h-[min(114vw,980px)] rounded-full border border-black/[0.024]" />

      {/* Tipografia monumental Z-Interleaved atrás do iPhone 3D */}
      <div className="absolute inset-0 flex items-center justify-center px-6">
        <AnimatePresence mode="wait">
          <motion.span
            key={model.id}
            initial={{ opacity: 0, y: 26, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -18, scale: 1.03 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="font-display font-semibold tracking-[-0.05em] text-[15vw] sm:text-[11.8vw] md:text-[10.8vw] leading-none text-[#111114]/[0.058] whitespace-nowrap"
          >
            {model.watermark}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
}

/**
 * Seta Redrawn Arrow (inspirado no Effect Atlas):
 * Ao passar o mouse, a seta atual desliza para fora e uma nova se desenha entrando pela diagonal.
 */
function RedrawnArrowIcon() {
  return (
    <span className="relative inline-flex w-4 h-4 overflow-hidden">
      <ArrowUpRight className="w-4 h-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-4 group-hover:-translate-y-4" />
      <ArrowUpRight className="w-4 h-4 absolute inset-0 -translate-x-4 translate-y-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0 group-hover:translate-y-0" />
    </span>
  );
}

/**
 * Tela de Carregamento Cinemática Nível Apple Keynote (Effect Atlas Cut-Line + Masked Word Flip):
 * - Cortina dupla arquitetônica que se abre pelo centro (upper / lower split)
 * - Linha de corte de precisão crescendo do centro (scaleX 0 -> 1)
 * - Wordmark iPlease® revelada por máscara + contador odômetro tabular 00 → 100
 */
function CinematicStageLoader({
  stageReady,
  onRevealed,
}: {
  stageReady: boolean;
  onRevealed: () => void;
}) {
  const [minElapsed, setMinElapsed] = useState(false);
  const [forceRelease, setForceRelease] = useState(false);
  const [phase, setPhase] = useState<'loading' | 'exiting' | 'done'>('loading');
  const barRef = useRef<HTMLDivElement>(null);
  const pctRef = useRef(0);
  const revealedRef = useRef(false);
  const onRevealedRef = useRef(onRevealed);
  onRevealedRef.current = onRevealed;

  useEffect(() => {
    const minTimer = window.setTimeout(() => setMinElapsed(true), 360);
    const maxTimer = window.setTimeout(() => setForceRelease(true), 3200);
    return () => {
      window.clearTimeout(minTimer);
      window.clearTimeout(maxTimer);
    };
  }, []);

  const readyToOpen = forceRelease || (minElapsed && stageReady);

  useEffect(() => {
    if (phase !== 'loading') return;
    let raf = 0;
    const step = () => {
      const target = readyToOpen ? 100 : 82;
      const cur = pctRef.current;
      if (cur < target) {
        pctRef.current = Math.min(target, cur + Math.max(2.4, (target - cur) * 0.18));
      }
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${(pctRef.current / 100).toFixed(3)})`;
      }
      if (readyToOpen && pctRef.current >= 99) {
        if (barRef.current) barRef.current.style.transform = 'scaleX(1)';
        setPhase('exiting');
        return;
      }
      raf = window.requestAnimationFrame(step);
    };
    raf = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(raf);
  }, [readyToOpen, phase]);

  useEffect(() => {
    if (phase !== 'exiting') return;
    if (!revealedRef.current) {
      revealedRef.current = true;
      const revealTimer = window.setTimeout(() => {
        onRevealedRef.current();
      }, 240);
      const unmountTimer = window.setTimeout(() => {
        setPhase('done');
      }, 520);
      return () => {
        window.clearTimeout(revealTimer);
        window.clearTimeout(unmountTimer);
      };
    }
  }, [phase]);

  if (phase === 'done') return null;

  const isExiting = phase === 'exiting';

  return (
    <motion.div
      aria-hidden="true"
      initial={{ opacity: 1 }}
      animate={{ opacity: isExiting ? 0 : 1 }}
      transition={{ duration: 0.46, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 bg-[#FBFBFD] flex flex-col items-center justify-center pointer-events-none select-none"
    >
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: isExiting ? 0 : 1, y: isExiting ? -6 : 0 }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center"
      >
        <div className="flex items-baseline font-display text-[36px] sm:text-[44px] tracking-[-0.045em] text-[#1D1D1F] leading-none">
          <span className="font-light text-[#00A82D]">i</span>
          <span className="font-semibold">Pleas</span>
          <span className="relative inline-block leading-none font-semibold">
            e
            <HolidaySantaHat
              className="absolute rotate-[4deg]"
              style={{ width: '0.74em', height: 'auto', top: '-0.06em', right: '-0.26em' }}
            />
          </span>
          <sup className="text-[0.38em] font-normal text-[#1D1D1F]/40 ml-1.5">®</sup>
        </div>

        <span className="mt-2 text-[9.5px] sm:text-[10px] font-medium uppercase tracking-[0.28em] text-[#6E6E73]">
          Apple Products &amp; More
        </span>

        {/* Barra minimalista estilo boot Apple */}
        <div className="mt-4 w-[124px] sm:w-[144px] h-[2px] rounded-full bg-black/[0.08] overflow-hidden">
          <div
            ref={barRef}
            className="w-full h-full origin-left bg-[#00A82D] rounded-full will-change-transform"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </motion.div>
    </motion.div>
  );
}

export function HeroCinema({ onOpenDrawer }: HeroCinemaProps) {
  const [activeId, setActiveId] = useState<ModelId>('18pmaxglacier');
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [introVisible, setIntroVisible] = useState(false);
  const [stageReady, setStageReady] = useState(false);
  const [loaderDone, setLoaderDone] = useState(false);

  // Pré-carrega os GLBs do unboxing logo após o mount do Hero (mantendo <head> limpo e o timing idêntico)
  useEffect(() => {
    useGLTF.preload(BOX_MODEL_PATH, true);
    useTexture.preload(BOX_SHELL_ATLAS_PATH);
    preloadModelAssets(IPHONE_MODELS[0]);
  }, []);
  const handleStageReady = useCallback(() => setStageReady(true), []);
  const handleLoaderRevealed = useCallback(() => setLoaderDone(true), []);

  // Aquece apenas o Hero flagship imediatamente (sem competir com 4.3 MB de GLBs do Ecossistema durante a queda da caixa!)
  useEffect(() => {
    if (IPHONE_MODELS[0]) preloadModelAssets(IPHONE_MODELS[0]);
  }, []);
  const [freeOrbitReady, setFreeOrbitReady] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const isDraggingRef = useRef(false);
  const [hasChosenModel, setHasChosenModel] = useState(false);
  const [heroCollapsed, setHeroCollapsed] = useState(false);

  const trackRef = useRef<HTMLElement>(null);
  const [isHeroVisible, setIsHeroVisible] = useState(true);

  useEffect(() => {
    const el = trackRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        setIsHeroVisible(entries.some((entry) => entry.isIntersecting));
      },
      { rootMargin: '240px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const heroCollapsedRef = useRef(false);
  const preCollapseHeightRef = useRef(0);
  const sealPopVibratedRef = useRef(false);
  const targetProgressRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const dragYawRef = useRef(0);
  const dragSessionRef = useRef<{ active: boolean; startX: number; startY: number; lastX: number; locked: 'x' | 'y' | null }>({
    active: false, startX: 0, startY: 0, lastX: 0, locked: null,
  });
  const freeOrbitFlagRef = useRef(false);

  const progressRef = useRef<HTMLDivElement>(null);
  const openingRef = useRef<HTMLDivElement>(null);
  const unboxBeatRef = useRef<HTMLDivElement>(null);
  const chapter1Ref = useRef<HTMLDivElement>(null);
  const chapter2Ref = useRef<HTMLDivElement>(null);
  const ctaButtonsRef = useRef<HTMLDivElement>(null);
  const step0Ref = useRef<HTMLSpanElement>(null);
  const step1Ref = useRef<HTMLSpanElement>(null);
  const step2Ref = useRef<HTMLSpanElement>(null);

  const scrollToHeroStep = (targetFraction: number) => {
    const track = trackRef.current;
    if (!track) return;
    const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    const trackTop = track.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: trackTop + scrollable * targetFraction,
      behavior: 'smooth',
    });
  };

  const flagship = HERO_VARIANTS[0];
  const activeModel = IPHONE_MODELS.find((m) => m.id === activeId) ?? IPHONE_MODELS[0];

  // Caixa aparece APENAS na primeira visita ao site (salvo em localStorage após o primeiro unboxing)
  const [allowBoxSession, setAllowBoxSession] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      return window.localStorage.getItem(FIRST_UNBOX_KEY) !== '1';
    } catch {
      return true;
    }
  });
  const unboxedRecordedRef = useRef(false);
  const effectiveShowBox = activeModel.hasBox && allowBoxSession;

  const handleModelSelect = (nextId: ModelId) => {
    setHasChosenModel(true);
    setActiveId(nextId);
    const chosen = IPHONE_MODELS.find((m) => m.id === nextId);
    if (chosen) {
      dispatchFooterContext({
        id: `hero-${chosen.id}`,
        section: 'Destaques 3D',
        breadcrumb: ['iPlease®', 'iPhone', chosen.label],
        highlightLabel: `Modelo em destaque no palco 3D: ${chosen.label}`,
        footnotes: [
          {
            symbol: '*',
            text: `${chosen.label} disponível sob consulta em tempo real pelo WhatsApp oficial da iPlease® (11) 95090-5981.`,
          },
          {
            symbol: '1.',
            text: 'Lacrados Apple com 1 ano de garantia mundial e opção de entrada com seu iPhone usado na Troca Inteligente.',
          },
        ],
        quickLinks: [
          { label: `Reservar ${chosen.label}`, drawerPreset: chosen.label },
          { label: 'Simular Troca', scrollTo: '#upgrade' },
          { label: 'Explorar Vitrine', scrollTo: '#vitrine' },
          { label: 'Ecossistema 3D', scrollTo: '#ecossistema' },
        ],
      });
    }
    // Se já completou o unboxing uma vez nesta visita, não repete a caixa ao trocar de modelo
    if (unboxedRecordedRef.current && allowBoxSession) {
      setAllowBoxSession(false);
    }
  };

  useEffect(() => {
    dragYawRef.current = 0;
  }, [activeId]);

  useEffect(() => {
    setIntroVisible(true);
    const mqMob = window.matchMedia('(max-width: 767px)');
    const mqRed = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMob = () => setIsMobile(mqMob.matches);
    const syncRed = () => setReducedMotion(mqRed.matches);
    syncMob();
    syncRed();
    mqMob.addEventListener('change', syncMob);
    mqRed.addEventListener('change', syncRed);
    return () => {
      mqMob.removeEventListener('change', syncMob);
      mqRed.removeEventListener('change', syncRed);
    };
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    let cachedTrackTop = 0;
    let cachedScrollable = 1;
    const measureTrack = () => {
      const rect = track.getBoundingClientRect();
      cachedTrackTop = rect.top + window.scrollY;
      cachedScrollable = Math.max(1, track.offsetHeight - window.innerHeight);
    };
    measureTrack();

    const readScroll = () => {
      if (heroCollapsedRef.current) {
        targetProgressRef.current = 1;
        return;
      }
      const nextProgress = clamp01((window.scrollY - cachedTrackTop) / cachedScrollable);
      targetProgressRef.current = nextProgress;

      // Micro-vibração tátil no celular exatamente quando o vácuo da caixa cede
      if (!sealPopVibratedRef.current && nextProgress >= 0.065) {
        sealPopVibratedRef.current = true;
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          try {
            navigator.vibrate(10);
          } catch {
            // ignora se não permitido
          }
        }
      }

      // Quando o usuário sai do hero e entra de vez na vitrine abaixo, recolhe o trilho de rolagem
      // do hero para 1 tela (100dvh) com compensação instantânea de scrollY (zero pulo!) — assim,
      // ao voltar para o topo, ele cai direto no Showroom 360° sem precisar rolar tudo de volta!
      // Mantém a altura do trilho estável ao entrar na vitrine (evita salto/recarga para o topo no primeiro scroll)
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const onPointerLeave = () => {
      pointerRef.current.x = 0;
      pointerRef.current.y = 0;
    };

    const onResize = () => {
      measureTrack();
      readScroll();
    };
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    ro?.observe(track);

    readScroll();
    window.addEventListener('scroll', readScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onPointerLeave, { passive: true });

    return () => {
      ro?.disconnect();
      window.removeEventListener('scroll', readScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onPointerLeave);
    };
  }, []);

  // Compensação síncrona de scrollY antes da pintura do browser: recolher o hero gera ZERO pulo na vitrine!
  useLayoutEffect(() => {
    if (!heroCollapsed) return;
    const track = trackRef.current;
    if (!track) return;
    const oldHeight = preCollapseHeightRef.current;
    const newHeight = track.offsetHeight;
    const delta = oldHeight - newHeight;
    if (delta > 0) {
      window.scrollTo({
        top: Math.max(0, window.scrollY - delta),
        behavior: 'instant' as ScrollBehavior,
      });
    }
    targetProgressRef.current = 1;
  }, [heroCollapsed]);

  // Giro 360° EXCLUSIVAMENTE HORIZONTAL com trava de eixo (nunca sequestra o scroll vertical no mobile!)
  const handleStagePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!freeOrbitReady) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragSessionRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      locked: e.pointerType === 'mouse' ? 'x' : null,
    };
    if (e.pointerType === 'mouse') {
      isDraggingRef.current = true;
      setIsDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // fallback silencioso
      }
    }
  };

  const handleStagePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = dragSessionRef.current;
    if (!s.active) return;
    if (s.locked === null) {
      const totalDx = Math.abs(e.clientX - s.startX);
      const totalDy = Math.abs(e.clientY - s.startY);
      if (totalDx < 8 && totalDy < 8) return;
      if (totalDx > totalDy * 1.2) {
        s.locked = 'x';
        s.lastX = e.clientX;
        isDraggingRef.current = true;
        setIsDragging(true);
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {
          // fallback silencioso
        }
      } else {
        s.locked = 'y';
        s.active = false;
        return;
      }
    }
    if (s.locked !== 'x') return;
    const dx = Math.max(-64, Math.min(64, e.clientX - s.lastX));
    s.lastX = e.clientX;
    const sensitivity = isMobile ? 0.01 : 0.0085;
    dragYawRef.current += dx * sensitivity;
  };

  const handleStagePointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = dragSessionRef.current;
    if (!s.active && !isDraggingRef.current) return;
    s.active = false;
    s.locked = null;
    isDraggingRef.current = false;
    setIsDragging(false);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignora se já solto
    }
  };

  const showBoxRef = useRef(effectiveShowBox);
  const lastActiveStepRef = useRef(-1);
  showBoxRef.current = effectiveShowBox;

  const handleProgressTick = useMemo(
    () => (p: number) => {
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }

      if (!unboxedRecordedRef.current && p >= 0.48) {
        unboxedRecordedRef.current = true;
        try {
          window.localStorage.setItem(FIRST_UNBOX_KEY, '1');
        } catch {
          // ignora se storage estiver bloqueado
        }
      }

      const shouldFreeOrbit = p >= 0.72;
      if (shouldFreeOrbit !== freeOrbitFlagRef.current) {
        freeOrbitFlagRef.current = shouldFreeOrbit;
        setFreeOrbitReady(shouldFreeOrbit);
      }

      // Beat 0: Abertura Editorial (p = 0.00 -> 0.15)
      if (openingRef.current) {
        const op = 1 - clamp01((p - 0.015) / 0.11);
        const y = -18 * (1 - op);
        openingRef.current.style.opacity = op.toFixed(3);
        openingRef.current.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      }

      const isBoxFlow = showBoxRef.current;

      // Beat 1: O Despertar + Specs — termina em opacity: 0 (0.59 / 0.38) ANTES do Beat 2 iniciar (margem limpa de 0.025–0.03)
      if (unboxBeatRef.current) {
        const b1InStart = isBoxFlow ? 0.43 : 0.13;
        const b1InDur = isBoxFlow ? 0.06 : 0.07;
        const b1OutStart = isBoxFlow ? 0.545 : 0.33;
        const b1OutDur = isBoxFlow ? 0.045 : 0.05;
        const fadeIn = clamp01((p - b1InStart) / b1InDur);
        const fadeOut = 1 - clamp01((p - b1OutStart) / b1OutDur);
        const op = Math.min(fadeIn, fadeOut);
        const y = 16 * (1 - fadeIn) - 14 * (1 - fadeOut);
        unboxBeatRef.current.style.opacity = op.toFixed(3);
        unboxBeatRef.current.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      }

      // Beat 2: Câmera Pro Fusion — só entra após Beat 1 zerar completamente (0.615 / 0.41) e ZERA antes do Showroom 360°!
      if (chapter1Ref.current) {
        const b2InStart = isBoxFlow ? 0.615 : 0.41;
        const b2InDur = isBoxFlow ? 0.045 : 0.06;
        const b2OutStart = isBoxFlow ? 0.72 : 0.63;
        const b2OutDur = isBoxFlow ? 0.045 : 0.055;
        const fadeIn = clamp01((p - b2InStart) / b2InDur);
        const fadeOut = 1 - clamp01((p - b2OutStart) / b2OutDur);
        const op = Math.min(fadeIn, fadeOut);
        const y = 16 * (1 - fadeIn) - 12 * (1 - fadeOut);
        chapter1Ref.current.style.opacity = op.toFixed(3);
        chapter1Ref.current.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      }

      // Beat 3: Exploração 360° + Conversão (só começa a entrar DEPOIS que o Beat 2 sumiu 100% — zero colisão!)
      // IMPORTANTE: chapter2Ref permanece SEMPRE pointer-events: none para NUNCA bloquear o arraste 360° no iPhone!
      if (chapter2Ref.current) {
        const b3InStart = isBoxFlow ? 0.79 : 0.72;
        const fadeIn = clamp01((p - b3InStart) / 0.09);
        const y = 14 * (1 - fadeIn);
        chapter2Ref.current.style.opacity = fadeIn.toFixed(3);
        chapter2Ref.current.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
        if (ctaButtonsRef.current) {
          ctaButtonsRef.current.style.pointerEvents = fadeIn > 0.45 ? 'auto' : 'none';
        }
      }

      // Pontos de progresso na borda direita — só toca no DOM quando muda de etapa (ZERO reflow/travadinha no Safari!)
      const activeStep = isBoxFlow
        ? p < 0.42
          ? 0
          : p < 0.73
            ? 1
            : 2
        : p < 0.38
          ? 0
          : p < 0.71
            ? 1
            : 2;
      if (activeStep !== lastActiveStepRef.current) {
        lastActiveStepRef.current = activeStep;
        [step0Ref.current, step1Ref.current, step2Ref.current].forEach((el, idx) => {
          if (!el) return;
          const active = idx === activeStep;
          el.style.height = active ? '28px' : '8px';
          el.style.width = '6px';
          el.style.backgroundColor = active ? '#009E2A' : 'rgba(17,17,20,0.34)';
          el.style.boxShadow = active ? '0 0 12px rgba(0, 158, 42, 0.38)' : 'none';
        });
      }
    },
    []
  );

  const waUrl = buildWhatsAppUrl(
    `Olá iPlease! Vim pelo site e quero consultar disponibilidade do ${activeModel.label}.`
  );

  return (
    <section
      id="hero"
      ref={trackRef}
      className={`relative w-full text-[#111114] ${
        heroCollapsed ? 'h-[100dvh] min-h-[100svh]' : 'h-[470svh] md:h-[420vh]'
      }`}
      style={{
        background:
          'radial-gradient(ellipse 80% 70% at 50% 44%, #F2F3F5 0%, #E5E7EB 68%, #DFE2E7 100%)',
      }}
    >
      <CinematicStageLoader stageReady={stageReady} onRevealed={handleLoaderRevealed} />
      <div
        className="sticky top-0 w-full h-[100dvh] min-h-[100svh] overflow-hidden"
        style={{
          background:
            'radial-gradient(ellipse 80% 70% at 50% 44%, #F2F3F5 0%, #E5E7EB 68%, #DFE2E7 100%)',
        }}
      >
        {/* Fundo Atmosférico Vivo (Unicorn Studio + Tipografia Monumental Z-Interleaved) */}
        <LivingStudioBackdrop model={activeModel} reducedMotion={reducedMotion} />

        {/* Palco 3D WebGL nítido (dpr 1.5–2 + antialias -> zero serrilhado!) */}
        <div
          className={`absolute inset-0 z-[2] w-full h-full select-none ${
            freeOrbitReady ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : ''
          }`}
          style={{ touchAction: freeOrbitReady ? 'pan-y' : 'auto' }}
          onPointerDown={handleStagePointerDown}
          onPointerMove={handleStagePointerMove}
          onPointerUp={handleStagePointerEnd}
          onPointerCancel={handleStagePointerEnd}
        >
          <WebGLBoundary
            fallback={
              <div className="w-full h-full flex flex-col items-center justify-center px-6 text-center">
                <img
                  src={flagship.image}
                  alt={activeModel.label}
                  loading="lazy"
                  decoding="async"
                  className="max-h-[48vh] w-auto object-contain drop-shadow-[0_24px_40px_rgba(12,16,28,0.16)]"
                />
                <div className="mt-3 flex items-center gap-2 text-[12px] font-medium text-[#46464C]">
                  <span
                    className="w-2.5 h-2.5 rounded-full border"
                    style={{ backgroundColor: activeModel.swatch, borderColor: activeModel.ring }}
                  />
                  <span>{activeModel.label}</span>
                  <span className="opacity-35">·</span>
                  <span>{activeModel.specs[0]}</span>
                </div>
              </div>
            }
          >
            <Canvas
              frameloop={isHeroVisible ? 'always' : 'never'}
              dpr={isMobile ? [1, 1.75] : [1, 1.5]}
              style={{ background: 'transparent' }}
              camera={{ fov: isMobile ? 38 : 34, near: 0.1, far: 50, position: [0, 0.44, isMobile ? 7.6 : 6.2] }}
              gl={{
                antialias: true,
                alpha: true,
                powerPreference: isMobile ? 'default' : 'high-performance',
                failIfMajorPerformanceCaveat: false,
                toneMapping: THREE.ACESFilmicToneMapping,
                toneMappingExposure: 1.03,
              }}
              onCreated={({ gl }) => {
                gl.setClearColor(0x000000, 0);
                gl.domElement.addEventListener('webglcontextlost', (e) => {
                  e.preventDefault();
                });
              }}
            >
              <HeroStageRig
                activeModel={activeModel}
                showBox={effectiveShowBox}
                targetProgressRef={targetProgressRef}
                pointerRef={pointerRef}
                dragYawRef={dragYawRef}
                isDraggingRef={isDraggingRef}
                reducedMotion={reducedMotion}
                onProgressTick={handleProgressTick}
                onFirstFrameReady={handleStageReady}
                introActive={loaderDone}
              />
            </Canvas>
          </WebGLBoundary>
        </div>

        {/* Pontos de rolagem evidentes e clicáveis na borda direita (somem quando o hero trava no Showroom 360°) */}
        <div
          aria-label="Etapas do hero"
          className={`absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-30 flex flex-col items-center gap-2.5 transition-opacity duration-300 ${
            heroCollapsed ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          {[
            { ref: step0Ref, target: 0.0, label: 'Ir para início' },
            { ref: step1Ref, target: 0.54, label: 'Ir para detalhes' },
            { ref: step2Ref, target: 0.96, label: 'Ir para modo 360°' },
          ].map((dot, idx) => (
            <button
              key={dot.label}
              type="button"
              onClick={() => scrollToHeroStep(dot.target)}
              aria-label={dot.label}
              className="p-1.5 -m-1.5 flex items-center justify-center group"
            >
              <span
                ref={dot.ref}
                className="block w-[6px] rounded-full transition-all duration-300 group-hover:scale-110"
                style={{
                  height: idx === 0 ? '28px' : '8px',
                  backgroundColor: idx === 0 ? '#009E2A' : 'rgba(17,17,20,0.34)',
                  boxShadow: idx === 0 ? '0 0 12px rgba(0, 158, 42, 0.38)' : 'none',
                }}
              />
            </button>
          ))}
        </div>

        {/* Gradiente claro editorial na faixa inferior */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-32 sm:h-40 pointer-events-none z-[5]"
          style={{
            background:
              'linear-gradient(180deg, rgba(227,229,233,0) 0%, rgba(227,229,233,0.72) 65%, rgba(227,229,233,0.96) 100%)',
          }}
        />

        {/* Beat 0 — Abertura Editorial Apple + Guia Intuitivo de Rolagem */}
        <div
          ref={openingRef}
          className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-between pt-[4.2rem] sm:pt-[4.65rem] pb-[4.5rem] sm:pb-[1.15rem] px-5 sm:px-10 will-change-transform"
        >
          <div className="text-center max-w-2xl mx-auto">
            <h1 className="font-display font-semibold leading-[1.03] text-[2rem] sm:text-[3.05rem] md:text-[3.55rem] text-[#111114]">
              <span className="inline-flex flex-wrap justify-center gap-x-[0.26em] overflow-hidden">
                {['O', 'seu', 'novo', 'iPhone'].map((word, idx) => (
                  <motion.span
                    key={word}
                    className="inline-block tracking-[-0.04em] will-change-transform"
                    initial={{ y: '115%', opacity: 0 }}
                    animate={
                      loaderDone
                        ? { y: '0%', opacity: 1 }
                        : { y: '115%', opacity: 0 }
                    }
                    transition={{
                      duration: 0.48,
                      delay: 0.02 + idx * 0.045,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    {word}
                  </motion.span>
                ))}
              </span>
              <span className="inline-flex justify-center gap-x-[0.26em] overflow-hidden mt-0.5 w-full">
                {['está', 'aqui.'].map((word, idx) => (
                  <motion.span
                    key={word}
                    className="inline-block text-[#009E2A] tracking-[-0.035em] will-change-transform"
                    initial={{ y: '115%', opacity: 0 }}
                    animate={
                      loaderDone
                        ? { y: '0%', opacity: 1 }
                        : { y: '115%', opacity: 0 }
                    }
                    transition={{ duration: 0.52, delay: 0.18 + idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {word}
                  </motion.span>
                ))}
              </span>
            </h1>
          </div>

          {/* Guia visual intuitivo de rolagem: no mobile intacto embaixo; no desktop alinhado na barra inferior sem jamais invadir a tela do iPhone */}
          <div className="max-w-[1380px] w-full mx-auto flex flex-col items-center pb-4 sm:pb-3.5">
            <div className="flex sm:hidden flex-col items-center gap-1">
              <span className="text-[10.5px] font-medium tracking-[0.06em] uppercase text-[#46464C]">
                {effectiveShowBox ? 'Deslize para abrir a caixa' : 'Deslize para explorar'}
              </span>
              <span className="relative w-[1px] h-4 bg-black/15 overflow-hidden rounded-full">
                <motion.span
                  animate={reducedMotion ? {} : { y: ['-100%', '220%'] }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: [0.4, 0, 0.2, 1] }}
                  className="absolute inset-x-0 top-0 h-2 bg-[#009E2A] rounded-full"
                />
              </span>
              <span className="mt-1 text-[10.5px] tracking-[-0.01em] text-[#6E6E73]">
                <span className="font-light text-[#00A82D]">i</span>
                <span className="font-semibold text-[#1D1D1F]">Please</span>
                <sup className="text-[0.65em] opacity-50">®</sup> · Jundiaí &amp; Campo Limpo
              </span>
            </div>

            <div className="hidden sm:grid w-full grid-cols-3 items-center text-[11.5px] tracking-[-0.01em] text-[#6E6E73]">
              <span className="justify-self-start">
                <span className="font-light text-[#00A82D]">i</span>
                <span className="font-semibold text-[#1D1D1F]">Please</span>
                <sup className="text-[0.65em] opacity-50 mr-1.5">®</sup>· Campo Limpo Paulista &amp; Jundiaí
              </span>
              <div className="justify-self-center inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/75 md:backdrop-blur-md border border-black/[0.07] shadow-[0_4px_14px_rgba(17,17,20,0.05)] text-[10.5px] font-semibold tracking-[0.09em] uppercase text-[#2C2C30]">
                <span>{effectiveShowBox ? 'Role para abrir a caixa' : 'Role para explorar'}</span>
                <span className="relative w-[1.5px] h-3.5 bg-black/15 overflow-hidden rounded-full">
                  <motion.span
                    animate={reducedMotion ? {} : { y: ['-100%', '220%'] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: [0.4, 0, 0.2, 1] }}
                    className="absolute inset-x-0 top-0 h-2 bg-[#009E2A] rounded-full"
                  />
                </span>
              </div>
              <span className="justify-self-end">{activeModel.label}</span>
            </div>
          </div>
        </div>

        {/* Beat 1 — O Despertar OLED + Especificações Reais (zero legendas de IA, specs com presença Apple) */}
        <div
          ref={unboxBeatRef}
          style={{ opacity: 0 }}
          className="absolute inset-0 z-10 pointer-events-none flex flex-col justify-start md:justify-center pt-[4.8rem] sm:pt-[5.2rem] md:pt-0 px-5 sm:px-10 will-change-transform"
        >
          <div className="max-w-[1380px] w-full mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="max-w-[340px] sm:max-w-[390px] mx-auto md:mx-0 text-center md:text-left">
              <h2 className="font-display font-semibold tracking-[-0.038em] leading-[1.06] text-[1.55rem] sm:text-[2.25rem] md:text-[2.5rem] text-[#111114]">
                {activeModel.unboxHeadline}
              </h2>
            </div>

            {/* Especificações limpas e maiores (sem números 01/02/03 nem caixas) */}
            <div className="flex flex-wrap md:flex-nowrap items-center justify-center md:flex-col md:items-end gap-x-3 gap-y-1 sm:gap-5 md:gap-4 text-[11.5px] sm:text-[15px] md:text-[16.5px] font-medium text-[#2C2C30]">
              {activeModel.specs.map((spec, idx) => (
                <div key={spec} className="flex items-center gap-2.5">
                  {idx > 0 && <span className="md:hidden w-[1px] h-3.5 bg-black/15" />}
                  <span className="tracking-[-0.018em] whitespace-nowrap">{spec}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Beat 2 — Engenharia & Detalhes (no mobile fica LIMPO no topo enquanto o iPhone desce -> zero colisão!) */}
        <div
          ref={chapter1Ref}
          style={{ opacity: 0 }}
          className="absolute inset-0 z-10 pointer-events-none flex items-start md:items-center pt-[4.8rem] sm:pt-[5.2rem] md:pt-0 px-5 sm:px-10 will-change-transform"
        >
          <div className="max-w-[1380px] w-full mx-auto flex flex-col md:flex-row md:items-center md:justify-end gap-4">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeModel.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-[340px] sm:max-w-[390px] mx-auto md:mx-0 text-center md:text-right"
              >
                <h2 className="font-display font-semibold tracking-[-0.04em] leading-[1.06] text-[1.55rem] sm:text-[2.4rem] md:text-[2.65rem] text-[#111114]">
                  {activeModel.chapterTitle}
                </h2>
                <p className="mt-2.5 sm:mt-3 text-[13px] sm:text-[15px] leading-[1.52] text-[#52525B]">
                  {activeModel.chapterSubtitle}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Beat 3 — SHOWROOM FINAL 360° (a tela mais forte do hero: identidade dinâmica do modelo + specs + 360° + CTAs!) */}
        <div
          ref={chapter2Ref}
          style={{ opacity: 0, pointerEvents: 'none' }}
          className="absolute inset-0 z-20 flex flex-col justify-between pt-[4.4rem] sm:pt-[5.4rem] pb-[4.5rem] sm:pb-5 px-4 sm:px-10 will-change-transform pointer-events-none"
        >
          {/* Topo no Mobile / Laterais Editoriais no Desktop — atualiza ao vivo quando troca no dial! */}
          <div className="max-w-[1380px] w-full mx-auto flex flex-col md:flex-row md:items-start md:justify-between gap-3 md:mt-auto md:mb-auto pointer-events-none">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeModel.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-[340px] md:max-w-[330px] mx-auto md:mx-0 text-center md:text-left"
              >
                <div className="inline-flex items-center gap-2 text-[11.5px] sm:text-[13px] font-medium text-[#52525B]">
                  <span
                    className="w-2.5 h-2.5 rounded-full border shrink-0"
                    style={{ backgroundColor: activeModel.swatch, borderColor: activeModel.ring }}
                  />
                  <span>{activeModel.label}</span>
                  <span className="text-black/25">·</span>
                  <span className="text-[#008A24] font-semibold">Pronta entrega</span>
                </div>
                <h2 className="mt-1 font-display font-semibold tracking-[-0.04em] leading-[1.06] text-[1.4rem] sm:text-[2.1rem] md:text-[2.4rem] text-[#111114]">
                  {activeModel.showroomHeadline}
                </h2>
                <p className="md:hidden mt-1.5 text-[11.5px] font-medium text-[#58585E]">
                  Lacrado · Garantia Apple 1 ano · Aceitamos seu usado
                </p>
                <p className="hidden md:block mt-3 text-[14.5px] leading-[1.52] text-[#58585E]">
                  {activeModel.showroomPitch}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Coluna direita no desktop: diferenciais de confiança iPlease que geram decisão imediata */}
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeModel.id}-trust`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="hidden md:flex flex-col items-end text-right max-w-[320px] gap-3"
              >
                <div className="flex flex-col items-end gap-2.5 text-[15px] font-medium text-[#1D1D20]">
                  <span className="inline-flex items-center gap-2 tracking-[-0.015em]">
                    <span>Lacrado · Garantia Apple de 1 ano</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#009E2A]" />
                  </span>
                  <span className="inline-flex items-center gap-2 tracking-[-0.015em]">
                    <span>Seu iPhone usado entra na troca</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#009E2A]" />
                  </span>
                  <span className="inline-flex items-center gap-2 tracking-[-0.015em]">
                    <span>Retirada hoje · Campo Limpo e Jundiaí</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-[#009E2A]" />
                  </span>
                </div>
                <span className="w-10 h-[1px] bg-black/15 my-0.5" />
                <p className="text-[12.5px] leading-[1.45] text-[#6E6E73]">
                  {activeModel.specs.join(' · ')}
                </p>
                <span className="text-[11px] font-medium text-[#6E6E73]">
                  <span className="font-light text-[#00A82D]">i</span>
                  <span className="font-semibold text-[#1D1D1F]">Please</span>
                  <sup className="text-[0.65em] opacity-50">®</sup> · @ipleaseoficial
                </span>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Rodapé do Showroom: dica 360° limpa + CTAs fortes */}
          <div className="max-w-[1380px] w-full mx-auto flex flex-col items-center text-center pointer-events-none">
            <div
              className={`mb-2 sm:mb-1.5 inline-flex items-center gap-1.5 text-[11.5px] sm:text-[12px] font-medium tracking-[0.015em] text-[#46464C] transition-opacity duration-500 ${
                freeOrbitReady ? 'opacity-100' : 'opacity-0'
              }`}
            >
              <MoveHorizontal className="w-3.5 h-3.5 text-[#009E2A]" />
              <span>Arraste o iPhone para girar 360°</span>
            </div>

            <div ref={ctaButtonsRef} style={{ pointerEvents: 'none' }} className="mt-2 sm:mt-1.5 flex flex-nowrap sm:flex-wrap items-center justify-center gap-2 sm:gap-3">
              <motion.button
                type="button"
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                onClick={() => onOpenDrawer(activeModel.label)}
                className="group inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[42px] rounded-full bg-[#111114] text-white px-4 sm:px-6 py-2.5 sm:py-3 text-[12px] sm:text-[13.5px] font-semibold hover:bg-[#009E2A] shadow-[0_8px_24px_rgba(17,17,20,0.16)] transition-colors whitespace-nowrap"
              >
                <span>{isMobile ? 'Garantir o meu' : activeModel.ctaLabel}</span>
                <RedrawnArrowIcon />
              </motion.button>

              <motion.a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -2, scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                className="group inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[42px] rounded-full border border-black/15 bg-white/90 md:backdrop-blur-md px-4 sm:px-6 py-2.5 sm:py-3 text-[12px] sm:text-[13.5px] font-semibold text-[#111114] hover:border-black/35 shadow-[0_6px_18px_rgba(17,17,20,0.06)] transition-colors whitespace-nowrap"
              >
                <span>{isMobile ? 'WhatsApp' : 'Falar no WhatsApp'}</span>
                <RedrawnArrowIcon />
              </motion.a>
            </div>
          </div>
        </div>



        {/* Véu de fade cinematográfico contínuo para a seção seguinte */}
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-28 sm:h-36 z-10 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(245,245,247,0) 0%, rgba(245,245,247,0.22) 38%, rgba(245,245,247,0.76) 76%, #F5F5F7 100%)',
          }}
        />
        <div ref={progressRef} className="hidden" aria-hidden="true" />
      </div>
    </section>
  );
}
