import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  BatteryCharging,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Cpu,
  MonitorSmartphone,
  Plus,
  X,
} from 'lucide-react';
import { buildWhatsAppUrl } from '../data/iplease';
import { evaluateTradeIn, getStartingPrice, getTradeInEstimate, PAYMENT_TERMS } from '../data/pricing';
import { formatBRL, formatInstallment, formatRangeBRL } from '../lib/pricingFormat';
import { dispatchFooterContext, IPLEASE_NAVIGATE_EVENT, type IPleaseNavigateDetail } from '../lib/footerContext';
import { lockPageScroll, unlockPageScroll } from '../lib/scrollLock';
import { PhysicsRgbText } from './PhysicsRgbText';

interface UpgradeAndReasonsProps {
  onOpenDrawer: (model?: string) => void;
}

interface ComparePhoneSpec {
  id: string;
  label: string;
  year: number;
  image: string;
  screenSize: string;
  display: string;
  refreshHz: number;
  chip: string;
  perfScore: number;
  camera: string;
  batteryHours: number;
  port: 'Lightning' | 'USB-C';
  appleIntelligence: boolean;
  baseStorage: string;
  tierLabel: string;
  group?: 'lacrado' | 'seminovo';
}

const CURRENT_MODELS: ComparePhoneSpec[] = [
  {
    id: 'iphone-xr',
    label: 'iPhone XR',
    year: 2018,
    image: '/catalog/iphone-xr-preto.webp',
    screenSize: '6,1"',
    display: 'LCD Liquid Retina · 60 Hz',
    refreshHz: 60,
    chip: 'Chip A12 Bionic',
    perfScore: 86,
    camera: 'Simples 12 MP (sem modo Noite)',
    batteryHours: 16,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '64 GB',
    tierLabel: '4G · Lightning',
  },
  {
    id: 'iphone-xs',
    label: 'iPhone XS / XS Max',
    year: 2018,
    image: '/catalog/iphone-xs-dourado.webp',
    screenSize: '5,8" / 6,5"',
    display: 'OLED Super Retina · 60 Hz',
    refreshHz: 60,
    chip: 'Chip A12 Bionic',
    perfScore: 88,
    camera: 'Dupla 12 MP com Zoom 2x',
    batteryHours: 15,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '64 GB',
    tierLabel: 'OLED · Aço inox',
  },
  {
    id: 'iphone-se',
    label: 'iPhone SE (2ª / 3ª ger.)',
    year: 2022,
    image: '/catalog/iphone-se-meianoite.webp',
    screenSize: '4,7"',
    display: 'LCD Retina HD · Touch ID',
    refreshHz: 60,
    chip: 'Chip A15 Bionic',
    perfScore: 132,
    camera: 'Simples 12 MP',
    batteryHours: 15,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '64 GB',
    tierLabel: 'Compacto · Touch ID',
  },
  {
    id: 'iphone-11',
    label: 'iPhone 11',
    year: 2019,
    image: '/catalog/iphone-11-preto.webp',
    screenSize: '6,1"',
    display: 'LCD Liquid Retina · 60 Hz',
    refreshHz: 60,
    chip: 'Chip A13 Bionic',
    perfScore: 100,
    camera: 'Dupla 12 MP (sem modo Noite Pro)',
    batteryHours: 17,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '64 GB',
    tierLabel: '4G · Lightning',
  },
  {
    id: 'iphone-11-pro',
    label: 'iPhone 11 Pro',
    year: 2019,
    image: '/catalog/iphone-11-pro-cinza.webp',
    screenSize: '5,8"',
    display: 'OLED Super Retina XDR · 60 Hz',
    refreshHz: 60,
    chip: 'Chip A13 Bionic',
    perfScore: 102,
    camera: 'Tripla 12 MP + Teleobjetiva 2x',
    batteryHours: 18,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '64 GB',
    tierLabel: 'OLED · Tripla 12 MP',
  },
  {
    id: 'iphone-11-pro-max',
    label: 'iPhone 11 Pro Max',
    year: 2019,
    image: '/catalog/iphone-11-pro-dourado.webp',
    screenSize: '6,5"',
    display: 'OLED Super Retina XDR · 60 Hz',
    refreshHz: 60,
    chip: 'Chip A13 Bionic',
    perfScore: 104,
    camera: 'Tripla 12 MP + Teleobjetiva 2x',
    batteryHours: 20,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '64 GB',
    tierLabel: 'Tela 6,5" · Tripla 12 MP',
  },
  {
    id: 'iphone-12-mini',
    label: 'iPhone 12 mini',
    year: 2020,
    image: '/catalog/iphone-12-mini-azul.webp',
    screenSize: '5,4"',
    display: 'OLED Super Retina XDR · 60 Hz',
    refreshHz: 60,
    chip: 'Chip A14 Bionic',
    perfScore: 116,
    camera: 'Dupla 12 MP com modo Noite',
    batteryHours: 15,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '64 GB',
    tierLabel: 'Compacto 5G · MagSafe',
  },
  {
    id: 'iphone-12',
    label: 'iPhone 12',
    year: 2020,
    image: '/catalog/iphone-12-azul.webp',
    screenSize: '6,1"',
    display: 'OLED Super Retina XDR · 60 Hz',
    refreshHz: 60,
    chip: 'Chip A14 Bionic',
    perfScore: 118,
    camera: 'Dupla 12 MP com modo Noite',
    batteryHours: 17,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '64 GB',
    tierLabel: '5G · MagSafe',
  },
  {
    id: 'iphone-12-pro',
    label: 'iPhone 12 Pro',
    year: 2020,
    image: '/catalog/iphone-12-pro-grafite.webp',
    screenSize: '6,1"',
    display: 'OLED Super Retina XDR · 60 Hz',
    refreshHz: 60,
    chip: 'Chip A14 Bionic',
    perfScore: 120,
    camera: 'Tripla 12 MP + LiDAR (zoom 2x)',
    batteryHours: 17,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '128 GB',
    tierLabel: 'Aço inox · Lightning',
  },
  {
    id: 'iphone-12-pro-max',
    label: 'iPhone 12 Pro Max',
    year: 2020,
    image: '/catalog/iphone-12-pro-azul.webp',
    screenSize: '6,7"',
    display: 'OLED Super Retina XDR · 60 Hz',
    refreshHz: 60,
    chip: 'Chip A14 Bionic',
    perfScore: 122,
    camera: 'Tripla 12 MP + LiDAR (zoom 2,5x)',
    batteryHours: 20,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '128 GB',
    tierLabel: 'Tela 6,7" · Aço inox',
  },
  {
    id: 'iphone-13-mini',
    label: 'iPhone 13 mini',
    year: 2021,
    image: '/catalog/iphone-13-mini-estelar.webp',
    screenSize: '5,4"',
    display: 'OLED Super Retina XDR · 60 Hz',
    refreshHz: 60,
    chip: 'Chip A15 Bionic',
    perfScore: 140,
    camera: 'Dupla 12 MP + Modo Cinema',
    batteryHours: 17,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '128 GB',
    tierLabel: 'Compacto · 128 GB base',
  },
  {
    id: 'iphone-13',
    label: 'iPhone 13',
    year: 2021,
    image: '/catalog/iphone-13-meianoite.webp',
    screenSize: '6,1"',
    display: 'OLED Super Retina XDR · 60 Hz',
    refreshHz: 60,
    chip: 'Chip A15 Bionic',
    perfScore: 142,
    camera: 'Dupla 12 MP + Modo Cinema',
    batteryHours: 19,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '128 GB',
    tierLabel: 'Notch reduzido · Lightning',
  },
  {
    id: 'iphone-13-pro',
    label: 'iPhone 13 Pro',
    year: 2021,
    image: '/catalog/iphone-13-pro-azul.webp',
    screenSize: '6,1"',
    display: 'OLED ProMotion · 120 Hz',
    refreshHz: 120,
    chip: 'Chip A15 Bionic (GPU 5 núcleos)',
    perfScore: 148,
    camera: 'Tripla 12 MP + Macro + Zoom 3x',
    batteryHours: 22,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '128 GB',
    tierLabel: 'ProMotion 120 Hz · Lightning',
  },
  {
    id: 'iphone-13-pro-max',
    label: 'iPhone 13 Pro Max',
    year: 2021,
    image: '/catalog/iphone-13-pro-azul.webp',
    screenSize: '6,7"',
    display: 'OLED ProMotion · 120 Hz',
    refreshHz: 120,
    chip: 'Chip A15 Bionic (GPU 5 núcleos)',
    perfScore: 150,
    camera: 'Tripla 12 MP + Macro + Zoom 3x',
    batteryHours: 28,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '128 GB',
    tierLabel: 'Tela 6,7" · 120 Hz',
  },
  {
    id: 'iphone-14',
    label: 'iPhone 14',
    year: 2022,
    image: '/catalog/iphone-14-meianoite.webp',
    screenSize: '6,1"',
    display: 'OLED Super Retina XDR · 60 Hz',
    refreshHz: 60,
    chip: 'Chip A15 Bionic (5 núcleos)',
    perfScore: 150,
    camera: 'Dupla 12 MP + Photonic Engine',
    batteryHours: 20,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '128 GB',
    tierLabel: 'Detecção de Acidente · Lightning',
  },
  {
    id: 'iphone-14-plus',
    label: 'iPhone 14 Plus',
    year: 2022,
    image: '/catalog/iphone-14-plus-estelar.webp',
    screenSize: '6,7"',
    display: 'OLED Super Retina XDR · 60 Hz',
    refreshHz: 60,
    chip: 'Chip A15 Bionic (5 núcleos)',
    perfScore: 152,
    camera: 'Dupla 12 MP + Photonic Engine',
    batteryHours: 26,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '128 GB',
    tierLabel: 'Tela 6,7" · Alta bateria',
  },
  {
    id: 'iphone-14-pro',
    label: 'iPhone 14 Pro',
    year: 2022,
    image: '/catalog/iphone-14-pro-roxo.webp',
    screenSize: '6,1"',
    display: 'OLED ProMotion 120 Hz · Dynamic Island',
    refreshHz: 120,
    chip: 'Chip A16 Bionic',
    perfScore: 168,
    camera: 'Tripla 48 MP + Zoom 3x',
    batteryHours: 23,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '128 GB',
    tierLabel: 'Dynamic Island · Lightning',
  },
  {
    id: 'iphone-14-pro-max',
    label: 'iPhone 14 Pro Max',
    year: 2022,
    image: '/catalog/iphone-14-pro-preto.webp',
    screenSize: '6,7"',
    display: 'OLED ProMotion 120 Hz · Dynamic Island',
    refreshHz: 120,
    chip: 'Chip A16 Bionic',
    perfScore: 170,
    camera: 'Tripla 48 MP + Zoom 3x',
    batteryHours: 29,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '128 GB',
    tierLabel: 'Tela 6,7" · Dynamic Island',
  },
  {
    id: 'iphone-15',
    label: 'iPhone 15',
    year: 2023,
    image: '/catalog/iphone-15-preto.webp',
    screenSize: '6,1"',
    display: 'OLED 60 Hz · Dynamic Island',
    refreshHz: 60,
    chip: 'Chip A16 Bionic',
    perfScore: 170,
    camera: 'Dupla 48 MP + Zoom óptico 2x',
    batteryHours: 20,
    port: 'USB-C',
    appleIntelligence: false,
    baseStorage: '128 GB',
    tierLabel: 'Dynamic Island · USB-C',
  },
  {
    id: 'iphone-15-plus',
    label: 'iPhone 15 Plus',
    year: 2023,
    image: '/catalog/iphone-15-plus-rosa.webp',
    screenSize: '6,7"',
    display: 'OLED 60 Hz · Dynamic Island',
    refreshHz: 60,
    chip: 'Chip A16 Bionic',
    perfScore: 172,
    camera: 'Dupla 48 MP + Zoom óptico 2x',
    batteryHours: 26,
    port: 'USB-C',
    appleIntelligence: false,
    baseStorage: '128 GB',
    tierLabel: 'Tela 6,7" · USB-C',
  },
  {
    id: 'iphone-15-pro',
    label: 'iPhone 15 Pro',
    year: 2023,
    image: '/catalog/iphone-15-pro-natural.webp',
    screenSize: '6,1"',
    display: 'OLED ProMotion 120 Hz · Always-On',
    refreshHz: 120,
    chip: 'Chip A17 Pro',
    perfScore: 202,
    camera: 'Tripla 48 MP Pro + Zoom 3x',
    batteryHours: 23,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '128 GB',
    tierLabel: 'Titânio · Apple Intelligence',
  },
  {
    id: 'iphone-15-pro-max',
    label: 'iPhone 15 Pro Max',
    year: 2023,
    image: '/catalog/iphone-15-pro-azul.webp',
    screenSize: '6,7"',
    display: 'OLED ProMotion 120 Hz · Always-On',
    refreshHz: 120,
    chip: 'Chip A17 Pro',
    perfScore: 205,
    camera: 'Tripla 48 MP Pro + Teleobjetiva 5x',
    batteryHours: 29,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '256 GB',
    tierLabel: 'Titânio · Zoom 5x · USB-C',
  },
  {
    id: 'iphone-16e-cur',
    label: 'iPhone 16e',
    year: 2025,
    image: '/catalog/iphone-16e-branco.webp',
    screenSize: '6,1"',
    display: 'OLED Super Retina XDR · 60 Hz',
    refreshHz: 60,
    chip: 'Chip A18',
    perfScore: 212,
    camera: 'Fusion 48 MP 2 em 1 (Zoom 2x)',
    batteryHours: 26,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '128 GB',
    tierLabel: 'USB-C · Apple Intelligence',
  },
  {
    id: 'iphone-16',
    label: 'iPhone 16',
    year: 2024,
    image: '/catalog/iphone-16-preto.webp',
    screenSize: '6,1"',
    display: 'OLED 60 Hz · Controle da Câmera',
    refreshHz: 60,
    chip: 'Chip A18',
    perfScore: 215,
    camera: 'Fusion 48 MP + Ultra-angular Macro',
    batteryHours: 22,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '128 GB',
    tierLabel: 'USB-C · Apple Intelligence',
  },
  {
    id: 'iphone-16-plus-cur',
    label: 'iPhone 16 Plus',
    year: 2024,
    image: '/catalog/iphone-16-plus-branco.webp',
    screenSize: '6,7"',
    display: 'OLED 60 Hz · Controle da Câmera',
    refreshHz: 60,
    chip: 'Chip A18',
    perfScore: 217,
    camera: 'Fusion 48 MP + Ultra-angular Macro',
    batteryHours: 27,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '128 GB',
    tierLabel: 'Tela 6,7" · Apple Intelligence',
  },
  {
    id: 'iphone-16-pro-cur',
    label: 'iPhone 16 Pro',
    year: 2024,
    image: '/catalog/iphone-16-pro-deserto.webp',
    screenSize: '6,3"',
    display: 'OLED ProMotion 120 Hz · Always-On',
    refreshHz: 120,
    chip: 'Chip A18 Pro',
    perfScore: 238,
    camera: 'Tripla 48 MP Pro + Teleobjetiva 5x',
    batteryHours: 27,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '128 GB',
    tierLabel: 'Titânio · ProMotion 120 Hz',
  },
  {
    id: 'iphone-16-pro-max-cur',
    label: 'iPhone 16 Pro Max',
    year: 2024,
    image: '/catalog/iphone-16-pro-natural.webp',
    screenSize: '6,9"',
    display: 'OLED ProMotion 120 Hz · Tela 6,9"',
    refreshHz: 120,
    chip: 'Chip A18 Pro',
    perfScore: 242,
    camera: 'Tripla 48 MP Pro + Teleobjetiva 5x',
    batteryHours: 33,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '256 GB',
    tierLabel: 'Titânio 6,9" · USB-C',
  },
  {
    id: 'iphone-17-cur',
    label: 'iPhone 17',
    year: 2025,
    image: '/catalog/iphone-17-azul-nevoa.webp',
    screenSize: '6,3"',
    display: 'OLED ProMotion 120 Hz · Brilho Pro',
    refreshHz: 120,
    chip: 'Chip A19',
    perfScore: 256,
    camera: 'Dupla Fusion 48 MP + Frontal 24 MP',
    batteryHours: 29,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '256 GB',
    tierLabel: 'ProMotion 120 Hz · USB-C',
  },
  {
    id: 'iphone-17-air-cur',
    label: 'iPhone Air',
    year: 2025,
    image: '/catalog/iphone-17-air-azul.webp',
    screenSize: '6,5"',
    display: 'OLED ProMotion 120 Hz · 5,64 mm ultrafino',
    refreshHz: 120,
    chip: 'Chip A19',
    perfScore: 260,
    camera: 'Fusion 48 MP com Teleobjetiva 2x',
    batteryHours: 28,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '256 GB',
    tierLabel: 'Ultrafino 5,64 mm · Titânio',
  },
  {
    id: 'iphone-17-pro-cur',
    label: 'iPhone 17 Pro',
    year: 2025,
    image: '/catalog/iphone-17-pro-azul.webp',
    screenSize: '6,3"',
    display: 'OLED ProMotion 120 Hz · Antirreflexo',
    refreshHz: 120,
    chip: 'Chip A19 Pro',
    perfScore: 285,
    camera: 'Tripla 48 MP Pro + Teleobjetiva 48 MP',
    batteryHours: 33,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '256 GB',
    tierLabel: 'Unibody Alumínio · A19 Pro',
  },
  {
    id: 'iphone-17-pro-max-cur',
    label: 'iPhone 17 Pro Max',
    year: 2025,
    image: '/catalog/iphone-17-pro-prateado.webp',
    screenSize: '6,9"',
    display: 'OLED ProMotion 120 Hz · Antirreflexo',
    refreshHz: 120,
    chip: 'Chip A19 Pro',
    perfScore: 290,
    camera: 'Tripla 48 MP Pro + Teleobjetiva 48 MP',
    batteryHours: 37,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '256 GB',
    tierLabel: 'Unibody 6,9" · A19 Pro',
  },
  {
    id: 'iphone-duo-cur',
    label: 'iPhone Duo (Dobrável)',
    year: 2026,
    image: '/catalog/iphone-duo-branco-estrela.webp',
    screenSize: '7,8"',
    display: 'OLED Dobrável ProMotion 120 Hz',
    refreshHz: 120,
    chip: 'Chip A20 Pro',
    perfScore: 316,
    camera: 'Sistema Duplo Fusion 48 MP Pro',
    batteryHours: 36,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '256 GB',
    tierLabel: 'Dobrável 7,8" · Titânio',
  },
  {
    id: 'iphone-18-pro-cur',
    label: 'iPhone 18 Pro',
    year: 2026,
    image: '/catalog/iphone-18-pro-glacial.webp',
    screenSize: '6,3"',
    display: 'OLED ProMotion 120 Hz · Antirreflexo',
    refreshHz: 120,
    chip: 'Chip A20 Pro',
    perfScore: 315,
    camera: 'Sistema Pro Triplo 48 MP',
    batteryHours: 35,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '256 GB',
    tierLabel: 'Nova geração Pro 6,3"',
  },
  {
    id: 'iphone-18-pro-max-cur',
    label: 'iPhone 18 Pro Max',
    year: 2026,
    image: '/catalog/iphone-18-pro-bordo.webp',
    screenSize: '6,9"',
    display: 'OLED ProMotion 120 Hz · Tela máxima 6,9"',
    refreshHz: 120,
    chip: 'Chip A20 Pro',
    perfScore: 320,
    camera: 'Sistema Pro Triplo 48 MP + Zoom Óptico Pro',
    batteryHours: 40,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '256 GB',
    tierLabel: 'Topo da linha · Máxima bateria',
  },
];

