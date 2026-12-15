import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/brand';
import { dispatchFooterContext, IPLEASE_NAVIGATE_EVENT, type IPleaseNavigateDetail } from '../lib/footerContext';
import { usePageScrollLocked } from '../hooks/usePageScrollLocked';
import { PhysicsRgbText, type RgbPaletteKey } from './PhysicsRgbText';
import { AppleDotNavPill } from './AppleDotNavPill';

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });
const DRACO_DECODER_PATH = '/draco/';

export interface EcosystemCinemaProps {
  onOpenDrawer: (presetModel?: string) => void;
}

interface FinishOption {
  name: string;
  swatchHex: string;
  materialHex: string;
  backpanelHex?: string;
  logoHex?: string;
  metalness: number;
  roughness: number;
}

interface DeviceLightingProfile {
  ambient: number;
  hemi: number;
  key: number;
  fill: number;
  rim: number;
  domeHex: string;
  envIntensity: number;
  exposure: number;
}

interface EcosystemPillar {
  id: 'iphone' | 'macbook' | 'ipad' | 'watch' | 'airpods';
  shortLabel: string;
  title: string;
  headline: string;
  specs: [string, string, string];
  image: string;
  modelPath: string;
  stageScale: number;
  stageOffsetY: number;
  shadowWidth: number;
  shadowDepth: number;
  accentHex: string;
  textGradient: string;
  auraSoft: string;
  initialYaw: number;
  initialPitch: number;
  spinSpeed: number;
  lighting: DeviceLightingProfile;
  finishes: FinishOption[];
  ctaPreset: string;
  waMessage: string;
}

const ECOSYSTEM_PILLARS: EcosystemPillar[] = [
  {
    id: 'iphone',
    shortLabel: 'iPhone',
    title: 'iPhone 18 Pro Max',
    headline: 'O centro do seu ecossistema Apple: AirDrop instantâneo, Continuidade e câmera Pro.',
    specs: ['Chip A20 Pro', 'ProMotion 120 Hz', 'Até 40h bateria'],
    image: '/catalog/iphone-18-pro-prateado.webp',
    modelPath: '/models/18pmaxsilver.glb',
    stageScale: 2.52,
    stageOffsetY: 0.08,
    shadowWidth: 2.25,
    shadowDepth: 1.45,
    accentHex: '#00A82D',
    textGradient: 'linear-gradient(95deg, #1D1D1F 0%, #515154 55%, #00A82D 100%)',
    auraSoft: 'rgba(148, 163, 184, 0.11)',
    initialYaw: -0.32,
    initialPitch: 0,
    spinSpeed: 0.32,
    lighting: {
      ambient: 0.44,
      hemi: 0.76,
      key: 1.42,
      fill: 0.74,
      rim: 1.24,
      domeHex: '#A6B0BF',
      envIntensity: 1.12,
      exposure: 1.03,
    },
    finishes: [
      {
        name: 'Prateado',
        swatchHex: '#E4E7EC',
        materialHex: '#DCE0E6',
        backpanelHex: '#ECEEF2',
        logoHex: '#CFD4DC',
        metalness: 0.78,
        roughness: 0.44,
      },
      {
        name: 'Glacial',
        swatchHex: '#A3BDD6',
        materialHex: '#9EB6CE',
        backpanelHex: '#C2D4E6',
        logoHex: '#A6BCD3',
        metalness: 0.78,
        roughness: 0.44,
      },
      {
        name: 'Preto',
        swatchHex: '#26272B',
        materialHex: '#46484E',
        backpanelHex: '#34363B',
        logoHex: '#4A4D54',
        metalness: 0.62,
        roughness: 0.36,
      },
    ],
    ctaPreset: 'iPhone 18 Pro Max (Prateado)',
    waMessage: 'Olá iPlease! Quero consultar disponibilidade e valores do iPhone 18 Pro Max Prateado hoje.',
  },
  {
    id: 'macbook',
    shortLabel: 'MacBook Pro',
    title: 'MacBook Pro',
    headline: 'Copie no iPhone, cole no Mac e espelhe sua tela em tempo real.',
    specs: ['Chip M4 / M5', 'Liquid Retina XDR', 'Até 24h bateria'],
    image: '/catalog/macbook-pro-preto.webp',
    modelPath: '/models/macbook-pro-m5-max.glb',
    stageScale: 2.85,
    stageOffsetY: 0.08,
    shadowWidth: 3.9,
    shadowDepth: 2.3,
    accentHex: '#00A82D',
    textGradient: 'linear-gradient(95deg, #008F26 0%, #00B86B 52%, #0284C7 100%)',
    auraSoft: 'rgba(0, 168, 45, 0.08)',
    initialYaw: -0.35,
    initialPitch: 0.16,
    spinSpeed: 0.28,
    lighting: {
      ambient: 0.36,
      hemi: 0.66,
      key: 1.32,
      fill: 0.62,
      rim: 1.08,
      domeHex: '#9AA3B2',
      envIntensity: 1.02,
      exposure: 1.03,
    },
    finishes: [
      { name: 'Preto Espacial', swatchHex: '#25282E', materialHex: '#2D323B', metalness: 0.72, roughness: 0.36 },
      { name: 'Prateado', swatchHex: '#C6CBD4', materialHex: '#CFD4DC', metalness: 0.68, roughness: 0.34 },
      { name: 'Meia-Noite', swatchHex: '#1D293B', materialHex: '#223046', metalness: 0.72, roughness: 0.36 },
    ],
    ctaPreset: 'MacBook Pro (Lacrado)',
    waMessage: 'Olá iPlease! Quero consultar disponibilidade e valores do MacBook Pro / MacBook Air hoje.',
  },
  {
    id: 'ipad',
    shortLabel: 'iPad Pro',
    title: 'iPad Pro',
    headline: 'Segunda tela sem fio com Sidecar, Controle Universal e Apple Pencil Pro.',
    specs: ['Ultra Retina XDR', 'Apple Silicon', 'Apple Pencil Pro'],
    image: '/catalog/ipad-pro-prateado.webp',
    modelPath: '/models/ipad-pro.glb',
    stageScale: 2.78,
    stageOffsetY: 0.1,
    shadowWidth: 2.7,
    shadowDepth: 1.5,
    accentHex: '#6D5CE7',
    textGradient: 'linear-gradient(95deg, #4F46E5 0%, #8B5CF6 52%, #EC4899 100%)',
    auraSoft: 'rgba(109, 92, 231, 0.09)',
    initialYaw: Math.PI - 0.28,
    initialPitch: 0.08,
    spinSpeed: 0.3,
    lighting: {
      ambient: 0.36,
      hemi: 0.66,
      key: 1.32,
      fill: 0.62,
      rim: 1.06,
      domeHex: '#96A0B0',
      envIntensity: 1.0,
      exposure: 1.03,
    },
    finishes: [
      { name: 'Preto Espacial', swatchHex: '#262930', materialHex: '#30353F', metalness: 0.68, roughness: 0.36 },
      { name: 'Prateado', swatchHex: '#C8CDD6', materialHex: '#CFD4DC', metalness: 0.64, roughness: 0.34 },
      { name: 'Estelar', swatchHex: '#DDD6C9', materialHex: '#DCD4C6', metalness: 0.62, roughness: 0.35 },
    ],
    ctaPreset: 'iPad Pro + Ecossistema',
    waMessage: 'Olá iPlease! Quero consultar disponibilidade e valores do iPad Pro hoje.',
  },
  {
    id: 'watch',
    shortLabel: 'Apple Watch',
    title: 'Apple Watch Ultra',
    headline: 'Desbloqueie o Mac pelo pulso e aprove pagamentos e notificações sem tocar na tela.',
    specs: ['Titânio 49 mm', 'Safira · GPS Duplo', 'Series 12 & Ultra'],
    image: '/catalog/watch-ultra-natural.webp?v=2',
    modelPath: '/models/apple-watch.glb',
    stageScale: 2.58,
    stageOffsetY: 0.1,
    shadowWidth: 2.3,
    shadowDepth: 1.5,
    accentHex: '#0284C7',
    textGradient: 'linear-gradient(95deg, #0284C7 0%, #0EA5E9 50%, #F97316 100%)',
    auraSoft: 'rgba(2, 132, 199, 0.09)',
    initialYaw: -0.4,
    initialPitch: 0.12,
    spinSpeed: 0.35,
    lighting: {
      ambient: 0.36,
      hemi: 0.68,
      key: 1.38,
      fill: 0.64,
      rim: 1.1,
      domeHex: '#8E97A6',
      envIntensity: 1.06,
      exposure: 1.04,
    },
    finishes: [
      { name: 'Titânio Natural', swatchHex: '#C6C0B6', materialHex: '#C2BAAF', metalness: 0.78, roughness: 0.33 },
      { name: 'Titânio Preto', swatchHex: '#24272D', materialHex: '#262930', metalness: 0.82, roughness: 0.31 },
      { name: 'Titânio Dourado', swatchHex: '#D8C29F', materialHex: '#D2BC96', metalness: 0.8, roughness: 0.3 },
    ],
    ctaPreset: 'Apple Watch Ultra / Series 12',
    waMessage: 'Olá iPlease! Quero consultar modelos e valores do Apple Watch Ultra e Series 12.',
  },
  {
    id: 'airpods',
    shortLabel: 'AirPods',
    title: 'AirPods Pro 3',
    headline: 'O melhor Cancelamento Ativo de Ruído do mundo com Áudio Espacial e troca instantânea.',
    specs: ['Cancelamento Ativo 2x', 'Áudio Espacial', 'Até 8h de áudio'],
    image: '/catalog/airpods-pro-3.webp',
    modelPath: '/models/airpods-pro.glb',
    stageScale: 2.48,
    stageOffsetY: 0.08,
    shadowWidth: 2.5,
    shadowDepth: 1.6,
    accentHex: '#EA580C',
    textGradient: 'linear-gradient(95deg, #EA580C 0%, #F97316 50%, #EC4899 100%)',
    auraSoft: 'rgba(234, 88, 12, 0.08)',
    initialYaw: -0.28,
    initialPitch: 0.14,
    spinSpeed: 0.33,
    lighting: {
      ambient: 0.26,
      hemi: 0.52,
      key: 1.14,
      fill: 0.44,
      rim: 0.84,
      domeHex: '#BAC3D0',
      envIntensity: 0.70,
      exposure: 0.95,
    },
    // AirPods Pro 3 em Branco Porcelana de estúdio (volume real contra o fundo claro, sem estourar branco nem ficar cinza massinha)
    finishes: [
      { name: 'Branco', swatchHex: '#EAECEF', materialHex: '#E2E5EC', metalness: 0.04, roughness: 0.22 },
    ],
    ctaPreset: 'AirPods Pro 3 / AirPods Max',
    waMessage: 'Olá iPlease! Quero consultar disponibilidade e valores dos AirPods Pro 3, AirPods 4 e AirPods Max.',
  },
];

