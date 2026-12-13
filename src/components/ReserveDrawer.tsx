import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, Check, ChevronDown, MapPin, Search, ShieldCheck, Truck, X } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/iplease';
import { lockPageScroll, unlockPageScroll } from '../lib/scrollLock';
import { AppleColorMorphImage } from './AppleColorMorphImage';

interface ReserveDrawerProps {
  open: boolean;
  initialModel?: string;
  onClose: () => void;
}

type FamilyKey = 'iphone' | 'mac' | 'ipad' | 'audio';

interface ColorOption {
  name: string;
  hex: string;
  image: string;
}

interface QuoteModelOption {
  label: string;
  family: FamilyKey;
  tier: 'Lacrado' | 'Seminovo' | 'Lacrado · Seminovo';
  storages: string[];
  subtitle: string;
  colors: ColorOption[];
}

const FAMILY_TABS: Array<{ key: FamilyKey; label: string }> = [
  { key: 'iphone', label: 'iPhone' },
  { key: 'mac', label: 'Mac' },
  { key: 'ipad', label: 'iPad' },
  { key: 'audio', label: 'Watch & Áudio' },
];

function getFamilyTabLabel(key: FamilyKey): string {
  return FAMILY_TABS.find((t) => t.key === key)?.label ?? 'Apple';
}

function getModelCategoryLabel(opt: QuoteModelOption): string {
  if (opt.family === 'iphone') return 'iPhone';
  if (opt.family === 'mac') return 'Mac';
  if (opt.family === 'ipad') return 'iPad';
  const low = opt.label.toLowerCase();
  if (low.includes('watch')) return 'Apple Watch';
  if (low.includes('airpods')) return 'AirPods';
  return 'Acessórios';
}