const TARGET_MODELS: ComparePhoneSpec[] = [
  // LACRADOS (linha completa do iPhone 16 ao 18 Pro Max + Duo — do 15 pra baixo é Seminovo)
  {
    id: 'iphone-16e',
    label: 'iPhone 16e',
    year: 2025,
    image: '/catalog/iphone-16e-branco.webp',
    screenSize: '6,1"',
    display: 'OLED Super Retina XDR · 60 Hz',
    refreshHz: 60,
    chip: 'Chip A18 · Apple Intelligence',
    perfScore: 212,
    camera: 'Fusion 48 MP 2 em 1 (Zoom 2x)',
    batteryHours: 26,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '128 GB',
    tierLabel: 'Porta de entrada lacrado',
    group: 'lacrado',
  },
  {
    id: 'iphone-16-lacrado',
    label: 'iPhone 16',
    year: 2024,
    image: '/catalog/iphone-16-preto.webp',
    screenSize: '6,1"',
    display: 'OLED Super Retina XDR · Controle da Câmera',
    refreshHz: 60,
    chip: 'Chip A18 · Apple Intelligence',
    perfScore: 215,
    camera: 'Fusion 48 MP + Ultra-angular Macro',
    batteryHours: 22,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '128 GB',
    tierLabel: 'Chip A18 · Apple Intelligence',
    group: 'lacrado',
  },
  {
    id: 'iphone-16-plus',
    label: 'iPhone 16 Plus',
    year: 2024,
    image: '/catalog/iphone-16-plus-branco.webp',
    screenSize: '6,7"',
    display: 'OLED Super Retina XDR · Tela 6,7"',
    refreshHz: 60,
    chip: 'Chip A18 · Apple Intelligence',
    perfScore: 217,
    camera: 'Fusion 48 MP + Ultra-angular Macro',
    batteryHours: 27,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '128 GB',
    tierLabel: 'Tela ampla 6,7" · Chip A18',
    group: 'lacrado',
  },
  {
    id: 'iphone-16-pro',
    label: 'iPhone 16 Pro',
    year: 2024,
    image: '/catalog/iphone-16-pro-deserto.webp',
    screenSize: '6,3"',
    display: 'OLED ProMotion 120 Hz · Always-On',
    refreshHz: 120,
    chip: 'Chip A18 Pro · 4K 120 fps',
    perfScore: 238,
    camera: 'Tripla 48 MP Pro + Teleobjetiva 5x',
    batteryHours: 27,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '128 GB',
    tierLabel: 'Titânio · Custo-benefício Pro',
    group: 'lacrado',
  },
  {
    id: 'iphone-16-pro-max',
    label: 'iPhone 16 Pro Max',
    year: 2024,
    image: '/catalog/iphone-16-pro-natural.webp',
    screenSize: '6,9"',
    display: 'OLED ProMotion 120 Hz · Tela 6,9"',
    refreshHz: 120,
    chip: 'Chip A18 Pro · Titânio',
    perfScore: 242,
    camera: 'Tripla 48 MP Pro + Teleobjetiva 5x',
    batteryHours: 33,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '256 GB',
    tierLabel: 'Tela ampla em Titânio',
    group: 'lacrado',
  },
  {
    id: 'iphone-17',
    label: 'iPhone 17',
    year: 2025,
    image: '/catalog/iphone-17-azul-nevoa.webp',
    screenSize: '6,3"',
    display: 'OLED ProMotion 120 Hz · Brilho Pro',
    refreshHz: 120,
    chip: 'Chip A19 · Apple Intelligence',
    perfScore: 256,
    camera: 'Dupla Fusion 48 MP + Frontal 24 MP',
    batteryHours: 29,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '256 GB',
    tierLabel: 'Equilíbrio ideal para o dia a dia',
    group: 'lacrado',
  },
  {
    id: 'iphone-17-air',
    label: 'iPhone Air',
    year: 2025,
    image: '/catalog/iphone-17-air-azul.webp',
    screenSize: '6,5"',
    display: 'OLED ProMotion 120 Hz · 5,64 mm ultrafino',
    refreshHz: 120,
    chip: 'Chip A19 · Design em Titânio',
    perfScore: 260,
    camera: 'Fusion 48 MP com Teleobjetiva 2x',
    batteryHours: 28,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '256 GB',
    tierLabel: 'O iPhone mais fino já feito',
    group: 'lacrado',
  },
  {
    id: 'iphone-17-pro',
    label: 'iPhone 17 Pro',
    year: 2025,
    image: '/catalog/iphone-17-pro-laranja.webp',
    screenSize: '6,3"',
    display: 'OLED ProMotion 120 Hz · Antirreflexo',
    refreshHz: 120,
    chip: 'Chip A19 Pro · Câmara de Vapor',
    perfScore: 285,
    camera: 'Tripla 48 MP Pro + Teleobjetiva 48 MP',
    batteryHours: 33,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '256 GB',
    tierLabel: 'Potência Pro no tamanho compacto',
    group: 'lacrado',
  },
  {
    id: 'iphone-17-pro-max',
    label: 'iPhone 17 Pro Max',
    year: 2025,
    image: '/catalog/iphone-17-pro-prateado.webp',
    screenSize: '6,9"',
    display: 'OLED ProMotion 120 Hz · Antirreflexo',
    refreshHz: 120,
    chip: 'Chip A19 Pro · Câmara de Vapor',
    perfScore: 290,
    camera: 'Tripla 48 MP Pro + Teleobjetiva 48 MP',
    batteryHours: 37,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '256 GB',
    tierLabel: 'Unibody 6,9" · Máxima autonomia',
    group: 'lacrado',
  },
  {
    id: 'iphone-duo',
    label: 'iPhone Duo (Dobrável)',
    year: 2026,
    image: '/catalog/iphone-duo-branco-estrela.webp',
    screenSize: '7,8"',
    display: 'OLED Dobrável ProMotion 120 Hz',
    refreshHz: 120,
    chip: 'Chip A20 Pro · Neural Engine',
    perfScore: 316,
    camera: 'Sistema Duplo Fusion 48 MP Pro',
    batteryHours: 36,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '256 GB',
    tierLabel: 'Tela dobrável 7,8" · Titânio',
    group: 'lacrado',
  },
  {
    id: 'iphone-18-pro',
    label: 'iPhone 18 Pro',
    year: 2026,
    image: '/catalog/iphone-18-pro-glacial.webp',
    screenSize: '6,3"',
    display: 'OLED ProMotion 120 Hz · Antirreflexo',
    refreshHz: 120,
    chip: 'Chip A20 Pro · Neural Engine',
    perfScore: 315,
    camera: 'Sistema Pro Triplo 48 MP',
    batteryHours: 35,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '256 GB',
    tierLabel: 'Nova geração Pro 6,3"',
    group: 'lacrado',
  },
  {
    id: 'iphone-18-pro-max',
    label: 'iPhone 18 Pro Max',
    year: 2026,
    image: '/catalog/iphone-18-pro-bordo.webp',
    screenSize: '6,9"',
    display: 'OLED ProMotion 120 Hz · Tela máxima 6,9"',
    refreshHz: 120,
    chip: 'Chip A20 Pro · Neural Engine',
    perfScore: 320,
    camera: 'Sistema Pro Triplo 48 MP + Zoom Óptico Pro',
    batteryHours: 40,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '256 GB',
    tierLabel: 'Topo da linha · Máxima bateria',
    group: 'lacrado',
  },
  // SEMINOVOS (linha completa do iPhone 18 Pro Max até o iPhone 11)
  {
    id: 'semi-iphone-18-pro-max',
    label: 'iPhone 18 Pro Max (Seminovo)',
    year: 2026,
    image: '/catalog/iphone-18-pro-bordo.webp',
    screenSize: '6,9"',
    display: 'OLED ProMotion 120 Hz · Tela máxima 6,9"',
    refreshHz: 120,
    chip: 'Chip A20 Pro · Neural Engine',
    perfScore: 320,
    camera: 'Sistema Pro Triplo 48 MP + Zoom Óptico Pro',
    batteryHours: 40,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '256 GB',
    tierLabel: 'Seminovo · Topo da linha',
    group: 'seminovo',
  },
  {
    id: 'semi-iphone-18-pro',
    label: 'iPhone 18 Pro (Seminovo)',
    year: 2026,
    image: '/catalog/iphone-18-pro-glacial.webp',
    screenSize: '6,3"',
    display: 'OLED ProMotion 120 Hz · Antirreflexo',
    refreshHz: 120,
    chip: 'Chip A20 Pro · Neural Engine',
    perfScore: 315,
    camera: 'Sistema Pro Triplo 48 MP',
    batteryHours: 35,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '256 GB',
    tierLabel: 'Seminovo · Geração Pro 6,3"',
    group: 'seminovo',
  },
  {
    id: 'semi-iphone-duo',
    label: 'iPhone Duo (Seminovo)',
    year: 2026,
    image: '/catalog/iphone-duo-branco-estrela.webp',
    screenSize: '7,8"',
    display: 'OLED Dobrável ProMotion 120 Hz',
    refreshHz: 120,
    chip: 'Chip A20 Pro · Neural Engine',
    perfScore: 316,
    camera: 'Sistema Duplo Fusion 48 MP Pro',
    batteryHours: 36,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '256 GB',
    tierLabel: 'Seminovo · Tela dobrável 7,8"',
    group: 'seminovo',
  },
  {
    id: 'semi-iphone-17-pro-max',
    label: 'iPhone 17 Pro Max (Seminovo)',
    year: 2025,
    image: '/catalog/iphone-17-pro-prateado.webp',
    screenSize: '6,9"',
    display: 'OLED ProMotion 120 Hz · Antirreflexo',
    refreshHz: 120,
    chip: 'Chip A19 Pro · Câmara de Vapor',
    perfScore: 290,
    camera: 'Tripla 48 MP Pro + Teleobjetiva 48 MP',
    batteryHours: 37,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '256 GB',
    tierLabel: 'Seminovo · Unibody 6,9"',
    group: 'seminovo',
  },
  {
    id: 'semi-iphone-17-pro',
    label: 'iPhone 17 Pro (Seminovo)',
    year: 2025,
    image: '/catalog/iphone-17-pro-laranja.webp',
    screenSize: '6,3"',
    display: 'OLED ProMotion 120 Hz · Antirreflexo',
    refreshHz: 120,
    chip: 'Chip A19 Pro · Câmara de Vapor',
    perfScore: 285,
    camera: 'Tripla 48 MP Pro + Teleobjetiva 48 MP',
    batteryHours: 33,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '256 GB',
    tierLabel: 'Seminovo · Potência Pro',
    group: 'seminovo',
  },
  {
    id: 'semi-iphone-17-air',
    label: 'iPhone Air (Seminovo)',
    year: 2025,
    image: '/catalog/iphone-17-air-azul.webp',
    screenSize: '6,5"',
    display: 'OLED ProMotion 120 Hz · 5,64 mm ultrafino',
    refreshHz: 120,
    chip: 'Chip A19 · Design em Titânio',
    perfScore: 260,
    camera: 'Fusion 48 MP com Teleobjetiva 2x',
    batteryHours: 28,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '256 GB',
    tierLabel: 'Seminovo · Ultrafino 5,64 mm',
    group: 'seminovo',
  },
  {
    id: 'semi-iphone-17',
    label: 'iPhone 17 (Seminovo)',
    year: 2025,
    image: '/catalog/iphone-17-azul-nevoa.webp',
    screenSize: '6,3"',
    display: 'OLED ProMotion 120 Hz · Brilho Pro',
    refreshHz: 120,
    chip: 'Chip A19 · Apple Intelligence',
    perfScore: 256,
    camera: 'Dupla Fusion 48 MP + Frontal 24 MP',
    batteryHours: 29,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '256 GB',
    tierLabel: 'Seminovo · 120 Hz + A19',
    group: 'seminovo',
  },
  {
    id: 'semi-iphone-16-pro-max',
    label: 'iPhone 16 Pro Max (Seminovo)',
    year: 2024,
    image: '/catalog/iphone-16-pro-natural.webp',
    screenSize: '6,9"',
    display: 'OLED ProMotion 120 Hz · Tela 6,9"',
    refreshHz: 120,
    chip: 'Chip A18 Pro · Titânio',
    perfScore: 242,
    camera: 'Tripla 48 MP Pro + Teleobjetiva 5x',
    batteryHours: 33,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '256 GB',
    tierLabel: 'Seminovo · Titânio 6,9"',
    group: 'seminovo',
  },
  {
    id: 'semi-iphone-16-pro',
    label: 'iPhone 16 Pro (Seminovo)',
    year: 2024,
    image: '/catalog/iphone-16-pro-deserto.webp',
    screenSize: '6,3"',
    display: 'OLED ProMotion 120 Hz · Always-On',
    refreshHz: 120,
    chip: 'Chip A18 Pro · 4K 120 fps',
    perfScore: 238,
    camera: 'Tripla 48 MP Pro + Teleobjetiva 5x',
    batteryHours: 27,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '128 GB',
    tierLabel: 'Seminovo · Titânio Pro',
    group: 'seminovo',
  },
  {
    id: 'semi-iphone-16-plus',
    label: 'iPhone 16 Plus (Seminovo)',
    year: 2024,
    image: '/catalog/iphone-16-plus-branco.webp',
    screenSize: '6,7"',
    display: 'OLED Super Retina XDR · Tela 6,7"',
    refreshHz: 60,
    chip: 'Chip A18 · Apple Intelligence',
    perfScore: 217,
    camera: 'Fusion 48 MP + Ultra-angular Macro',
    batteryHours: 27,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '128 GB',
    tierLabel: 'Seminovo · Tela 6,7" A18',
    group: 'seminovo',
  },
  {
    id: 'semi-iphone-16',
    label: 'iPhone 16 (Seminovo)',
    year: 2024,
    image: '/catalog/iphone-16-preto.webp',
    screenSize: '6,1"',
    display: 'OLED Super Retina XDR · Controle da Câmera',
    refreshHz: 60,
    chip: 'Chip A18 · Apple Intelligence',
    perfScore: 215,
    camera: 'Fusion 48 MP + Ultra-angular Macro',
    batteryHours: 22,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '128 GB',
    tierLabel: 'Seminovo · Chip A18',
    group: 'seminovo',
  },
  {
    id: 'semi-iphone-16e',
    label: 'iPhone 16e (Seminovo)',
    year: 2025,
    image: '/catalog/iphone-16e-branco.webp',
    screenSize: '6,1"',
    display: 'OLED Super Retina XDR · 60 Hz',
    refreshHz: 60,
    chip: 'Chip A18 · Apple Intelligence',
    perfScore: 212,
    camera: 'Fusion 48 MP 2 em 1 (Zoom 2x)',
    batteryHours: 26,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '128 GB',
    tierLabel: 'Seminovo · Chip A18 + USB-C',
    group: 'seminovo',
  },
  {
    id: 'semi-iphone-15-pro-max',
    label: 'iPhone 15 Pro Max (Seminovo)',
    year: 2023,
    image: '/catalog/iphone-15-pro-azul.webp',
    screenSize: '6,7"',
    display: 'OLED ProMotion 120 Hz · Titânio',
    refreshHz: 120,
    chip: 'Chip A17 Pro · Apple Intelligence',
    perfScore: 205,
    camera: 'Tripla 48 MP Pro + Teleobjetiva 5x',
    batteryHours: 29,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '256 GB',
    tierLabel: 'Seminovo · Titânio + Zoom 5x',
    group: 'seminovo',
  },
  {
    id: 'semi-iphone-15-pro',
    label: 'iPhone 15 Pro (Seminovo)',
    year: 2023,
    image: '/catalog/iphone-15-pro-natural.webp',
    screenSize: '6,1"',
    display: 'OLED ProMotion 120 Hz · Titânio',
    refreshHz: 120,
    chip: 'Chip A17 Pro · Apple Intelligence',
    perfScore: 202,
    camera: 'Tripla 48 MP Pro + Zoom 3x',
    batteryHours: 23,
    port: 'USB-C',
    appleIntelligence: true,
    baseStorage: '128 GB',
    tierLabel: 'Seminovo · Titânio + USB-C',
    group: 'seminovo',
  },
  {
    id: 'semi-iphone-15-plus',
    label: 'iPhone 15 Plus (Seminovo)',
    year: 2023,
    image: '/catalog/iphone-15-plus-rosa.webp',
    screenSize: '6,7"',
    display: 'OLED 60 Hz · Dynamic Island',
    refreshHz: 60,
    chip: 'Chip A16 Bionic',
    perfScore: 172,
    camera: 'Dupla 48 MP + Zoom óptico 2x',
    batteryHours: 26,
    port: 'USB-C',
    appleIntelligence: false,
    baseStorage: '128 GB',
    tierLabel: 'Seminovo · Tela 6,7" + USB-C',
    group: 'seminovo',
  },
  {
    id: 'semi-iphone-15',
    label: 'iPhone 15 (Seminovo)',
    year: 2023,
    image: '/catalog/iphone-15-preto.webp',
    screenSize: '6,1"',
    display: 'OLED 60 Hz · Dynamic Island',
    refreshHz: 60,
    chip: 'Chip A16 Bionic',
    perfScore: 170,
    camera: 'Dupla 48 MP + Zoom óptico 2x',
    batteryHours: 20,
    port: 'USB-C',
    appleIntelligence: false,
    baseStorage: '128 GB',
    tierLabel: 'Seminovo · Dynamic Island',
    group: 'seminovo',
  },
  {
    id: 'semi-iphone-14-pro-max',
    label: 'iPhone 14 Pro Max (Seminovo)',
    year: 2022,
    image: '/catalog/iphone-14-pro-preto.webp',
    screenSize: '6,7"',
    display: 'OLED ProMotion 120 Hz · Dynamic Island',
    refreshHz: 120,
    chip: 'Chip A16 Bionic',
    perfScore: 170,
    camera: 'Tripla 48 MP + Zoom 3x',
    batteryHours: 29,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '128 GB',
    tierLabel: 'Seminovo · Tela 6,7" 120 Hz',
    group: 'seminovo',
  },
  {
    id: 'semi-iphone-14-pro',
    label: 'iPhone 14 Pro (Seminovo)',
    year: 2022,
    image: '/catalog/iphone-14-pro-roxo.webp',
    screenSize: '6,1"',
    display: 'OLED ProMotion 120 Hz · Dynamic Island',
    refreshHz: 120,
    chip: 'Chip A16 Bionic',
    perfScore: 168,
    camera: 'Tripla 48 MP + Zoom 3x',
    batteryHours: 23,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '128 GB',
    tierLabel: 'Seminovo · 120 Hz acessível',
    group: 'seminovo',
  },
  {
    id: 'semi-iphone-14-plus',
    label: 'iPhone 14 Plus (Seminovo)',
    year: 2022,
    image: '/catalog/iphone-14-plus-estelar.webp',
    screenSize: '6,7"',
    display: 'OLED Super Retina XDR · 60 Hz',
    refreshHz: 60,
    chip: 'Chip A15 Bionic (5 núcleos)',
    perfScore: 152,
    camera: 'Dupla 12 MP + Photonic Engine',
    batteryHours: 26,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '128 GB',
    tierLabel: 'Seminovo · Tela grande',
    group: 'seminovo',
  },
  {
    id: 'semi-iphone-14',
    label: 'iPhone 14 (Seminovo)',
    year: 2022,
    image: '/catalog/iphone-14-meianoite.webp',
    screenSize: '6,1"',
    display: 'OLED Super Retina XDR · 60 Hz',
    refreshHz: 60,
    chip: 'Chip A15 Bionic (5 núcleos)',
    perfScore: 150,
    camera: 'Dupla 12 MP + Photonic Engine',
    batteryHours: 20,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '128 GB',
    tierLabel: 'Seminovo · Equilibrado',
    group: 'seminovo',
  },
  {
    id: 'semi-iphone-13-pro-max',
    label: 'iPhone 13 Pro Max (Seminovo)',
    year: 2021,
    image: '/catalog/iphone-13-pro-azul.webp',
    screenSize: '6,7"',
    display: 'OLED ProMotion 120 Hz',
    refreshHz: 120,
    chip: 'Chip A15 Bionic (GPU 5 núcleos)',
    perfScore: 150,
    camera: 'Tripla 12 MP + Macro + Zoom 3x',
    batteryHours: 28,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '128 GB',
    tierLabel: 'Seminovo · Bateria Pro',
    group: 'seminovo',
  },
  {
    id: 'semi-iphone-13-pro',
    label: 'iPhone 13 Pro (Seminovo)',
    year: 2021,
    image: '/catalog/iphone-13-pro-azul.webp',
    screenSize: '6,1"',
    display: 'OLED ProMotion 120 Hz',
    refreshHz: 120,
    chip: 'Chip A15 Bionic (GPU 5 núcleos)',
    perfScore: 148,
    camera: 'Tripla 12 MP + Macro + Zoom 3x',
    batteryHours: 22,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '128 GB',
    tierLabel: 'Seminovo · Clássico Pro',
    group: 'seminovo',
  },
  {
    id: 'semi-iphone-13',
    label: 'iPhone 13 (Seminovo)',
    year: 2021,
    image: '/catalog/iphone-13-meianoite.webp',
    screenSize: '6,1"',
    display: 'OLED Super Retina XDR · 60 Hz',
    refreshHz: 60,
    chip: 'Chip A15 Bionic',
    perfScore: 142,
    camera: 'Dupla 12 MP + Modo Cinema',
    batteryHours: 19,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '128 GB',
    tierLabel: 'Seminovo · Campeão de vendas',
    group: 'seminovo',
  },
  {
    id: 'semi-iphone-13-mini',
    label: 'iPhone 13 mini (Seminovo)',
    year: 2021,
    image: '/catalog/iphone-13-mini-estelar.webp',
    screenSize: '5,4"',
    display: 'OLED Super Retina XDR · 60 Hz',
    refreshHz: 60,
    chip: 'Chip A15 Bionic',
    perfScore: 140,
    camera: 'Dupla 12 MP + Modo Cinema',
    batteryHours: 17,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '128 GB',
    tierLabel: 'Seminovo · Compacto 5,4"',
    group: 'seminovo',
  },
  {
    id: 'semi-iphone-12-pro-max',
    label: 'iPhone 12 Pro Max (Seminovo)',
    year: 2020,
    image: '/catalog/iphone-12-pro-azul.webp',
    screenSize: '6,7"',
    display: 'OLED Super Retina XDR · 60 Hz',
    refreshHz: 60,
    chip: 'Chip A14 Bionic',
    perfScore: 122,
    camera: 'Tripla 12 MP + LiDAR (zoom 2,5x)',
    batteryHours: 20,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '128 GB',
    tierLabel: 'Seminovo · Tela 6,7"',
    group: 'seminovo',
  },
  {
    id: 'semi-iphone-12-pro',
    label: 'iPhone 12 Pro (Seminovo)',
    year: 2020,
    image: '/catalog/iphone-12-pro-grafite.webp',
    screenSize: '6,1"',
    display: 'OLED Super Retina XDR · 60 Hz',
    refreshHz: 60,
    chip: 'Chip A14 Bionic',
    perfScore: 120,
    camera: 'Tripla 12 MP + LiDAR (zoom 2x)',
    batteryHours: 17,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '128 GB',
    tierLabel: 'Seminovo · Aço inox',
    group: 'seminovo',
  },
  {
    id: 'semi-iphone-12',
    label: 'iPhone 12 (Seminovo)',
    year: 2020,
    image: '/catalog/iphone-12-azul.webp',
    screenSize: '6,1"',
    display: 'OLED Super Retina XDR · 60 Hz',
    refreshHz: 60,
    chip: 'Chip A14 Bionic',
    perfScore: 118,
    camera: 'Dupla 12 MP com modo Noite',
    batteryHours: 17,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '64 GB',
    tierLabel: 'Seminovo · 5G + OLED',
    group: 'seminovo',
  },
  {
    id: 'semi-iphone-11-pro-max',
    label: 'iPhone 11 Pro Max (Seminovo)',
    year: 2019,
    image: '/catalog/iphone-11-pro-dourado.webp',
    screenSize: '6,5"',
    display: 'OLED Super Retina XDR · 60 Hz',
    refreshHz: 60,
    chip: 'Chip A13 Bionic',
    perfScore: 104,
    camera: 'Tripla 12 MP + Teleobjetiva 2x',
    batteryHours: 20,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '64 GB',
    tierLabel: 'Seminovo · Entrada Pro',
    group: 'seminovo',
  },
  {
    id: 'semi-iphone-11-pro',
    label: 'iPhone 11 Pro (Seminovo)',
    year: 2019,
    image: '/catalog/iphone-11-pro-cinza.webp',
    screenSize: '5,8"',
    display: 'OLED Super Retina XDR · 60 Hz',
    refreshHz: 60,
    chip: 'Chip A13 Bionic',
    perfScore: 102,
    camera: 'Tripla 12 MP + Teleobjetiva 2x',
    batteryHours: 18,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '64 GB',
    tierLabel: 'Seminovo · Compacto OLED',
    group: 'seminovo',
  },
  {
    id: 'semi-iphone-11',
    label: 'iPhone 11 (Seminovo)',
    year: 2019,
    image: '/catalog/iphone-11-preto.webp',
    screenSize: '6,1"',
    display: 'LCD Liquid Retina · 60 Hz',
    refreshHz: 60,
    chip: 'Chip A13 Bionic',
    perfScore: 100,
    camera: 'Dupla 12 MP · Entrada iOS',
    batteryHours: 17,
    port: 'Lightning',
    appleIntelligence: false,
    baseStorage: '64 GB',
    tierLabel: 'Seminovo · Entrada Apple',
    group: 'seminovo',
  },
];