const MACBOOK_BODY_MATS = new Set([
  'lmWQsEjxpsebDlK',
  'PaletteMaterial001',
  'PaletteMaterial002',
  'PaletteMaterial003',
  'PaletteMaterial006',
  'PaletteMaterial008',
  'PaletteMaterial009',
  'CRQixVLpahJzhJc',
  'LpqXZqhaGCeSzdu',
  'iyDJFXmHelnMTbD',
  'YYwBgwvcyZVOOAA',
]);

const IPAD_BODY_MATS = new Set(['case', 'LTE1', 'material_18']);

const WATCH_BODY_MATS = new Set([
  'LMTUXYhSYYJrnsy_0',
  'edhWAPEBZsqCLTg',
  'YtajTVWccmKRZBL',
  'GXPSJdzybTrBefY',
  'CdZJpyOXLDMygZg',
  'GvXrALMIeaGmIJo',
  'KjETpDnldvdbNBw',
  'vqobCvtAVyNLbeh',
]);

const AIRPODS_BODY_MATS = new Set([
  'HsvhXbFCGvnKLqR',
  'uxJORKAoxKXCbDN',
  'WwrjthXqFCMqrXz',
  'IeVHhwRkexGaklQ',
]);

function formatPtBrDate(now: Date): string {
  try {
    const raw = new Intl.DateTimeFormat('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
    }).format(now);
    return raw.charAt(0).toUpperCase() + raw.slice(1);
  } catch {
    return 'Sexta-feira, 11 de dezembro';
  }
}

function createSoftShadowTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 6, size / 2, size / 2, size * 0.44);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.34)');
  grad.addColorStop(0.38, 'rgba(15, 23, 42, 0.16)');
  grad.addColorStop(0.72, 'rgba(15, 23, 42, 0.04)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function drawLiveAppleLockScreen(
  canvas: HTMLCanvasElement,
  bgImage: CanvasImageSource | null,
  mode: 'iphone' | 'ipad' | 'macbook',
  flipBgY = false
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const fallbackGrad = ctx.createLinearGradient(0, 0, w, h);
  fallbackGrad.addColorStop(0, '#0B1220');
  fallbackGrad.addColorStop(0.5, '#1B2A47');
  fallbackGrad.addColorStop(1, '#090D16');
  ctx.fillStyle = fallbackGrad;
  ctx.fillRect(0, 0, w, h);

  if (bgImage) {
    const imgW = (bgImage as HTMLImageElement).naturalWidth || (bgImage as HTMLImageElement).width || w;
    const imgH = (bgImage as HTMLImageElement).naturalHeight || (bgImage as HTMLImageElement).height || h;
    if (imgW > 0 && imgH > 0) {
      const scale = Math.max(w / imgW, h / imgH);
      const dw = imgW * scale;
      const dh = imgH * scale;
      ctx.save();
      if (flipBgY) {
        ctx.translate(0, h);
        ctx.scale(1, -1);
      }
      ctx.drawImage(bgImage, (w - dw) / 2, (h - dh) / 2, dw, dh);
      ctx.restore();
    }
  }

  // Scrim suave no topo para legibilidade Apple Keynote sem escurecer o wallpaper
  const topScrim = ctx.createLinearGradient(0, 0, 0, h * 0.44);
  topScrim.addColorStop(0, mode === 'macbook' ? 'rgba(5, 8, 16, 0.38)' : 'rgba(5, 8, 16, 0.42)');
  topScrim.addColorStop(0.6, 'rgba(5, 8, 16, 0.14)');
  topScrim.addColorStop(1, 'rgba(5, 8, 16, 0)');
  ctx.fillStyle = topScrim;
  ctx.fillRect(0, 0, w, h * 0.44);

  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const dateLabel = formatPtBrDate(now);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Data oficial Apple (espaçamento limpo e zero sobreposição com o relógio no mobile e desktop)
  ctx.shadowColor = 'rgba(0, 0, 0, 0.34)';
  ctx.shadowBlur = Math.round(w * 0.012);
  ctx.shadowOffsetY = Math.round(w * 0.002);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
  const dateSize =
    mode === 'iphone'
      ? Math.round(w * 0.043)
      : mode === 'ipad'
        ? Math.round(w * 0.036)
        : Math.round(h * 0.044);
  const dateY = mode === 'iphone' ? h * 0.132 : mode === 'ipad' ? h * 0.125 : h * 0.172;
  ctx.font = `500 ${dateSize}px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif`;
  ctx.fillText(dateLabel, w * 0.5, dateY);

  // Relógio oficial Apple Retina em tempo real
  ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
  ctx.shadowBlur = Math.round(w * 0.022);
  ctx.shadowOffsetY = Math.round(w * 0.004);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.98)';
  const timeSize =
    mode === 'iphone'
      ? Math.round(w * 0.235)
      : mode === 'ipad'
        ? Math.round(w * 0.175)
        : Math.round(h * 0.215);
  const timeY = mode === 'iphone' ? h * 0.232 : mode === 'ipad' ? h * 0.238 : h * 0.315;
  ctx.font = `600 ${timeSize}px -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif`;
  ctx.fillText(`${hh}:${mm}`, w * 0.5, timeY);
  ctx.restore();

  if (mode === 'ipad' || mode === 'iphone') {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
    const barW = w * 0.34;
    const barH = Math.max(6, Math.round(w * 0.008));
    const bx = (w - barW) / 2;
    const by = h - Math.round(h * 0.022);
    ctx.beginPath();
    ctx.roundRect(bx, by, barW, barH, barH / 2);
    ctx.fill();
  }
}

class StageWebGLBoundary extends Component<
  { fallback: ReactNode; children: ReactNode; resetKey?: string },
  { hasError: boolean }