const QUOTE_MODELS: QuoteModelOption[] = [
  // ================= IPHONES LACRADOS & NOVA GERAÇÃO =================
  {
    label: 'iPhone 18 Pro Max',
    family: 'iphone',
    tier: 'Lacrado · Seminovo',
    storages: ['256 GB', '512 GB', '1 TB'],
    subtitle: '6,9" 120 Hz · Chip A20 Pro · Até 40h bateria',
    colors: [
      { name: 'Bordô Profundo', hex: '#5A2530', image: '/catalog/iphone-18-pro-bordo.webp' },
      { name: 'Glacial', hex: '#DCE5F0', image: '/catalog/iphone-18-pro-glacial.webp' },
      { name: 'Prateado', hex: '#D8DADF', image: '/catalog/iphone-18-pro-prateado.webp' },
      { name: 'Preto Espacial', hex: '#23262C', image: '/catalog/iphone-18-pro-preto.webp' },
    ],
  },
  {
    label: 'iPhone 18 Pro',
    family: 'iphone',
    tier: 'Lacrado · Seminovo',
    storages: ['256 GB', '512 GB', '1 TB'],
    subtitle: '6,3" 120 Hz · Chip A20 Pro · Titânio',
    colors: [
      { name: 'Glacial', hex: '#DCE5F0', image: '/catalog/iphone-18-pro-glacial.webp' },
      { name: 'Bordô Profundo', hex: '#5A2530', image: '/catalog/iphone-18-pro-bordo.webp' },
      { name: 'Prateado', hex: '#D8DADF', image: '/catalog/iphone-18-pro-prateado.webp' },
      { name: 'Preto Espacial', hex: '#23262C', image: '/catalog/iphone-18-pro-preto.webp' },
    ],
  },
  {
    label: 'iPhone Duo (Dobrável)',
    family: 'iphone',
    tier: 'Lacrado · Seminovo',
    storages: ['512 GB', '1 TB'],
    subtitle: 'Tela dupla OLED ProMotion · Edição exclusiva',
    colors: [
      { name: 'Branco-Estrela', hex: '#EAE8E3', image: '/catalog/iphone-duo-branco-estrela.webp' },
      { name: 'Céu Noturno', hex: '#202634', image: '/catalog/iphone-duo-ceu-noturno.webp' },
    ],
  },
  {
    label: 'iPhone 17 Pro Max',
    family: 'iphone',
    tier: 'Lacrado · Seminovo',
    storages: ['256 GB', '512 GB', '1 TB'],
    subtitle: '6,9" 120 Hz · Chip A19 Pro · Tripla 48 MP',
    colors: [
      { name: 'Laranja Cósmico', hex: '#D46D39', image: '/catalog/iphone-17-pro-laranja.webp' },
      { name: 'Azul Profundo', hex: '#38485E', image: '/catalog/iphone-17-pro-azul.webp' },
      { name: 'Prateado', hex: '#D9DBE0', image: '/catalog/iphone-17-pro-prateado.webp' },
    ],
  },
  {
    label: 'iPhone 17 Pro',
    family: 'iphone',
    tier: 'Lacrado · Seminovo',
    storages: ['256 GB', '512 GB', '1 TB'],
    subtitle: '6,3" 120 Hz · Chip A19 Pro · Tripla 48 MP',
    colors: [
      { name: 'Azul Profundo', hex: '#38485E', image: '/catalog/iphone-17-pro-azul.webp' },
      { name: 'Laranja Cósmico', hex: '#D46D39', image: '/catalog/iphone-17-pro-laranja.webp' },
      { name: 'Prateado', hex: '#D9DBE0', image: '/catalog/iphone-17-pro-prateado.webp' },
    ],
  },
  {
    label: 'iPhone Air',
    family: 'iphone',
    tier: 'Lacrado · Seminovo',
    storages: ['256 GB', '512 GB'],
    subtitle: '5,64 mm em Titânio · 6,5" 120 Hz',
    colors: [
      { name: 'Azul-Céu', hex: '#B9CCE0', image: '/catalog/iphone-17-air-azul.webp' },
      { name: 'Branco-Nuvem', hex: '#F3F3F1', image: '/catalog/iphone-17-air-branco.webp' },
      { name: 'Dourado-Claro', hex: '#EFE6D5', image: '/catalog/iphone-17-air-dourado.webp' },
      { name: 'Preto Espacial', hex: '#282B30', image: '/catalog/iphone-17-air-preto.webp' },
    ],
  },
  {
    label: 'iPhone 17',
    family: 'iphone',
    tier: 'Lacrado · Seminovo',
    storages: ['256 GB', '512 GB'],
    subtitle: '6,3" 120 Hz · Chip A19 · Frontal 24 MP',
    colors: [
      { name: 'Azul-Névoa', hex: '#A8BFD6', image: '/catalog/iphone-17-azul-nevoa.webp' },
      { name: 'Lavanda', hex: '#D4C7E0', image: '/catalog/iphone-17-lavanda.webp' },
      { name: 'Sálvia', hex: '#B8C4B4', image: '/catalog/iphone-17-salvia.webp' },
      { name: 'Branco', hex: '#F2F3F5', image: '/catalog/iphone-17-branco.webp' },
      { name: 'Preto', hex: '#27292E', image: '/catalog/iphone-17-preto.webp' },
    ],
  },
  {
    label: 'iPhone 17e',
    family: 'iphone',
    tier: 'Lacrado · Seminovo',
    storages: ['128 GB', '256 GB', '512 GB'],
    subtitle: '6,1" OLED · Chip A19 · Fusion 48 MP',
    colors: [
      { name: 'Preto', hex: '#232427', image: '/catalog/iphone-17e-preto.webp' },
      { name: 'Branco', hex: '#F2F3F5', image: '/catalog/iphone-17e-branco.webp' },
      { name: 'Rosa', hex: '#F0D5DD', image: '/catalog/iphone-17e-rosa.webp' },
    ],
  },
  {
    label: 'iPhone 16 Pro Max',
    family: 'iphone',
    tier: 'Lacrado · Seminovo',
    storages: ['256 GB', '512 GB', '1 TB'],
    subtitle: '6,9" Titânio · Chip A18 Pro · 4K 120 qps',
    colors: [
      { name: 'Titânio Deserto', hex: '#C6AF97', image: '/catalog/iphone-16-pro-deserto.webp' },
      { name: 'Titânio Natural', hex: '#B6B1A8', image: '/catalog/iphone-16-pro-natural.webp' },
      { name: 'Titânio Branco', hex: '#EBEAE6', image: '/catalog/iphone-16-pro-branco.webp' },
      { name: 'Titânio Preto', hex: '#292A2D', image: '/catalog/iphone-16-pro-preto.webp' },
    ],
  },
  {
    label: 'iPhone 16 Pro',
    family: 'iphone',
    tier: 'Lacrado · Seminovo',
    storages: ['128 GB', '256 GB', '512 GB'],
    subtitle: '6,3" Titânio · Chip A18 Pro · Zoom 5x',
    colors: [
      { name: 'Titânio Natural', hex: '#B6B1A8', image: '/catalog/iphone-16-pro-natural.webp' },
      { name: 'Titânio Deserto', hex: '#C6AF97', image: '/catalog/iphone-16-pro-deserto.webp' },
      { name: 'Titânio Branco', hex: '#EBEAE6', image: '/catalog/iphone-16-pro-branco.webp' },
      { name: 'Titânio Preto', hex: '#292A2D', image: '/catalog/iphone-16-pro-preto.webp' },
    ],
  },
  {
    family: 'iphone',
    label: 'iPhone 16 / 16 Plus',
    subtitle: '6,1" ou 6,7" · Chip A18 · Câmera Dupla Vertical 48 MP',
    tier: 'Lacrado · Seminovo',
    storages: ['128 GB', '256 GB', '512 GB'],
    colors: [
      { name: 'Ultramarino', hex: '#6B7FF5', image: '/catalog/iphone-16-ultramarino.webp' },
      { name: 'Preto', hex: '#242529', image: '/catalog/iphone-16-preto.webp' },
      { name: 'Branco', hex: '#F2F3F5', image: '/catalog/iphone-16-branco.webp' },
      { name: 'Rosa', hex: '#F2A9C8', image: '/catalog/iphone-16-rosa.webp' },
      { name: 'Verde-acinzentado', hex: '#89B7B5', image: '/catalog/iphone-16-verde.webp' },
    ],
  },
  {
    label: 'iPhone 16e',
    family: 'iphone',
    tier: 'Lacrado · Seminovo',
    storages: ['128 GB', '256 GB'],
    subtitle: '6,1" OLED · Chip A18 · Apple Intelligence',
    colors: [
      { name: 'Branco', hex: '#EFEFF2', image: '/catalog/iphone-16e-branco.webp' },
      { name: 'Preto', hex: '#25262A', image: '/catalog/iphone-16e-preto.webp' },
    ],
  },
  // ================= IPHONES SEMINOVOS =================
  {
    label: 'iPhone 15 Pro / Pro Max',
    family: 'iphone',
    tier: 'Seminovo',
    storages: ['128 GB', '256 GB', '512 GB'],
    subtitle: 'Titânio · Chip A17 Pro · USB-C',
    colors: [
      { name: 'Titânio Natural', hex: '#B7B2A8', image: '/catalog/iphone-15-pro-natural.webp' },
      { name: 'Titânio Azul', hex: '#3D4858', image: '/catalog/iphone-15-pro-azul.webp' },
      { name: 'Titânio Branco', hex: '#ECECE8', image: '/catalog/iphone-15-pro-branco.webp?v=2' },
      { name: 'Titânio Preto', hex: '#28292D', image: '/catalog/iphone-15-pro-preto.webp?v=2' },
    ],
  },
  {
    label: 'iPhone 15 / 15 Plus',
    family: 'iphone',
    tier: 'Seminovo',
    storages: ['128 GB', '256 GB', '512 GB'],
    subtitle: '6,1" ou 6,7" Dynamic Island · 48 MP · USB-C',
    colors: [
      { name: 'Preto', hex: '#2D2E32', image: '/catalog/iphone-15-preto.webp' },
      { name: 'Azul', hex: '#D5E1EC', image: '/catalog/iphone-15-plus-azul.webp' },
      { name: 'Rosa', hex: '#E8C6D0', image: '/catalog/iphone-15-rosa.webp' },
      { name: 'Amarelo', hex: '#F3E8C8', image: '/catalog/iphone-15-amarelo.webp?v=2' },
      { name: 'Verde', hex: '#D4E4D4', image: '/catalog/iphone-15-verde.webp?v=2' },
    ],
  },
  {
    label: 'iPhone 14 Pro / Pro Max',
    family: 'iphone',
    tier: 'Seminovo',
    storages: ['128 GB', '256 GB', '512 GB'],
    subtitle: 'ProMotion 120 Hz · Dynamic Island · 48 MP',
    colors: [
      { name: 'Roxo-Profundo', hex: '#594F63', image: '/catalog/iphone-14-pro-roxo.webp' },
      { name: 'Dourado', hex: '#DFCFAF', image: '/catalog/iphone-14-pro-dourado.webp' },
      { name: 'Prateado', hex: '#E6E7E9', image: '/catalog/iphone-14-pro-prateado.webp?v=2' },
      { name: 'Preto Espacial', hex: '#2B2B2F', image: '/catalog/iphone-14-pro-preto.webp' },
    ],
  },
  {
    family: 'iphone',
    label: 'iPhone 14 / 14 Plus',
    subtitle: '6,1" ou 6,7" OLED · Chip A15 · Revisado 30 pontos',
    tier: 'Seminovo',
    storages: ['128 GB', '256 GB', '512 GB'],
    colors: [
      { name: 'Meia-noite', hex: '#222832', image: '/catalog/iphone-14-meianoite.webp' },
      { name: 'Estelar', hex: '#EFECE6', image: '/catalog/iphone-14-estelar.webp' },
      { name: 'Azul', hex: '#9EB4C7', image: '/catalog/iphone-14-azul.webp' },
      { name: 'Roxo', hex: '#E4D8EB', image: '/catalog/iphone-14-roxo.webp' },
    ],
  },
  {
    label: 'iPhone 13 Pro / Pro Max',
    family: 'iphone',
    tier: 'Seminovo',
    storages: ['128 GB', '256 GB', '512 GB'],
    subtitle: 'ProMotion 120 Hz · Tripla 12 MP + Macro',
    colors: [
      { name: 'Azul-Sierra', hex: '#9BB5CE', image: '/catalog/iphone-13-pro-azul.webp' },
      { name: 'Grafite', hex: '#4C4B49', image: '/catalog/iphone-13-pro-grafite.webp' },
      { name: 'Prateado', hex: '#E4E5E2', image: '/catalog/iphone-13-pro-prateado.webp' },
      { name: 'Dourado', hex: '#E6D6BC', image: '/catalog/iphone-13-pro-dourado.webp' },
      { name: 'Verde-Alpino', hex: '#576856', image: '/catalog/iphone-13-pro-verde.webp' },
    ],
  },
  {
    label: 'iPhone 13 / 13 mini',
    family: 'iphone',
    tier: 'Seminovo',
    storages: ['128 GB', '256 GB', '512 GB'],
    subtitle: '6,1" ou 5,4" OLED · Chip A15 Bionic · 5G',
    colors: [
      { name: 'Meia-Noite', hex: '#232A34', image: '/catalog/iphone-13-meianoite.webp' },
      { name: 'Estelar', hex: '#EAE5DC', image: '/catalog/iphone-13-estelar.webp' },
      { name: 'Azul', hex: '#366789', image: '/catalog/iphone-13-mini-azul.webp' },
      { name: 'Rosa', hex: '#F2D2D8', image: '/catalog/iphone-13-rosa.webp' },
    ],
  },
  {
    label: 'iPhone 12 Pro / Pro Max',
    family: 'iphone',
    tier: 'Seminovo',
    storages: ['128 GB', '256 GB'],
    subtitle: 'OLED · LiDAR · Aço Inoxidável · 5G',
    colors: [
      { name: 'Azul-Pacífico', hex: '#2D4D5E', image: '/catalog/iphone-12-pro-azul.webp' },
      { name: 'Grafite', hex: '#4B4B4E', image: '/catalog/iphone-12-pro-grafite.webp' },
      { name: 'Prateado', hex: '#E5E6E4', image: '/catalog/iphone-12-pro-prateado.webp' },
      { name: 'Dourado', hex: '#E7D4B5', image: '/catalog/iphone-12-pro-dourado.webp' },
    ],
  },
  {
    family: 'iphone',
    label: 'iPhone 12 / 12 mini',
    subtitle: '6,1" ou 5,4" OLED 5G · MagSafe · Revisado 30 pontos',
    tier: 'Seminovo',
    storages: ['64 GB', '128 GB', '256 GB'],
    colors: [
      { name: 'Preto', hex: '#232428', image: '/catalog/iphone-12-preto.webp' },
      { name: 'Branco', hex: '#F2F2F0', image: '/catalog/iphone-12-branco.webp' },
      { name: 'Azul', hex: '#1F4970', image: '/catalog/iphone-12-azul.webp' },
      { name: 'Roxo', hex: '#C4B7E8', image: '/catalog/iphone-12-roxo.webp' },
    ],
  },
  {
    label: 'iPhone 11 Pro / Pro Max',
    family: 'iphone',
    tier: 'Seminovo',
    storages: ['64 GB', '256 GB', '512 GB'],
    subtitle: '5,8" ou 6,5" OLED · Tripla 12 MP · Revisado 30 pontos',
    colors: [
      { name: 'Cinza-espacial', hex: '#4D4E52', image: '/catalog/iphone-11-pro-cinza.webp' },
      { name: 'Dourado', hex: '#DFCEB4', image: '/catalog/iphone-11-pro-dourado.webp' },
      { name: 'Prateado', hex: '#E8E8E6', image: '/catalog/iphone-11-pro-prateado.webp?v=2' },
      { name: 'Verde Meia-Noite', hex: '#4E5851', image: '/catalog/iphone-11-pro-verde.webp?v=2' },
    ],
  },
  {
    label: 'iPhone 11',
    family: 'iphone',
    tier: 'Seminovo',
    storages: ['64 GB', '128 GB', '256 GB'],
    subtitle: '6,1" Liquid Retina · Dual 12 MP · Revisado 30 pontos',
    colors: [
      { name: 'Preto', hex: '#242528', image: '/catalog/iphone-11-preto.webp' },
      { name: 'Branco', hex: '#F3F3F1', image: '/catalog/iphone-11-branco.webp' },
      { name: 'Roxo', hex: '#D4CBE6', image: '/catalog/iphone-11-roxo.webp' },
    ],
  },
  // ================= MACBOOKS =================
  {
    label: 'MacBook Pro M5 Max / M4 Pro',
    family: 'mac',
    tier: 'Lacrado',
    storages: ['512 GB', '1 TB', '2 TB'],
    subtitle: '14" ou 16" Liquid Retina XDR · Até 24h bateria',
    colors: [
      { name: 'Preto Espacial', hex: '#25282E', image: '/catalog/macbook-pro-preto.webp' },
      { name: 'Prateado', hex: '#C6CBD4', image: '/catalog/macbook-pro-prateado.webp' },
    ],
  },
  {
    label: 'MacBook Air M4 / M5',
    family: 'mac',
    tier: 'Lacrado · Seminovo',
    storages: ['256 GB', '512 GB', '1 TB'],
    subtitle: '13" ou 15" · Ultrafino · Silencioso',
    colors: [
      { name: 'Azul-Céu', hex: '#C4D4E4', image: '/catalog/macbook-air-azul.webp' },
      { name: 'Prateado', hex: '#CFD3DA', image: '/catalog/macbook-air-prateado.webp' },
      { name: 'Estelar', hex: '#E6DFD3', image: '/catalog/macbook-air-estelar.webp' },
      { name: 'Meia-Noite', hex: '#28303D', image: '/catalog/macbook-air-meianoite.webp' },
    ],
  },
  // ================= IPADS =================
  {
    label: 'iPad Pro OLED (11" / 13")',
    family: 'ipad',
    tier: 'Lacrado',
    storages: ['256 GB', '512 GB', '1 TB'],
    subtitle: 'Ultra Retina XDR · Apple Pencil Pro',
    colors: [
      { name: 'Preto Espacial', hex: '#262930', image: '/catalog/ipad-pro-preto.webp' },
      { name: 'Prateado', hex: '#C8CDD6', image: '/catalog/ipad-pro-prateado.webp' },
    ],
  },
  {
    label: 'iPad Air M3 / M4 & iPad mini',
    family: 'ipad',
    tier: 'Lacrado · Seminovo',
    storages: ['128 GB', '256 GB', '512 GB'],
    subtitle: 'Linha completa sob encomenda ou pronta entrega',
    colors: [
      { name: 'Prateado', hex: '#C8CDD6', image: '/catalog/ipad-pro-prateado.webp' },
      { name: 'Preto Espacial', hex: '#262930', image: '/catalog/ipad-pro-preto.webp' },
    ],
  },
  // ================= WATCH & ÁUDIO =================
  {
    label: 'Apple Watch Ultra (49 mm)',
    family: 'audio',
    tier: 'Lacrado',
    storages: ['GPS + Cellular'],
    subtitle: 'Titânio · Cristal de Safira · GPS Duplo',
    colors: [
      { name: 'Titânio Natural', hex: '#C4BFB6', image: '/catalog/watch-ultra-natural.webp?v=2' },
      { name: 'Titânio Preto', hex: '#2B2D30', image: '/catalog/watch-ultra-deserto.webp?v=2' },
    ],
  },
  {
    label: 'Apple Watch Series 12 / Series 10',
    family: 'audio',
    tier: 'Lacrado · Seminovo',
    storages: ['42 mm', '46 mm'],
    subtitle: 'Tela OLED ampla · Saúde e treinos',
    colors: [
      { name: 'Preto Brilhante', hex: '#1F2024', image: '/catalog/watch-s12-preto.webp' },
      { name: 'Prateado', hex: '#D0D3D8', image: '/catalog/watch-s12-prateado.webp?v=2' },
      { name: 'Titânio', hex: '#AFA99F', image: '/catalog/watch-s12-titanio.webp?v=2' },
    ],
  },
  {
    label: 'AirPods Pro 3',
    family: 'audio',
    tier: 'Lacrado',
    storages: ['USB-C MagSafe'],
    subtitle: 'Cancelamento Ativo 2x · Áudio Espacial',
    colors: [{ name: 'Branco', hex: '#ECEEF2', image: '/catalog/airpods-pro-3.webp' }],
  },
  {
    label: 'AirPods 4',
    family: 'audio',
    tier: 'Lacrado',
    storages: ['Com ANC', 'Padrão'],
    subtitle: 'Conforto aberto · Estojo USB-C',
    colors: [{ name: 'Branco', hex: '#ECEEF2', image: '/catalog/airpods-4.webp' }],
  },
  {
    label: 'AirPods Max (USB-C)',
    family: 'audio',
    tier: 'Lacrado',
    storages: ['USB-C'],
    subtitle: 'Alta fidelidade · Alumínio anodizado',
    colors: [
      { name: 'Meia-Noite', hex: '#2B313C', image: '/catalog/airpods-max-meianoite.webp' },
      { name: 'Azul', hex: '#6F88A2', image: '/catalog/airpods-max-azul.webp' },
      { name: 'Laranja', hex: '#E09A7B', image: '/catalog/airpods-max-laranja.webp' },
    ],
  },
];