interface AppleEditorialCard {
  id: string;
  category: string;
  title: string;
  subtitle: string;
  surface: 'light' | 'dark';
  image: string;
  imageAlt: string;
  modalHeadline: string;
  modalBody: string;
  modalFacts: Array<{ label: string; value: string }>;
  waMessage: string;
  ctaLabel: string;
}

const EDITORIAL_CARDS: AppleEditorialCard[] = [
  {
    id: 'troca-inteligente',
    category: 'Troca Inteligente',
    title: 'Seu iPhone usado vale entrada imediata.',
    subtitle: 'Avaliação transparente em minutos e migração assistida dos seus dados.',
    surface: 'dark',
    image: '/catalog/iphone-17-pro-laranja.webp',
    imageAlt: 'iPhone 17 Pro na troca inteligente',
    modalHeadline: 'Troque sem dor de cabeça e sem ficar sem celular.',
    modalBody:
      'Você envia modelo, armazenamento, saúde da bateria e duas fotos pelo WhatsApp. Passamos o valor de avaliação na hora e você só entrega o antigo quando estiver com o novo configurado em mãos.',
    modalFacts: [
      { label: 'Avaliação', value: 'Em minutos pelo WhatsApp' },
      { label: 'Dados e WhatsApp', value: 'Transferência assistida completa' },
      { label: 'Abatimento', value: 'Direto na retirada ou entrega' },
    ],
    waMessage: 'Olá iPlease! Quero avaliar meu iPhone atual para usar na troca inteligente.',
    ctaLabel: 'Avaliar meu iPhone agora',
  },
  {
    id: 'retirada-entrega',
    category: 'Retirada ou Envio',
    title: 'Golden Office Jundiaí, Campo Limpo ou Brasil inteiro.',
    subtitle: 'Atendimento privativo com hora marcada ou despacho segurado.',
    surface: 'light',
    image: '/catalog/macbook-pro-prateado.webp',
    imageAlt: 'MacBook Pro disponível para retirada ou envio',
    modalHeadline: 'Você escolhe como quer receber seu Apple.',
    modalBody:
      'Retire na loja física em Campo Limpo Paulista ou no Golden Office Jundiaí, receba no conforto da sua casa em Jundiaí e região, ou peça envio segurado para todo o Brasil.',
    modalFacts: [
      { label: 'Presencial', value: 'Golden Office Jundiaí & Campo Limpo' },
      { label: 'Horário', value: 'Todos os dias, das 09h às 20h' },
      { label: 'Envio nacional', value: 'Seguro total até a entrega' },
    ],
    waMessage: 'Olá iPlease! Quero agendar retirada presencial ou consultar envio para o meu CEP.',
    ctaLabel: 'Agendar retirada ou envio',
  },
  {
    id: 'pagamento-flexivel',
    category: 'Pagamento',
    title: 'Pix com condição especial ou cartão em até 18x.',
    subtitle: 'Aceitamos todas as bandeiras e montamos a condição conforme o que você precisa.',
    surface: 'light',
    image: '/catalog/iphone-18-pro-glacial.webp',
    imageAlt: 'iPhone 18 Pro Max Glacial',
    modalHeadline: 'Condições claras e sob medida antes de fechar.',
    modalBody:
      'Simulamos na hora os valores de referência no Pix, em até 18x em todas as bandeiras (Visa, Mastercard, Elo, Amex e Hipercard) ou abatendo o seu aparelho usado na Troca Inteligente — combinando entrada, Pix e cartão conforme a sua necessidade.',
    modalFacts: [
      { label: 'Pix à vista', value: 'Condição diferenciada no atendimento' },
      { label: 'Cartão', value: 'Até 18x em todas as bandeiras' },
      { label: 'Combinado', value: 'Usado + Pix + Cartão sob medida' },
    ],
    waMessage: 'Olá iPlease! Quero simular condições personalizadas no Pix e parcelado em até 18x.',
    ctaLabel: 'Simular minha condição',
  },
  {
    id: 'curadoria-garantia',
    category: 'Garantia & Curadoria',
    title: 'Lacrados Apple e Seminovos revisados.',
    subtitle: 'Mais de 900 pedidos realizados com procedência verificada.',
    surface: 'dark',
    image: '/catalog/watch-ultra-natural.webp?v=2',
    imageAlt: 'Apple Watch Ultra revisado e lacrado',
    modalHeadline: 'Padrão Apple do lacrado ao seminovo.',
    modalBody:
      'Todos os modelos lacrados acompanham 1 ano de garantia mundial Apple ativada no primeiro uso. Cada Seminovo conta com 6 meses de garantia e inspeção de 30 pontos — bateria, tela original, câmeras e Face ID.',
    modalFacts: [
      { label: 'Lacrados', value: '1 ano de garantia mundial Apple' },
      { label: 'Seminovos', value: '6 meses de garantia · Revisado em 30 pontos' },
      { label: 'Histórico', value: '+900 pedidos realizados' },
    ],
    waMessage: 'Olá iPlease! Quero consultar a garantia e os aparelhos disponíveis hoje.',
    ctaLabel: 'Ver estoque disponível',
  },
  {
    id: 'compra-guiada',
    category: 'Especialista Direto',
    title: 'Fale com quem domina o ecossistema Apple.',
    subtitle: 'Sem robô nem fila: recomendação honesta para o seu uso.',
    surface: 'light',
    image: '/catalog/airpods-pro-3.webp',
    imageAlt: 'AirPods Pro 3 no ecossistema Apple',
    modalHeadline: 'Orientação real para não gastar a mais nem a menos.',
    modalBody:
      'Em dúvida entre 128 GB e 256 GB, linha Air ou Pro, MacBook ou iPad? Nosso especialista analisa o que você realmente precisa e monta o melhor custo-benefício.',
    modalFacts: [
      { label: 'Atendimento', value: '100% humano pelo WhatsApp' },
      { label: 'Consultoria', value: 'Escolha de modelo, cor e memória' },
      { label: 'Pós-venda', value: 'Suporte para configurar tudo' },
    ],
    waMessage: 'Olá iPlease! Quero uma recomendação de especialista para escolher meu próximo Apple.',
    ctaLabel: 'Falar com especialista',
  },
];