> {
  constructor(props: { fallback: ReactNode; children: ReactNode; resetKey?: string }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidUpdate(prevProps: { resetKey?: string }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false });
    }
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function LivingDeviceLighting({
  lighting,
  reducedMotion,
  isMobile,
}: {
  lighting: DeviceLightingProfile;
  reducedMotion: boolean;
  isMobile: boolean;
}) {
  const movingKeyRef = useRef<THREE.DirectionalLight>(null);
  const movingRimRef = useRef<THREE.DirectionalLight>(null);
  const tRef = useRef(0);

  useFrame(({ gl }, rawDelta) => {
    const dt = Math.min(0.033, Math.max(0.001, rawDelta));
    gl.toneMappingExposure += (lighting.exposure - gl.toneMappingExposure) * (1 - Math.exp(-6 * dt));

    if (reducedMotion) return;
    tRef.current += dt * 0.52;
    if (movingKeyRef.current) {
      movingKeyRef.current.position.set(
        Math.cos(tRef.current) * 6.5,
        5.5 + Math.sin(tRef.current * 0.7) * 1.2,
        Math.sin(tRef.current) * 5.2 + 2.5
      );
    }
    if (movingRimRef.current) {
      movingRimRef.current.position.set(
        -Math.cos(tRef.current * 0.8) * 6.0,
        3.8,
        -5.5 + Math.sin(tRef.current * 0.8) * 2.2
      );
    }
  });

  return (
    <>
      <ambientLight intensity={lighting.ambient} color="#FBFBFD" />
      <hemisphereLight args={['#FFFFFF', '#C6CCD6', lighting.hemi]} />
      <directionalLight ref={movingKeyRef} position={[5.5, 6.2, 5.5]} intensity={lighting.key} color="#FFFDF8" />
      <directionalLight position={[-5.5, 3.2, 3.8]} intensity={lighting.fill} color="#EDF3FC" />
      <directionalLight ref={movingRimRef} position={[0, 4.2, -6.5]} intensity={lighting.rim} color="#F6F9FF" />

      {/* Ambiente de estúdio suave em alta resolução (256/128) com difusores circulares — zero reflexo quadriculado! */}
      <Environment resolution={isMobile ? 128 : 256} frames={1} environmentIntensity={lighting.envIntensity}>
        <mesh scale={100}>
          <sphereGeometry args={[1, 32, 32]} />
          <meshBasicMaterial color={lighting.domeHex} side={THREE.BackSide} />
        </mesh>

        {/* Softbox principal difuso quente-neutro */}
        <Lightformer
          form="circle"
          intensity={1.75}
          color="#FFFDF9"
          scale={[16, 16, 1]}
          position={[8, 6, 7]}
          rotation={[0.25, -0.72, 0]}
        />
        {/* Preenchimento lateral suave frio-neutro */}
        <Lightformer
          form="circle"
          intensity={1.35}
          color="#EEF4FF"
          scale={[18, 18, 1]}
          position={[-9, 3.5, 6]}
          rotation={[0.12, 0.82, 0]}
        />
        {/* Contraluz orgânico para recorte de bordas */}
        <Lightformer
          form="circle"
          intensity={1.65}
          color="#FFFFFF"
          scale={[18, 14, 1]}
          position={[0, 4.5, -10]}
          rotation={[-0.2, Math.PI, 0]}
        />
        {/* Rebatedor de teto amplo (simula estúdio fotográfico real) */}
        <Lightformer
          form="circle"
          intensity={1.15}
          color="#FFFFFF"
          scale={[24, 24, 1]}
          position={[0, 12, 1]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        {/* Rebatedor suave de mesa na base */}
        <Lightformer
          form="circle"
          intensity={0.55}
          color="#DCE2EC"
          scale={[26, 26, 1]}
          position={[0, -9, 2]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </Environment>
    </>
  );
}

function LivingGravityDevice({
  pillar,
  activeFinish,
  impulseNonce,
  scrollProgressRef,
  dragDeltaRef,
  isDraggingRef,
  pointerTiltRef,
  isMobile,
  reducedMotion,
  isPaused = false,
  isActive = true,
  onReady,
}: {
  pillar: EcosystemPillar;
  activeFinish: FinishOption;
  impulseNonce: number;
  scrollProgressRef: React.MutableRefObject<number>;
  dragDeltaRef: React.MutableRefObject<number>;
  isDraggingRef: React.MutableRefObject<boolean>;
  pointerTiltRef: React.MutableRefObject<{ x: number; y: number }>;
  isMobile: boolean;
  reducedMotion: boolean;
  isPaused?: boolean;
  isActive?: boolean;
  onReady?: (pillarId: string) => void;
}) {
  const { scene } = useGLTF(pillar.modelPath, DRACO_DECODER_PATH);
  const rigRef = useRef<THREE.Group>(null);
  const shadowRef = useRef<THREE.Mesh>(null);

  const posYRef = useRef(reducedMotion ? pillar.stageOffsetY : pillar.stageOffsetY + 1.35);
  const velYRef = useRef(0);
  const yawRef = useRef(pillar.initialYaw);
  const targetYawRef = useRef(pillar.initialYaw);
  const angVelYRef = useRef(0);
  const pitchRef = useRef(pillar.initialPitch);
  const smoothTiltRef = useRef({ x: 0, y: 0 });
  const smoothScrollRef = useRef(0.5);
  const clockRef = useRef(0);
  const enterProgressRef = useRef(reducedMotion ? 1 : 0);

  useEffect(() => {
    if (!isActive) return;
    posYRef.current = pillar.stageOffsetY;
    velYRef.current = 0;
    yawRef.current = pillar.initialYaw;
    targetYawRef.current = pillar.initialYaw;
    angVelYRef.current = reducedMotion ? 0 : pillar.spinSpeed;
    pitchRef.current = pillar.initialPitch;
    enterProgressRef.current = reducedMotion ? 1 : 0;
  }, [isActive, pillar.id, pillar.stageOffsetY, pillar.initialYaw, pillar.initialPitch, pillar.spinSpeed, reducedMotion]);

  useEffect(() => {
    if (impulseNonce === 0 || reducedMotion) return;
    velYRef.current += 1.45;
    angVelYRef.current += 0.9;
  }, [impulseNonce, reducedMotion]);

  const {
    solidScene,
    normScale,
    centerOffset,
    shadowTex,
    tintableMaterials,
    liveScreenRef,
    airpodsLedRef,
    disposableResources,
  } = useMemo(() => {
    const sClone = scene.clone(true);
    const disposables: Array<{ dispose: () => void }> = [];
    const tintTargets: Array<{ mat: THREE.MeshStandardMaterial; role: 'metal' | 'backpanel' | 'antenna' | 'logo' }> = [];
    let liveScreen: {
      canvas: HTMLCanvasElement;
      texture: THREE.CanvasTexture;
      mode: 'iphone' | 'ipad' | 'macbook';
      bgImage: CanvasImageSource | null;
      flipBgY?: boolean;
    } | null = null;

    sClone.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(sClone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const maxDim = Math.max(size.x, size.y, size.z) || 1;
    const scale = pillar.stageScale / maxDim;

    const sTex = createSoftShadowTexture();
    if (sTex) disposables.push(sTex);

    if ((pillar.id === 'ipad' || pillar.id === 'iphone') && typeof document !== 'undefined') {
      const isPhonePillar = pillar.id === 'iphone';
      const c = document.createElement('canvas');
      // Proporção real Retina (1:2 no iPhone, 3:4 no iPad) tanto no mobile quanto no desktop — zero achatamento/borrão!
      c.width = isPhonePillar ? (isMobile ? 1024 : 1170) : (isMobile ? 1024 : 1200);
      c.height = isPhonePillar ? (isMobile ? 2048 : 2340) : (isMobile ? 1366 : 1600);
      const screenMode: 'iphone' | 'ipad' = isPhonePillar ? 'iphone' : 'ipad';
      drawLiveAppleLockScreen(c, null, screenMode);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearMipmapLinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = true;
      tex.anisotropy = 16;
      tex.needsUpdate = true;
      disposables.push(tex);
      liveScreen = { canvas: c, texture: tex, mode: screenMode, bgImage: null };
    }

    const seenClones = new Map<THREE.Material, THREE.Material>();
    let ipadBodyParent: THREE.Object3D | null = null;
    let airpodsLedHandle: {
      ledMat: THREE.MeshPhysicalMaterial;
      haloMat: THREE.MeshBasicMaterial;
      haloMesh: THREE.Mesh;
    } | null = null;

    sClone.traverse((obj) => {
      if (!(obj as THREE.Mesh).isMesh) return;
      const mesh = obj as THREE.Mesh;
      mesh.frustumCulled = false;

      const rawMat = mesh.material;
      if (!rawMat || Array.isArray(rawMat)) return;

      const std = rawMat as THREE.MeshStandardMaterial;
      const matName = std.name || '';

      if (std.map) {
        std.map.anisotropy = 8;
        std.map.needsUpdate = true;
      }

      // iPhone 18 Pro Max: calibração PBR idêntica ao Hero (Dynamic Island obsidiana real, vidro fosco Ceramic Shield, alumínio anodizado jateado e lentes safira)
      if (pillar.id === 'iphone') {
        const lowerMat = matName.toLowerCase();

        // 1. Tela OLED Super Retina XDR com relógio vivo
        if (lowerMat.includes('screen') && liveScreen) {
          const sourceTex = (std.emissiveMap || std.map) as THREE.Texture | null;
          if (sourceTex) {
            liveScreen.texture.flipY = sourceTex.flipY;
            liveScreen.texture.offset.copy(sourceTex.offset);
            liveScreen.texture.repeat.copy(sourceTex.repeat);
            liveScreen.texture.rotation = sourceTex.rotation;
            liveScreen.texture.center.copy(sourceTex.center);
            liveScreen.texture.needsUpdate = true;
          } else {
            liveScreen.texture.flipY = false;
            liveScreen.texture.needsUpdate = true;
          }
          // MeshStandardMaterial unificado em todos os materiais do Ecossistema: evita compilar 8 shaders Physical/Iridescence pesados que travavam Edge e iOS por 2-4s!
          const oledMat = new THREE.MeshStandardMaterial({
            map: null,
            color: new THREE.Color('#06070A'),
            emissiveMap: liveScreen.texture,
            emissive: new THREE.Color('#FFFFFF'),
            emissiveIntensity: 0.96,
            roughness: 0.08,
            metalness: 0.08,
            envMapIntensity: 0.9,
          });
          mesh.material = oledMat;
          disposables.push(oledMat);
          return;
        }

        // 2. Cristal de Safira transparente sobre as câmeras
        if (lowerMat === 'base_glass') {
          const sapphireMat = new THREE.MeshStandardMaterial({
            color: new THREE.Color('#0A101C'),
            transparent: true,
            opacity: 0.22,
            depthWrite: false,
            roughness: 0.05,
            metalness: 0.15,
            envMapIntensity: 1.75,
          });
          mesh.material = sapphireMat;
          disposables.push(sapphireMat);
          return;
        }

        // 3. Elementos ópticos internos das lentes Pro + câmera frontal
        if (lowerMat.includes('cam_lens')) {
          const lensMat = new THREE.MeshStandardMaterial({
            color: new THREE.Color('#0B152C'),
            roughness: 0.08,
            metalness: 0.42,
            envMapIntensity: 1.55,
          });
          mesh.material = lensMat;
          disposables.push(lensMat);
          return;
        }

        // 4. Dynamic Island & borda interna das câmeras
        if (
          lowerMat === 'base_sensor' ||
          lowerMat === 'base_glass_black' ||
          lowerMat === 'base_black' ||
          lowerMat === 'base_cam_edge_black'
        ) {
          const isCamEdge = lowerMat === 'base_cam_edge_black';
          const housingMat = new THREE.MeshStandardMaterial({
            color: new THREE.Color('#020306'),
            roughness: isCamEdge ? 0.36 : 0.12,
            metalness: isCamEdge ? 0.08 : 0.18,
            envMapIntensity: isCamEdge ? 0.35 : 0.72,
          });
          mesh.material = housingMat;
          disposables.push(housingMat);
          return;
        }

        // 5. Maçã traseira Apple
        if (lowerMat.includes('apple')) {
          let logoMat = seenClones.get(rawMat) as THREE.MeshStandardMaterial | undefined;
          if (!logoMat) {
            logoMat = new THREE.MeshStandardMaterial({
              color: new THREE.Color(pillar.finishes[0].logoHex || '#CFD4DC'),
              roughness: 0.18,
              metalness: 0.78,
              envMapIntensity: 1.0,
            });
            seenClones.set(rawMat, logoMat);
            disposables.push(logoMat);
            tintTargets.push({ mat: logoMat, role: 'logo' });
          }
          mesh.material = logoMat;
          return;
        }

        // 6. Vidro traseiro fosco Ceramic Shield
        if (lowerMat.includes('backpanel')) {
          let backMat = seenClones.get(rawMat) as THREE.MeshStandardMaterial | undefined;
          if (!backMat) {
            backMat = new THREE.MeshStandardMaterial({
              color: new THREE.Color(pillar.finishes[0].backpanelHex || pillar.finishes[0].materialHex),
              transparent: false,
              opacity: 1,
              metalness: 0.04,
              roughness: 0.66,
              envMapIntensity: 0.72,
            });
            seenClones.set(rawMat, backMat);
            disposables.push(backMat);
            tintTargets.push({ mat: backMat, role: 'backpanel' });
          }
          mesh.material = backMat;
          return;
        }

        // 7. Bandas de antena
        if (lowerMat.includes('antenna')) {
          let antMat = seenClones.get(rawMat) as THREE.MeshStandardMaterial | undefined;
          if (!antMat) {
            antMat = new THREE.MeshStandardMaterial({
              color: new THREE.Color(pillar.finishes[0].materialHex),
              metalness: 0.08,
              roughness: 0.76,
              envMapIntensity: 0.28,
            });
            seenClones.set(rawMat, antMat);
            disposables.push(antMat);
            tintTargets.push({ mat: antMat, role: 'antenna' });
          }
          mesh.material = antMat;
          return;
        }

        // 8. Chassi unibody de alumínio anodizado jateado
        if (lowerMat.startsWith('colour_')) {
          let frameMat = seenClones.get(rawMat) as THREE.MeshStandardMaterial | undefined;
          if (!frameMat) {
            frameMat = new THREE.MeshStandardMaterial({
              color: new THREE.Color(pillar.finishes[0].materialHex),
              metalness: pillar.finishes[0].metalness,
              roughness: pillar.finishes[0].roughness,
              envMapIntensity: 0.98,
            });
            seenClones.set(rawMat, frameMat);
            disposables.push(frameMat);
            tintTargets.push({ mat: frameMat, role: 'metal' });
          }
          mesh.material = frameMat;
          return;
        }

        // Demais materiais BASE_* (flash, alto-falantes, conectores internos, detalhes cinza escuro) permanecem 100% originais!
        return;
      }

      // MacBook Pro: tela Liquid Retina XDR real é 'sfCQkHOWyrsLmor' (emissiveMap) — relógio + data macOS em alta resolução!
      if (pillar.id === 'macbook' && matName === 'sfCQkHOWyrsLmor' && typeof document !== 'undefined') {
        const sourceTex = std.emissiveMap || std.map;
        const origImg = (sourceTex?.image as CanvasImageSource | undefined) ?? null;
        const c = document.createElement('canvas');
        c.width = isMobile ? 1440 : 1920;
        c.height = isMobile ? 930 : 1240;
        // O wallpaper embutido no GLB tem flipY=false (invertido no eixo Y), então invertimos o fundo ao desenhar no canvas e aplicamos flipY=true para o relógio ficar reto no topo!
        const needsBgFlip = sourceTex ? sourceTex.flipY === false : true;
        drawLiveAppleLockScreen(c, origImg, 'macbook', needsBgFlip);
        const macTex = new THREE.CanvasTexture(c);
        macTex.colorSpace = THREE.SRGBColorSpace;
        macTex.flipY = true;
        macTex.minFilter = THREE.LinearMipmapLinearFilter;
        macTex.magFilter = THREE.LinearFilter;
        macTex.generateMipmaps = true;
        macTex.anisotropy = 16;
        macTex.needsUpdate = true;

        const macScreenMat = new THREE.MeshStandardMaterial({
          map: macTex,
          emissiveMap: macTex,
          emissive: new THREE.Color('#FFFFFF'),
          emissiveIntensity: 0.92,
          roughness: 0.12,
          metalness: 0.04,
          toneMapped: false,
        });
        mesh.material = macScreenMat;
        disposables.push(macTex, macScreenMat);
        liveScreen = { canvas: c, texture: macTex, mode: 'macbook', bgImage: origImg, flipBgY: needsBgFlip };
        return;
      }

      // iPad Pro: elimina speckles/Z-fighting da traseira e faz lentes/anéis da câmera brilharem com nitidez!
      if (pillar.id === 'ipad') {
        if (matName === 'screen_glass') {
          const clearGlass = new THREE.MeshStandardMaterial({
            color: new THREE.Color('#FFFFFF'),
            transparent: true,
            opacity: 0.06,
            roughness: 0.05,
            metalness: 0.04,
            depthWrite: false,
          });
          mesh.material = clearGlass;
          disposables.push(clearGlass);
          return;
        }
        if (matName === 'screen' && liveScreen) {
          const oledMat = new THREE.MeshStandardMaterial({
            map: liveScreen.texture,
            emissiveMap: liveScreen.texture,
            emissive: new THREE.Color('#FFFFFF'),
            emissiveIntensity: 0.88,
            roughness: 0.14,
            metalness: 0.05,
          });
          mesh.material = oledMat;
          disposables.push(oledMat);
          return;
        }
        if (matName === 'screen_ftame') {
          const bezelMat = new THREE.MeshStandardMaterial({
            color: new THREE.Color('#090A0E'),
            roughness: 0.24,
            metalness: 0.14,
          });
          mesh.material = bezelMat;
          disposables.push(bezelMat);
          return;
        }
        // Câmera traseira: vidro transparente revelando anéis metálicos usinados + lentes ópticas azul-safira
        if (matName === 'camera_glass' || matName === 'glass') {
          const clearCamGlass = new THREE.MeshStandardMaterial({
            color: new THREE.Color('#FFFFFF'),
            transparent: true,
            opacity: 0.14,
            roughness: 0.05,
            metalness: 0.1,
            depthWrite: false,
          });
          mesh.material = clearCamGlass;
          disposables.push(clearCamGlass);
          return;
        }
        if (matName === 'part_of_camera' || matName === 'part_of_camera2' || matName === 'background') {
          const camIsland = new THREE.MeshStandardMaterial({
            color: new THREE.Color('#1B1F27'),
            metalness: 0.45,
            roughness: 0.36,
          });
          mesh.material = camIsland;
          disposables.push(camIsland);
          return;
        }
        if (matName === 'camera_rings') {
          const machinedRings = new THREE.MeshStandardMaterial({
            color: new THREE.Color('#9AA2B0'),
            metalness: 0.92,
            roughness: 0.16,
          });
          mesh.material = machinedRings;
          disposables.push(machinedRings);
          return;
        }
        if (matName === 'camera_lens' || matName === 'LiDAR') {
          const sapphireLens = new THREE.MeshStandardMaterial({
            color: new THREE.Color('#142038'),
            emissive: new THREE.Color('#0B1528'),
            emissiveIntensity: 0.35,
            metalness: 0.88,
            roughness: 0.06,
          });
          mesh.material = sapphireLens;
          disposables.push(sapphireLens);
          return;
        }
        if (matName === 'Apple_logo') {
          const logo = new THREE.MeshStandardMaterial({
            color: new THREE.Color('#565C68'),
            metalness: 0.9,
            roughness: 0.14,
            side: THREE.DoubleSide,
            polygonOffset: true,
            polygonOffsetFactor: -6,
            polygonOffsetUnits: -6,
          });
          mesh.position.z += 0.04;
          mesh.material = logo;
          disposables.push(logo);
          return;
        }
        // Remove textura ruidosa, frestas de subpixel e Z-fighting da traseira do iPad Pro
        if (IPAD_BODY_MATS.has(matName)) {
          if (matName === 'case' && !ipadBodyParent && mesh.parent) {
            ipadBodyParent = mesh.parent;
          }
          let cloned = seenClones.get(rawMat) as THREE.MeshStandardMaterial | undefined;
          if (!cloned) {
            cloned = new THREE.MeshStandardMaterial({
              color: new THREE.Color(pillar.finishes[0].materialHex),
              metalness: pillar.finishes[0].metalness,
              roughness: pillar.finishes[0].roughness,
              side: THREE.DoubleSide,
              polygonOffset: true,
              polygonOffsetFactor: matName === 'case' ? -1 : 1,
              polygonOffsetUnits: matName === 'case' ? -1 : 1,
            });
            seenClones.set(rawMat, cloned);
            disposables.push(cloned);
            tintTargets.push({ mat: cloned, role: 'metal' });
          }
          mesh.material = cloned;
          return;
        }
      }

      // AirPods Pro 3: LED de status oculto sob o policarbonato (hidden-until-lit + difusão subsuperficial Apple real)
      if (pillar.id === 'airpods' && matName === 'IeVHhwRkexGaklQ') {
        // Textura radial suave do núcleo do LED (sem borda dura recortada)
        const coreCvs = document.createElement('canvas');
        coreCvs.width = 128;
        coreCvs.height = 128;
        const cCtx = coreCvs.getContext('2d');
        if (cCtx) {
          const g = cCtx.createRadialGradient(64, 64, 4, 64, 64, 62);
          g.addColorStop(0.0, 'rgba(255,255,255,1.0)');
          g.addColorStop(0.42, 'rgba(255,255,255,0.92)');
          g.addColorStop(0.75, 'rgba(255,255,255,0.38)');
          g.addColorStop(1.0, 'rgba(255,255,255,0.0)');
          cCtx.fillStyle = g;
          cCtx.fillRect(0, 0, 128, 128);
        }
        const coreTex = new THREE.CanvasTexture(coreCvs);
        coreTex.colorSpace = THREE.SRGBColorSpace;
        coreTex.needsUpdate = true;

        const ledMat = new THREE.MeshPhysicalMaterial({
          name: 'airpods-status-led-subsurface',
          color: new THREE.Color('#E0E3EA'),
          metalness: 0.04,
          roughness: 0.22,
          clearcoat: 0.32,
          clearcoatRoughness: 0.22,
          emissive: new THREE.Color('#28CD41'),
          emissiveMap: coreTex,
          emissiveIntensity: 0.0,
          envMapIntensity: 0.70,
        });
        mesh.material = ledMat;
        disposables.push(coreTex, ledMat);

        // Halo subsuperficial (luz atravessando o policarbonato branco ao redor do LED)
        const haloCvs = document.createElement('canvas');
        haloCvs.width = 256;
        haloCvs.height = 256;
        const hCtx = haloCvs.getContext('2d');
        if (hCtx) {
          const g1 = hCtx.createRadialGradient(128, 128, 2, 128, 128, 126);
          g1.addColorStop(0.0, 'rgba(255,255,255,0.92)');
          g1.addColorStop(0.18, 'rgba(255,255,255,0.58)');
          g1.addColorStop(0.42, 'rgba(255,255,255,0.20)');
          g1.addColorStop(0.72, 'rgba(255,255,255,0.05)');
          g1.addColorStop(1.0, 'rgba(255,255,255,0.0)');
          hCtx.fillStyle = g1;
          hCtx.fillRect(0, 0, 256, 256);
        }
        const haloTex = new THREE.CanvasTexture(haloCvs);
        haloTex.colorSpace = THREE.SRGBColorSpace;
        haloTex.needsUpdate = true;

        mesh.geometry.computeBoundingBox();
        const lb = mesh.geometry.boundingBox;
        const lcx = lb ? (lb.min.x + lb.max.x) * 0.5 : 0;
        const lcy = lb ? lb.max.y + 0.0045 : 1.099;
        const lcz = lb ? (lb.min.z + lb.max.z) * 0.5 : 0.689;

        const haloGeo = new THREE.PlaneGeometry(0.66, 0.66);
        const haloMat = new THREE.MeshBasicMaterial({
          map: haloTex,
          color: new THREE.Color('#28CD41'),
          transparent: true,
          opacity: 0.0,
          depthWrite: false,
          side: THREE.DoubleSide,
          polygonOffset: true,
          polygonOffsetFactor: -3,
          polygonOffsetUnits: -3,
        });
        const haloMesh = new THREE.Mesh(haloGeo, haloMat);
        haloMesh.position.set(lcx, lcy, lcz);
        haloMesh.rotation.x = -Math.PI / 2;
        haloMesh.frustumCulled = false;
        if (mesh.parent) {
          mesh.parent.add(haloMesh);
        }
        disposables.push(haloTex, haloGeo, haloMat);
        airpodsLedHandle = { ledMat, haloMat, haloMesh };
        return;
      }

      // AirPods Pro 3: acabamento cerâmico acetinado orgânico (porcelana Apple natural, sem "massinha" nem brilho plástico)
      if (pillar.id === 'airpods') {
        const phys = std as THREE.MeshPhysicalMaterial;
        if (typeof phys.clearcoat === 'number') {
          phys.clearcoat = 0.24;
          phys.clearcoatRoughness = 0.34;
        }
      }

      const isTintable =
        (pillar.id === 'macbook' && MACBOOK_BODY_MATS.has(matName)) ||
        (pillar.id === 'watch' && WATCH_BODY_MATS.has(matName)) ||
        (pillar.id === 'airpods' && AIRPODS_BODY_MATS.has(matName));

      if (isTintable) {
        let cloned = seenClones.get(rawMat) as THREE.MeshStandardMaterial | undefined;
        if (!cloned) {
          cloned = std.clone();
          if (pillar.id === 'macbook') {
            // Remove mapas 256x256 de baixa resolução do alumínio da tampa que criavam padrão quadriculado no reflexo
            cloned.normalMap = null;
            cloned.roughnessMap = null;
            cloned.bumpMap = null;
            cloned.envMapIntensity = 0.92;
          }
          if (pillar.id === 'airpods') {
            const physClone = cloned as THREE.MeshPhysicalMaterial;
            if (typeof physClone.clearcoat === 'number') {
              physClone.clearcoat = 0.30;
              physClone.clearcoatRoughness = 0.24;
            }
            cloned.envMapIntensity = 0.72;
          }
          cloned.color = new THREE.Color(pillar.finishes[0].materialHex);
          cloned.metalness = pillar.finishes[0].metalness;
          cloned.roughness = pillar.finishes[0].roughness;
          seenClones.set(rawMat, cloned);
          disposables.push(cloned);
          tintTargets.push({ mat: cloned, role: 'metal' });
        }
        mesh.material = cloned;
      }
    });

    // Bloqueador interno sólido no MESMO nó em milímetros ('Apple iPad Pro_0') das malhas do chassi:
    // sela 100% das micro-frestas T-junction entre os 5 meshes Draco da traseira sem tocar na tela (-2.89), logo (+2.89) ou pinos (+2.94)!
    if (pillar.id === 'ipad' && ipadBodyParent) {
      const w = 212;
      const h = 277.6;
      const r = 11.5;
      const x0 = -w / 2;
      const y0 = -h / 2 - 0.3;
      const shape = new THREE.Shape();
      shape.moveTo(x0 + r, y0);
      shape.lineTo(x0 + w - r, y0);
      shape.quadraticCurveTo(x0 + w, y0, x0 + w, y0 + r);
      shape.lineTo(x0 + w, y0 + h - r);
      shape.quadraticCurveTo(x0 + w, y0 + h, x0 + w - r, y0 + h);
      shape.lineTo(x0 + r, y0 + h);
      shape.quadraticCurveTo(x0, y0 + h, x0, y0 + h - r);
      shape.lineTo(x0, y0 + r);
      shape.quadraticCurveTo(x0, y0, x0 + r, y0);

      const coreGeo = new THREE.ExtrudeGeometry(shape, {
        depth: 5.3,
        bevelEnabled: false,
        curveSegments: 16,
      });
      // Posiciona de z = -2.55 (0.34mm atrás da tela OLED) até z = +2.75 (0.14mm atrás do logo e 0.19mm atrás da tampa traseira)
      coreGeo.translate(0, 0, -2.55);

      const coreMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(pillar.finishes[0].materialHex),
        metalness: pillar.finishes[0].metalness,
        roughness: pillar.finishes[0].roughness,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: 2,
        polygonOffsetUnits: 2,
      });
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      coreMesh.frustumCulled = false;
      (ipadBodyParent as THREE.Object3D).add(coreMesh);
      disposables.push(coreGeo, coreMat);
      tintTargets.push({ mat: coreMat, role: 'metal' });

      // Chapa traseira contínua (1 única superfície lisa sem costura Draco) em z = +2.905mm:
      // cobre a área plana central (eliminando o risco vertical abaixo da maçã) ficando atrás do logo (+2.93), pinos (+2.94) e câmera (+3.05..4.91)
      const pw = 198;
      const ph = 262;
      const pr = 9;
      const px0 = -pw / 2;
      const py0 = -ph / 2 - 0.3;
      const backPlateShape = new THREE.Shape();
      backPlateShape.moveTo(px0 + pr, py0);
      backPlateShape.lineTo(px0 + pw - pr, py0);
      backPlateShape.quadraticCurveTo(px0 + pw, py0, px0 + pw, py0 + pr);
      backPlateShape.lineTo(px0 + pw, py0 + ph - pr);
      backPlateShape.quadraticCurveTo(px0 + pw, py0 + ph, px0 + pw - pr, py0 + ph);
      backPlateShape.lineTo(px0 + pr, py0 + ph);
      backPlateShape.quadraticCurveTo(px0, py0 + ph, px0, py0 + ph - pr);
      backPlateShape.lineTo(px0, py0 + pr);
      backPlateShape.quadraticCurveTo(px0, py0, px0 + pr, py0);

      const backPlateGeo = new THREE.ShapeGeometry(backPlateShape, 12);
      backPlateGeo.translate(0, 0, 2.905);
      const backPlateMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(pillar.finishes[0].materialHex),
        metalness: pillar.finishes[0].metalness,
        roughness: pillar.finishes[0].roughness,
        side: THREE.FrontSide,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      const backPlateMesh = new THREE.Mesh(backPlateGeo, backPlateMat);
      backPlateMesh.frustumCulled = false;
      (ipadBodyParent as THREE.Object3D).add(backPlateMesh);
      disposables.push(backPlateGeo, backPlateMat);
      tintTargets.push({ mat: backPlateMat, role: 'metal' });
    }

    return {
      solidScene: sClone,
      normScale: scale,
      centerOffset: new THREE.Vector3(-center.x * scale, -center.y * scale, -center.z * scale),
      shadowTex: sTex,
      tintableMaterials: tintTargets,
      liveScreenRef: liveScreen,
      airpodsLedRef: airpodsLedHandle as {
        ledMat: THREE.MeshPhysicalMaterial;
        haloMat: THREE.MeshBasicMaterial;
        haloMesh: THREE.Mesh;
      } | null,
      disposableResources: disposables,
    };
  }, [scene, pillar.id, pillar.stageScale, pillar.finishes]);

  useEffect(() => {
    if (!liveScreenRef) return;
    let cancelled = false;

    if (liveScreenRef.mode === 'ipad' || liveScreenRef.mode === 'iphone') {
      const targetMode = liveScreenRef.mode;
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (cancelled) return;
        liveScreenRef.bgImage = img;
        drawLiveAppleLockScreen(liveScreenRef.canvas, img, targetMode);
        liveScreenRef.texture.needsUpdate = true;
      };
      img.src =
        targetMode === 'iphone'
          ? activeFinish.name === 'Glacial'
            ? '/models/wallpapers/wallpaper-18pm-glacier.webp'
            : '/models/wallpapers/wallpaper-18pm-silver.webp'
          : '/models/wallpapers/wallpaper-18pm-glacier.webp';
    }

    let lastMinuteKey = `${new Date().getHours()}:${new Date().getMinutes()}`;
    const timer = window.setInterval(() => {
      const now = new Date();
      const key = `${now.getHours()}:${now.getMinutes()}`;
      if (key === lastMinuteKey) return;
      lastMinuteKey = key;
      drawLiveAppleLockScreen(liveScreenRef.canvas, liveScreenRef.bgImage, liveScreenRef.mode, liveScreenRef.flipBgY);
      liveScreenRef.texture.needsUpdate = true;
    }, 10000);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [liveScreenRef, activeFinish.name]);

  const { gl: ecoGl, scene: ecoRootScene, camera: ecoCamera } = useThree();

  useEffect(() => {
    let cancelled = false;
    const compiler = (
      ecoGl as unknown as {
        compileAsync?: (s: THREE.Object3D, c: THREE.Camera) => Promise<void>;
      }
    ).compileAsync;
    if (typeof compiler === 'function') {
      compiler
        .call(ecoGl, ecoRootScene, ecoCamera)
        .then(() => {
          if (!cancelled) onReady?.(pillar.id);
        })
        .catch(() => {
          if (!cancelled) onReady?.(pillar.id);
        });
    } else {
      onReady?.(pillar.id);
    }
    return () => {
      cancelled = true;
      disposableResources.forEach((res) => res.dispose());
    };
  }, [disposableResources, onReady, pillar.id, ecoGl, ecoRootScene, ecoCamera]);

  const targetColor = useMemo(() => new THREE.Color(activeFinish.materialHex), [activeFinish.materialHex]);
  const targetBackpanelColor = useMemo(
    () => new THREE.Color(activeFinish.backpanelHex || activeFinish.materialHex),
    [activeFinish.backpanelHex, activeFinish.materialHex]
  );
  const targetLogoColor = useMemo(
    () => new THREE.Color(activeFinish.logoHex || activeFinish.materialHex),
    [activeFinish.logoHex, activeFinish.materialHex]
  );

  useFrame((_, rawDelta) => {
    if (!isActive) return;
    const dt = Math.min(0.033, Math.max(0.001, rawDelta));
    const rig = rigRef.current;
    if (!rig) return;

    // LED de status real dos AirPods Pro 3: ciclo orgânico Apple (Pareamento branco ×3 → Verde pronto → Âmbar carga → oculto)
    if (airpodsLedRef) {
      const cycle = 11.6;
      const tLed = (performance.now() * 0.001) % cycle;
      let r = 0.16, g = 0.80, b = 0.25;
      let intensity = 0;
      let haloAlpha = 0;

      if (tLed < 4.2) {
        // Fase 1: 3 respirações suaves em Branco Pareamento Apple (hidden-until-lit entre pulsos)
        const pulsePhase = (tLed / 1.4) % 1.0;
        const breath = Math.pow(0.5 - 0.5 * Math.cos(pulsePhase * Math.PI * 2), 1.9);
        r = 0.96; g = 0.98; b = 1.0;
        intensity = breath * 1.45;
        haloAlpha = breath * 0.42;
      } else if (tLed < 8.0) {
        // Fase 2: Verde Esmeralda Apple (#28CD41) — conectado / 100% carregado com respiração viva sutil
        const local = tLed - 4.2;
        const fadeIn = Math.min(1, local / 0.55);
        const fadeOut = Math.min(1, (3.8 - local) / 0.65);
        const env = (fadeIn * fadeIn * (3 - 2 * fadeIn)) * (fadeOut * fadeOut * (3 - 2 * fadeOut));
        const micro = 0.86 + 0.14 * Math.sin(local * 2.4);
        r = 0.16; g = 0.82; b = 0.29;
        intensity = env * micro * 1.55;
        haloAlpha = env * micro * 0.46;
      } else if (tLed < 10.6) {
        // Fase 3: Pulso Âmbar Apple (#FF9F0A) — status de carga (firmware AirPods Pro 3)
        const local = (tLed - 8.0) / 2.6;
        const breath = Math.pow(Math.sin(local * Math.PI), 1.65);
        r = 1.0; g = 0.60; b = 0.06;
        intensity = breath * 1.50;
        haloAlpha = breath * 0.44;
      } else {
        // Fase 4: Pausa hidden-until-lit (desaparece no policarbonato branco)
        intensity = 0;
        haloAlpha = 0;
      }

      airpodsLedRef.ledMat.emissive.setRGB(r, g, b);
      airpodsLedRef.ledMat.emissiveIntensity = intensity;
      const tintMix = Math.min(1, intensity * 0.55);
      airpodsLedRef.ledMat.color.setRGB(
        0.88 + (r - 0.88) * tintMix,
        0.89 + (g - 0.89) * tintMix,
        0.92 + (b - 0.92) * tintMix
      );
      airpodsLedRef.haloMat.color.setRGB(r, g, b);
      airpodsLedRef.haloMat.opacity = haloAlpha;
      const haloScale = 0.86 + haloAlpha * 0.45;
      airpodsLedRef.haloMesh.scale.set(haloScale, haloScale, 1);
    }

    const colorLerp = 1 - Math.exp(-7.5 * dt);
    for (let i = 0; i < tintableMaterials.length; i++) {
      const { mat: m, role } = tintableMaterials[i];
      if (role === 'backpanel') {
        m.color.lerp(targetBackpanelColor, colorLerp);
      } else if (role === 'antenna') {
        m.color.lerp(targetColor, colorLerp);
      } else if (role === 'logo') {
        m.color.lerp(targetLogoColor, colorLerp);
      } else {
        m.color.lerp(targetColor, colorLerp);
        m.metalness += (activeFinish.metalness - m.metalness) * colorLerp;
        m.roughness += (activeFinish.roughness - m.roughness) * colorLerp;
      }
    }

    if (!reducedMotion) {
      clockRef.current += dt;
    }

    // Amortecimento suave do tilt do mouse (zera suavemente durante arraste 360° para não brigar com o giro!)
    const tiltDamp = 1 - Math.exp(-5.5 * dt);
    const targetTiltX = isDraggingRef.current ? 0 : pointerTiltRef.current.x;
    const targetTiltY = isDraggingRef.current ? 0 : pointerTiltRef.current.y;
    smoothTiltRef.current.x += (targetTiltX - smoothTiltRef.current.x) * tiltDamp;
    smoothTiltRef.current.y += (targetTiltY - smoothTiltRef.current.y) * tiltDamp;

    const clampedScroll = Math.max(0, Math.min(1, scrollProgressRef.current));
    smoothScrollRef.current += (clampedScroll - smoothScrollRef.current) * (1 - Math.exp(-6.0 * dt));

    const sp = smoothScrollRef.current;
    const scrollY = reducedMotion ? 0 : (0.5 - sp) * 0.1;
    const buoyancyY = reducedMotion ? 0 : Math.sin(clockRef.current * 1.45) * 0.08;
    const restY = pillar.stageOffsetY + scrollY + buoyancyY;

    if (reducedMotion) {
      posYRef.current = restY;
      velYRef.current = 0;
    } else {
      const stiffness = 26;
      const damping = 5.4;
      const accelY = (restY - posYRef.current) * stiffness - velYRef.current * damping;
      velYRef.current += accelY * dt;
      posYRef.current += velYRef.current * dt;
    }

    if (isDraggingRef.current) {
      const rawDelta = dragDeltaRef.current;
      dragDeltaRef.current = 0;
      // Trava de segurança por frame: impede qualquer "TP" / salto brusco por burst de eventos do mouse
      const deltaDrag = Math.max(-0.36, Math.min(0.36, rawDelta));
      targetYawRef.current += deltaDrag;
      const instVel = Math.max(-4.8, Math.min(4.8, deltaDrag / Math.max(0.012, dt)));
      angVelYRef.current += (instVel - angVelYRef.current) * 0.28;
    } else {
      dragDeltaRef.current = 0;
      const targetSpin = reducedMotion || isPaused ? 0 : pillar.spinSpeed;
      angVelYRef.current = Math.max(-4.8, Math.min(4.8, angVelYRef.current));
      angVelYRef.current += (targetSpin - angVelYRef.current) * (1 - Math.exp(-3.6 * dt));
      targetYawRef.current += angVelYRef.current * dt;
    }
    const yawFollow = 1 - Math.exp(-(isDraggingRef.current ? 18.0 : 12.0) * dt);
    yawRef.current += (targetYawRef.current - yawRef.current) * yawFollow;

    const isPhone = pillar.id === 'iphone';
    const targetPitch = isPhone
      ? pillar.initialPitch + smoothTiltRef.current.y * 0.022
      : pillar.initialPitch +
        (reducedMotion ? 0 : Math.sin(clockRef.current * 0.82) * 0.03) +
        smoothTiltRef.current.y * 0.05;

    pitchRef.current += (targetPitch - pitchRef.current) * (1 - Math.exp(-7.0 * dt));

    const rollZ = isPhone
      ? 0
      : (reducedMotion ? 0 : Math.cos(clockRef.current * 0.9) * 0.012) +
        smoothTiltRef.current.x * -0.018;

    // Animação elástica de entrada/troca no seletor (scale + subida suave + giro de estúdio, 100% centralizado no eixo X)
    if (reducedMotion) {
      enterProgressRef.current = 1;
    } else if (enterProgressRef.current < 1) {
      enterProgressRef.current = Math.min(1, enterProgressRef.current + dt * 1.85);
    }
    const ew = enterProgressRef.current;
    const enterSpring = ew >= 1 ? 1 : 1 - Math.exp(-6.2 * ew) * Math.cos(4.8 * ew);
    const enterScaleMult = 0.72 + 0.28 * enterSpring;
    const enterYOffset = (1 - enterSpring) * -0.45;
    const enterYawOffset = (1 - enterSpring) * -Math.PI * 0.58;

    const baseScale = isMobile ? (isPhone ? 0.98 : 0.84) : 1.0;

    rig.position.set(0, posYRef.current + enterYOffset, 0);
    rig.rotation.order = 'YXZ';
    rig.rotation.set(pitchRef.current, yawRef.current + enterYawOffset + smoothTiltRef.current.x * 0.05, rollZ);
    rig.scale.setScalar(baseScale * enterScaleMult);

    if (shadowRef.current) {
      const heightAboveRest = Math.max(-0.2, Math.min(1.5, posYRef.current - pillar.stageOffsetY));
      const scaleFactor = Math.max(0.55, 1.0 - heightAboveRest * 0.28) * (isMobile ? 0.84 : 1.0) * (0.76 + 0.24 * Math.min(1, enterSpring));
      shadowRef.current.scale.set(pillar.shadowWidth * scaleFactor, pillar.shadowDepth * scaleFactor, 1);
      const mat = shadowRef.current.material as THREE.MeshBasicMaterial;
      if (mat) {
        mat.opacity = Math.max(0.2, Math.min(0.92, 0.82 - heightAboveRest * 0.42)) * Math.min(1, ew * 1.8);
      }
    }
  });

  return (
    <group visible={isActive}>
      <group ref={rigRef}>
        <group
          position={[centerOffset.x, centerOffset.y, centerOffset.z]}
          scale={normScale}
        >
          <primitive object={solidScene} />
        </group>
      </group>

      {shadowTex && (
        <mesh
          ref={shadowRef}
          position={[0, isMobile ? -1.48 : -1.58, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial
            map={shadowTex}
            transparent
            opacity={0.82}
            depthWrite={false}
          />
        </mesh>
      )}
    </group>
  );
}

export function EcosystemCinema({ onOpenDrawer }: EcosystemCinemaProps) {
  const sectionRef = useRef<HTMLElement>(null);

  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [finishIdxByPillar, setFinishIdxByPillar] = useState<Record<string, number>>({
    iphone: 0,
    macbook: 0,
    ipad: 0,
    watch: 0,
    airpods: 0,
  });
  const [impulseNonce, setImpulseNonce] = useState<number>(0);
  const [isInView, setIsInView] = useState<boolean>(false);
  const pageLocked = usePageScrollLocked();
  const [hasEnteredOnce, setHasEnteredOnce] = useState<boolean>(false);
  const [ready3DId, setReady3DId] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(max-width: 767px)').matches : false
  );
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [isStageHovered, setIsStageHovered] = useState<boolean>(false);
  const [isStageDragging, setIsStageDragging] = useState<boolean>(false);
  const [isBarInteracting, setIsBarInteracting] = useState<boolean>(false);
  const [ecoPauseNonce, setEcoPauseNonce] = useState<number>(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState<boolean>(true);

  const stageDivRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef<number>(0.5);
  const dragDeltaRef = useRef<number>(0);
  const isDraggingRef = useRef<boolean>(false);
  const dragSessionRef = useRef<{ active: boolean; startX: number; startY: number; lastX: number; movedPx: number; locked: 'x' | 'y' | null }>({ active: false, startX: 0, startY: 0, lastX: 0, movedPx: 0, locked: null });
  const pointerTiltRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const activePillar = ECOSYSTEM_PILLARS[activeIdx] ?? ECOSYSTEM_PILLARS[0];
  const activeFinishIdx = finishIdxByPillar[activePillar.id] ?? 0;
  const activeFinish = activePillar.finishes[activeFinishIdx] ?? activePillar.finishes[0];
  const hasMultipleFinishes = activePillar.finishes.length > 1;

  useEffect(() => {
    const mqMob = window.matchMedia('(max-width: 767px)');
    const mqRed = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => {
      setIsMobile(mqMob.matches);
      setReducedMotion(mqRed.matches);
    };
    sync();
    mqMob.addEventListener('change', sync);
    mqRed.addEventListener('change', sync);
    return () => {
      mqMob.removeEventListener('change', sync);
      mqRed.removeEventListener('change', sync);
    };
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      setHasEnteredOnce(true);
      return;
    }
    // Monta o palco WebGL apenas ao aproximar do Ecossistema e ativa frameloop só quando realmente visível (nunca dentro da Vitrine)
    const mountObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          useGLTF.preload(ECOSYSTEM_PILLARS[0].modelPath, DRACO_DECODER_PATH);
          setHasEnteredOnce(true);
          mountObserver.disconnect();
        }
      },
      { rootMargin: '220px 0px', threshold: 0.01 }
    );
    const viewObserver = new IntersectionObserver(
      (entries) => {
        setIsInView(entries.some((e) => e.isIntersecting));
      },
      { rootMargin: '40px 0px', threshold: 0.01 }
    );
    mountObserver.observe(el);
    viewObserver.observe(el);
    return () => {
      mountObserver.disconnect();
      viewObserver.disconnect();
    };
  }, []);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || reducedMotion) return;

    const ctx = gsap.context(() => {
      // Mantém cabeçalho e palco sempre visíveis (evita tela branca no iOS durante aquecimento do WebGL)
      gsap.from('[data-eco-reveal="header"]', {
        y: 16,
        duration: 0.65,
        stagger: 0.06,
        ease: 'power2.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: sectionEl,
          start: 'top 90%',
          once: true,
          fastScrollEnd: true,
        },
      });

      gsap.from('[data-eco-reveal="bar"]', {
        y: 32,
        opacity: 0,
        duration: 0.8,
        ease: 'power3.out',
        clearProps: 'transform',
        scrollTrigger: {
          trigger: '[data-eco-reveal="bar"]',
          start: 'top 92%',
          once: true,
          fastScrollEnd: true,
        },
      });

      ScrollTrigger.create({
        trigger: sectionEl,
        start: 'top bottom',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = self.progress;
        },
      });
    }, sectionEl);

    return () => ctx.revert();
  }, [reducedMotion]);

  // Quando o usuário já está dentro do Ecossistema, pré-carrega os outros 4 GLBs bem espaçados em tempo ocioso
  useEffect(() => {
    if (!isInView) return;
    const timers: number[] = [];
    const rIC = (window as unknown as { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback;
    ECOSYSTEM_PILLARS.slice(1).forEach((pillar, i) => {
      const t = window.setTimeout(() => {
        if (typeof rIC === 'function') {
          rIC(() => useGLTF.preload(pillar.modelPath, DRACO_DECODER_PATH), { timeout: 2000 });
        } else {
          useGLTF.preload(pillar.modelPath, DRACO_DECODER_PATH);
        }
      }, 1200 + i * 1400);
      timers.push(t);
    });
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [isInView]);

  const emitPillarFooter = useCallback((pillar: EcosystemPillar, finishName?: string) => {
    const label = finishName && pillar.finishes.length > 1
      ? `${pillar.title} · ${finishName}`
      : pillar.title;
    dispatchFooterContext({
      id: `eco-${pillar.id}-${finishName ?? 'default'}`,
      section: 'Ecossistema 3D',
      breadcrumb: ['iPlease®', 'Ecossistema', label],
      highlightLabel: `Visualizando em 3D: ${label}`,
      footnotes: [
        {
          symbol: '*',
          text: `${pillar.title}: ${pillar.specs.join(' · ')}. Disponibilidade de configurações e acabamentos confirmada em tempo real pelo WhatsApp oficial.`,
        },
        {
          symbol: '1.',
          text: 'Modelos lacrados acompanham 1 ano de garantia mundial Apple. Consulte condições no Pix, parcelamento em até 18x ou entrada com seu aparelho usado.',
        },
      ],
      quickLinks: [
        {
          label: `Cotar ${pillar.shortLabel}`,
          href: buildWhatsAppUrl(
            finishName && pillar.finishes.length > 1
              ? `${pillar.waMessage} Acabamento de interesse: ${finishName}.`
              : pillar.waMessage
          ),
          external: true,
        },
        { label: 'Simular Troca', scrollTo: '#upgrade' },
        { label: 'Explorar Vitrine', scrollTo: '#vitrine' },
        { label: 'Montar Setup', drawerPreset: label },
      ],
    });
  }, []);

  const selectPillar = useCallback((nextIdx: number) => {
    const total = ECOSYSTEM_PILLARS.length;
    const normalized = ((nextIdx % total) + total) % total;
    dragDeltaRef.current = 0;
    const target = ECOSYSTEM_PILLARS[normalized];
    useGLTF.preload(target.modelPath, DRACO_DECODER_PATH);
    setActiveIdx(normalized);
    const chosenIdx = finishIdxByPillar[target.id] ?? 0;
    const chosenFinish = target.finishes[chosenIdx] ?? target.finishes[0];
    emitPillarFooter(target, chosenFinish?.name);
  }, [emitPillarFooter, finishIdxByPillar]);

  useEffect(() => {
    const onNavigate = (event: Event) => {
      const detail = (event as CustomEvent<IPleaseNavigateDetail>).detail;
      if (!detail?.ecosystemPillarId) return;
      const targetIdx = ECOSYSTEM_PILLARS.findIndex((p) => p.id === detail.ecosystemPillarId);
      if (targetIdx >= 0) {
        selectPillar(targetIdx);
      }
    };
    window.addEventListener(IPLEASE_NAVIGATE_EVENT, onNavigate);
    return () => window.removeEventListener(IPLEASE_NAVIGATE_EVENT, onNavigate);
  }, [selectPillar]);

  const selectFinish = useCallback((pillarId: string, fIdx: number) => {
    setFinishIdxByPillar((prev) => ({ ...prev, [pillarId]: fIdx }));
    setImpulseNonce((n) => n + 1);
    const target = ECOSYSTEM_PILLARS.find((p) => p.id === pillarId);
    if (target) {
      const chosenFinish = target.finishes[fIdx] ?? target.finishes[0];
      emitPillarFooter(target, chosenFinish?.name);
    }
  }, [emitPillarFooter]);

  // Gesto touch nativo no mobile (non-passive touchmove): gira o 3D horizontalmente com 100% de precisão no iOS/Android sem travar scroll vertical
  useEffect(() => {
    const el = stageDivRef.current;
    if (!el) return;
    let active = false;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let locked: 'x' | 'y' | null = null;

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      active = true;
      startX = t.clientX;
      startY = t.clientY;
      lastX = t.clientX;
      locked = null;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!active || e.touches.length !== 1) return;
      const t = e.touches[0];
      if (locked === null) {
        const dx = Math.abs(t.clientX - startX);
        const dy = Math.abs(t.clientY - startY);
        if (dx < 5 && dy < 5) return;
        if (dx >= dy * 0.85) {
          locked = 'x';
          lastX = t.clientX;
          isDraggingRef.current = true;
          setIsStageDragging(true);
        } else {
          locked = 'y';
          active = false;
          return;
        }
      }
      if (locked !== 'x') return;
      if (e.cancelable) e.preventDefault();
      const rawDx = t.clientX - lastX;
      lastX = t.clientX;
      const clampedDx = Math.max(-64, Math.min(64, rawDx));
      dragDeltaRef.current += clampedDx * 0.011;
    };

    const onTouchEnd = () => {
      if (!active && !isDraggingRef.current) return;
      active = false;
      locked = null;
      isDraggingRef.current = false;
      setIsStageDragging(false);
    };

    el.addEventListener('touchstart', onTouchStart, { passive: true });
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    el.addEventListener('touchend', onTouchEnd, { passive: true });
    el.addEventListener('touchcancel', onTouchEnd, { passive: true });
    return () => {
      el.removeEventListener('touchstart', onTouchStart);
      el.removeEventListener('touchmove', onTouchMove);
      el.removeEventListener('touchend', onTouchEnd);
      el.removeEventListener('touchcancel', onTouchEnd);
    };
  }, []);

  const onStagePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragSessionRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      movedPx: 0,
      locked: 'x',
    };
    setIsStageDragging(true);
    isDraggingRef.current = true;
    if (stageDivRef.current) stageDivRef.current.style.cursor = 'grabbing';
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignora
    }
  };

  const onStagePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = dragSessionRef.current;
    if (s.active) {
      if (s.locked === null) {
        const totalDx = Math.abs(e.clientX - s.startX);
        const totalDy = Math.abs(e.clientY - s.startY);
        if (totalDx < 8 && totalDy < 8) return;
        if (totalDx > totalDy * 1.2) {
          s.locked = 'x';
          s.lastX = e.clientX;
          isDraggingRef.current = true;
          if (stageDivRef.current) stageDivRef.current.style.cursor = 'grabbing';
          try {
            e.currentTarget.setPointerCapture(e.pointerId);
          } catch {
            // ignora
          }
        } else {
          s.locked = 'y';
          s.active = false;
          return;
        }
      }
      if (s.locked !== 'x') return;
      const rawDx = e.clientX - s.lastX;
      s.lastX = e.clientX;
      const clampedDx = Math.max(-64, Math.min(64, rawDx));
      s.movedPx += Math.abs(clampedDx);
      dragDeltaRef.current += clampedDx * (isMobile ? 0.0088 : 0.0066);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0 && !isMobile) {
      const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height - 0.5) * 2));
      pointerTiltRef.current = { x: nx, y: ny };
    }
  };

  const onStagePointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = dragSessionRef.current;
    if (!s.active && !isDraggingRef.current) return;
    s.active = false;
    s.locked = null;
    isDraggingRef.current = false;
    setIsStageDragging(false);
    if (stageDivRef.current) stageDivRef.current.style.cursor = 'grab';
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignora
    }
  };

  return (
    <section
      ref={sectionRef}
      id="ecossistema"
      onPointerLeave={() => {
        pointerTiltRef.current = { x: 0, y: 0 };
      }}
      className="relative z-10 overflow-x-clip bg-gradient-to-b from-[#F5F5F7] via-[#F2F3F6] to-[#ECEEF2] text-[#1D1D1F] border-t border-black/[0.05]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(17,17,20,0.036) 1px, transparent 1px), linear-gradient(to bottom, rgba(17,17,20,0.036) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
          maskImage:
            'radial-gradient(ellipse 92% 82% at 50% 48%, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.28) 72%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 92% 82% at 50% 48%, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.28) 72%, transparent 100%)',
        }}
      />

      <style>{`
        @keyframes ipleaseEcoBarFade {
          0% { opacity: 0; transform: translateY(6px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .iplease-eco-bar-fade {
          animation: ipleaseEcoBarFade 280ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      <div className="relative z-10 pt-20 sm:pt-24 pb-20 sm:pb-28">
        {/* TOPO EDITORIAL ESTILO APPLE.COM COM GRADIENTE TIPOGRAFICO VIVO */}
        <div className="max-w-[1280px] mx-auto px-5 sm:px-10 text-center">
          <h2
            data-eco-reveal="header"
            className="text-[36px] sm:text-[52px] lg:text-[62px] tracking-[-0.04em] leading-[1.03] font-semibold"
          >
            <span className="text-[#1D1D1F]">Um só ecossistema.</span>{' '}
            <PhysicsRgbText palette={activePillar.id as RgbPaletteKey}>
              Tudo conectado.
            </PhysicsRgbText>
          </h2>

          <div data-eco-reveal="header" className="mt-7 sm:mt-8 flex justify-center">
            <div
              role="tablist"
              aria-label="Selecionar dispositivo do ecossistema Apple"
              className="inline-flex flex-wrap items-center justify-center gap-1 p-1.5 rounded-full bg-white/85 md:backdrop-blur-xl border border-black/[0.08] shadow-[0_10px_30px_-16px_rgba(15,23,42,0.16)]"
            >
              {ECOSYSTEM_PILLARS.map((pillar, idx) => {
                const isSelected = idx === activeIdx;
                return (
                  <button
                    key={pillar.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => selectPillar(idx)}
                    onMouseEnter={() => useGLTF.preload(pillar.modelPath, DRACO_DECODER_PATH)}
                    className={`h-10 px-4 sm:px-5 rounded-full text-xs sm:text-[13px] font-medium inline-flex items-center gap-2 transition-all duration-300 cursor-pointer ${
                      isSelected
                        ? 'bg-[#1D1D1F] text-white shadow-[0_6px_16px_-6px_rgba(0,0,0,0.35)]'
                        : 'text-[#515154] hover:text-[#1D1D1F] hover:bg-black/[0.04]'
                    }`}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full transition-colors"
                      style={{
                        backgroundColor: isSelected ? pillar.accentHex : 'rgba(29,29,31,0.2)',
                      }}
                    />
                    <span>{pillar.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div data-eco-reveal="stage" className="relative w-full mt-2 sm:mt-4">
          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => selectPillar(activeIdx - 1)}
            aria-label="Dispositivo anterior"
            className="inline-flex absolute left-3 sm:left-6 lg:left-12 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/90 md:backdrop-blur-md border border-black/[0.1] text-[#1D1D1F] hover:bg-[#1D1D1F] hover:text-white items-center justify-center transition-colors cursor-pointer shadow-[0_8px_22px_-10px_rgba(15,23,42,0.22)]"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={() => selectPillar(activeIdx + 1)}
            aria-label="Próximo dispositivo"
            className="inline-flex absolute right-3 sm:right-6 lg:right-12 top-1/2 -translate-y-1/2 z-30 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/90 md:backdrop-blur-md border border-black/[0.1] text-[#1D1D1F] hover:bg-[#1D1D1F] hover:text-white items-center justify-center transition-colors cursor-pointer shadow-[0_8px_22px_-10px_rgba(15,23,42,0.22)]"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <div
            ref={stageDivRef}
            onPointerEnter={(e) => {
              if (e.pointerType === 'mouse') setIsStageHovered(true);
            }}
            onPointerDown={onStagePointerDown}
            onPointerMove={onStagePointerMove}
            onPointerUp={onStagePointerEnd}
            onPointerCancel={onStagePointerEnd}
            onLostPointerCapture={onStagePointerEnd}
            onPointerLeave={() => {
              pointerTiltRef.current = { x: 0, y: 0 };
              setIsStageHovered(false);
              setIsStageDragging(false);
            }}
            style={{ touchAction: 'pan-y', cursor: 'grab' }}
            className="relative w-full h-[400px] sm:h-[500px] lg:h-[570px] select-none"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 transition-all duration-700"
              style={{
                background: `radial-gradient(ellipse 36% 48% at 50% 48%, ${activePillar.auraSoft} 0%, transparent 74%)`,
              }}
            />

            {/* Sem flash de foto 2D estática antes do 3D — apenas o palco limpo com aura suave */}

            <StageWebGLBoundary
              resetKey={activePillar.id}
              fallback={
                <div className="w-full h-full flex items-center justify-center p-10">
                  <img loading="lazy" decoding="async"
                    src={activePillar.image}
                    alt={activePillar.title}
                    className="max-h-full max-w-full object-contain drop-shadow-[0_24px_38px_rgba(15,23,42,0.16)]"
                  />
                </div>
              }
            >
              {hasEnteredOnce ? (
                <div className={`w-full h-full transition-opacity duration-300 ${ready3DId !== null ? 'opacity-100' : 'opacity-0'}`}>
                <Canvas
                  style={{ pointerEvents: 'none' }}
                  frameloop={isInView && !pageLocked ? 'always' : 'never'}
                  dpr={isMobile ? [1, 1.6] : [1, 1.5]}
                  camera={{
                    fov: isMobile ? 35 : 31,
                    near: 0.1,
                    far: 50,
                    position: [0, 0.35, isMobile ? 7.2 : 6.45],
                  }}
                  gl={{
                    antialias: true,
                    alpha: true,
                    powerPreference: isMobile ? 'default' : 'high-performance',
                    toneMapping: THREE.ACESFilmicToneMapping,
                    toneMappingExposure: activePillar.lighting.exposure,
                  }}
                  onCreated={({ gl }) => {
                    gl.setClearColor(0x000000, 0);
                    gl.domElement.addEventListener('webglcontextlost', (e) => e.preventDefault());
                  }}
                >
                  <LivingDeviceLighting lighting={activePillar.lighting} reducedMotion={reducedMotion} isMobile={isMobile} />
                  <Suspense key={activePillar.id} fallback={null}>
                    <LivingGravityDevice
                      pillar={activePillar}
                      activeFinish={activeFinish}
                      impulseNonce={impulseNonce}
                      scrollProgressRef={scrollProgressRef}
                      dragDeltaRef={dragDeltaRef}
                      isDraggingRef={isDraggingRef}
                      pointerTiltRef={pointerTiltRef}
                      isMobile={isMobile}
                      reducedMotion={reducedMotion}
                      isPaused={!isAutoPlaying}
                      isActive={true}
                      onReady={setReady3DId}
                    />
                  </Suspense>
                </Canvas>
                </div>
              ) : (
                <div className="w-full h-full" aria-hidden="true" />
              )}
            </StageWebGLBoundary>
          </div>
        </div>

        {/* Pílula de progresso animada + Play/Pause estilo Apple */}
        <div className="relative z-30 flex justify-center mt-1 mb-4">
          <AppleDotNavPill
            items={ECOSYSTEM_PILLARS.map((p) => ({ id: p.id, label: p.shortLabel }))}
            activeIndex={activeIdx}
            onSelect={(idx) => {
              setEcoPauseNonce((n) => n + 1);
              selectPillar(idx);
            }}
            onAdvance={() => selectPillar(activeIdx + 1)}
            durationMs={7500}
            pauseSignal={ecoPauseNonce}
            externalPaused={isStageHovered || isStageDragging || isBarInteracting}
            onPlayingChange={setIsAutoPlaying}
          />
        </div>

        <div
          data-eco-reveal="bar"
          onPointerEnter={() => setIsBarInteracting(true)}
          onPointerLeave={() => setIsBarInteracting(false)}
          onFocus={() => setIsBarInteracting(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
              setIsBarInteracting(false);
            }
          }}
          className="max-w-[980px] mx-auto px-5 sm:px-8 mt-2 sm:mt-4"
        >
          <div className="rounded-[28px] bg-white/85 md:backdrop-blur-xl border border-black/[0.08] p-5 sm:p-7 shadow-[0_20px_50px_-28px_rgba(15,23,42,0.18)]">
            <div
              key={activePillar.id}
              className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 iplease-eco-bar-fade"
            >
              <div className="space-y-2.5 max-w-xl min-w-0">
                <div className="flex flex-col items-start gap-2.5">
                  <h3 className="text-[24px] sm:text-[32px] font-semibold tracking-[-0.035em] leading-[1.08]">
                    <PhysicsRgbText palette={activePillar.id as RgbPaletteKey}>
                      {activePillar.title}
                    </PhysicsRgbText>
                  </h3>

                  {hasMultipleFinishes && (
                    <div className="inline-flex flex-nowrap items-center gap-2 px-3 py-1.5 rounded-full bg-[#F5F5F7] border border-black/[0.06] shrink-0">
                      <div className="inline-flex flex-nowrap items-center gap-3 sm:gap-2.5 shrink-0">
                        {activePillar.finishes.map((fin, fIdx) => {
                          const isPicked = fIdx === activeFinishIdx;
                          return (
                            <button
                              key={fin.name}
                              type="button"
                              onClick={() => {
                                setEcoPauseNonce((n) => n + 1);
                                selectFinish(activePillar.id, fIdx);
                              }}
                              title={fin.name}
                              aria-label={`Cor ${fin.name}`}
                              className={`relative w-5 h-5 rounded-full shrink-0 transition-transform duration-200 cursor-pointer before:content-[''] before:absolute before:-inset-2 ${
                                isPicked ? 'scale-110 ring-2 ring-offset-2 ring-[#1D1D1F]' : 'hover:scale-105 ring-1 ring-black/15'
                              }`}
                              style={{ backgroundColor: fin.swatchHex }}
                            />
                          );
                        })}
                      </div>
                      <span className="text-[11px] font-medium text-[#515154] pl-1 pr-0.5 whitespace-nowrap min-w-[92px]">
                        {activeFinish.name}
                      </span>
                    </div>
                  )}
                </div>

                <p className="text-sm sm:text-[15px] text-[#515154] leading-relaxed">
                  {activePillar.headline}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {activePillar.specs.map((spec) => (
                    <span
                      key={spec}
                      className="px-3 py-1 rounded-full bg-[#F5F5F7] border border-black/[0.06] text-[11px] sm:text-xs font-medium text-[#1D1D1F]"
                    >
                      {spec}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    onOpenDrawer(
                      hasMultipleFinishes
                        ? `${activePillar.ctaPreset} · ${activeFinish.name}`
                        : activePillar.ctaPreset
                    )
                  }
                  className="h-12 min-h-[48px] px-6 rounded-full bg-[#1D1D1F] text-white hover:bg-[#000000] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>{`Cotar ${activePillar.shortLabel}`}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>

                <a
                  href={buildWhatsAppUrl(
                    hasMultipleFinishes
                      ? `${activePillar.waMessage} Acabamento de interesse: ${activeFinish.name}.`
                      : activePillar.waMessage
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-12 min-h-[48px] px-5 rounded-full bg-white border border-black/[0.12] text-[#1D1D1F] hover:bg-[#F5F5F7] text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <span>WhatsApp</span>
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