const CONDITIONS = [
  { id: 'lacrado', label: 'Novo Lacrado', desc: '1 ano de garantia mundial Apple' },
  { id: 'seminovo', label: 'Seminovo', desc: '6 meses de garantia · 30 pontos' },
  { id: 'troca', label: 'Troca Inteligente', desc: 'Use seu usado como entrada' },
] as const;

const LOCATIONS = [
  { id: 'jundiai', label: 'Golden Office Jundiaí', desc: 'Retirada privativa · 09h às 20h', icon: MapPin },
  { id: 'campolimpo', label: 'Campo Limpo Paulista', desc: 'Retirada rápida · 09h às 20h', icon: MapPin },
  { id: 'brasil', label: 'Entrega Jundiaí/Região & Brasil', desc: 'Entrega na sua casa ou envio segurado', icon: Truck },
] as const;

function extractTradeInFromRaw(raw?: string): string {
  if (!raw) return '';
  const match = raw.match(/\(Upgrade de ([^)]+)\)/i);
  return match ? match[1].trim() : '';
}

const QUOTE_MODELS_BY_LENGTH = [...QUOTE_MODELS].sort((a, b) => b.label.length - a.label.length);

function resolveExplicitOption(raw?: string): QuoteModelOption | null {
  if (!raw) return null;
  // Usa apenas o trecho do modelo alvo (antes de "(Upgrade de ...)" ou "— Com Troca") para o usado nunca sobrescrever o novo
  const targetOnly = raw.split(/\(Upgrade de |— Com Troca/i)[0].trim();
  const lower = targetOnly.toLowerCase();
  if (!lower) return null;

  const exact = QUOTE_MODELS_BY_LENGTH.find((m) => lower.includes(m.label.toLowerCase()));
  if (exact) return exact;

  if (lower.includes('macbook air')) {
    return QUOTE_MODELS.find((m) => m.label.toLowerCase().includes('macbook air')) ?? QUOTE_MODELS.find((m) => m.family === 'mac') ?? null;
  }
  if (lower.includes('macbook') || lower.includes('mac')) {
    return QUOTE_MODELS.find((m) => m.family === 'mac') ?? null;
  }
  if (lower.includes('ipad air') || lower.includes('ipad mini')) {
    return QUOTE_MODELS.find((m) => m.label.toLowerCase().includes('ipad air')) ?? QUOTE_MODELS.find((m) => m.family === 'ipad') ?? null;
  }
  if (lower.includes('ipad')) {
    return QUOTE_MODELS.find((m) => m.family === 'ipad') ?? null;
  }
  if (lower.includes('watch series') || lower.includes('s12') || lower.includes('series 1')) {
    return QUOTE_MODELS.find((m) => m.label.toLowerCase().includes('watch series')) ?? QUOTE_MODELS.find((m) => m.label.includes('Watch')) ?? null;
  }
  if (lower.includes('watch')) {
    return QUOTE_MODELS.find((m) => m.label.includes('Watch')) ?? null;
  }
  if (lower.includes('airpods max')) {
    return QUOTE_MODELS.find((m) => m.label.includes('AirPods Max')) ?? null;
  }
  if (lower.includes('airpods')) {
    return QUOTE_MODELS.find((m) => m.label.includes('AirPods Pro')) ?? null;
  }
  if (lower.includes('duo')) return QUOTE_MODELS.find((m) => m.label.includes('Duo')) ?? null;
  if (lower.includes('18 pro max')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 18 Pro Max') ?? null;
  if (lower.includes('18 pro') || lower.includes('iphone 18')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 18 Pro') ?? null;
  if (lower.includes('iphone air') || lower.includes('17 air')) return QUOTE_MODELS.find((m) => m.label === 'iPhone Air') ?? null;
  if (lower.includes('17e')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 17e') ?? null;
  if (lower.includes('17 pro max')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 17 Pro Max') ?? null;
  if (lower.includes('17 pro')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 17 Pro') ?? null;
  if (lower.includes('17')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 17') ?? null;
  if (lower.includes('16e')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 16e') ?? null;
  if (lower.includes('16 pro max')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 16 Pro Max') ?? null;
  if (lower.includes('16 pro')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 16 Pro') ?? null;
  if (lower.includes('16')) return QUOTE_MODELS.find((m) => m.label.includes('16 / 16 Plus')) ?? null;
  if (lower.includes('15 pro')) return QUOTE_MODELS.find((m) => m.label.includes('15 Pro')) ?? null;
  if (lower.includes('15')) return QUOTE_MODELS.find((m) => m.label.startsWith('iPhone 15 /')) ?? null;
  if (lower.includes('14 pro')) return QUOTE_MODELS.find((m) => m.label.includes('14 Pro')) ?? null;
  if (lower.includes('14')) return QUOTE_MODELS.find((m) => m.label.includes('14 / 14 Plus')) ?? null;
  if (lower.includes('13 pro')) return QUOTE_MODELS.find((m) => m.label.includes('13 Pro')) ?? null;
  if (lower.includes('13')) return QUOTE_MODELS.find((m) => m.label.startsWith('iPhone 13 /')) ?? null;
  if (lower.includes('12 pro')) return QUOTE_MODELS.find((m) => m.label.includes('12 Pro')) ?? null;
  if (lower.includes('12')) return QUOTE_MODELS.find((m) => m.label.includes('12 / 12 mini')) ?? null;
  if (lower.includes('11 pro')) return QUOTE_MODELS.find((m) => m.label.includes('11 Pro')) ?? null;
  if (lower.includes('11')) return QUOTE_MODELS.find((m) => m.label === 'iPhone 11') ?? QUOTE_MODELS.find((m) => m.label.includes('11')) ?? null;
  return null;
}

export function ReserveDrawer({ open, initialModel, onClose }: ReserveDrawerProps) {
  const initialExplicit = useMemo(() => resolveExplicitOption(initialModel), [initialModel]);
  const initialOpt = initialExplicit ?? QUOTE_MODELS[0];
  const [step, setStep] = useState<'choose' | 'configure'>(initialExplicit ? 'configure' : 'choose');
  const [family, setFamily] = useState<FamilyKey>(initialOpt.family);
  const [selectedLabel, setSelectedLabel] = useState<string>(initialOpt.label);
  const [colorIdx, setColorIdx] = useState<number>(0);
  const [storage, setStorage] = useState<string>(initialOpt.storages[0]);
  const [conditionId, setConditionId] = useState<(typeof CONDITIONS)[number]['id']>('lacrado');
  const [tradeInDevice, setTradeInDevice] = useState<string>('');
  const [locationId, setLocationId] = useState<(typeof LOCATIONS)[number]['id']>('jundiai');
  const [pickerOpen, setPickerOpen] = useState<boolean>(false);
  const [pickerSearch, setPickerSearch] = useState<string>('');
  const pickerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const explicit = resolveExplicitOption(initialModel);
    const resolved = explicit ?? QUOTE_MODELS[0];
    setStep(explicit ? 'configure' : 'choose');
    setFamily(explicit ? resolved.family : 'iphone');
    setSelectedLabel(resolved.label);
    setColorIdx(0);
    setStorage(resolved.storages[0]);
    setPickerOpen(false);
    setPickerSearch('');
    const rawLower = (initialModel ?? '').toLowerCase();
    const extractedTradeIn = extractTradeInFromRaw(initialModel);
    if (extractedTradeIn) {
      setTradeInDevice(extractedTradeIn);
    }
    if (rawLower.includes('envio segurado') || rawLower.includes('envio brasil')) {
      setLocationId('brasil');
    }
    if (rawLower.includes('troca') || rawLower.includes('upgrade')) {
      setConditionId('troca');
    } else if (
      resolved.tier === 'Seminovo' ||
      rawLower.includes('seminovo')
    ) {
      setConditionId('seminovo');
    } else {
      setConditionId('lacrado');
    }
  }, [initialModel, open]);

  useEffect(() => {
    if (!open) return;
    lockPageScroll();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (pickerOpen) setPickerOpen(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      unlockPageScroll();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, pickerOpen, onClose]);

  useEffect(() => {
    if (!pickerOpen) return;
    const onDocClick = (e: PointerEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPickerOpen(false);
      }
    };
    document.addEventListener('pointerdown', onDocClick);
    return () => document.removeEventListener('pointerdown', onDocClick);
  }, [pickerOpen]);

  const familyModels = useMemo(() => {
    const base = QUOTE_MODELS.filter((m) => m.family === family);
    const q = pickerSearch.trim().toLowerCase();
    if (!q) return base;
    return QUOTE_MODELS.filter(
      (m) => m.label.toLowerCase().includes(q) || m.subtitle.toLowerCase().includes(q)
    );
  }, [family, pickerSearch]);

  const currentModel = useMemo(
    () => QUOTE_MODELS.find((m) => m.label === selectedLabel) ?? QUOTE_MODELS[0],
    [selectedLabel]
  );

  const activeColor = currentModel.colors[colorIdx] ?? currentModel.colors[0];
  const allowsLacrado = currentModel.tier !== 'Seminovo';
  const allowsSeminovo = currentModel.tier !== 'Lacrado';
  const availableConditions = useMemo(
    () =>
      CONDITIONS.filter((c) => {
        if (c.id === 'lacrado') return allowsLacrado;
        if (c.id === 'seminovo') return allowsSeminovo;
        return true;
      }),
    [allowsLacrado, allowsSeminovo]
  );

  useEffect(() => {
    if (!allowsLacrado && conditionId === 'lacrado') {
      setConditionId('seminovo');
    } else if (!allowsSeminovo && conditionId === 'seminovo') {
      setConditionId('lacrado');
    }
  }, [allowsLacrado, allowsSeminovo, conditionId]);

  const handleFamilySwitch = (nextFamily: FamilyKey) => {
    setFamily(nextFamily);
    setPickerSearch('');
    setPickerOpen(false);
    const first = QUOTE_MODELS.find((m) => m.family === nextFamily) ?? QUOTE_MODELS[0];
    setSelectedLabel(first.label);
    setColorIdx(0);
    setStorage(first.storages[0]);
    if (first.tier === 'Seminovo' && conditionId === 'lacrado') {
      setConditionId('seminovo');
    } else if (first.tier === 'Lacrado' && conditionId === 'seminovo') {
      setConditionId('lacrado');
    }
  };

  const handleModelSelect = (opt: QuoteModelOption) => {
    setFamily(opt.family);
    setSelectedLabel(opt.label);
    setColorIdx(0);
    setStorage(opt.storages[0]);
    if (opt.tier === 'Seminovo' && conditionId === 'lacrado') {
      setConditionId('seminovo');
    } else if (opt.tier === 'Lacrado' && conditionId === 'seminovo') {
      setConditionId('lacrado');
    }
    setPickerOpen(false);
    setPickerSearch('');
    setStep('configure');
  };

  const selectedCondition =
    availableConditions.find((c) => c.id === conditionId) ?? availableConditions[0];
  const selectedLocation = LOCATIONS.find((l) => l.id === locationId) ?? LOCATIONS[0];

  const handleConfirm = () => {
    const tradeLine =
      conditionId === 'troca' && tradeInDevice.trim()
        ? `\n• Aparelho na troca: ${tradeInDevice.trim()}`
        : '';

    const msg = `Olá iPlease! Quero receber o orçamento de hoje para:\n• Produto: ${currentModel.label} · ${activeColor.name} (${storage})\n• Modalidade: ${selectedCondition.label}${tradeLine}\n• Atendimento: ${selectedLocation.label}`;
    window.open(buildWhatsAppUrl(msg), '_blank', 'noopener,noreferrer');
    onClose();
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[1100] flex items-end md:items-center justify-center md:p-6">
          {/* Backdrop cinematográfico */}
          <motion.div
            key="reserve-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            onClick={onClose}
            className="fixed inset-0 bg-[#0B0C10]/45 md:backdrop-blur-md"
          />

          {/* Apple Atelier Split-Stage Configurator (sem cara de checkout Stripe) */}
          <motion.section
            key="reserve-atelier"
            role="dialog"
            aria-modal="true"
            aria-label="Configurar orçamento iPlease"
            initial={{ opacity: 0, y: 28, scale: 0.975 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.32, ease: [0.32, 0.72, 0, 1] }}
            className={`relative z-10 w-full max-w-[940px] max-h-[92dvh] md:max-h-[680px] md:h-[660px] bg-white rounded-t-[28px] md:rounded-[32px] shadow-[0_-10px_40px_rgba(0,0,0,0.18)] md:shadow-[0_40px_120px_-24px_rgba(0,0,0,0.45)] flex flex-col overflow-hidden text-[#1D1D1F] ${
              step === 'configure' ? 'md:grid md:grid-cols-12' : ''
            }`}
          >
            {step === 'choose' ? (
              /* ==================== ETAPA 1: SELETOR VISUAL APPLE STORE ==================== */
              <div className="flex-1 min-h-0 flex flex-col bg-white">
                {/* Topo limpo */}
                <div className="px-5 sm:px-7 pt-5 pb-3.5 border-b border-black/[0.06] flex items-start justify-between gap-4 shrink-0">
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#6E6E73]">
                      <span className="font-semibold text-[#1D1D1F]">
                        <span className="text-[#00A82D]">i</span>Please
                      </span>
                      <span>·</span>
                      <span>{pickerSearch.trim() ? 'Busca' : getFamilyTabLabel(family)}</span>
                    </div>
                    <h2 className="mt-1 text-[20px] sm:text-[26px] font-semibold tracking-[-0.035em] text-[#1D1D1F] leading-tight">
                      Qual modelo você procura hoje?
                    </h2>
                  </div>

                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Fechar configurador"
                    className="w-10 h-10 rounded-full bg-[#F5F5F7] hover:bg-[#E8E8ED] text-[#1D1D1F] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4 stroke-[2.2]" />
                  </button>
                </div>

                {/* Abas de família + busca rápida */}
                <div className="px-5 sm:px-7 py-3 border-b border-black/[0.05] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 shrink-0 bg-[#FBFBFD]">
                  <div className="flex items-center gap-1 p-1 rounded-full bg-[#EFEFF3] overflow-x-auto no-scrollbar">
                    {FAMILY_TABS.map((tab) => {
                      const active = tab.key === family && !pickerSearch.trim();
                      return (
                        <button
                          key={`choose-${tab.key}`}
                          type="button"
                          onClick={() => {
                            setFamily(tab.key);
                            setPickerSearch('');
                          }}
                          className={`relative h-8 px-3.5 rounded-full text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'bg-white text-[#1D1D1F] shadow-[0_2px_8px_-2px_rgba(0,0,0,0.12)] font-semibold'
                              : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                          }`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative sm:w-[240px]">
                    <Search className="w-3.5 h-3.5 text-[#6E6E73] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      aria-label="Buscar modelo de aparelho Apple"
                      value={pickerSearch}
                      onChange={(e) => setPickerSearch(e.target.value)}
                      placeholder="Buscar modelo (ex: iPhone 15)"
                      className="w-full h-9 pl-9 pr-3.5 rounded-full bg-white border border-black/[0.09] text-[16px] sm:text-[12.5px] text-[#1D1D1F] placeholder:text-[#6E6E73] focus:outline-none focus:border-[#1D1D1F]/35"
                    />
                  </div>
                </div>

                {/* Grade visual de modelos */}
                <div className="flex-1 overflow-y-auto overscroll-contain px-5 sm:px-7 py-4 sm:py-5">
                  {familyModels.length === 0 ? (
                    <div className="py-12 px-4 text-center flex flex-col items-center justify-center gap-3">
                      <p className="text-[14px] font-medium text-[#1D1D1F]">
                        Nenhum modelo encontrado para &ldquo;{pickerSearch.trim()}&rdquo;.
                      </p>
                      <p className="text-[12.5px] text-[#6E6E73] max-w-xs">
                        Limpe a busca ou chame direto no WhatsApp que a gente verifica o estoque na hora.
                      </p>
                      <button
                        type="button"
                        onClick={() => setPickerSearch('')}
                        className="mt-1 h-10 px-5 rounded-full bg-[#1D1D1F] text-white text-[12.5px] font-medium hover:bg-[#0071E3] transition-colors cursor-pointer"
                      >
                        Limpar busca
                      </button>
                    </div>
                  ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 sm:gap-3.5">
                    {familyModels.map((opt) => (
                      <button
                        key={`tile-${opt.label}`}
                        type="button"
                        onClick={() => handleModelSelect(opt)}
                        className="group rounded-2xl bg-[#F5F5F7]/85 hover:bg-[#ECECF1] border border-black/[0.05] hover:border-black/15 p-3 sm:p-4 flex flex-col items-center text-center transition-all duration-200 cursor-pointer"
                      >
                        <div className="h-[82px] sm:h-[98px] w-full flex items-center justify-center mb-2.5">
                          <img
                            src={opt.colors[0].image}
                            alt={opt.label}
                            loading="lazy"
                            decoding="async"
                            className="max-h-full max-w-[85%] object-contain drop-shadow-[0_12px_18px_rgba(15,23,42,0.14)] transition-transform duration-300 group-hover:scale-[1.06]"
                          />
                        </div>

                        <div className="flex items-center justify-center gap-1 mb-1.5">
                          {opt.colors.slice(0, 4).map((c) => (
                            <span
                              key={c.name}
                              className="w-2 h-2 rounded-full border border-black/15"
                              style={{ backgroundColor: c.hex }}
                            />
                          ))}
                        </div>

                        <span className="text-[12.5px] sm:text-[13px] font-semibold tracking-[-0.015em] text-[#1D1D1F] leading-snug">
                          {opt.label}
                        </span>
                        <span className="mt-0.5 text-[10.5px] text-[#6E6E73]">
                          {opt.tier}
                        </span>
                      </button>
                    ))}
                  </div>
                  )}
                </div>

                {/* Rodapé de ajuda para quem ainda está em dúvida */}
                <div className="px-5 sm:px-7 py-3.5 pb-[max(16px,env(safe-area-inset-bottom))] border-t border-black/[0.06] bg-[#FBFBFD] flex flex-col sm:flex-row items-center justify-between gap-2.5 shrink-0">
                  <span className="text-[12px] text-[#6E6E73] text-center sm:text-left">
                    Ainda em dúvida qual combina com o seu uso?
                  </span>
                  <a
                    href={buildWhatsAppUrl('Olá iPlease! Estou em dúvida sobre qual modelo Apple escolher. Pode me ajudar?')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="h-9 px-4 rounded-full bg-[#1D1D1F] hover:bg-black text-white text-[12px] font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
                  >
                    <span>Pedir recomendação no WhatsApp</span>
                    <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.2]" />
                  </a>
                </div>
              </div>
            ) : (
            <>
            {/* ==================== MOBILE COMPACT HEADER (< md: apenas) ==================== */}
            <div className="md:hidden shrink-0 bg-white border-b border-black/[0.06]">
              <div className="flex justify-center pt-2 pb-1">
                <span aria-hidden="true" className="w-9 h-1 rounded-full bg-black/15" />
              </div>
              <div className="px-5 pb-4 pt-1.5 flex items-center gap-3.5">
                <div className="w-14 h-14 shrink-0 rounded-2xl bg-[#F5F5F7] p-1.5 flex items-center justify-center">
                  <img
                    src={activeColor.image}
                    alt={`${currentModel.label} ${activeColor.name}`}
                    decoding="async"
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[17px] font-semibold tracking-[-0.025em] text-[#1D1D1F] truncate leading-tight">
                      {currentModel.label}
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setPickerOpen(false);
                        setStep('choose');
                      }}
                      className="text-[12.5px] font-medium text-[#0071E3] hover:underline shrink-0 cursor-pointer"
                    >
                      Trocar
                    </button>
                  </div>
                  <p className="text-[12px] text-[#6E6E73] truncate mt-0.5">
                    {activeColor.name}
                  </p>
                  {currentModel.colors.length > 0 && (
                    <div className="mt-2 flex items-center gap-2.5 pl-0.5">
                      {currentModel.colors.map((c, idx) => {
                        const picked = idx === colorIdx;
                        return (
                          <button
                            key={`mob-${c.name}`}
                            type="button"
                            onClick={() => setColorIdx(idx)}
                            aria-label={`Acabamento ${c.name}`}
                            className={`relative before:content-[''] before:absolute before:-inset-1.5 w-[18px] h-[18px] rounded-full transition-all cursor-pointer ${
                              picked
                                ? 'ring-[2px] ring-offset-[2px] ring-offset-white ring-[#1D1D1F]'
                                : 'ring-1 ring-black/15 opacity-90'
                            }`}
                            style={{ backgroundColor: c.hex }}
                          />
                        );
                      })}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fechar configurador"
                  className="w-8 h-8 shrink-0 rounded-full bg-[#F5F5F7] hover:bg-[#E8E8ED] text-[#1D1D1F] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4 stroke-[2.2]" />
                </button>
              </div>
            </div>

            {/* ==================== COLUNA ESQUERDA: PALCO VIVO DE ESTÚDIO (DESKTOP) ==================== */}
            <div
              className="hidden md:flex relative md:col-span-5 shrink-0 flex-col justify-between px-5 pt-4 pb-3.5 md:p-8 overflow-hidden border-b md:border-b-0 md:border-r border-black/[0.06]"
              style={{
                background: 'linear-gradient(180deg, #F7F8FA 0%, #EFF1F6 58%, #E6E9F0 100%)',
              }}
            >
              {/* Key-light superior de estúdio */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(ellipse 90% 55% at 50% 0%, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0) 70%)',
                }}
              />

              {/* Aura cromática viva sincronizada com o acabamento escolhido */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 transition-all duration-700 ease-out"
                style={{
                  background: `radial-gradient(circle at 50% 48%, ${activeColor.hex}2B 0%, ${activeColor.hex}0D 42%, transparent 72%)`,
                }}
              />

              {/* Topo do palco: assinatura minimalista + fechar no mobile */}
              <div className="relative z-20 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[12px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
                    <span className="text-[#00A82D]">i</span>Please
                  </span>
                  <span className="text-[11px] text-[#6E6E73]">·</span>
                  <span className="text-[11px] font-medium text-[#6E6E73]">
                    <span className="text-[#1D1D1F] font-semibold">
                      {getModelCategoryLabel(currentModel)}
                    </span>{' '}
                    | {currentModel.tier}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fechar configurador"
                  className="md:hidden w-8 h-8 rounded-full bg-white/85 hover:bg-white border border-black/[0.08] text-[#1D1D1F] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4 stroke-[2.2]" />
                </button>
              </div>

              {/* Palco central com Apple Color Morph */}
              <div className="relative z-10 my-2 md:my-0 h-[124px] sm:h-[168px] md:h-[310px] w-full flex items-center justify-center px-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-1 md:bottom-4 left-1/2 -translate-x-1/2 w-[56%] h-4 rounded-full blur-[10px]"
                  style={{
                    background: 'radial-gradient(ellipse at center, rgba(17,17,20,0.20) 0%, transparent 74%)',
                  }}
                />
                <AppleColorMorphImage
                  src={activeColor.image}
                  alt={`${currentModel.label} ${activeColor.name}`}
                  accentHex={activeColor.hex}
                  preloadUrls={currentModel.colors.map((c) => c.image)}
                  imgClassName="drop-shadow-[0_22px_34px_rgba(15,23,42,0.18)]"
                />
              </div>

              {/* Swatches Apple físicos + Nome do acabamento animado */}
              <div className="relative z-20 flex flex-col items-center text-center">
                {currentModel.colors.length > 0 && (
                  <div className="flex items-center justify-center gap-2.5">
                    {currentModel.colors.map((c, idx) => {
                      const picked = idx === colorIdx;
                      return (
                        <button
                          key={c.name}
                          type="button"
                          onClick={() => setColorIdx(idx)}
                          title={c.name}
                          aria-label={`Acabamento ${c.name}`}
                          className={`relative before:content-[''] before:absolute before:-inset-1.5 w-[22px] h-[22px] rounded-full transition-all duration-200 cursor-pointer ${
                            picked
                              ? 'scale-110 ring-[2px] ring-offset-[2.5px] ring-offset-[#EAEDF3] ring-[#1D1D1F]'
                              : 'ring-1 ring-black/15 hover:scale-105 opacity-90 hover:opacity-100'
                          }`}
                          style={{
                            backgroundColor: c.hex,
                            boxShadow:
                              'inset 0 1.5px 3px rgba(0,0,0,0.24), inset 0 -1px 1.5px rgba(255,255,255,0.36)',
                          }}
                        />
                      );
                    })}
                  </div>
                )}

                <div className="mt-2.5 h-5 overflow-hidden flex items-center justify-center">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={`${currentModel.label}-${activeColor.name}`}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                      className="text-[12.5px] font-medium text-[#1D1D1F]"
                    >
                      {activeColor.name}
                    </motion.span>
                  </AnimatePresence>
                </div>

                <p className="mt-1 text-[11.5px] text-[#6E6E73] max-w-[290px] leading-snug">
                  {currentModel.subtitle}
                </p>
              </div>
            </div>

            {/* ==================== COLUNA DIREITA: CONFIGURADOR EDITORIAL ==================== */}
            <div className="md:col-span-7 flex-1 min-h-0 flex flex-col bg-white">
              {/* Topo: abas de família estilo segmented Apple + fechar desktop */}
              <div className="hidden md:flex px-4 sm:px-6 md:px-8 pt-3 md:pt-6 pb-2.5 md:pb-3.5 border-b border-black/[0.06] items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-1 p-1 rounded-full bg-[#F5F5F7] overflow-x-auto no-scrollbar">
                  {FAMILY_TABS.map((tab) => {
                    const active = tab.key === family;
                    return (
                      <button
                        key={tab.key}
                        type="button"
                        onClick={() => handleFamilySwitch(tab.key)}
                        className={`relative h-8 px-3.5 rounded-full text-[12px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          active ? 'text-[#1D1D1F]' : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                        }`}
                      >
                        {active && (
                          <motion.span
                            layoutId="atelier-family-pill"
                            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                            className="absolute inset-0 rounded-full bg-white shadow-[0_2px_8px_-2px_rgba(0,0,0,0.12)]"
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Fechar configurador"
                  className="hidden md:flex w-9 h-9 rounded-full bg-[#F5F5F7] hover:bg-[#E8E8ED] text-[#1D1D1F] items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4 stroke-[2.2]" />
                </button>
              </div>

              {/* Corpo editorial com respiro real */}
              <div className="flex-1 overflow-y-auto overscroll-contain px-5 sm:px-6 md:px-8 py-4 sm:py-5 md:py-6 space-y-5 sm:space-y-6">
                {/* MODELO — Headline editorial + trocador inline elegante (Desktop; no Mobile fica no cabeçalho) */}
                <div ref={pickerRef} className="hidden md:block relative">
                  <div className="flex items-end justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-[11px] font-medium text-[#6E6E73] block">
                        Modelo selecionado
                      </span>
                      <h3 className="text-[19px] sm:text-[26px] font-semibold tracking-[-0.035em] text-[#1D1D1F] leading-tight truncate mt-0.5">
                        {currentModel.label}
                      </h3>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          setPickerOpen(false);
                          setStep('choose');
                        }}
                        className="h-8 sm:h-9 px-3 rounded-full bg-[#F5F5F7] hover:bg-[#EBEBF0] text-[#1D1D1F] sm:text-[#515154] hover:text-[#1D1D1F] text-[12px] font-medium inline-flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span className="sm:hidden">Trocar</span>
                        <span className="hidden sm:inline">Todos</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPickerOpen((prev) => !prev)}
                        aria-expanded={pickerOpen}
                        className="hidden sm:inline-flex h-9 px-3.5 rounded-full bg-[#F5F5F7] hover:bg-[#EBEBF0] text-[#1D1D1F] text-[12px] font-medium items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <span>{pickerOpen ? 'Fechar' : 'Trocar'}</span>
                        <ChevronDown
                          className={`w-3.5 h-3.5 text-[#515154] transition-transform duration-200 ${
                            pickerOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Painel de escolha de modelo limpo (estilo Apple Store) */}
                  <AnimatePresence>
                    {pickerOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -6, scale: 0.985 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.985 }}
                        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
                        className="mt-3 rounded-2xl bg-[#FBFBFD] border border-black/[0.09] shadow-[0_18px_44px_-16px_rgba(15,23,42,0.2)] overflow-hidden"
                      >
                        <div className="px-3 py-2 border-b border-black/[0.06] flex items-center gap-2 bg-white">
                          <Search className="w-3.5 h-3.5 text-[#6E6E73] shrink-0" />
                          <input
                            type="text"
                            aria-label="Buscar aparelho Apple na lista"
                            value={pickerSearch}
                            onChange={(e) => setPickerSearch(e.target.value)}
                            placeholder={`Buscar em +${QUOTE_MODELS.length} aparelhos Apple...`}
                            className="w-full h-8 text-[16px] sm:text-[13px] bg-transparent text-[#1D1D1F] placeholder:text-[#6E6E73] focus:outline-none"
                          />
                        </div>
                        <div className="max-h-[195px] overflow-y-auto overscroll-contain p-1.5 space-y-0.5">
                          {familyModels.length === 0 ? (
                            <div className="py-5 px-3 text-center">
                              <p className="text-[12px] text-[#6E6E73]">
                                Nenhum modelo para &ldquo;{pickerSearch.trim()}&rdquo;.
                              </p>
                              <button
                                type="button"
                                onClick={() => setPickerSearch('')}
                                className="mt-2 h-8 px-3.5 rounded-full bg-[#EFEFF3] text-[11.5px] font-medium text-[#1D1D1F] hover:bg-[#E2E2E8] transition-colors cursor-pointer"
                              >
                                Limpar busca
                              </button>
                            </div>
                          ) : familyModels.map((opt) => {
                            const isSel = opt.label === currentModel.label;
                            return (
                              <button
                                key={opt.label}
                                type="button"
                                onClick={() => handleModelSelect(opt)}
                                className={`w-full px-3 py-2 rounded-xl text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                                  isSel
                                    ? 'bg-[#1D1D1F] text-white'
                                    : 'text-[#1D1D1F] hover:bg-black/[0.04]'
                                }`}
                              >
                                <div className="min-w-0">
                                  <div className="text-[12.5px] font-medium truncate">{opt.label}</div>
                                  <div
                                    className={`text-[10.5px] truncate ${
                                      isSel ? 'text-white/65' : 'text-[#6E6E73]'
                                    }`}
                                  >
                                    {opt.tier}
                                  </div>
                                </div>
                                <div className="flex items-center gap-1 shrink-0">
                                  {opt.colors.slice(0, 4).map((c) => (
                                    <span
                                      key={c.name}
                                      className="w-2.5 h-2.5 rounded-full border border-black/15"
                                      style={{ backgroundColor: c.hex }}
                                    />
                                  ))}
                                  {isSel && <Check className="w-3.5 h-3.5 ml-1 text-white" />}
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* ARMAZENAMENTO — Controle segmentado iOS/Apple */}
                <div>
                  <span className="block text-[12.5px] font-semibold tracking-[-0.01em] text-[#1D1D1F] mb-2">
                    Armazenamento
                  </span>
                  <div
                    className="p-1 rounded-[12px] bg-[#F2F2F7] grid gap-1"
                    style={{
                      gridTemplateColumns: `repeat(${Math.min(currentModel.storages.length, 3)}, minmax(0, 1fr))`,
                    }}
                  >
                    {currentModel.storages.map((cap) => {
                      const active = cap === storage;
                      return (
                        <button
                          key={cap}
                          type="button"
                          onClick={() => setStorage(cap)}
                          className={`h-9 rounded-[9px] text-[13px] font-medium tracking-[-0.01em] transition-all cursor-pointer ${
                            active
                              ? 'bg-white text-[#1D1D1F] shadow-[0_1px_4px_rgba(0,0,0,0.08)]'
                              : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                          }`}
                        >
                          {cap}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* MODALIDADE — Controle segmentado iOS/Apple */}
                <div>
                  <div className="flex items-baseline justify-between mb-2 gap-2">
                    <span className="text-[12.5px] font-semibold tracking-[-0.01em] text-[#1D1D1F]">
                      Condição
                    </span>
                    <span className="text-[11px] text-[#86868B] truncate">{selectedCondition.desc}</span>
                  </div>
                  <div className={`p-1 rounded-[12px] bg-[#F2F2F7] grid gap-1 ${availableConditions.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
                    {availableConditions.map((item) => {
                      const active = item.id === conditionId;
                      const shortLabel =
                        item.id === 'lacrado'
                          ? 'Lacrado'
                          : item.id === 'seminovo'
                          ? 'Seminovo'
                          : 'Com Troca';
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setConditionId(item.id)}
                          className={`h-9 px-2 rounded-[9px] text-[12.5px] font-medium tracking-[-0.01em] transition-all cursor-pointer ${
                            active
                              ? 'bg-white text-[#1D1D1F] shadow-[0_1px_4px_rgba(0,0,0,0.08)]'
                              : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                          }`}
                        >
                          {shortLabel}
                        </button>
                      );
                    })}
                  </div>

                  <AnimatePresence>
                    {conditionId === 'troca' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="pt-2.5">
                          <input
                            type="text"
                            aria-label="Modelo e estado do seu aparelho para troca"
                            value={tradeInDevice}
                            onChange={(e) => setTradeInDevice(e.target.value)}
                            placeholder="Seu aparelho atual (ex: iPhone 15 Pro)"
                            className="w-full h-11 px-3.5 rounded-[12px] bg-[#F5F5F7] border border-transparent text-[16px] sm:text-[13px] text-[#1D1D1F] placeholder:text-[#86868B] focus:outline-none focus:bg-white focus:border-[#0071E3]/45 transition-colors"
                          />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* ATENDIMENTO — Controle segmentado iOS/Apple */}
                <div>
                  <div className="flex items-baseline justify-between mb-2 gap-2">
                    <span className="text-[12.5px] font-semibold tracking-[-0.01em] text-[#1D1D1F]">
                      Recebimento
                    </span>
                    <span className="text-[11px] text-[#86868B] truncate">
                      {selectedLocation.desc}
                    </span>
                  </div>
                  <div className="p-1 rounded-[12px] bg-[#F2F2F7] grid grid-cols-3 gap-1">
                    {LOCATIONS.map((loc) => {
                      const active = loc.id === locationId;
                      const Icon = loc.icon;
                      const shortTitle =
                        loc.id === 'jundiai'
                          ? 'Jundiaí'
                          : loc.id === 'campolimpo'
                          ? 'Campo Limpo'
                          : 'Entrega';
                      return (
                        <button
                          key={loc.id}
                          type="button"
                          onClick={() => setLocationId(loc.id)}
                          className={`h-9 px-2 rounded-[9px] flex items-center justify-center gap-1 sm:gap-1.5 text-[11.5px] sm:text-[12px] font-medium tracking-[-0.01em] transition-all cursor-pointer ${
                            active
                              ? 'bg-white text-[#1D1D1F] shadow-[0_1px_4px_rgba(0,0,0,0.08)]'
                              : 'text-[#6E6E73] hover:text-[#1D1D1F]'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{shortTitle}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Rodapé Fixo */}
              <div className="px-5 sm:px-6 md:px-8 pt-3.5 pb-[max(20px,env(safe-area-inset-bottom))] border-t border-black/[0.06] bg-white shrink-0">
                <div className="hidden md:flex items-center justify-between text-[12px] mb-3 gap-3">
                  <span className="font-medium text-[#1D1D1F] truncate">
                    {currentModel.label} · {activeColor.name} · {storage}
                  </span>
                  <span className="shrink-0 text-[11px] text-[#6E6E73]">
                    {selectedLocation.label}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleConfirm}
                  className="w-full h-12 rounded-[12px] bg-[#1D1D1F] hover:bg-[#000000] active:scale-[0.99] text-white font-semibold text-[14.5px] tracking-[-0.01em] flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <span>Cotar no WhatsApp</span>
                  <ArrowUpRight className="w-4 h-4 stroke-[2.2]" />
                </button>

                <div className="hidden md:flex mt-2.5 items-center justify-center gap-1.5 text-[11px] text-[#6E6E73]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#00A82D]" />
                  <span>Garantia Apple · Encomendamos qualquer modelo sob consulta.</span>
                </div>
              </div>
            </div>
            </>
            )}
          </motion.section>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