export function UpgradeAndReasons({ onOpenDrawer }: UpgradeAndReasonsProps) {
  // Comparador: começa em iPhone 12 -> iPhone 17 (didático, sem forçar topo de linha)
  const [currentId, setCurrentId] = useState<string>('iphone-12');
  const [currentPopoverOpen, setCurrentPopoverOpen] = useState<boolean>(false);
  const [currentEraTab, setCurrentEraTab] = useState<'recente' | 'anterior'>('anterior');
  const currentPickerRef = useRef<HTMLDivElement | null>(null);
  const [targetId, setTargetId] = useState<string>('iphone-17');
  const [targetPopoverOpen, setTargetPopoverOpen] = useState<boolean>(false);
  const [targetGroupTab, setTargetGroupTab] = useState<'lacrado' | 'seminovo'>('lacrado');
  const targetPickerRef = useRef<HTMLDivElement | null>(null);
  const mobileSheetRef = useRef<HTMLDivElement | null>(null);
  const [activeCard, setActiveCard] = useState<AppleEditorialCard | null>(null);

  useEffect(() => {
    if (!currentPopoverOpen && !targetPopoverOpen) return;
    const onDocClick = (e: MouseEvent) => {
      const targetNode = e.target as Node;
      if (mobileSheetRef.current && mobileSheetRef.current.contains(targetNode)) {
        return;
      }
      if (currentPopoverOpen && currentPickerRef.current && !currentPickerRef.current.contains(targetNode)) {
        setCurrentPopoverOpen(false);
      }
      if (targetPopoverOpen && targetPickerRef.current && !targetPickerRef.current.contains(targetNode)) {
        setTargetPopoverOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setCurrentPopoverOpen(false);
        setTargetPopoverOpen(false);
      }
    };
    document.addEventListener('pointerdown', onDocClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onDocClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [currentPopoverOpen, targetPopoverOpen]);

  useEffect(() => {
    if (!currentPopoverOpen && !targetPopoverOpen) return;
    if (typeof window === 'undefined' || !window.matchMedia('(max-width: 639px)').matches) return;
    lockPageScroll();
    return () => {
      unlockPageScroll();
    };
  }, [currentPopoverOpen, targetPopoverOpen]);

  // Carrossel Infinito Contínuo (smooth rAF + drag + botões ‹ ›)
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const offsetRef = useRef<number>(0);
  const velocityBoostRef = useRef<number>(0);
  const isPausedRef = useRef<boolean>(false);
  const dragStateRef = useRef<{ active: boolean; startX: number; startY: number; lastX: number; moved: boolean; locked: 'x' | 'y' | null }>({
    active: false,
    startX: 0,
    startY: 0,
    lastX: 0,
    moved: false,
    locked: null,
  });
  const [isDragging, setIsDragging] = useState(false);

  const currentModel = useMemo(
    () => CURRENT_MODELS.find((m) => m.id === currentId) ?? CURRENT_MODELS[1],
    [currentId]
  );
  const targetModel = useMemo(
    () => TARGET_MODELS.find((m) => m.id === targetId) ?? TARGET_MODELS[2],
    [targetId]
  );

  const comparison = useMemo(() => {
    const cleanTargetName = targetModel.label.replace(' (Seminovo)', '').trim().toLowerCase();
    const cleanCurrentName = currentModel.label.trim().toLowerCase();
    const sameModel = cleanTargetName === cleanCurrentName;

    const rawPerfRatio = targetModel.perfScore / currentModel.perfScore;
    const batteryDiff = targetModel.batteryHours - currentModel.batteryHours;
    const yearDiff = targetModel.year - currentModel.year;

    const gains120Hz = currentModel.refreshHz < 120 && targetModel.refreshHz === 120;
    const loses120Hz = currentModel.refreshHz === 120 && targetModel.refreshHz < 120;
    const gainsUsbC = currentModel.port === 'Lightning' && targetModel.port === 'USB-C';
    const losesUsbC = currentModel.port === 'USB-C' && targetModel.port === 'Lightning';
    const gainsAI = !currentModel.appleIntelligence && targetModel.appleIntelligence;
    const losesAI = currentModel.appleIntelligence && !targetModel.appleIntelligence;

    const isDowngrade =
      !sameModel &&
      (rawPerfRatio < 0.97 || (yearDiff < 0 && batteryDiff <= 0) || (loses120Hz && rawPerfRatio <= 1.02));

    let perfLabel = 'Desempenho equivalente';
    let perfTone: 'positive' | 'neutral' | 'negative' = 'neutral';
    if (sameModel || (rawPerfRatio >= 0.97 && rawPerfRatio <= 1.03)) {
      perfLabel = 'Mesmo nível de desempenho';
      perfTone = 'neutral';
    } else if (rawPerfRatio >= 1.12) {
      perfLabel = `${rawPerfRatio.toFixed(1).replace('.', ',')}x mais desempenho`;
      perfTone = 'positive';
    } else if (rawPerfRatio > 1.03) {
      perfLabel = 'Desempenho ligeiramente superior';
      perfTone = 'positive';
    } else {
      perfLabel = 'Chip anterior (menor desempenho)';
      perfTone = 'negative';
    }

    let displayNote = `${targetModel.screenSize} OLED`;
    let displayTone: 'positive' | 'neutral' | 'negative' = 'neutral';
    if (gains120Hz) {
      displayNote = 'Salto para 120 Hz';
      displayTone = 'positive';
    } else if (loses120Hz) {
      displayNote = 'Tela 60 Hz (seu atual tem 120 Hz)';
      displayTone = 'negative';
    } else if (targetModel.refreshHz === 120 && currentModel.refreshHz === 120) {
      displayNote = 'Mantém 120 Hz ProMotion';
      displayTone = 'neutral';
    }

    const highlights: Array<{ value: string; label: string }> = [];
    let verdictEyebrow = 'Troca Inteligente';
    let verdictTitle = `Troque seu ${currentModel.label} pelo ${targetModel.label}.`;
    let verdictSubtitle =
      'Avaliamos seu aparelho na hora para abater direto no valor do novo.';

    if (sameModel) {
      verdictEyebrow = 'Mesmo aparelho';
      verdictTitle = `Mesmo ${targetModel.label} selecionado.`;
      verdictSubtitle =
        'Ideal para subir o armazenamento, trocar de cor ou pegar um lacrado com garantia.';
      highlights.push(
        { value: targetModel.baseStorage, label: 'Armazenamento base' },
        { value: 'Na hora', label: 'Avaliação do usado' },
        { value: 'Até 18×', label: 'No cartão ou Pix' }
      );
    } else if (isDowngrade) {
      verdictEyebrow = 'Comparativo direto';
      verdictTitle = `Seu ${currentModel.label} já está à frente.`;
      verdictSubtitle =
        'Se preferir um aparelho mais compacto, você também pode trocar na iPlease com volta na diferença.';
      if (batteryDiff < 0) {
        highlights.push({ value: `${batteryDiff} h`, label: 'Menos bateria' });
      }
      if (rawPerfRatio < 0.97) {
        highlights.push({
          value: targetModel.chip.replace('Chip ', ''),
          label: 'Chip anterior',
        });
      }
      if (loses120Hz) {
        highlights.push({ value: '60 Hz', label: 'Sem ProMotion' });
      }
      if (losesUsbC) {
        highlights.push({ value: 'Lightning', label: 'Sem USB-C' });
      } else if (losesAI) {
        highlights.push({ value: 'Sem AI', label: 'Sem Apple Intelligence' });
      }
    } else {
      if (rawPerfRatio >= 1.15) {
        highlights.push({
          value: `${rawPerfRatio.toFixed(1).replace('.', ',')}×`,
          label: 'Mais desempenho',
        });
      }
      if (batteryDiff >= 3) {
        highlights.push({ value: `+${batteryDiff} h`, label: 'A mais de bateria' });
      }
      if (gains120Hz) {
        highlights.push({ value: '120 Hz', label: 'Tela ProMotion' });
      }
      if (gainsUsbC) {
        highlights.push({ value: 'USB-C', label: 'Fim do Lightning' });
      }
      if (gainsAI) {
        highlights.push({ value: 'Apple AI', label: 'Apple Intelligence' });
      }
      if (targetModel.baseStorage === '256 GB' && currentModel.baseStorage !== '256 GB') {
        highlights.push({ value: '256 GB', label: 'Base de fábrica' });
      }
      if (highlights.length < 2) {
        highlights.push(
          { value: targetModel.chip.replace('Chip ', ''), label: 'Nova geração' },
          { value: 'Na hora', label: 'Avaliação do usado' }
        );
      }

      if (yearDiff >= 4 || rawPerfRatio >= 2.0) {
        verdictSubtitle =
          'Salto geracional completo. Avaliamos o seu aparelho na hora para abater direto no valor.';
      } else if (yearDiff >= 2 || batteryDiff >= 8 || gains120Hz) {
        verdictSubtitle =
          'Evolução clara em tela, bateria e câmeras. Use seu atual como entrada na hora.';
      }
    }

    const leftPerfRatio = currentModel.perfScore / targetModel.perfScore;
    const leftPerfLabel =
      leftPerfRatio >= 1.12
        ? `${leftPerfRatio.toFixed(1).replace('.', ',')}x mais desempenho`
        : 'Chip superior';

    const currentTradeIn = getTradeInEstimate(currentModel.label);
    const targetCondition: 'lacrado' | 'seminovo' = targetModel.tierLabel
      .toLowerCase()
      .includes('seminovo')
      ? 'seminovo'
      : 'lacrado';
    const targetStarting =
      getStartingPrice(targetModel.label, targetCondition) ??
      getStartingPrice(targetModel.label);
    const targetPix = targetStarting?.precoPix ?? null;
    const targetCartao = targetStarting?.precoCartao ?? null;
    const tradeInEval = evaluateTradeIn({
      targetModel: targetModel.label,
      targetCondition,
      targetPix,
      targetCartao,
      rawTradeInDevice: currentModel.label,
    });
    const estimatedDiffFrom =
      tradeInEval.status === 'upgrade' && tradeInEval.diffPixMin !== null
        ? tradeInEval.diffPixMin
        : null;

    return {
      sameModel,
      isDowngrade,
      perfLabel,
      perfTone,
      leftPerfLabel,
      displayNote,
      displayTone,
      batteryDiff,
      gains120Hz,
      currentTradeIn,
      targetPix,
      targetCartao,
      estimatedDiffFrom,
      tradeInEval,
      highlights: highlights.slice(0, 4),
      verdictEyebrow,
      verdictTitle,
      verdictSubtitle,
    };
  }, [currentModel, targetModel]);

  // Loop de rolagem infinita contínua (sem costura, 60fps, pausa ao hover/modal/drag)
  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof window === 'undefined') return;

    const reducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let isVisible = false;
    let lastTime = performance.now();
    let cachedHalfWidth = track.scrollWidth / 2;

    const updateWidth = () => {
      cachedHalfWidth = track.scrollWidth / 2;
    };

    const startLoop = () => {
      if (rafId) return;
      updateWidth();
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(step);
    };

    const stopLoop = () => {
      if (!rafId) return;
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    };

    const step = (now: number) => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      rafId = window.requestAnimationFrame(step);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (cachedHalfWidth <= 0) {
        cachedHalfWidth = track.scrollWidth / 2;
        if (cachedHalfWidth <= 0) return;
      }

      // Velocidade base suave (36px/s) + impulso amortecido dos botões ‹ ›
      const baseSpeed = reducedMotion || isPausedRef.current || dragStateRef.current.active || activeCard ? 0 : 36;
      const boost = velocityBoostRef.current;
      velocityBoostRef.current *= Math.exp(-6.5 * dt);
      if (Math.abs(velocityBoostRef.current) < 0.5) velocityBoostRef.current = 0;

      if (baseSpeed === 0 && boost === 0 && !dragStateRef.current.active) return;

      offsetRef.current += (baseSpeed + boost) * dt;

      // Wrap infinito perfeito
      if (offsetRef.current >= cachedHalfWidth) {
        offsetRef.current -= cachedHalfWidth;
      } else if (offsetRef.current < 0) {
        offsetRef.current += cachedHalfWidth;
      }

      track.style.transform = `translate3d(${-offsetRef.current.toFixed(2)}px, 0, 0)`;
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
            { rootMargin: '160px 0px' }
          )
        : null;

    window.addEventListener('resize', updateWidth, { passive: true });
    if (observer) {
      observer.observe(track);
    } else {
      isVisible = true;
      startLoop();
    }

    return () => {
      stopLoop();
      observer?.disconnect();
      window.removeEventListener('resize', updateWidth);
    };
  }, [activeCard]);

  // Trava scroll e fecha modal com ESC
  useEffect(() => {
    if (!activeCard) return;
    lockPageScroll();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveCard(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      unlockPageScroll();
      window.removeEventListener('keydown', onKey);
    };
  }, [activeCard]);

  const emitCompareFooter = (oldM: ComparePhoneSpec, newM: ComparePhoneSpec) => {
    const batteryDelta = newM.batteryHours - oldM.batteryHours;
    dispatchFooterContext({
      id: `compare-${oldM.id}-${newM.id}`,
      section: 'Comparador de Troca',
      breadcrumb: ['iPlease®', 'Troca Inteligente', `${oldM.label} → ${newM.label}`],
      highlightLabel: `Comparando ${oldM.label} (${oldM.year}) com ${newM.label}`,
      footnotes: [
        {
          symbol: '*',
          text: `Comparativo direto entre ${oldM.label} (${oldM.batteryHours}h de vídeo, ${oldM.port}) e ${newM.label} (${newM.batteryHours}h de vídeo, ${newM.port}${batteryDelta > 0 ? `, +${batteryDelta}h extras` : ''}).`,
        },
        {
          symbol: '1.',
          text: `Seu ${oldM.label} pode entrar como parte do pagamento na Troca Inteligente iPlease®. A avaliação é confirmada em minutos pelo WhatsApp (11) 95090-5981.`,
        },
      ],
      quickLinks: [
        {
          label: `Avaliar meu ${oldM.label}`,
          href: buildWhatsAppUrl(
            `Olá iPlease! Tenho um ${oldM.label} e quero avaliar na troca pelo ${newM.label}.`
          ),
          external: true,
        },
        { label: `Reservar ${newM.label}`, drawerPreset: `${newM.label} (Troca de ${oldM.label})` },
        { label: 'Explorar Vitrine', scrollTo: '#vitrine' },
        { label: 'Por que iPlease', scrollTo: '#motivos' },
      ],
    });
  };

  const handleCurrentChange = (nextId: string) => {
    setCurrentId(nextId);
    const nextOld = CURRENT_MODELS.find((m) => m.id === nextId) ?? currentModel;
    emitCompareFooter(nextOld, targetModel);
  };

  const handleTargetChange = (nextId: string) => {
    setTargetId(nextId);
    const nextNew = TARGET_MODELS.find((m) => m.id === nextId) ?? targetModel;
    emitCompareFooter(currentModel, nextNew);
  };

  useEffect(() => {
    const onNavigate = (event: Event) => {
      const detail = (event as CustomEvent<IPleaseNavigateDetail>).detail;
      if (!detail?.reasonCardId) return;
      const card = EDITORIAL_CARDS.find((c) => c.id === detail.reasonCardId);
      if (card) {
        dragStateRef.current.moved = false;
        setActiveCard(card);
      }
    };
    window.addEventListener(IPLEASE_NAVIGATE_EVENT, onNavigate);
    return () => window.removeEventListener(IPLEASE_NAVIGATE_EVENT, onNavigate);
  }, []);

  const handleOpenCard = (card: AppleEditorialCard) => {
    if (dragStateRef.current.moved) return;
    setActiveCard(card);
    dispatchFooterContext({
      id: `reason-${card.id}`,
      section: 'Por que iPlease',
      breadcrumb: ['iPlease®', 'Por que comprar na iPlease', card.category],
      highlightLabel: `${card.category} · ${card.title}`,
      footnotes: [
        {
          symbol: '*',
          text: card.modalBody,
        },
        {
          symbol: '1.',
          text: 'Atendimento presencial no Golden Office Jundiaí e em Campo Limpo Paulista das 09h às 20h, mediante agendamento pelo WhatsApp (11) 95090-5981.',
        },
      ],
      quickLinks: [
        {
          label: card.ctaLabel,
          href: buildWhatsAppUrl(card.waMessage),
          external: true,
        },
        { label: 'Comparar troca', scrollTo: '#upgrade' },
        { label: 'Explorar Vitrine', scrollTo: '#vitrine' },
        { label: 'Reserva Rápida', drawerPreset: card.category },
      ],
    });
  };

  const nudgeCarousel = (direction: -1 | 1) => {
    velocityBoostRef.current += direction * 1850;
  };

  const applyImmediateDragDelta = (dx: number) => {
    const track = trackRef.current;
    offsetRef.current -= dx * 1.15;
    if (track) {
      const half = track.scrollWidth / 2;
      if (half > 0) {
        if (offsetRef.current >= half) offsetRef.current -= half;
        else if (offsetRef.current < 0) offsetRef.current += half;
      }
      track.style.transform = `translate3d(${-offsetRef.current.toFixed(2)}px, 0, 0)`;
    }
    velocityBoostRef.current = Math.max(-2200, Math.min(2200, -dx * 24));
  };

  // Suporte nativo a deslize touch no mobile (non-passive só ao travar no eixo horizontal)
  useEffect(() => {
    const vp = viewportRef.current;
    if (!vp) return;

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      dragStateRef.current = {
        active: true,
        startX: t.clientX,
        startY: t.clientY,
        lastX: t.clientX,
        moved: false,
        locked: null,
      };
    };

    const onTouchMove = (e: TouchEvent) => {
      const s = dragStateRef.current;
      if (!s.active || e.touches.length !== 1) return;
      const t = e.touches[0];
      if (s.locked === null) {
        const dxAbs = Math.abs(t.clientX - s.startX);
        const dyAbs = Math.abs(t.clientY - s.startY);
        if (dxAbs < 6 && dyAbs < 6) return;
        if (dxAbs >= dyAbs * 0.85) {
          s.locked = 'x';
          s.lastX = t.clientX;
          setIsDragging(true);
        } else {
          s.locked = 'y';
          s.active = false;
          return;
        }
      }
      if (s.locked !== 'x') return;
      if (e.cancelable) e.preventDefault();
      const dx = t.clientX - s.lastX;
      s.lastX = t.clientX;
      if (Math.abs(t.clientX - s.startX) > 8) s.moved = true;
      applyImmediateDragDelta(dx);
    };

    const onTouchEnd = () => {
      if (!dragStateRef.current.active) return;
      dragStateRef.current.active = false;
      dragStateRef.current.locked = null;
      setIsDragging(false);
      window.setTimeout(() => {
        dragStateRef.current.moved = false;
      }, 90);
    };

    vp.addEventListener('touchstart', onTouchStart, { passive: true });
    vp.addEventListener('touchmove', onTouchMove, { passive: false });
    vp.addEventListener('touchend', onTouchEnd, { passive: true });
    vp.addEventListener('touchcancel', onTouchEnd, { passive: true });
    return () => {
      vp.removeEventListener('touchstart', onTouchStart);
      vp.removeEventListener('touchmove', onTouchMove);
      vp.removeEventListener('touchend', onTouchEnd);
      vp.removeEventListener('touchcancel', onTouchEnd);
    };
  }, []);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    // Não captura o ponteiro no pointerdown para não bloquear o click nos cards e no botão +
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      moved: false,
      locked: null,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const s = dragStateRef.current;
    if (!s.active) return;
    if (s.locked === null) {
      if (Math.abs(e.clientX - s.startX) < 6) return;
      s.locked = 'x';
      s.moved = true;
      s.lastX = e.clientX;
      setIsDragging(true);
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignora
      }
      return;
    }
    if (s.locked !== 'x') return;
    const dx = e.clientX - s.lastX;
    s.lastX = e.clientX;
    applyImmediateDragDelta(dx);
  };

  const onPointerUp = (e?: React.PointerEvent<HTMLDivElement>) => {
    dragStateRef.current.active = false;
    dragStateRef.current.locked = null;
    setIsDragging(false);
    if (e) {
      try {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      } catch {
        // ignora
      }
    }
    window.setTimeout(() => {
      dragStateRef.current.moved = false;
    }, 80);
  };

  const loopedCards = useMemo(() => [...EDITORIAL_CARDS, ...EDITORIAL_CARDS], []);

  const modalPortal =
    typeof document !== 'undefined'
      ? createPortal(
          <AnimatePresence mode="wait">
            {activeCard && (
              <motion.div
                key={`iplease-reason-backdrop-${activeCard.id}`}
                role="dialog"
                aria-modal="true"
                aria-labelledby="reason-modal-title"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                onClick={() => setActiveCard(null)}
                className="fixed inset-0 z-[1000] bg-black/55 md:backdrop-blur-xl flex items-center justify-center p-4 sm:p-6 overflow-y-auto overscroll-contain"
              >
                <motion.div
                  key={activeCard.id}
                  initial={{ opacity: 0, scale: 0.92, y: 28 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.94, y: 18 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 32, mass: 0.9 }}
                  onClick={(e) => e.stopPropagation()}
                  className={`relative w-full max-w-[680px] max-h-[90dvh] overflow-y-auto overflow-x-hidden overscroll-contain rounded-[28px] shadow-[0_40px_100px_-20px_rgba(0,0,0,0.55)] ${
                    activeCard.surface === 'dark' ? 'bg-[#111114]' : 'bg-[#F5F5F7]'
                  }`}
                >
                  {/* Botão X estilo Apple com rotação suave */}
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.08, rotate: 90 }}
                    whileTap={{ scale: 0.92 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                    onClick={() => setActiveCard(null)}
                    aria-label="Fechar detalhes"
                    className={`absolute right-4 top-4 sm:right-5 sm:top-5 z-20 w-10 h-10 rounded-full flex items-center justify-center cursor-pointer shadow-sm ${
                      activeCard.surface === 'dark'
                        ? 'bg-white/15 hover:bg-white/25 text-white'
                        : 'bg-[#1D1D1F] text-white'
                    }`}
                  >
                    <X className="w-4 h-4 stroke-[2.2]" />
                  </motion.button>

                  {/* Topo visual editorial do modal */}
                  <div
                    className={`px-6 sm:px-10 pt-7 sm:pt-8 pb-6 sm:pb-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 sm:gap-6 ${
                      activeCard.surface === 'dark'
                        ? 'bg-[#111114] text-white'
                        : 'bg-[#F5F5F7] text-[#1D1D1F]'
                    }`}
                  >
                    <div className="max-w-md pr-9 sm:pr-8">
                      <span
                        className={`text-xs font-medium tracking-[0.02em] ${
                          activeCard.surface === 'dark' ? 'text-white/60' : 'text-[#6E6E73]'
                        }`}
                      >
                        {activeCard.category}
                      </span>
                      <h3
                        id="reason-modal-title"
                        className="mt-1.5 sm:mt-2 text-[23px] sm:text-[32px] font-semibold tracking-[-0.035em] leading-[1.08]"
                      >
                        {activeCard.modalHeadline}
                      </h3>
                    </div>

                    <div className="w-24 h-24 sm:w-32 sm:h-32 self-center sm:self-auto shrink-0 flex items-center justify-center">
                      <img loading="lazy" decoding="async"
                        src={activeCard.image}
                        alt={activeCard.imageAlt}
                        className="max-h-full max-w-full object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.22)]"
                      />
                    </div>
                  </div>

                  {/* Corpo limpo estilo Apple */}
                  <div className="p-6 sm:p-10 bg-white">
                    <p className="text-[15px] sm:text-[17px] text-[#424245] leading-relaxed">
                      {activeCard.modalBody}
                    </p>

                    <div className="mt-7 grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-black/[0.08]">
                      {activeCard.modalFacts.map((fact) => (
                        <div key={fact.label}>
                          <span className="text-[11px] font-medium uppercase tracking-[0.04em] text-[#6E6E73] block">
                            {fact.label}
                          </span>
                          <span className="mt-1 text-sm font-semibold text-[#1D1D1F] block leading-snug">
                            {fact.value}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                      <a
                        href={buildWhatsAppUrl(activeCard.waMessage)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="h-12 px-6 rounded-full bg-[#1D1D1F] text-white hover:bg-[#000000] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                      >
                        <span>{activeCard.ctaLabel}</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </a>
                      <button
                        type="button"
                        onClick={() => {
                          const preset = activeCard.category;
                          setActiveCard(null);
                          onOpenDrawer(preset);
                        }}
                        className="h-12 px-5 rounded-full bg-[#F5F5F7] hover:bg-[#E8E8ED] text-[#1D1D1F] text-sm font-medium inline-flex items-center justify-center transition-colors cursor-pointer"
                      >
                        Abrir reserva rápida
                      </button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )
      : null;

  return (
    <div className="relative z-10 overflow-x-clip text-[#1D1D1F]">
      {/* ===================================================================
          SEÇÃO 4A — COMPARADOR VISUAL ESTILO APPLE.COM/BR/IPHONE/COMPARE
      =================================================================== */}
      <section
        id="upgrade"
        className="bg-white border-t border-black/[0.06] pt-20 sm:pt-28 pb-20 sm:pb-28"
      >
        <div className="max-w-[1060px] mx-auto px-5 sm:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-[36px] sm:text-[52px] lg:text-[60px] font-semibold tracking-[-0.04em] leading-[1.03] text-[#1D1D1F]">
              Compare de perto.{' '}
              <PhysicsRgbText palette="upgrade">O salto real.</PhysicsRgbText>
            </h2>
            <p className="mt-4 text-[16px] sm:text-[18px] text-[#6E6E73] leading-relaxed">
              Escolha o seu iPhone atual e o modelo que você quer comparar — sem forçar o topo de linha. Veja exatamente o que muda na prática.
            </p>
          </div>

          {/* Barra Dupla + Fotos Reais Lado a Lado */}
          <div className="mt-12 sm:mt-14 grid grid-cols-2 gap-4 sm:gap-10 items-start border-b border-black/[0.08] pb-10 sm:pb-12">
            <div className="flex flex-col items-center text-center">
              <span className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.06em] text-[#6E6E73] mb-2.5">
                Seu iPhone atual
              </span>

              <div ref={currentPickerRef} className="relative w-full max-w-[260px] text-left">
                <button
                  type="button"
                  aria-label="Escolher seu iPhone atual"
                  aria-expanded={currentPopoverOpen}
                  onClick={() => {
                    setCurrentEraTab(currentModel.year >= 2023 ? 'recente' : 'anterior');
                    setTargetPopoverOpen(false);
                    setCurrentPopoverOpen((prev) => !prev);
                  }}
                  className="w-full bg-[#F5F5F7] hover:bg-[#ECECF0] border border-black/[0.1] rounded-xl h-11 px-4 flex items-center justify-between gap-2 text-[13px] sm:text-[14.5px] font-semibold text-[#1D1D1F] transition-colors cursor-pointer"
                >
                  <span className="truncate">{currentModel.label}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#515154] shrink-0 transition-transform duration-200 ${
                      currentPopoverOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {currentPopoverOpen && (
                  <div className="hidden sm:block sm:absolute sm:left-0 sm:right-0 sm:top-12 sm:z-40 rounded-2xl bg-white border border-black/[0.12] shadow-[0_24px_60px_-12px_rgba(15,23,42,0.36)] overflow-hidden">
                    <div className="p-1.5 bg-[#F5F5F7] border-b border-black/[0.06] grid grid-cols-2 gap-1">
                      <button
                        type="button"
                        onClick={() => setCurrentEraTab('recente')}
                        className={`h-9 sm:h-8 rounded-lg text-[12px] sm:text-[11px] font-medium transition-colors cursor-pointer ${
                          currentEraTab === 'recente'
                            ? 'bg-white text-[#1D1D1F] font-semibold shadow-sm'
                            : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                        }`}
                      >
                        Linha 15–18 / Duo
                      </button>
                      <button
                        type="button"
                        onClick={() => setCurrentEraTab('anterior')}
                        className={`h-9 sm:h-8 rounded-lg text-[12px] sm:text-[11px] font-medium transition-colors cursor-pointer ${
                          currentEraTab === 'anterior'
                            ? 'bg-white text-[#1D1D1F] font-semibold shadow-sm'
                            : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                        }`}
                      >
                        Linha XR–14 / SE
                      </button>
                    </div>

                    <div className="py-1.5 max-h-[268px] overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                      {CURRENT_MODELS.filter((m) =>
                        currentEraTab === 'recente' ? m.year >= 2023 : m.year <= 2022
                      ).map((m) => {
                        const picked = m.id === currentModel.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => {
                              handleCurrentChange(m.id);
                              setCurrentPopoverOpen(false);
                            }}
                            className={`w-full px-3.5 py-2 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                              picked
                                ? 'bg-[#F5F5F7] text-[#1D1D1F] font-semibold'
                                : 'text-[#424245] hover:bg-[#F5F5F7]/70'
                            }`}
                          >
                            <span className="text-xs truncate">
                              {m.label} <span className="text-[#6E6E73] font-normal">({m.year})</span>
                            </span>
                            {picked && <Check className="w-3.5 h-3.5 text-[#1D1D1F] shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-7 sm:mt-8 h-[170px] sm:h-[230px] w-full flex items-center justify-center">
                <img loading="lazy" decoding="async"
                  key={currentModel.image}
                  src={currentModel.image}
                  alt={currentModel.label}
                  className="max-h-full max-w-[85%] object-contain drop-shadow-[0_18px_28px_rgba(15,23,42,0.12)] transition-all duration-300"
                />
              </div>

              <div className="mt-4 sm:mt-5">
                <p className="text-[16px] sm:text-[21px] font-semibold tracking-[-0.025em] text-[#1D1D1F] leading-tight">
                  {currentModel.label}
                </p>
                <p
                  className={`mt-1 sm:mt-0.5 text-[11px] sm:text-[13px] leading-snug max-w-[160px] sm:max-w-none mx-auto ${
                    comparison.isDowngrade ? 'text-[#007A22] font-medium' : 'text-[#6E6E73]'
                  }`}
                >
                  {currentModel.screenSize} · {currentModel.tierLabel}
                </p>
                {comparison.currentTradeIn && !comparison.sameModel && (
                  <p className="mt-1 text-[11px] sm:text-[12px] font-medium text-[#007A22] tabular-nums">
                    Troca estimada: {formatRangeBRL(comparison.currentTradeIn.min, comparison.currentTradeIn.max)}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col items-center text-center">
              <span className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.06em] text-[#007A22] mb-2.5">
                Modelo que você quer
              </span>

              <div ref={targetPickerRef} className="relative w-full max-w-[260px] text-left">
                <button
                  type="button"
                  aria-label="Escolher modelo para comparar"
                  aria-expanded={targetPopoverOpen}
                  onClick={() => { setCurrentPopoverOpen(false); setTargetGroupTab(targetModel.group ?? 'lacrado'); setTargetPopoverOpen((prev) => !prev); }}
                  className="w-full bg-[#1D1D1F] hover:bg-[#000000] border border-[#1D1D1F] rounded-xl h-11 px-4 flex items-center justify-between gap-2 text-[13px] sm:text-[14.5px] font-semibold text-white transition-colors cursor-pointer"
                >
                  <span className="truncate">{targetModel.label}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-white/80 shrink-0 transition-transform duration-200 ${
                      targetPopoverOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {targetPopoverOpen && (
                  <div className="hidden sm:block sm:absolute sm:left-0 sm:right-0 sm:top-12 sm:z-40 rounded-2xl bg-white border border-black/[0.12] shadow-[0_24px_60px_-12px_rgba(15,23,42,0.36)] overflow-hidden">
                    {/* 2 abas compactas para não virar uma lista gigante */}
                    <div className="p-1.5 bg-[#F5F5F7] border-b border-black/[0.06] grid grid-cols-2 gap-1">
                      <button
                        type="button"
                        onClick={() => setTargetGroupTab('lacrado')}
                        className={`h-9 sm:h-8 rounded-lg text-[12px] sm:text-[11px] font-medium transition-colors cursor-pointer ${
                          targetGroupTab === 'lacrado'
                            ? 'bg-white text-[#1D1D1F] font-semibold shadow-sm'
                            : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                        }`}
                      >
                        Lacrados
                      </button>
                      <button
                        type="button"
                        onClick={() => setTargetGroupTab('seminovo')}
                        className={`h-9 sm:h-8 rounded-lg text-[12px] sm:text-[11px] font-medium transition-colors cursor-pointer ${
                          targetGroupTab === 'seminovo'
                            ? 'bg-white text-[#1D1D1F] font-semibold shadow-sm'
                            : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                        }`}
                      >
                        Seminovos
                      </button>
                    </div>

                    <div className="py-1.5 max-h-[268px] overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                      {TARGET_MODELS.filter((m) => (m.group ?? 'lacrado') === targetGroupTab).map((m) => {
                        const picked = m.id === targetModel.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => {
                              handleTargetChange(m.id);
                              setTargetPopoverOpen(false);
                            }}
                            className={`w-full px-3.5 py-2 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                              picked
                                ? 'bg-[#F5F5F7] text-[#1D1D1F] font-semibold'
                                : 'text-[#424245] hover:bg-[#F5F5F7]/70'
                            }`}
                          >
                            <span className="text-xs truncate">{m.label.replace(' (Seminovo)', '')}</span>
                            {picked && <Check className="w-3.5 h-3.5 text-[#1D1D1F] shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-7 sm:mt-8 h-[170px] sm:h-[230px] w-full flex items-center justify-center">
                <img loading="lazy" decoding="async"
                  key={targetModel.image}
                  src={targetModel.image}
                  alt={targetModel.label}
                  className="max-h-full max-w-[88%] object-contain drop-shadow-[0_22px_34px_rgba(15,23,42,0.18)] transition-all duration-300"
                />
              </div>

              <div className="mt-4 sm:mt-5">
                <p className="text-[16px] sm:text-[21px] font-semibold tracking-[-0.025em] text-[#1D1D1F] leading-tight">
                  {targetModel.label}
                </p>
                <p
                  className={`mt-1 sm:mt-0.5 text-[11px] sm:text-[13px] font-medium leading-snug max-w-[165px] sm:max-w-none mx-auto text-balance ${
                    comparison.isDowngrade
                      ? 'text-[#DC2626]'
                      : comparison.sameModel
                      ? 'text-[#6E6E73]'
                      : 'text-[#007A22]'
                  }`}
                >
                  {targetModel.screenSize} · {targetModel.tierLabel}
                </p>
                {comparison.targetPix !== null && (
                  <p className="mt-1 text-[11px] sm:text-[12px] font-semibold text-[#1D1D1F] tabular-nums">
                    A partir de {formatBRL(comparison.targetPix)} no Pix
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Comparativo estilo Apple.com: limpo, sem caixas coloridas, verde para quem vence e vermelho para downgrade */}
          <div className="divide-y divide-black/[0.08] border-t border-black/[0.08]">
            {/* 1. Bateria */}
            <div className="py-5 sm:py-7 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4 items-center">
              <div className="sm:col-span-3 flex items-center gap-2 sm:gap-2.5">
                <BatteryCharging
                  className={`w-4 h-4 sm:w-5 sm:h-5 shrink-0 ${
                    comparison.batteryDiff < 0 ? 'text-[#DC2626]' : 'text-[#00A82D]'
                  }`}
                />
                <h3 className="text-[11.5px] uppercase tracking-[0.06em] text-[#6E6E73] font-semibold sm:normal-case sm:tracking-normal sm:text-sm sm:text-[#1D1D1F]">
                  Bateria no dia a dia
                </h3>
              </div>

              <div className="sm:col-span-9 grid grid-cols-2 divide-x divide-black/[0.06] sm:divide-x-0 sm:gap-8">
                <div className="pr-3.5 sm:pr-0">
                  <div className="flex items-baseline justify-between gap-1.5 flex-wrap">
                    <span
                      className={`text-[15px] sm:text-sm tracking-[-0.01em] ${
                        comparison.batteryDiff < 0
                          ? 'font-semibold text-[#1D1D1F]'
                          : 'font-medium text-[#6E6E73]'
                      }`}
                    >
                      Até {currentModel.batteryHours}h
                    </span>
                    {comparison.batteryDiff < 0 && (
                      <span className="text-[11px] sm:text-xs font-semibold text-[#007A22]">
                        +{Math.abs(comparison.batteryDiff)}h a mais
                      </span>
                    )}
                  </div>
                  <div className="mt-2 h-1.5 sm:h-2 w-full rounded-full bg-[#ECECF0] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        comparison.batteryDiff < 0 ? 'bg-[#00A82D]' : 'bg-[#C7C7CC]'
                      }`}
                      style={{ width: `${Math.min(100, (currentModel.batteryHours / 40) * 100)}%` }}
                    />
                  </div>
                </div>

                <div className="pl-3.5 sm:pl-0">
                  <div className="flex items-baseline justify-between gap-1.5 flex-wrap">
                    <span
                      className={`text-[15px] sm:text-sm tracking-[-0.01em] font-semibold ${
                        comparison.batteryDiff < 0 ? 'text-[#DC2626]' : 'text-[#1D1D1F]'
                      }`}
                    >
                      Até {targetModel.batteryHours}h
                    </span>
                    {comparison.batteryDiff > 0 ? (
                      <span className="text-[11px] sm:text-xs font-semibold text-[#007A22]">
                        +{comparison.batteryDiff}h extras
                      </span>
                    ) : comparison.batteryDiff < 0 ? (
                      <span className="text-[11px] sm:text-xs font-semibold text-[#DC2626]">
                        {comparison.batteryDiff}h menor
                      </span>
                    ) : (
                      <span className="text-[11px] sm:text-xs text-[#6E6E73]">
                        Mesma autonomia
                      </span>
                    )}
                  </div>
                  <div className="mt-2 h-1.5 sm:h-2 w-full rounded-full bg-[#ECECF0] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        comparison.batteryDiff < 0
                          ? 'bg-[#DC2626]'
                          : comparison.batteryDiff === 0
                          ? 'bg-[#6E6E73]'
                          : 'bg-[#00A82D]'
                      }`}
                      style={{ width: `${Math.min(100, (targetModel.batteryHours / 40) * 100)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Tela e fluidez */}
            <div className="py-5 sm:py-7 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4 items-center">
              <div className="sm:col-span-3 flex items-center gap-2 sm:gap-2.5">
                <MonitorSmartphone className="w-4 h-4 sm:w-5 sm:h-5 text-[#1D1D1F] shrink-0" />
                <h3 className="text-[11.5px] uppercase tracking-[0.06em] text-[#6E6E73] font-semibold sm:normal-case sm:tracking-normal sm:text-sm sm:text-[#1D1D1F]">
                  Tela e fluidez
                </h3>
              </div>

              <div className="sm:col-span-9 grid grid-cols-2 divide-x divide-black/[0.06] sm:divide-x-0 sm:gap-8 text-[13px] sm:text-sm">
                <div className="pr-3.5 sm:pr-0">
                  <p
                    className={`leading-[1.45] sm:leading-relaxed ${
                      comparison.displayTone === 'negative'
                        ? 'font-semibold text-[#1D1D1F]'
                        : 'text-[#6E6E73]'
                    }`}
                  >
                    {currentModel.display}
                  </p>
                  {comparison.displayTone === 'negative' && (
                    <span className="mt-1 inline-block text-[11px] sm:text-xs font-semibold text-[#007A22]">
                      120 Hz ProMotion
                    </span>
                  )}
                </div>
                <div className="pl-3.5 sm:pl-0">
                  <p
                    className={`leading-[1.45] sm:leading-relaxed ${
                      comparison.displayTone === 'negative'
                        ? 'text-[#6E6E73]'
                        : 'font-medium text-[#1D1D1F]'
                    }`}
                  >
                    {targetModel.display}
                  </p>
                  <span
                    className={`mt-1 inline-block text-[11px] sm:text-xs ${
                      comparison.displayTone === 'positive'
                        ? 'text-[#007A22] font-semibold'
                        : comparison.displayTone === 'negative'
                        ? 'text-[#DC2626] font-semibold'
                        : 'text-[#6E6E73] font-medium'
                    }`}
                  >
                    {comparison.displayNote}
                  </span>
                </div>
              </div>
            </div>

            {/* 3. Sistema de câmera */}
            <div className="py-5 sm:py-7 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4 items-center">
              <div className="sm:col-span-3 flex items-center gap-2 sm:gap-2.5">
                <Camera className="w-4 h-4 sm:w-5 sm:h-5 text-[#1D1D1F] shrink-0" />
                <h3 className="text-[11.5px] uppercase tracking-[0.06em] text-[#6E6E73] font-semibold sm:normal-case sm:tracking-normal sm:text-sm sm:text-[#1D1D1F]">
                  Sistema de câmera
                </h3>
              </div>

              <div className="sm:col-span-9 grid grid-cols-2 divide-x divide-black/[0.06] sm:divide-x-0 sm:gap-8 text-[13px] sm:text-sm">
                <div className="pr-3.5 sm:pr-0">
                  <p
                    className={`leading-[1.45] sm:leading-relaxed ${
                      comparison.isDowngrade ? 'font-medium text-[#1D1D1F]' : 'text-[#6E6E73]'
                    }`}
                  >
                    {currentModel.camera}
                  </p>
                </div>
                <div className="pl-3.5 sm:pl-0">
                  <p
                    className={`leading-[1.45] sm:leading-relaxed ${
                      comparison.isDowngrade ? 'text-[#6E6E73]' : 'font-medium text-[#1D1D1F]'
                    }`}
                  >
                    {targetModel.camera}
                  </p>
                  <span className="mt-1 inline-block text-[11px] sm:text-xs text-[#6E6E73]">
                    Fotos e vídeo 4K
                  </span>
                </div>
              </div>
            </div>

            {/* 4. Desempenho & Cabo */}
            <div className="py-5 sm:py-7 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-4 items-center">
              <div className="sm:col-span-3 flex items-center gap-2 sm:gap-2.5">
                <Cpu className="w-4 h-4 sm:w-5 sm:h-5 text-[#1D1D1F] shrink-0" />
                <h3 className="text-[11.5px] uppercase tracking-[0.06em] text-[#6E6E73] font-semibold sm:normal-case sm:tracking-normal sm:text-sm sm:text-[#1D1D1F]">
                  Desempenho & Cabo
                </h3>
              </div>

              <div className="sm:col-span-9 grid grid-cols-2 divide-x divide-black/[0.06] sm:divide-x-0 sm:gap-8 text-[13px] sm:text-sm">
                <div className="pr-3.5 sm:pr-0">
                  <p
                    className={`leading-[1.45] sm:leading-relaxed ${
                      comparison.perfTone === 'negative'
                        ? 'font-semibold text-[#1D1D1F]'
                        : 'text-[#6E6E73]'
                    }`}
                  >
                    {currentModel.chip} · {currentModel.port} · Base {currentModel.baseStorage}
                  </p>
                  {comparison.perfTone === 'negative' && (
                    <span className="mt-1 inline-block text-[11px] sm:text-xs font-semibold text-[#007A22]">
                      {comparison.leftPerfLabel}
                    </span>
                  )}
                </div>
                <div className="pl-3.5 sm:pl-0">
                  <p
                    className={`leading-[1.45] sm:leading-relaxed ${
                      comparison.perfTone === 'negative'
                        ? 'text-[#6E6E73]'
                        : 'font-medium text-[#1D1D1F]'
                    }`}
                  >
                    {targetModel.chip} · {targetModel.port} · Base {targetModel.baseStorage}
                  </p>
                  <span
                    className={`mt-1 inline-block text-[11px] sm:text-xs font-semibold ${
                      comparison.perfTone === 'positive'
                        ? 'text-[#007A22]'
                        : comparison.perfTone === 'negative'
                        ? 'text-[#DC2626]'
                        : 'text-[#6E6E73] font-medium'
                    }`}
                  >
                    {comparison.perfLabel}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 sm:mt-12 rounded-[28px] sm:rounded-[32px] bg-[#F5F5F7] px-6 py-10 sm:px-12 sm:py-14 text-center">
            <p className="text-[12px] sm:text-[13px] font-semibold tracking-[0.01em] text-[#6E6E73]">
              {comparison.verdictEyebrow}
            </p>

            <h3 className="mt-2.5 text-[26px] sm:text-[36px] lg:text-[42px] font-semibold tracking-[-0.035em] leading-[1.08] text-[#1D1D1F] max-w-2xl mx-auto [text-wrap:balance]">
              {comparison.verdictTitle}
            </h3>

            <p className="mt-3 text-[15px] sm:text-[17px] text-[#6E6E73] max-w-xl mx-auto leading-[1.45] [text-wrap:balance]">
              {comparison.verdictSubtitle}
            </p>

            {!comparison.sameModel && comparison.targetPix !== null && (
              <div className="mt-5 inline-flex flex-col items-center rounded-2xl bg-white border border-black/[0.06] px-5 py-3 shadow-[0_2px_10px_rgba(0,0,0,0.03)]">
                {comparison.estimatedDiffFrom !== null && comparison.estimatedDiffFrom > 0 ? (
                  <>
                    <span className="text-[13.5px] sm:text-[15px] font-semibold text-[#1D1D1F] tabular-nums">
                      Diferença estimada a partir de{' '}
                      <span className="text-[#007A22]">{formatBRL(comparison.estimatedDiffFrom)}</span> no Pix
                    </span>
                    <span className="mt-0.5 text-[11px] sm:text-[12px] text-[#6E6E73]">
                      {`Ref. ${targetModel.label} a partir de ${formatBRL(comparison.targetPix)} · ${
                        comparison.targetCartao !== null
                          ? formatInstallment(comparison.targetCartao)
                          : `até ${PAYMENT_TERMS.maxInstallments}x`
                      }`}
                    </span>
                  </>
                ) : comparison.tradeInEval.status === 'exceeds-target' ? (
                  <>
                    <span className="text-[13px] sm:text-[14px] font-semibold text-[#1D1D1F]">
                      {comparison.tradeInEval.headline}
                    </span>
                    <span className="mt-0.5 text-[11px] sm:text-[12px] text-[#6E6E73] tabular-nums">
                      {comparison.tradeInEval.detail}
                    </span>
                  </>
                ) : (
                  <span className="text-[13px] sm:text-[14px] font-semibold text-[#1D1D1F] tabular-nums">
                    {targetModel.label}: a partir de {formatBRL(comparison.targetPix)} no Pix
                    {comparison.targetCartao !== null
                      ? ` · ou ${formatInstallment(comparison.targetCartao)}`
                      : ''}
                  </span>
                )}
                <span className="mt-1 text-[10.5px] text-[#86868B]">
                  Valores de referência para apresentação · valor final do usado confirmado após avaliação na loja
                </span>
              </div>
            )}

            {comparison.highlights.length > 0 && (
              <dl
                className={`mt-8 sm:mt-10 pt-7 sm:pt-8 border-t border-black/[0.08] max-w-3xl mx-auto grid grid-cols-2 gap-y-6 gap-x-4 sm:gap-8 ${
                  comparison.highlights.length === 2
                    ? 'sm:grid-cols-2 max-w-md'
                    : comparison.highlights.length === 3
                    ? 'sm:grid-cols-3 max-w-2xl'
                    : 'sm:grid-cols-4'
                }`}
              >
                {comparison.highlights.map((item) => (
                  <div key={item.label} className="flex flex-col items-center">
                    <dt className="text-[24px] sm:text-[30px] font-semibold tracking-[-0.035em] leading-none text-[#1D1D1F]">
                      {item.value}
                    </dt>
                    <dd className="mt-2 text-[12.5px] sm:text-[13.5px] text-[#6E6E73] leading-snug">
                      {item.label}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-7">
              <a
                href={buildWhatsAppUrl(
                  `Olá iPlease! Tenho um ${currentModel.label}${
                    comparison.currentTradeIn
                      ? ` (troca estimada ${formatRangeBRL(comparison.currentTradeIn.min, comparison.currentTradeIn.max)})`
                      : ''
                  } e quero avaliar na troca pelo ${targetModel.label}${
                    comparison.estimatedDiffFrom !== null && comparison.estimatedDiffFrom > 0
                      ? ` (diferença estimada a partir de ${formatBRL(comparison.estimatedDiffFrom)} no Pix)`
                      : comparison.targetPix !== null
                      ? ` (a partir de ${formatBRL(comparison.targetPix)} no Pix)`
                      : ''
                  }.`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="h-11 sm:h-12 px-7 rounded-full bg-[#1D1D1F] hover:bg-[#000000] active:scale-[0.985] text-white text-[14px] sm:text-[15px] font-medium inline-flex items-center justify-center transition-all"
              >
                Avaliar minha troca
              </a>

              <button
                type="button"
                onClick={() =>
                  onOpenDrawer(`${targetModel.label} (Upgrade de ${currentModel.label})`)
                }
                className="text-[15px] font-medium text-[#0066CC] hover:underline inline-flex items-center gap-0.5 transition-colors cursor-pointer"
              >
                <span>Simular reserva</span>
                <ChevronRight className="w-4 h-4 stroke-[2]" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Sheet iOS para Mobile (< sm) no Comparador */}
        {typeof document !== 'undefined' &&
          createPortal(
            <AnimatePresence>
              {(currentPopoverOpen || targetPopoverOpen) && (
                <div className="fixed inset-0 z-[1060] sm:hidden flex items-end">
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2, ease: [0.32, 0.72, 0, 1] }}
                    onClick={() => {
                      setCurrentPopoverOpen(false);
                      setTargetPopoverOpen(false);
                    }}
                    className="fixed inset-0 bg-black/45"
                  />
                  <motion.div
                    ref={mobileSheetRef}
                    role="dialog"
                    aria-modal="true"
                    aria-label={currentPopoverOpen ? 'Escolher seu iPhone atual' : 'Escolher modelo que você quer'}
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    exit={{ y: '100%' }}
                    transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
                    className="relative z-10 w-full max-h-[76dvh] rounded-t-[26px] bg-white text-[#1D1D1F] shadow-[0_-18px_50px_rgba(0,0,0,0.22)] flex flex-col overflow-hidden pb-[max(16px,env(safe-area-inset-bottom))]"
                  >
                    <div className="w-9 h-1 rounded-full bg-black/15 mx-auto mt-2.5 mb-1 shrink-0" />

                    <div className="px-5 pt-2 pb-3 border-b border-black/[0.06] flex items-center justify-between gap-3 shrink-0">
                      <div>
                        <h3 className="text-[17px] font-semibold tracking-[-0.025em] text-[#1D1D1F] leading-tight">
                          {currentPopoverOpen ? 'Seu iPhone atual' : 'Modelo que você quer'}
                        </h3>
                        <p className="text-[12px] text-[#6E6E73] mt-0.5">
                          Escolha um aparelho para comparar
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-label="Fechar seletor"
                        onClick={() => {
                          setCurrentPopoverOpen(false);
                          setTargetPopoverOpen(false);
                        }}
                        className="w-8 h-8 rounded-full bg-[#F5F5F7] hover:bg-[#E8E8ED] text-[#1D1D1F] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                      >
                        <X className="w-4 h-4 stroke-[2.2]" />
                      </button>
                    </div>

                    <div className="px-4 py-2.5 bg-[#FBFBFD] border-b border-black/[0.05] shrink-0">
                      <div className="p-1 rounded-[12px] bg-[#EFEFF4] grid grid-cols-2 gap-1">
                        {currentPopoverOpen ? (
                          <>
                            <button
                              type="button"
                              onClick={() => setCurrentEraTab('recente')}
                              className={`h-8 rounded-[9px] text-[12px] font-medium transition-colors cursor-pointer ${
                                currentEraTab === 'recente'
                                  ? 'bg-white text-[#1D1D1F] font-semibold shadow-sm'
                                  : 'text-[#6E6E73]'
                              }`}
                            >
                              Linha 15–18 / Duo
                            </button>
                            <button
                              type="button"
                              onClick={() => setCurrentEraTab('anterior')}
                              className={`h-8 rounded-[9px] text-[12px] font-medium transition-colors cursor-pointer ${
                                currentEraTab === 'anterior'
                                  ? 'bg-white text-[#1D1D1F] font-semibold shadow-sm'
                                  : 'text-[#6E6E73]'
                              }`}
                            >
                              Linha XR–14 / SE
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => setTargetGroupTab('lacrado')}
                              className={`h-8 rounded-[9px] text-[12px] font-medium transition-colors cursor-pointer ${
                                targetGroupTab === 'lacrado'
                                  ? 'bg-white text-[#1D1D1F] font-semibold shadow-sm'
                                  : 'text-[#6E6E73]'
                              }`}
                            >
                              Lacrados
                            </button>
                            <button
                              type="button"
                              onClick={() => setTargetGroupTab('seminovo')}
                              className={`h-8 rounded-[9px] text-[12px] font-medium transition-colors cursor-pointer ${
                                targetGroupTab === 'seminovo'
                                  ? 'bg-white text-[#1D1D1F] font-semibold shadow-sm'
                                  : 'text-[#6E6E73]'
                              }`}
                            >
                              Seminovos
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex-1 overflow-y-auto overscroll-contain divide-y divide-black/[0.06] px-2">
                      {(currentPopoverOpen
                        ? CURRENT_MODELS.filter((m) =>
                            currentEraTab === 'recente' ? m.year >= 2023 : m.year <= 2022
                          )
                        : TARGET_MODELS.filter((m) => (m.group ?? 'lacrado') === targetGroupTab)
                      ).map((m) => {
                        const picked = currentPopoverOpen ? m.id === currentModel.id : m.id === targetModel.id;
                        const cleanLabel = m.label.replace(' (Seminovo)', '');
                        return (
                          <button
                            key={`mob-${m.id}`}
                            type="button"
                            onClick={() => {
                              if (currentPopoverOpen) {
                                handleCurrentChange(m.id);
                                setCurrentPopoverOpen(false);
                              } else {
                                handleTargetChange(m.id);
                                setTargetPopoverOpen(false);
                              }
                            }}
                            className={`w-full py-2.5 px-3 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                              picked ? 'bg-[#F5F5F7]/80' : 'active:bg-[#F5F5F7]'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <div className="w-9 h-11 rounded-xl bg-[#F5F5F7] p-1 flex items-center justify-center shrink-0">
                                <img
                                  src={m.image}
                                  alt={cleanLabel}
                                  loading="lazy"
                                  decoding="async"
                                  className="max-h-full max-w-full object-contain"
                                />
                              </div>
                              <div className="min-w-0">
                                <div className="text-[15px] font-semibold tracking-[-0.015em] text-[#1D1D1F] truncate">
                                  {cleanLabel}
                                </div>
                                <div className="text-[11.5px] text-[#6E6E73] truncate">
                                  {currentPopoverOpen ? `${m.screenSize} · ${m.year}` : `${m.screenSize} · ${m.tierLabel}`}
                                </div>
                              </div>
                            </div>
                            {picked && <Check className="w-4 h-4 text-[#0071E3] stroke-[2.4] shrink-0" />}
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                </div>
              )}
            </AnimatePresence>,
            document.body
          )}
      </section>

      {/* ===================================================================
          SEÇÃO 4B — CARROSSEL INFINITO EDITORIAL ESTILO APPLE.COM
          Cards visuais de verdade (sem ícones genéricos de IA) + "+" animado
      =================================================================== */}
      <section
        id="motivos"
        className="bg-[#F5F5F7] border-t border-black/[0.06] pt-20 sm:pt-24 pb-24 sm:pb-28 overflow-hidden"
      >
        <div className="max-w-[1120px] mx-auto px-5 sm:px-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="text-[32px] sm:text-[46px] lg:text-[52px] font-semibold tracking-[-0.04em] leading-[1.04] text-[#1D1D1F]">
              Motivos para comprar na iPlease<span className="text-[#00A82D]">.</span>
            </h2>
            <p className="mt-3 text-[16px] sm:text-[18px] text-[#6E6E73]">
              A experiência Apple começa antes mesmo de você abrir a caixa.
            </p>
          </div>

          <div className="hidden sm:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => nudgeCarousel(-1)}
              aria-label="Rolar para a esquerda"
              className="w-10 h-10 rounded-full bg-[#E5E5EA] hover:bg-[#D8D8DF] text-[#1D1D1F] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => nudgeCarousel(1)}
              aria-label="Rolar para a direita"
              className="w-10 h-10 rounded-full bg-[#E5E5EA] hover:bg-[#D8D8DF] text-[#1D1D1F] flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Faixa do Carrossel Infinito Contínuo */}
        <div
          ref={viewportRef}
          onMouseEnter={() => {
            isPausedRef.current = true;
          }}
          onMouseLeave={() => {
            isPausedRef.current = false;
            if (dragStateRef.current.active) onPointerUp();
          }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          style={{ touchAction: 'pan-y' }}
          className={`mt-10 sm:mt-12 relative w-full overflow-hidden select-none py-3 ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          <div
            ref={trackRef}
            className="flex items-stretch gap-5 sm:gap-6 w-max will-change-transform px-5 sm:px-8"
          >
            {loopedCards.map((card, idx) => {
              const isDark = card.surface === 'dark';
              return (
                <article
                  key={`${card.id}-${idx}`}
                  onClick={() => handleOpenCard(card)}
                  className={`group relative shrink-0 w-[300px] sm:w-[370px] h-[430px] sm:h-[470px] rounded-[24px] overflow-hidden p-7 sm:p-8 flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1 cursor-pointer ${
                    isDark
                      ? 'bg-[#111114] text-white shadow-[0_24px_56px_-26px_rgba(0,0,0,0.42)]'
                      : 'bg-white text-[#1D1D1F] border border-black/[0.06] shadow-[0_18px_42px_-26px_rgba(15,23,42,0.16)]'
                  }`}
                >
                  {/* Topo editorial puro (sem quadradinho de ícone IA) */}
                  <div className="relative z-10">
                    <span
                      className={`text-[12px] font-medium tracking-[-0.01em] block ${
                        isDark ? 'text-white/60' : 'text-[#6E6E73]'
                      }`}
                    >
                      {card.category}
                    </span>
                    <h3 className="mt-2 text-[24px] sm:text-[27px] font-semibold tracking-[-0.035em] leading-[1.12]">
                      {card.title}
                    </h3>
                    <p
                      className={`mt-2.5 text-[14px] leading-relaxed max-w-[92%] ${
                        isDark ? 'text-white/70' : 'text-[#515154]'
                      }`}
                    >
                      {card.subtitle}
                    </p>
                  </div>

                  {/* Fotografia real do produto Apple com folga inferior para nunca cortar o "+" */}
                  <div className="relative z-10 flex-1 flex items-center justify-center pt-3 pb-12 pointer-events-none">
                    <img loading="lazy" decoding="async"
                      src={card.image}
                      alt={card.imageAlt}
                      draggable={false}
                      className="max-h-[155px] sm:max-h-[175px] w-auto object-contain transition-transform duration-500 ease-out group-hover:scale-[1.06] drop-shadow-[0_20px_32px_rgba(0,0,0,0.22)]"
                    />
                  </div>

                  {/* Botão "+" estilo Apple: transição 100% CSS GPU (zero piscada no carrossel infinito!) */}
                  <button
                    type="button"
                    aria-label={`Ver detalhes sobre ${card.category}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenCard(card);
                    }}
                    className={`absolute right-6 bottom-6 z-20 w-10 h-10 rounded-full flex items-center justify-center cursor-pointer shadow-sm transform-gpu transition-[transform,background-color,color] duration-300 ease-out active:scale-95 ${
                      activeCard?.id === card.id
                        ? 'bg-[#0071E3] text-white rotate-45 scale-105'
                        : isDark
                        ? 'bg-white/95 text-[#1D1D1F] hover:bg-[#0071E3] hover:text-white hover:rotate-90 hover:scale-[1.07]'
                        : 'bg-[#1D1D1F] text-white hover:bg-[#0071E3] hover:text-white hover:rotate-90 hover:scale-[1.07]'
                    }`}
                  >
                    <Plus className="w-5 h-5 stroke-[2.2] pointer-events-none" />
                  </button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {modalPortal}
    </div>
  );
}
