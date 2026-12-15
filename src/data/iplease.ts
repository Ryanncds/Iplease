export {
  WHATSAPP_NUMBER,
  WHATSAPP_DUDA_URL,
  WHATSAPP_VIP_GROUP_URL,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  buildWhatsAppUrl,
} from './brand';

// Banco local auditado em public/catalog/ (900x900 WebP com transparência alfa real — ZERO fundo branco/cinza!)
// + renders oficiais transparentes da Apple CDN para modelos com transparência nativa
const APPLE_IMG = {
  // iPhone 18 Pro (4 cores individuais locais 900x900 transparentes — ângulo idêntico frente+verso!)
  iphone18ProBordo: '/catalog/iphone-18-pro-bordo.webp',
  iphone18ProGlacial: '/catalog/iphone-18-pro-glacial.webp',
  iphone18ProPrateado: '/catalog/iphone-18-pro-prateado.webp',
  iphone18ProPreto: '/catalog/iphone-18-pro-preto.webp',

  // iPhone Duo (2 cores oficiais Apple locais 900x900 transparentes — ângulo idêntico!)
  iphoneDuoBrancoEstrela: '/catalog/iphone-duo-branco-estrela.webp',
  iphoneDuoCeuNoturno: '/catalog/iphone-duo-ceu-noturno.webp',

  // iPhone 17 Pro (3 cores individuais locais 900x900 transparentes — ângulo idêntico frente+verso!)
  iphone17ProLaranja: '/catalog/iphone-17-pro-laranja.webp',
  iphone17ProAzul: '/catalog/iphone-17-pro-azul.webp',
  iphone17ProPrateado: '/catalog/iphone-17-pro-prateado.webp',

  // iPhone Air (ultrafino 5,64 mm — presente no Hero 3D e agora em destaque na vitrine!)
  iphone17AirAzul: '/catalog/iphone-17-air-azul.webp',
  iphone17AirPreto: '/catalog/iphone-17-air-preto.webp',
  iphone17AirBranco: '/catalog/iphone-17-air-branco.webp',
  iphone17AirDourado: '/catalog/iphone-17-air-dourado.webp',

  // iPhone 17 (3 cores) & iPhone 17e (3 cores oficiais Apple)
  iphone17AzulNevoa: '/catalog/iphone-17-azul-nevoa.webp',
  iphone17Lavanda: '/catalog/iphone-17-lavanda.webp',
  iphone17Salvia: '/catalog/iphone-17-salvia.webp',
  iphone17Branco: '/catalog/iphone-17-branco.webp',
  iphone17Preto: '/catalog/iphone-17-preto.webp',
  iphone17ePreto: '/catalog/iphone-17e-preto.webp',
  iphone17eBranco: '/catalog/iphone-17e-branco.webp',
  iphone17eRosa: '/catalog/iphone-17e-rosa.webp',

  // iPhone 16 Pro (4 cores), iPhone 16 (5 cores), iPhone 16 Plus (4 cores) & 16e (2 cores)
  iphone16ProDeserto: '/catalog/iphone-16-pro-deserto.webp',
  iphone16ProNatural: '/catalog/iphone-16-pro-natural.webp',
  iphone16ProBranco: '/catalog/iphone-16-pro-branco.webp',
  iphone16ProPreto: '/catalog/iphone-16-pro-preto.webp',
  iphone16Ultramarino: '/catalog/iphone-16-ultramarino.webp',
  iphone16Preto: '/catalog/iphone-16-preto.webp',
  iphone16Branco: '/catalog/iphone-16-branco.webp',
  iphone16Rosa: '/catalog/iphone-16-rosa.webp',
  iphone16Verde: '/catalog/iphone-16-verde.webp',
  iphone16PlusUltramarino: '/catalog/iphone-16-plus-ultramarino.webp',
  iphone16PlusPreto: '/catalog/iphone-16-plus-preto.webp',
  iphone16PlusBranco: '/catalog/iphone-16-plus-branco.webp',
  iphone16PlusRosa: '/catalog/iphone-16-plus-rosa.webp',
  iphone16ePreto: '/catalog/iphone-16e-preto.webp',
  iphone16eBranco: '/catalog/iphone-16e-branco.webp',

  // iPhone 15 Pro (2 cores), iPhone 15 (2 cores) & iPhone 15 Plus (3 cores oficiais Apple)
  iphone15ProNatural: '/catalog/iphone-15-pro-natural.webp',
  iphone15ProAzul: '/catalog/iphone-15-pro-azul.webp',
  iphone15ProBranco: '/catalog/iphone-15-pro-branco.webp?v=2',
  iphone15ProPreto: '/catalog/iphone-15-pro-preto.webp?v=2',
  iphone15Preto: '/catalog/iphone-15-preto.webp',
  iphone15Rosa: '/catalog/iphone-15-rosa.webp',
  iphone15Amarelo: '/catalog/iphone-15-amarelo.webp?v=2',
  iphone15Verde: '/catalog/iphone-15-verde.webp?v=2',
  iphone15PlusPreto: '/catalog/iphone-15-plus-preto.webp',
  iphone15PlusAzul: '/catalog/iphone-15-plus-azul.webp',
  iphone15PlusRosa: '/catalog/iphone-15-plus-rosa.webp',

  // iPhone 14 Pro (3 cores), iPhone 14 (4 cores) & iPhone 14 Plus (4 cores oficiais Apple)
  iphone14ProRoxo: '/catalog/iphone-14-pro-roxo.webp',
  iphone14ProDourado: '/catalog/iphone-14-pro-dourado.webp',
  iphone14ProPrateado: '/catalog/iphone-14-pro-prateado.webp?v=2',
  iphone14ProPreto: '/catalog/iphone-14-pro-preto.webp',
  iphone14MeiaNoite: '/catalog/iphone-14-meianoite.webp',
  iphone14Estelar: '/catalog/iphone-14-estelar.webp',
  iphone14Azul: '/catalog/iphone-14-azul.webp',
  iphone14Roxo: '/catalog/iphone-14-roxo.webp',
  iphone14PlusMeiaNoite: '/catalog/iphone-14-plus-meianoite.webp',
  iphone14PlusAzul: '/catalog/iphone-14-plus-azul.webp',
  iphone14PlusRoxo: '/catalog/iphone-14-plus-roxo.webp',
  iphone14PlusEstelar: '/catalog/iphone-14-plus-estelar.webp',

  // iPhone 13 (3 cores), 13 mini (4 cores oficiais Apple) & 13 Pro (Azul-Sierra)
  iphone13MeiaNoite: '/catalog/iphone-13-meianoite.webp',
  iphone13Estelar: '/catalog/iphone-13-estelar.webp',
  iphone13Rosa: '/catalog/iphone-13-rosa.webp',
  iphone13MiniMeiaNoite: '/catalog/iphone-13-mini-meianoite.webp',
  iphone13MiniEstelar: '/catalog/iphone-13-mini-estelar.webp',
  iphone13MiniAzul: '/catalog/iphone-13-mini-azul.webp',
  iphone13MiniRosa: '/catalog/iphone-13-mini-rosa.webp',
  iphone13ProAzul: '/catalog/iphone-13-pro-azul.webp',
  iphone13ProGrafite: '/catalog/iphone-13-pro-grafite.webp',
  iphone13ProPrateado: '/catalog/iphone-13-pro-prateado.webp',
  iphone13ProDourado: '/catalog/iphone-13-pro-dourado.webp',
  iphone13ProVerde: '/catalog/iphone-13-pro-verde.webp',

  // iPhone 12 Pro (2 cores), iPhone 12 (4 cores) & iPhone 12 mini (3 cores oficiais Apple)
  iphone12ProAzulPacifico: '/catalog/iphone-12-pro-azul.webp',
  iphone12ProGrafite: '/catalog/iphone-12-pro-grafite.webp',
  iphone12ProPrateado: '/catalog/iphone-12-pro-prateado.webp',
  iphone12ProDourado: '/catalog/iphone-12-pro-dourado.webp',
  iphone12Preto: '/catalog/iphone-12-preto.webp',
  iphone12Branco: '/catalog/iphone-12-branco.webp',
  iphone12Azul: '/catalog/iphone-12-azul.webp',
  iphone12Roxo: '/catalog/iphone-12-roxo.webp',
  iphone12MiniPreto: '/catalog/iphone-12-mini-preto.webp',
  iphone12MiniBranco: '/catalog/iphone-12-mini-branco.webp',
  iphone12MiniAzul: '/catalog/iphone-12-mini-azul.webp',

  // iPhone 11 Pro (2 cores) & iPhone 11 (3 cores oficiais Apple)
  iphone11ProCinzaEspacial: '/catalog/iphone-11-pro-cinza.webp?v=2',
  iphone11ProDourado: '/catalog/iphone-11-pro-dourado.webp',
  iphone11ProPrateado: '/catalog/iphone-11-pro-prateado.webp?v=2',
  iphone11ProVerde: '/catalog/iphone-11-pro-verde.webp?v=2',
  iphone11Preto: '/catalog/iphone-11-preto.webp',
  iphone11Branco: '/catalog/iphone-11-branco.webp',
  iphone11Roxo: '/catalog/iphone-11-roxo.webp',

  // Ecossistema Apple (100% local 900x900 transparente — ZERO hotlink 503, cores MacBook corrigidas!)
  macbookProPreto: '/catalog/macbook-pro-preto.webp',
  macbookProPrateado: '/catalog/macbook-pro-prateado.webp',
  macbookAirPrateado: '/catalog/macbook-air-prateado.webp',
  macbookAirAzul: '/catalog/macbook-air-azul.webp?v=2',
  macbookAirEstelar: '/catalog/macbook-air-estelar.webp?v=2',
  macbookAirMeiaNoite: '/catalog/macbook-air-meianoite.webp?v=2',
  ipadProPreto: '/catalog/ipad-pro-preto.webp',
  ipadProPrateado: '/catalog/ipad-pro-prateado.webp',
  ipadAirAzul: '/catalog/ipad-air-azul.webp',
  ipadAirRoxo: '/catalog/ipad-air-roxo.webp',
  ipadAirEstelar: '/catalog/ipad-air-estelar.webp',
  ipadAirCinza: '/catalog/ipad-air-cinza.webp',
  ipadMiniCinza: '/catalog/ipad-mini-cinza.webp',
  ipadMiniEstelar: '/catalog/ipad-mini-estelar.webp',
  ipad11Prateado: '/catalog/ipad-11-prateado.webp',
  ipad11Azul: '/catalog/ipad-11-azul.webp',
  ipad11Rosa: '/catalog/ipad-11-rosa.webp',
  ipad11Amarelo: '/catalog/ipad-11-amarelo.webp',
  watchS12Titanio: '/catalog/watch-s12-titanio.webp?v=2',
  watchS12Preto: '/catalog/watch-s12-preto.webp',
  watchS12Prateado: '/catalog/watch-s12-prateado.webp?v=2',
  watchUltraNatural: '/catalog/watch-ultra-natural.webp?v=2',
  watchUltraDeserto: '/catalog/watch-ultra-deserto.webp?v=2',
  airpodsPro3: '/catalog/airpods-pro-3.webp',
  airpods4: '/catalog/airpods-4.webp',
  airpodsMax2Laranja: '/catalog/airpods-max-laranja.webp',
  airpodsMax2MeiaNoite: '/catalog/airpods-max-meianoite.webp',
  airpodsMax2Azul: '/catalog/airpods-max-azul.webp',
  applePencilPro: '/catalog/apple-pencil-pro.webp',
  airtag: '/catalog/airtag.webp',
  magsafeCharger: '/catalog/magsafe-charger.webp',
} as const;

export interface HeroVariant {
  id: string;
  indexLabel: string;
  code: string;
  name: string;
  subtitle: string;
  finish: string;
  badge: string;
  image: string;
  polarity: 'dark' | 'light';
  bgColor: string;
  spotlightColor: string;
  wordmarkColor: string;
  specs: string[];
  waMessage: string;
}

export const HERO_VARIANTS: HeroVariant[] = [
  {
    id: 'iphone-18-pro',
    indexLabel: '01',
    code: '18 PRO',
    name: 'iPhone 18 Pro',
    subtitle: 'Câmera Fusion Pro · Alumínio Unibody',
    finish: 'Bordô',
    badge: 'PRONTA ENTREGA',
    image: APPLE_IMG.iphone18ProBordo,
    polarity: 'dark',
    bgColor: '#050507',
    spotlightColor: 'rgba(255, 255, 255, 0.16)',
    wordmarkColor: 'rgba(255, 255, 255, 0.92)',
    specs: ['256 GB · 512 GB · 1 TB · 2 TB', 'Lacrado ou Upgrade c/ Usado', 'Garantia Total iPlease'],
    waMessage: 'Olá iPlease! Quero consultar disponibilidade e valor do iPhone 18 Pro hoje.',
  },
  {
    id: 'iphone-17',
    indexLabel: '02',
    code: '17',
    name: 'iPhone 17',
    subtitle: 'Tela 120 Hz · Chip A19 · Dynamic Island',
    finish: 'Azul-névoa',
    badge: 'MAIS PROCURADO',
    image: APPLE_IMG.iphone17AzulNevoa,
    polarity: 'light',
    bgColor: '#DFE3EA',
    spotlightColor: 'rgba(255, 255, 255, 0.78)',
    wordmarkColor: 'rgba(16, 18, 22, 0.90)',
    specs: ['256 GB · 512 GB', 'Aceitamos seu Usado na Troca', 'Envio Todo o Brasil'],
    waMessage: 'Olá iPlease! Quero consultar disponibilidade e valor do iPhone 17 hoje.',
  },
  {
    id: 'watch-s12',
    indexLabel: '03',
    code: 'WATCH S12',
    name: 'Apple Watch S12',
    subtitle: 'Caixa Titânio · GPS + Cellular',
    finish: 'Titânio Natural',
    badge: 'ECOSSISTEMA APPLE',
    image: APPLE_IMG.watchS12Titanio,
    polarity: 'dark',
    bgColor: '#11161F',
    spotlightColor: 'rgba(255, 255, 255, 0.18)',
    wordmarkColor: 'rgba(240, 243, 248, 0.90)',
    specs: ['42 mm · 46 mm', '100% Original Lacrado', 'Pareamento Assistido'],
    waMessage: 'Olá iPlease! Quero consultar modelos e valores do Apple Watch Series 12.',
  },
  {
    id: 'airpods-max-2',
    indexLabel: '04',
    code: 'AIRPODS',
    name: 'AirPods Pro 3',
    subtitle: 'Cancelamento Ativo · Áudio Espacial',
    finish: 'Branco',
    badge: 'CANCELAMENTO ATIVO',
    image: APPLE_IMG.airpodsPro3,
    polarity: 'dark',
    bgColor: '#111114',
    spotlightColor: 'rgba(255, 255, 255, 0.18)',
    wordmarkColor: 'rgba(247, 247, 249, 0.90)',
    specs: ['Cancelamento Ativo de Ruído', 'USB-C · Garantia Apple', 'Pronta Entrega'],
    waMessage: 'Olá iPlease! Quero consultar disponibilidade e valor dos AirPods.',
  },
];

export const APPLE_CATEGORIES = [
  { id: 'iphone', label: 'iPhone', image: APPLE_IMG.iphone18ProBordo },
  { id: 'mac', label: 'Mac', image: APPLE_IMG.macbookProPreto },
  { id: 'ipad', label: 'iPad', image: APPLE_IMG.ipadProPreto },
  { id: 'watch', label: 'Apple Watch', image: APPLE_IMG.watchS12Titanio },
  { id: 'airpods', label: 'AirPods', image: APPLE_IMG.airpodsPro3 },
];

export type CatalogCondition = 'seminovo' | 'lacrado' | 'ecossistema';

export interface ProductColorOption {
  name: string;
  hex: string;
  /** Imagem oficial individual transparente (alfa real, zero caixa branca/cinza) */
  image: string;
  /** Mantido por compatibilidade — sempre false pois todas as imagens têm transparência real */
  blendMultiply?: boolean;
  /** Luz de estúdio discreta atrás do aparelho — sem CSS filter artificial */
  aura: string;
}

export interface CatalogVariant {
  label: string;
  title: string;
  specLine: string;
  description: string;
  image: string;
  blendMultiply?: boolean;
  options: string[];
  colors: ProductColorOption[];
}

export interface CatalogProduct {
  id: string;
  category: string;
  condition: CatalogCondition;
  conditionLabel: string;
  supportsSeminovo?: boolean;
  familyTitle: string;
  variants: CatalogVariant[];
  keywords?: string;
}

const IPHONE_18_PRO_COLORS: ProductColorOption[] = [
  {
    name: 'Bordô',
    hex: '#5D2632',
    image: APPLE_IMG.iphone18ProBordo,
    blendMultiply: false,
    aura: 'rgba(93, 38, 50, 0.20)',
  },
  {
    name: 'Glacial',
    hex: '#A9C0D8',
    image: APPLE_IMG.iphone18ProGlacial,
    blendMultiply: false,
    aura: 'rgba(169, 192, 216, 0.26)',
  },
  {
    name: 'Prateado',
    hex: '#E1E3E6',
    image: APPLE_IMG.iphone18ProPrateado,
    blendMultiply: false,
    aura: 'rgba(210, 214, 222, 0.24)',
  },
  {
    name: 'Preto',
    hex: '#1D1E22',
    image: APPLE_IMG.iphone18ProPreto,
    blendMultiply: false,
    aura: 'rgba(40, 42, 48, 0.16)',
  },
];

const IPHONE_17_PRO_COLORS: ProductColorOption[] = [
  {
    name: 'Laranja Cósmico',
    hex: '#D86A2B',
    image: APPLE_IMG.iphone17ProLaranja,
    blendMultiply: false,
    aura: 'rgba(216, 106, 43, 0.20)',
  },
  {
    name: 'Azul-intenso',
    hex: '#28364A',
    image: APPLE_IMG.iphone17ProAzul,
    blendMultiply: false,
    aura: 'rgba(40, 54, 74, 0.20)',
  },
  {
    name: 'Prateado',
    hex: '#E3E5E8',
    image: APPLE_IMG.iphone17ProPrateado,
    blendMultiply: false,
    aura: 'rgba(214, 218, 226, 0.24)',
  },
];

const IPHONE_16_PRO_COLORS: ProductColorOption[] = [
  {
    name: 'Titânio Deserto',
    hex: '#C6B09A',
    image: APPLE_IMG.iphone16ProDeserto,
    blendMultiply: false,
    aura: 'rgba(198, 176, 154, 0.22)',
  },
  {
    name: 'Titânio Natural',
    hex: '#ABA79F',
    image: APPLE_IMG.iphone16ProNatural,
    blendMultiply: false,
    aura: 'rgba(171, 167, 159, 0.22)',
  },
  {
    name: 'Titânio Branco',
    hex: '#ECECE8',
    image: APPLE_IMG.iphone16ProBranco,
    blendMultiply: false,
    aura: 'rgba(222, 224, 228, 0.24)',
  },
  {
    name: 'Titânio Preto',
    hex: '#26272B',
    image: APPLE_IMG.iphone16ProPreto,
    blendMultiply: false,
    aura: 'rgba(38, 39, 43, 0.16)',
  },
];

const IPHONE_15_PRO_COLORS: ProductColorOption[] = [
  {
    name: 'Titânio Natural',
    hex: '#ACA8A0',
    image: APPLE_IMG.iphone15ProNatural,
    blendMultiply: false,
    aura: 'rgba(172, 168, 160, 0.22)',
  },
  {
    name: 'Titânio Azul',
    hex: '#394454',
    image: APPLE_IMG.iphone15ProAzul,
    blendMultiply: false,
    aura: 'rgba(57, 68, 84, 0.20)',
  },
  {
    name: 'Titânio Branco',
    hex: '#ECECE8',
    image: APPLE_IMG.iphone15ProBranco,
    blendMultiply: false,
    aura: 'rgba(224, 226, 230, 0.24)',
  },
  {
    name: 'Titânio Preto',
    hex: '#28292D',
    image: APPLE_IMG.iphone15ProPreto,
    blendMultiply: false,
    aura: 'rgba(40, 41, 45, 0.16)',
  },
];

const IPHONE_14_PRO_COLORS: ProductColorOption[] = [
  {
    name: 'Roxo-profundo',
    hex: '#594F63',
    image: APPLE_IMG.iphone14ProRoxo,
    blendMultiply: false,
    aura: 'rgba(89, 79, 99, 0.22)',
  },
  {
    name: 'Dourado',
    hex: '#DFCFAF',
    image: APPLE_IMG.iphone14ProDourado,
    blendMultiply: false,
    aura: 'rgba(223, 207, 175, 0.22)',
  },
  {
    name: 'Prateado',
    hex: '#E6E7E9',
    image: APPLE_IMG.iphone14ProPrateado,
    blendMultiply: false,
    aura: 'rgba(220, 222, 228, 0.24)',
  },
  {
    name: 'Preto-espacial',
    hex: '#2C2C2E',
    image: APPLE_IMG.iphone14ProPreto,
    blendMultiply: false,
    aura: 'rgba(44, 44, 46, 0.16)',
  },
];

const IPHONE_13_PRO_COLORS: ProductColorOption[] = [
  {
    name: 'Azul-Sierra',
    hex: '#9BB5CE',
    image: APPLE_IMG.iphone13ProAzul,
    blendMultiply: false,
    aura: 'rgba(155, 181, 206, 0.22)',
  },
  {
    name: 'Grafite',
    hex: '#4C4B49',
    image: APPLE_IMG.iphone13ProGrafite,
    blendMultiply: false,
    aura: 'rgba(76, 75, 73, 0.18)',
  },
  {
    name: 'Prateado',
    hex: '#E4E5E2',
    image: APPLE_IMG.iphone13ProPrateado,
    blendMultiply: false,
    aura: 'rgba(220, 222, 226, 0.24)',
  },
  {
    name: 'Dourado',
    hex: '#E6D6BC',
    image: APPLE_IMG.iphone13ProDourado,
    blendMultiply: false,
    aura: 'rgba(230, 214, 188, 0.22)',
  },
  {
    name: 'Verde-alpino',
    hex: '#576856',
    image: APPLE_IMG.iphone13ProVerde,
    blendMultiply: false,
    aura: 'rgba(87, 104, 86, 0.22)',
  },
];

const IPHONE_12_PRO_COLORS: ProductColorOption[] = [
  {
    name: 'Azul-Pacífico',
    hex: '#2F4D5D',
    image: APPLE_IMG.iphone12ProAzulPacifico,
    blendMultiply: false,
    aura: 'rgba(47, 77, 93, 0.20)',
  },
  {
    name: 'Grafite',
    hex: '#4E4D4A',
    image: APPLE_IMG.iphone12ProGrafite,
    blendMultiply: false,
    aura: 'rgba(78, 77, 74, 0.18)',
  },
  {
    name: 'Prateado',
    hex: '#E5E6E4',
    image: APPLE_IMG.iphone12ProPrateado,
    blendMultiply: false,
    aura: 'rgba(220, 222, 226, 0.24)',
  },
  {
    name: 'Dourado',
    hex: '#E7D4B5',
    image: APPLE_IMG.iphone12ProDourado,
    blendMultiply: false,
    aura: 'rgba(231, 212, 181, 0.22)',
  },
];

const IPHONE_11_PRO_COLORS: ProductColorOption[] = [
  {
    name: 'Cinza-espacial',
    hex: '#4A4B4D',
    image: APPLE_IMG.iphone11ProCinzaEspacial,
    blendMultiply: false,
    aura: 'rgba(74, 75, 77, 0.18)',
  },
  {
    name: 'Dourado',
    hex: '#E7D4BA',
    image: APPLE_IMG.iphone11ProDourado,
    blendMultiply: false,
    aura: 'rgba(231, 212, 186, 0.22)',
  },
  {
    name: 'Prateado',
    hex: '#E8E8E6',
    image: APPLE_IMG.iphone11ProPrateado,
    blendMultiply: false,
    aura: 'rgba(222, 224, 228, 0.24)',
  },
  {
    name: 'Verde meia-noite',
    hex: '#4E5851',
    image: APPLE_IMG.iphone11ProVerde,
    blendMultiply: false,
    aura: 'rgba(78, 88, 81, 0.22)',
  },
];

export const CATALOG_PRODUCTS: CatalogProduct[] = [
  // ─── LACRADOS (LINHA ATUAL APPLE · AGRUPADOS POR FAMÍLIA) ───
  {
    id: 'familia-iphone-18',
    category: 'iPhone',
    condition: 'lacrado',
    conditionLabel: 'Lacrado',
    supportsSeminovo: false,
    familyTitle: 'iPhone 18',
    keywords: 'iphone 18 a20 lacrado lancamento',
    variants: [
      {
        label: '18 Pro Max · 6,9"',
        title: 'iPhone 18 Pro Max',
        specLine: '6,9" 120 Hz · Chip A20 Pro · Até 40h bateria',
        description:
          'A maior tela Super Retina XDR de 6,9" da linha Pro com até 40 horas de reprodução de vídeo, chip A20 Pro e zoom óptico de 8x.',
        image: APPLE_IMG.iphone18ProBordo,
        blendMultiply: false,
        options: ['256 GB', '512 GB', '1 TB', '2 TB'],
        colors: IPHONE_18_PRO_COLORS,
      },
      {
        label: '18 Pro · 6,3"',
        title: 'iPhone 18 Pro',
        specLine: '6,3" 120 Hz · Chip A20 Pro · Tripla 48 MP',
        description:
          'Estrutura unibody de alumínio com Ceramic Shield 2, chip A20 Pro e sistema de câmera Fusion Pro com teleobjetiva de 8x de qualidade óptica.',
        image: APPLE_IMG.iphone18ProBordo,
        blendMultiply: false,
        options: ['256 GB', '512 GB', '1 TB', '2 TB'],
        colors: IPHONE_18_PRO_COLORS,
      },
    ],
  },
  {
    id: 'familia-iphone-duo',
    category: 'iPhone',
    condition: 'lacrado',
    conditionLabel: 'Lacrado',
    supportsSeminovo: false,
    familyTitle: 'iPhone Duo Fold',
    keywords: 'iphone duo fold dobravel titanio a20 pro pronta entrega lacrado lancamento',
    variants: [
      {
        label: 'Duo Fold · 7,6"',
        title: 'iPhone Duo Fold',
        specLine: '7,6" Dobrável + 5,4" · Titânio Grau 5 · A20 Pro',
        description:
          'O primeiro iPhone dobrável da Apple em titânio polido grau 5, tela interna expansível de 7,6" e externa de 5,4", chip A20 Pro e câmera Dual Fusion de 48 MP.',
        image: APPLE_IMG.iphoneDuoBrancoEstrela,
        blendMultiply: false,
        options: ['256 GB', '512 GB', '1 TB', '2 TB'],
        colors: [
          {
            name: 'Branco-estrela',
            hex: '#F2EFEA',
            image: APPLE_IMG.iphoneDuoBrancoEstrela,
            blendMultiply: false,
            aura: 'rgba(226, 222, 214, 0.28)',
          },
          {
            name: 'Céu noturno',
            hex: '#1D2636',
            image: APPLE_IMG.iphoneDuoCeuNoturno,
            blendMultiply: false,
            aura: 'rgba(29, 38, 54, 0.22)',
          },
        ],
      },
    ],
  },
  {
    id: 'familia-iphone-17-air',
    category: 'iPhone',
    condition: 'lacrado',
    conditionLabel: 'Lacrado',
    supportsSeminovo: false,
    familyTitle: 'iPhone Air',
    keywords: 'iphone air iphone 17 air ultrafino 5.64mm titanio pronta entrega lacrado',
    variants: [
      {
        label: 'Air · 6,5"',
        title: 'iPhone Air',
        specLine: '5,64 mm em Titânio · 6,5" 120 Hz · Fusion 48 MP',
        description:
          'O iPhone mais fino já criado pela Apple: apenas 5,64 mm e 165 g em estrutura de titânio, tela Super Retina XDR de 6,5" ProMotion 120 Hz e câmera Fusion de 48 MP.',
        image: APPLE_IMG.iphone17AirAzul,
        blendMultiply: false,
        options: ['256 GB', '512 GB', '1 TB'],
        colors: [
          {
            name: 'Azul-céu',
            hex: '#DCE6F0',
            image: APPLE_IMG.iphone17AirAzul,
            blendMultiply: false,
            aura: 'rgba(182, 204, 226, 0.28)',
          },
          {
            name: 'Branco-nuvem',
            hex: '#F3F3F1',
            image: APPLE_IMG.iphone17AirBranco,
            blendMultiply: false,
            aura: 'rgba(226, 228, 232, 0.26)',
          },
          {
            name: 'Dourado-claro',
            hex: '#EFE6D5',
            image: APPLE_IMG.iphone17AirDourado,
            blendMultiply: false,
            aura: 'rgba(239, 230, 213, 0.26)',
          },
          {
            name: 'Preto-espacial',
            hex: '#222428',
            image: APPLE_IMG.iphone17AirPreto,
            blendMultiply: false,
            aura: 'rgba(34, 36, 40, 0.18)',
          },
        ],
      },
    ],
  },
  {
    id: 'familia-iphone-17',
    category: 'iPhone',
    condition: 'lacrado',
    conditionLabel: 'Lacrado',
    supportsSeminovo: false,
    familyTitle: 'iPhone 17',
    keywords: 'iphone 17 a19 lacrado',
    variants: [
      {
        label: '17 Pro · 6,3"',
        title: 'iPhone 17 Pro',
        specLine: '6,3" 120 Hz · Chip A19 Pro · Tripla 48 MP',
        description:
          'Design unibody em alumínio com plateau de câmera tripla 48 MP, câmara de vapor interna e chip A19 Pro para performance extrema.',
        image: APPLE_IMG.iphone17ProLaranja,
        blendMultiply: false,
        options: ['256 GB', '512 GB', '1 TB'],
        colors: IPHONE_17_PRO_COLORS,
      },
      {
        label: '17 Pro Max · 6,9"',
        title: 'iPhone 17 Pro Max',
        specLine: '6,9" 120 Hz · Chip A19 Pro · Até 2 TB',
        description:
          'Tela de 6,9" com brilho de 3.000 nits ao ar livre, teleobjetiva 48 MP tetraprisma e autonomia de até 37 horas de vídeo.',
        image: APPLE_IMG.iphone17ProLaranja,
        blendMultiply: false,
        options: ['256 GB', '512 GB', '1 TB', '2 TB'],
        colors: IPHONE_17_PRO_COLORS,
      },
      {
        label: '17 · 6,3"',
        title: 'iPhone 17',
        specLine: '6,3" 120 Hz · Chip A19 · Dual Fusion 48 MP',
        description:
          'Tela ProMotion 120 Hz de 6,3", chip A19, Ceramic Shield 2 e câmera dupla Fusion de 48 MP com captura em altíssima definição.',
        image: APPLE_IMG.iphone17AzulNevoa,
        blendMultiply: false,
        options: ['256 GB', '512 GB'],
        colors: [
          {
            name: 'Azul-névoa',
            hex: '#9BB4C9',
            image: APPLE_IMG.iphone17AzulNevoa,
            blendMultiply: false,
            aura: 'rgba(155, 180, 201, 0.25)',
          },
          {
            name: 'Lavanda',
            hex: '#D4CBE0',
            image: APPLE_IMG.iphone17Lavanda,
            blendMultiply: false,
            aura: 'rgba(212, 203, 224, 0.24)',
          },
          {
            name: 'Sálvia',
            hex: '#B8C4B4',
            image: APPLE_IMG.iphone17Salvia,
            blendMultiply: false,
            aura: 'rgba(184, 196, 180, 0.24)',
          },
          {
            name: 'Branco',
            hex: '#F2F3F5',
            image: APPLE_IMG.iphone17Branco,
            blendMultiply: false,
            aura: 'rgba(220, 222, 228, 0.24)',
          },
          {
            name: 'Preto',
            hex: '#222326',
            image: APPLE_IMG.iphone17Preto,
            blendMultiply: false,
            aura: 'rgba(34, 35, 38, 0.16)',
          },
        ],
      },
      {
        label: '17e · 6,1"',
        title: 'iPhone 17e',
        specLine: '6,1" OLED · Chip A19 · Câmera Fusion 48 MP',
        description:
          'A porta de entrada da geração A19 com Apple Intelligence, Ceramic Shield 2, USB-C e câmera Fusion de 48 MP com teleobjetiva 2x.',
        image: APPLE_IMG.iphone17ePreto,
        blendMultiply: false,
        options: ['256 GB', '512 GB'],
        colors: [
          {
            name: 'Preto',
            hex: '#232427',
            image: APPLE_IMG.iphone17ePreto,
            blendMultiply: false,
            aura: 'rgba(35, 36, 39, 0.16)',
          },
          {
            name: 'Branco',
            hex: '#F2F3F5',
            image: APPLE_IMG.iphone17eBranco,
            blendMultiply: false,
            aura: 'rgba(220, 222, 228, 0.24)',
          },
          {
            name: 'Rosa',
            hex: '#F0D5DD',
            image: APPLE_IMG.iphone17eRosa,
            blendMultiply: false,
            aura: 'rgba(240, 213, 221, 0.24)',
          },
        ],
      },
    ],
  },
  {
    id: 'familia-iphone-16',
    category: 'iPhone',
    condition: 'lacrado',
    conditionLabel: 'Lacrado / Seminovo',
    supportsSeminovo: true,
    familyTitle: 'iPhone 16',
    keywords: 'iphone 16 a18 lacrado seminovo',
    variants: [
      {
        label: '16 Pro Max · 6,9"',
        title: 'iPhone 16 Pro Max',
        specLine: '6,9" Titânio · Chip A18 Pro · 256 GB – 1 TB',
        description:
          'A tela de 6,9" em titânio com bordas ultrafinas, chip A18 Pro, gravação 4K Dolby Vision a 120 fps e bateria para o dia inteiro com folga.',
        image: APPLE_IMG.iphone16ProDeserto,
        blendMultiply: false,
        options: ['256 GB', '512 GB', '1 TB'],
        colors: IPHONE_16_PRO_COLORS,
      },
      {
        label: '16 Pro · 6,3"',
        title: 'iPhone 16 Pro',
        specLine: '6,3" Titânio · Chip A18 Pro · 4K 120 fps',
        description:
          'Acabamento em Titânio Grau 5, Controle da Câmera dedicado, gravação 4K Dolby Vision a 120 fps e zoom óptico de 5x.',
        image: APPLE_IMG.iphone16ProDeserto,
        blendMultiply: false,
        options: ['128 GB', '256 GB', '512 GB', '1 TB'],
        colors: IPHONE_16_PRO_COLORS,
      },
      {
        label: '16 Plus · 6,7"',
        title: 'iPhone 16 Plus',
        specLine: '6,7" OLED · Chip A18 · Controle da Câmera',
        description:
          'Tela ampla de 6,7" Super Retina XDR, chip A18 com Apple Intelligence, Controle da Câmera, câmera dupla vertical Fusion 48 MP e bateria estendida.',
        image: APPLE_IMG.iphone16PlusUltramarino,
        blendMultiply: false,
        options: ['128 GB', '256 GB', '512 GB'],
        colors: [
          {
            name: 'Ultramarino',
            hex: '#6B7FF5',
            image: APPLE_IMG.iphone16PlusUltramarino,
            blendMultiply: false,
            aura: 'rgba(107, 127, 245, 0.24)',
          },
          {
            name: 'Preto',
            hex: '#242529',
            image: APPLE_IMG.iphone16PlusPreto,
            blendMultiply: false,
            aura: 'rgba(36, 37, 41, 0.16)',
          },
          {
            name: 'Branco',
            hex: '#F2F3F5',
            image: APPLE_IMG.iphone16PlusBranco,
            blendMultiply: false,
            aura: 'rgba(220, 222, 228, 0.24)',
          },
          {
            name: 'Rosa',
            hex: '#F2A9C8',
            image: APPLE_IMG.iphone16PlusRosa,
            blendMultiply: false,
            aura: 'rgba(242, 169, 200, 0.24)',
          },
          {
            name: 'Verde-acinzentado',
            hex: '#89B7B5',
            image: APPLE_IMG.iphone16Verde,
            blendMultiply: false,
            aura: 'rgba(137, 183, 181, 0.24)',
          },
        ],
      },
      {
        label: '16 · 6,1"',
        title: 'iPhone 16',
        specLine: '6,1" OLED · Chip A18 · Fusion 48 MP',
        description:
          'Design renovado com câmera dupla vertical de 48 MP para fotos espaciais, Botão de Ação, Controle da Câmera e chip A18 com Apple Intelligence.',
        image: APPLE_IMG.iphone16Ultramarino,
        blendMultiply: false,
        options: ['128 GB', '256 GB', '512 GB'],
        colors: [
          {
            name: 'Ultramarino',
            hex: '#6B7FF5',
            image: APPLE_IMG.iphone16Ultramarino,
            blendMultiply: false,
            aura: 'rgba(107, 127, 245, 0.24)',
          },
          {
            name: 'Preto',
            hex: '#242529',
            image: APPLE_IMG.iphone16Preto,
            blendMultiply: false,
            aura: 'rgba(36, 37, 41, 0.16)',
          },
          {
            name: 'Branco',
            hex: '#F2F3F5',
            image: APPLE_IMG.iphone16Branco,
            blendMultiply: false,
            aura: 'rgba(220, 222, 228, 0.24)',
          },
          {
            name: 'Rosa',
            hex: '#F2A9C8',
            image: APPLE_IMG.iphone16Rosa,
            blendMultiply: false,
            aura: 'rgba(242, 169, 200, 0.24)',
          },
          {
            name: 'Verde-acinzentado',
            hex: '#89B7B5',
            image: APPLE_IMG.iphone16Verde,
            blendMultiply: false,
            aura: 'rgba(137, 183, 181, 0.24)',
          },
        ],
      },
      {
        label: '16e · 6,1"',
        title: 'iPhone 16e',
        specLine: '6,1" OLED · Chip A18 · Câmera Fusion 48 MP',
        description:
          'Entrada na geração A18 com USB-C, Botão de Ação, bateria de até 26 horas e câmera Fusion de 48 MP com teleobjetiva 2x integrada.',
        image: APPLE_IMG.iphone16ePreto,
        blendMultiply: false,
        options: ['128 GB', '256 GB', '512 GB'],
        colors: [
          {
            name: 'Preto',
            hex: '#232427',
            image: APPLE_IMG.iphone16ePreto,
            blendMultiply: false,
            aura: 'rgba(35, 36, 39, 0.16)',
          },
          {
            name: 'Branco',
            hex: '#F1F2F4',
            image: APPLE_IMG.iphone16eBranco,
            blendMultiply: false,
            aura: 'rgba(220, 222, 228, 0.24)',
          },
        ],
      },
    ],
  },

  // ─── SEMINOVOS (REVISADOS · BATERIA CHECADA · LINHA COMPLETA DO 15 AO 11) ───
  {
    id: 'familia-iphone-15',
    category: 'iPhone',
    condition: 'seminovo',
    conditionLabel: 'Seminovo',
    familyTitle: 'iPhone 15',
    keywords: 'iphone 15 usb-c seminovo usado',
    variants: [
      {
        label: '15 Pro Max · 6,7"',
        title: 'iPhone 15 Pro Max',
        specLine: '6,7" Titânio · Chip A17 Pro · Zoom 5x',
        description:
          'Tela de 6,7" 120 Hz, teleobjetiva tetraprisma com zoom óptico de 5x e autonomia líder da geração. Seminovo com garantia real.',
        image: APPLE_IMG.iphone15ProNatural,
        blendMultiply: false,
        options: ['256 GB', '512 GB', '1 TB'],
        colors: IPHONE_15_PRO_COLORS,
      },
      {
        label: '15 Pro · 6,1"',
        title: 'iPhone 15 Pro',
        specLine: '6,1" Titânio · Chip A17 Pro · USB-C',
        description:
          'Corpo leve em titânio aeroespacial, Botão de Ação, USB-C de alta velocidade e câmera Pro de 48 MP. Revisado ponto a ponto na iPlease.',
        image: APPLE_IMG.iphone15ProNatural,
        blendMultiply: false,
        options: ['128 GB', '256 GB', '512 GB', '1 TB'],
        colors: IPHONE_15_PRO_COLORS,
      },
      {
        label: '15 Plus · 6,7"',
        title: 'iPhone 15 Plus',
        specLine: '6,7" Dynamic Island · A16 Bionic · 48 MP',
        description:
          'Tela grande de 6,7", Dynamic Island, vidro traseiro fosco por infusão de cor, USB-C e bateria de até 26 horas de vídeo.',
        image: APPLE_IMG.iphone15PlusAzul,
        blendMultiply: false,
        options: ['128 GB', '256 GB', '512 GB'],
        colors: [
          {
            name: 'Azul',
            hex: '#D5E1EC',
            image: APPLE_IMG.iphone15PlusAzul,
            blendMultiply: false,
            aura: 'rgba(186, 206, 224, 0.26)',
          },
          {
            name: 'Preto',
            hex: '#2C2E32',
            image: APPLE_IMG.iphone15PlusPreto,
            blendMultiply: false,
            aura: 'rgba(44, 46, 50, 0.16)',
          },
          {
            name: 'Rosa',
            hex: '#EED5DD',
            image: APPLE_IMG.iphone15PlusRosa,
            blendMultiply: false,
            aura: 'rgba(238, 213, 221, 0.24)',
          },
          {
            name: 'Amarelo',
            hex: '#F3E8C8',
            image: APPLE_IMG.iphone15Amarelo,
            blendMultiply: false,
            aura: 'rgba(243, 232, 200, 0.24)',
          },
          {
            name: 'Verde',
            hex: '#D4E4D4',
            image: APPLE_IMG.iphone15Verde,
            blendMultiply: false,
            aura: 'rgba(212, 228, 212, 0.24)',
          },
        ],
      },
      {
        label: '15 · 6,1"',
        title: 'iPhone 15',
        specLine: '6,1" Dynamic Island · A16 Bionic · 48 MP',
        description:
          'Dynamic Island, vidro traseiro fosco por infusão de cor, porta USB-C e câmera principal de 48 MP com zoom óptico de 2x.',
        image: APPLE_IMG.iphone15Preto,
        blendMultiply: false,
        options: ['128 GB', '256 GB', '512 GB'],
        colors: [
          {
            name: 'Preto',
            hex: '#2C2E32',
            image: APPLE_IMG.iphone15Preto,
            blendMultiply: false,
            aura: 'rgba(44, 46, 50, 0.16)',
          },
          {
            name: 'Azul',
            hex: '#D5E1EC',
            image: APPLE_IMG.iphone15PlusAzul,
            blendMultiply: false,
            aura: 'rgba(186, 206, 224, 0.26)',
          },
          {
            name: 'Rosa',
            hex: '#EED5DD',
            image: APPLE_IMG.iphone15Rosa,
            blendMultiply: false,
            aura: 'rgba(238, 213, 221, 0.24)',
          },
          {
            name: 'Amarelo',
            hex: '#F3E8C8',
            image: APPLE_IMG.iphone15Amarelo,
            blendMultiply: false,
            aura: 'rgba(243, 232, 200, 0.24)',
          },
          {
            name: 'Verde',
            hex: '#D4E4D4',
            image: APPLE_IMG.iphone15Verde,
            blendMultiply: false,
            aura: 'rgba(212, 228, 212, 0.24)',
          },
        ],
      },
    ],
  },
  {
    id: 'familia-iphone-14',
    category: 'iPhone',
    condition: 'seminovo',
    conditionLabel: 'Seminovo',
    familyTitle: 'iPhone 14',
    keywords: 'iphone 14 plus pro pro max dynamic island seminovo usado',
    variants: [
      {
        label: '14 Pro Max · 6,7"',
        title: 'iPhone 14 Pro Max',
        specLine: '6,7" 120 Hz · Dynamic Island · A16 Bionic',
        description:
          'Tela ampla de 6,7" com ProMotion 120 Hz, câmera de 48 MP e excelente autonomia de bateria. Revisado com procedência garantida.',
        image: APPLE_IMG.iphone14ProRoxo,
        blendMultiply: false,
        options: ['128 GB', '256 GB', '512 GB', '1 TB'],
        colors: IPHONE_14_PRO_COLORS,
      },
      {
        label: '14 Pro · 6,1"',
        title: 'iPhone 14 Pro',
        specLine: '6,1" 120 Hz · Dynamic Island · A16 Bionic',
        description:
          'Tela Sempre Ativa ProMotion 120 Hz, Dynamic Island, câmera Pro de 48 MP e acabamento em aço inoxidável cirúrgico.',
        image: APPLE_IMG.iphone14ProRoxo,
        blendMultiply: false,
        options: ['128 GB', '256 GB', '512 GB', '1 TB'],
        colors: IPHONE_14_PRO_COLORS,
      },
      {
        label: '14 Plus · 6,7"',
        title: 'iPhone 14 Plus',
        specLine: '6,7" OLED · Chip A15 · Bateria até 26h',
        description:
          'Tela ampla de 6,7" Super Retina XDR, câmera dupla de 12 MP com Photonic Engine e uma das melhores baterias da geração.',
        image: APPLE_IMG.iphone14PlusAzul,
        blendMultiply: false,
        options: ['128 GB', '256 GB', '512 GB'],
        colors: [
          {
            name: 'Azul',
            hex: '#9EB4C7',
            image: APPLE_IMG.iphone14PlusAzul,
            blendMultiply: false,
            aura: 'rgba(158, 180, 199, 0.24)',
          },
          {
            name: 'Meia-noite',
            hex: '#222832',
            image: APPLE_IMG.iphone14PlusMeiaNoite,
            blendMultiply: false,
            aura: 'rgba(34, 40, 50, 0.18)',
          },
          {
            name: 'Roxo',
            hex: '#E4D8EB',
            image: APPLE_IMG.iphone14PlusRoxo,
            blendMultiply: false,
            aura: 'rgba(228, 216, 235, 0.24)',
          },
          {
            name: 'Estelar',
            hex: '#EFECE6',
            image: APPLE_IMG.iphone14PlusEstelar,
            blendMultiply: false,
            aura: 'rgba(224, 220, 212, 0.24)',
          },
        ],
      },
      {
        label: '14 · 6,1"',
        title: 'iPhone 14',
        specLine: '6,1" OLED · Chip A15 · Dual 12 MP',
        description:
          'Equilíbrio certeiro para o dia a dia: tela OLED Super Retina XDR, Modo Ação em vídeo, 5G e revisão completa de 30 pontos iPlease.',
        image: APPLE_IMG.iphone14MeiaNoite,
        blendMultiply: false,
        options: ['128 GB', '256 GB', '512 GB'],
        colors: [
          {
            name: 'Meia-noite',
            hex: '#222832',
            image: APPLE_IMG.iphone14MeiaNoite,
            blendMultiply: false,
            aura: 'rgba(34, 40, 50, 0.18)',
          },
          {
            name: 'Estelar',
            hex: '#EFECE6',
            image: APPLE_IMG.iphone14Estelar,
            blendMultiply: false,
            aura: 'rgba(224, 220, 212, 0.24)',
          },
          {
            name: 'Azul',
            hex: '#9EB4C7',
            image: APPLE_IMG.iphone14Azul,
            blendMultiply: false,
            aura: 'rgba(158, 180, 199, 0.24)',
          },
          {
            name: 'Roxo',
            hex: '#E4D8EB',
            image: APPLE_IMG.iphone14Roxo,
            blendMultiply: false,
            aura: 'rgba(228, 216, 235, 0.24)',
          },
        ],
      },
    ],
  },
  {
    id: 'familia-iphone-13',
    category: 'iPhone',
    condition: 'seminovo',
    conditionLabel: 'Seminovo',
    familyTitle: 'iPhone 13',
    keywords: 'iphone 13 mini pro pro max a15 seminovo custo beneficio',
    variants: [
      {
        label: '13 Pro Max · 6,7"',
        title: 'iPhone 13 Pro Max',
        specLine: '6,7" 120 Hz · Chip A15 Bionic · Bateria gigante',
        description:
          'Famoso pela autonomia excepcional, tela gigante de 6,7" 120 Hz e conjunto triplo Pro com gravação ProRes.',
        image: APPLE_IMG.iphone13ProAzul,
        blendMultiply: false,
        options: ['128 GB', '256 GB', '512 GB', '1 TB'],
        colors: IPHONE_13_PRO_COLORS,
      },
      {
        label: '13 Pro · 6,1"',
        title: 'iPhone 13 Pro',
        specLine: '6,1" 120 Hz · Chip A15 Bionic · Tripla Pro',
        description:
          'Tela ProMotion 120 Hz, fotografia macro, teleobjetiva 3x, Scanner LiDAR e corpo em aço inoxidável.',
        image: APPLE_IMG.iphone13ProAzul,
        blendMultiply: false,
        options: ['128 GB', '256 GB', '512 GB', '1 TB'],
        colors: IPHONE_13_PRO_COLORS,
      },
      {
        label: '13 · 6,1"',
        title: 'iPhone 13',
        specLine: '6,1" OLED · Chip A15 Bionic · Dual 12 MP',
        description:
          'Um dos melhores custos-benefícios da Apple: tela Super Retina XDR, Modo Cinema em vídeo, 5G e chip A15 Bionic super fluido.',
        image: APPLE_IMG.iphone13MeiaNoite,
        blendMultiply: false,
        options: ['128 GB', '256 GB', '512 GB'],
        colors: [
          {
            name: 'Meia-noite',
            hex: '#242B35',
            image: APPLE_IMG.iphone13MeiaNoite,
            blendMultiply: false,
            aura: 'rgba(36, 43, 53, 0.18)',
          },
          {
            name: 'Estelar',
            hex: '#EFECE6',
            image: APPLE_IMG.iphone13Estelar,
            blendMultiply: false,
            aura: 'rgba(224, 220, 212, 0.24)',
          },
          {
            name: 'Rosa',
            hex: '#F3D6DB',
            image: APPLE_IMG.iphone13Rosa,
            blendMultiply: false,
            aura: 'rgba(243, 214, 219, 0.24)',
          },
        ],
      },
      {
        label: '13 mini · 5,4"',
        title: 'iPhone 13 mini',
        specLine: '5,4" OLED Compacto · Chip A15 · 5G',
        description:
          'O último iPhone supercompacto da Apple com tela OLED de 5,4", chip A15 Bionic e câmera dupla diagonal de 12 MP. Ideal para usar com uma mão.',
        image: APPLE_IMG.iphone13MiniMeiaNoite,
        blendMultiply: false,
        options: ['128 GB', '256 GB', '512 GB'],
        colors: [
          {
            name: 'Meia-noite',
            hex: '#242B35',
            image: APPLE_IMG.iphone13MiniMeiaNoite,
            blendMultiply: false,
            aura: 'rgba(36, 43, 53, 0.18)',
          },
          {
            name: 'Estelar',
            hex: '#EFECE6',
            image: APPLE_IMG.iphone13MiniEstelar,
            blendMultiply: false,
            aura: 'rgba(224, 220, 212, 0.24)',
          },
          {
            name: 'Azul',
            hex: '#366789',
            image: APPLE_IMG.iphone13MiniAzul,
            blendMultiply: false,
            aura: 'rgba(54, 103, 137, 0.22)',
          },
          {
            name: 'Rosa',
            hex: '#F3D6DB',
            image: APPLE_IMG.iphone13MiniRosa,
            blendMultiply: false,
            aura: 'rgba(243, 214, 219, 0.24)',
          },
        ],
      },
    ],
  },
  {
    id: 'familia-iphone-12',
    category: 'iPhone',
    condition: 'seminovo',
    conditionLabel: 'Seminovo',
    familyTitle: 'iPhone 12',
    keywords: 'iphone 12 mini pro pro max 5g magsafe a14 seminovo',
    variants: [
      {
        label: '12 Pro Max · 6,7"',
        title: 'iPhone 12 Pro Max',
        specLine: '6,7" OLED · A14 Bionic · Estabilização Sensor-Shift',
        description:
          'Tela de 6,7", sensor principal maior com estabilização por deslocamento de sensor e acabamento impecável revisado na iPlease.',
        image: APPLE_IMG.iphone12ProAzulPacifico,
        blendMultiply: false,
        options: ['128 GB', '256 GB', '512 GB'],
        colors: IPHONE_12_PRO_COLORS,
      },
      {
        label: '12 Pro · 6,1"',
        title: 'iPhone 12 Pro',
        specLine: '6,1" OLED · A14 Bionic · 5G + MagSafe',
        description:
          'Design de bordas planas em aço inoxidável, tela Super Retina XDR OLED, MagSafe, 5G e câmera tripla com Scanner LiDAR.',
        image: APPLE_IMG.iphone12ProAzulPacifico,
        blendMultiply: false,
        options: ['128 GB', '256 GB', '512 GB'],
        colors: IPHONE_12_PRO_COLORS,
      },
      {
        label: '12 · 6,1"',
        title: 'iPhone 12',
        specLine: '6,1" OLED · Chip A14 · 5G + MagSafe',
        description:
          'Tela OLED Super Retina XDR de 6,1", Ceramic Shield, 5G, MagSafe e câmera dupla vertical de 12 MP com Modo Noite.',
        image: APPLE_IMG.iphone12Preto,
        blendMultiply: false,
        options: ['64 GB', '128 GB', '256 GB'],
        colors: [
          {
            name: 'Preto',
            hex: '#232428',
            image: APPLE_IMG.iphone12Preto,
            blendMultiply: false,
            aura: 'rgba(35, 36, 40, 0.16)',
          },
          {
            name: 'Branco',
            hex: '#F2F2F0',
            image: APPLE_IMG.iphone12Branco,
            blendMultiply: false,
            aura: 'rgba(220, 222, 226, 0.24)',
          },
          {
            name: 'Azul',
            hex: '#1F4970',
            image: APPLE_IMG.iphone12Azul,
            blendMultiply: false,
            aura: 'rgba(31, 73, 112, 0.22)',
          },
          {
            name: 'Roxo',
            hex: '#C4B7E8',
            image: APPLE_IMG.iphone12Roxo,
            blendMultiply: false,
            aura: 'rgba(196, 183, 232, 0.24)',
          },
        ],
      },
      {
        label: '12 mini · 5,4"',
        title: 'iPhone 12 mini',
        specLine: '5,4" OLED Compacto · A14 · 5G + MagSafe',
        description:
          'Toda a velocidade do A14 Bionic, tela OLED de 5,4", 5G e MagSafe no corpo mais leve e compacto da linha.',
        image: APPLE_IMG.iphone12MiniPreto,
        blendMultiply: false,
        options: ['64 GB', '128 GB', '256 GB'],
        colors: [
          {
            name: 'Preto',
            hex: '#232428',
            image: APPLE_IMG.iphone12MiniPreto,
            blendMultiply: false,
            aura: 'rgba(35, 36, 40, 0.16)',
          },
          {
            name: 'Branco',
            hex: '#F2F2F0',
            image: APPLE_IMG.iphone12MiniBranco,
            blendMultiply: false,
            aura: 'rgba(220, 222, 226, 0.24)',
          },
          {
            name: 'Azul',
            hex: '#1F4970',
            image: APPLE_IMG.iphone12MiniAzul,
            blendMultiply: false,
            aura: 'rgba(31, 73, 112, 0.22)',
          },
        ],
      },
    ],
  },
  {
    id: 'familia-iphone-11',
    category: 'iPhone',
    condition: 'seminovo',
    conditionLabel: 'Seminovo',
    familyTitle: 'iPhone 11',
    keywords: 'iphone 11 pro pro max a13 seminovo entrada',
    variants: [
      {
        label: '11 Pro Max · 6,5"',
        title: 'iPhone 11 Pro Max',
        specLine: '6,5" OLED · Chip A13 Bionic · Tripla 12 MP',
        description:
          'Tela ampla de 6,5" OLED, ótima bateria para o dia a dia e câmera tripla confiável com garantia iPlease.',
        image: APPLE_IMG.iphone11ProCinzaEspacial,
        blendMultiply: false,
        options: ['64 GB', '256 GB', '512 GB'],
        colors: IPHONE_11_PRO_COLORS,
      },
      {
        label: '11 Pro · 5,8"',
        title: 'iPhone 11 Pro',
        specLine: '5,8" OLED · Chip A13 Bionic · Tripla 12 MP',
        description:
          'Compacto, vidro traseiro fosco texturizado, tela OLED Super Retina XDR e câmera tripla com Modo Noite. Revisado com bateria testada.',
        image: APPLE_IMG.iphone11ProCinzaEspacial,
        blendMultiply: false,
        options: ['64 GB', '256 GB', '512 GB'],
        colors: IPHONE_11_PRO_COLORS,
      },
      {
        label: '11 · 6,1"',
        title: 'iPhone 11',
        specLine: '6,1" Liquid Retina · Chip A13 · Dual 12 MP',
        description:
          'Clássico de entrada no ecossistema Apple: câmera dupla de 12 MP com ultra-angular e Modo Noite, Face ID e revisão 30 pontos iPlease.',
        image: APPLE_IMG.iphone11Preto,
        blendMultiply: false,
        options: ['64 GB', '128 GB', '256 GB'],
        colors: [
          {
            name: 'Preto',
            hex: '#242528',
            image: APPLE_IMG.iphone11Preto,
            blendMultiply: false,
            aura: 'rgba(36, 37, 40, 0.16)',
          },
          {
            name: 'Branco',
            hex: '#F3F3F1',
            image: APPLE_IMG.iphone11Branco,
            blendMultiply: false,
            aura: 'rgba(220, 222, 226, 0.24)',
          },
          {
            name: 'Roxo',
            hex: '#D4CBE6',
            image: APPLE_IMG.iphone11Roxo,
            blendMultiply: false,
            aura: 'rgba(212, 203, 230, 0.24)',
          },
        ],
      },
    ],
  },

  // ─── ECOSSISTEMA APPLE (MACBOOK, IPAD, WATCH, AIRPODS · 100% TRANSPARENTE ALFA REAL) ───
  {
    id: 'familia-macbook',
    category: 'Mac',
    condition: 'ecossistema',
    conditionLabel: 'Ecossistema',
    familyTitle: 'MacBook',
    keywords: 'macbook pro air m4 m5 apple silicon notebook mac',
    variants: [
      {
        label: 'Pro · 14" e 16"',
        title: 'MacBook Pro',
        specLine: 'Apple Silicon Pro/Max · Liquid Retina XDR',
        description:
          'Potência Apple Silicon para edição, código e projetos pesados, tela Liquid Retina XDR 120 Hz e migração assistida na entrega.',
        image: APPLE_IMG.macbookProPreto,
        blendMultiply: false,
        options: ['16 GB · 512 GB', '24 GB · 1 TB', '36 GB · 1 TB', '48 GB · 2 TB'],
        colors: [
          {
            name: 'Preto-espacial',
            hex: '#232428',
            image: APPLE_IMG.macbookProPreto,
            blendMultiply: false,
            aura: 'rgba(35, 36, 40, 0.18)',
          },
          {
            name: 'Prateado',
            hex: '#DCDEE2',
            image: APPLE_IMG.macbookProPrateado,
            blendMultiply: false,
            aura: 'rgba(210, 213, 220, 0.24)',
          },
        ],
      },
      {
        label: 'Air · 13" e 15"',
        title: 'MacBook Air',
        specLine: 'Apple Silicon · Ultrafino · Até 18h bateria',
        description:
          'Silencioso, ultraleve em alumínio e perfeito para faculdade, trabalho e mobilidade com bateria para o dia todo.',
        image: APPLE_IMG.macbookAirPrateado,
        blendMultiply: false,
        options: ['16 GB · 256 GB', '16 GB · 512 GB', '24 GB · 512 GB'],
        colors: [
          {
            name: 'Azul-céu',
            hex: '#C4D4E4',
            image: APPLE_IMG.macbookAirAzul,
            blendMultiply: false,
            aura: 'rgba(196, 212, 228, 0.26)',
          },
          {
            name: 'Prateado',
            hex: '#DCDEE2',
            image: APPLE_IMG.macbookAirPrateado,
            blendMultiply: false,
            aura: 'rgba(210, 213, 220, 0.24)',
          },
          {
            name: 'Estelar',
            hex: '#E6DFD3',
            image: APPLE_IMG.macbookAirEstelar,
            blendMultiply: false,
            aura: 'rgba(230, 223, 211, 0.24)',
          },
          {
            name: 'Meia-noite',
            hex: '#28303D',
            image: APPLE_IMG.macbookAirMeiaNoite,
            blendMultiply: false,
            aura: 'rgba(40, 48, 61, 0.20)',
          },
        ],
      },
    ],
  },
  {
    id: 'familia-ipad',
    category: 'iPad',
    condition: 'ecossistema',
    conditionLabel: 'Ecossistema',
    familyTitle: 'iPad',
    keywords: 'ipad pro air mini apple pencil tablet estudo desenho',
    variants: [
      {
        label: 'Pro · 11" e 13"',
        title: 'iPad Pro',
        specLine: 'Ultra Retina XDR OLED · Apple Silicon · Pencil Pro',
        description:
          'O iPad mais fino já feito pela Apple, com tela OLED Tandem e potência de desktop para criação, arquitetura e estudos.',
        image: APPLE_IMG.ipadProPreto,
        blendMultiply: false,
        options: ['256 GB', '512 GB', '1 TB', '2 TB'],
        colors: [
          {
            name: 'Preto-espacial',
            hex: '#292A2E',
            image: APPLE_IMG.ipadProPreto,
            blendMultiply: false,
            aura: 'rgba(41, 42, 46, 0.18)',
          },
          {
            name: 'Prateado',
            hex: '#DCDEE2',
            image: APPLE_IMG.ipadProPrateado,
            blendMultiply: false,
            aura: 'rgba(214, 217, 224, 0.24)',
          },
        ],
      },
      {
        label: 'Air · 11" e 13"',
        title: 'iPad Air',
        specLine: 'Liquid Retina 11" e 13" · Chip Apple Silicon · Pencil Pro',
        description:
          'Equilíbrio ideal entre potência de chip Apple Silicon e leveza para faculdade, design e trabalho móvel. Lacrado com garantia Apple.',
        image: APPLE_IMG.ipadAirAzul,
        blendMultiply: false,
        options: ['128 GB', '256 GB', '512 GB'],
        colors: [
          {
            name: 'Azul',
            hex: '#B4C9D6',
            image: APPLE_IMG.ipadAirAzul,
            blendMultiply: false,
            aura: 'rgba(140, 178, 205, 0.24)',
          },
          {
            name: 'Roxo',
            hex: '#CBC6D6',
            image: APPLE_IMG.ipadAirRoxo,
            blendMultiply: false,
            aura: 'rgba(176, 152, 214, 0.24)',
          },
          {
            name: 'Estelar',
            hex: '#DFDCD3',
            image: APPLE_IMG.ipadAirEstelar,
            blendMultiply: false,
            aura: 'rgba(218, 212, 198, 0.24)',
          },
          {
            name: 'Cinza-espacial',
            hex: '#6B6D72',
            image: APPLE_IMG.ipadAirCinza,
            blendMultiply: false,
            aura: 'rgba(107, 109, 114, 0.20)',
          },
        ],
      },
      {
        label: 'mini · 8,3"',
        title: 'iPad mini',
        specLine: 'Liquid Retina 8,3" · Chip A17 Pro · Apple Pencil Pro',
        description:
          'Ultraportátil na palma da mão com Chip A17 Pro, Apple Intelligence e compatibilidade com Apple Pencil Pro.',
        image: APPLE_IMG.ipadMiniCinza,
        blendMultiply: false,
        options: ['128 GB', '256 GB', '512 GB'],
        colors: [
          {
            name: 'Cinza-espacial',
            hex: '#5F6268',
            image: APPLE_IMG.ipadMiniCinza,
            blendMultiply: false,
            aura: 'rgba(95, 98, 104, 0.20)',
          },
          {
            name: 'Estelar',
            hex: '#E2DFD7',
            image: APPLE_IMG.ipadMiniEstelar,
            blendMultiply: false,
            aura: 'rgba(220, 214, 202, 0.24)',
          },
        ],
      },
      {
        label: 'iPad · 11"',
        title: 'iPad (11ª geração)',
        specLine: 'Tela Liquid Retina 11" · Chip A16 · USB-C',
        description:
          'A porta de entrada oficial do ecossistema iPad para estudos, leitura, streaming e anotações com ótimo custo-benefício.',
        image: APPLE_IMG.ipad11Prateado,
        blendMultiply: false,
        options: ['128 GB', '256 GB'],
        colors: [
          {
            name: 'Prateado',
            hex: '#DCDEE2',
            image: APPLE_IMG.ipad11Prateado,
            blendMultiply: false,
            aura: 'rgba(214, 217, 224, 0.24)',
          },
          {
            name: 'Azul',
            hex: '#5D87B8',
            image: APPLE_IMG.ipad11Azul,
            blendMultiply: false,
            aura: 'rgba(93, 135, 184, 0.24)',
          },
          {
            name: 'Rosa',
            hex: '#E66785',
            image: APPLE_IMG.ipad11Rosa,
            blendMultiply: false,
            aura: 'rgba(230, 103, 133, 0.24)',
          },
          {
            name: 'Amarelo',
            hex: '#EED048',
            image: APPLE_IMG.ipad11Amarelo,
            blendMultiply: false,
            aura: 'rgba(238, 208, 72, 0.24)',
          },
        ],
      },
    ],
  },
  {
    id: 'familia-watch',
    category: 'Apple Watch',
    condition: 'ecossistema',
    conditionLabel: 'Ecossistema',
    familyTitle: 'Apple Watch',
    keywords: 'apple watch series 12 ultra se relogio gps cellular',
    variants: [
      {
        label: 'Series 12 · 42/46 mm',
        title: 'Apple Watch Series 12',
        specLine: 'Alumínio ou Titânio · GPS / Cellular · Saúde',
        description:
          'Monitoramento avançado de saúde, treino e notificações integrado ao seu iPhone, com pareamento assistido na entrega.',
        image: APPLE_IMG.watchS12Titanio,
        blendMultiply: false,
        options: ['42 mm GPS', '46 mm GPS', '46 mm Cellular'],
        colors: [
          {
            name: 'Titânio Natural',
            hex: '#B9B5AD',
            image: APPLE_IMG.watchS12Titanio,
            blendMultiply: false,
            aura: 'rgba(185, 181, 173, 0.22)',
          },
          {
            name: 'Preto Brilhante',
            hex: '#1C1D20',
            image: APPLE_IMG.watchS12Preto,
            blendMultiply: false,
            aura: 'rgba(28, 29, 32, 0.16)',
          },
          {
            name: 'Prateado',
            hex: '#D9DCE2',
            image: APPLE_IMG.watchS12Prateado,
            blendMultiply: false,
            aura: 'rgba(217, 220, 226, 0.24)',
          },
        ],
      },
      {
        label: 'Ultra · 49 mm',
        title: 'Apple Watch Ultra',
        specLine: '49 mm Titânio · Safira · Botão de Ação · 100 m',
        description:
          'Caixa robusta de titânio aeroespacial de 49 mm com tela plana de safira, Botão de Ação laranja, GPS de dupla frequência e bateria de vários dias.',
        image: APPLE_IMG.watchUltraNatural,
        blendMultiply: false,
        options: ['49 mm GPS + Cellular'],
        colors: [
          {
            name: 'Titânio · Alpina Azul',
            hex: '#6A8A9A',
            image: APPLE_IMG.watchUltraNatural,
            blendMultiply: false,
            aura: 'rgba(106, 138, 154, 0.22)',
          },
          {
            name: 'Titânio · Alpina Deserto',
            hex: '#B99C74',
            image: APPLE_IMG.watchUltraDeserto,
            blendMultiply: false,
            aura: 'rgba(185, 156, 116, 0.22)',
          },
        ],
      },
      {
        label: 'SE · 40/44 mm',
        title: 'Apple Watch SE',
        specLine: 'Alumínio 40/44 mm · GPS · Detecção de Queda',
        description:
          'Todos os recursos essenciais de saúde, treinos, notificações e Apple Pay no pulso com o melhor custo-benefício da linha Watch.',
        image: APPLE_IMG.watchS12Prateado,
        blendMultiply: false,
        options: ['40 mm GPS', '44 mm GPS'],
        colors: [
          {
            name: 'Prateado',
            hex: '#D9DCE2',
            image: APPLE_IMG.watchS12Prateado,
            blendMultiply: false,
            aura: 'rgba(217, 220, 226, 0.24)',
          },
          {
            name: 'Meia-noite',
            hex: '#1C1D20',
            image: APPLE_IMG.watchS12Preto,
            blendMultiply: false,
            aura: 'rgba(28, 29, 32, 0.16)',
          },
        ],
      },
    ],
  },
  {
    id: 'familia-airpods',
    category: 'AirPods',
    condition: 'ecossistema',
    conditionLabel: 'Ecossistema',
    familyTitle: 'AirPods',
    keywords: 'airpods pro 3 max 2 fone bluetooth cancelamento ruido',
    variants: [
      {
        label: 'Pro 3 · USB-C',
        title: 'AirPods Pro 3',
        specLine: 'Cancelamento Ativo · Áudio Adaptativo · USB-C',
        description:
          'Cancelamento Ativo de Ruído líder da categoria, Modo Ambiente inteligente e verificação de originalidade na entrega.',
        image: APPLE_IMG.airpodsPro3,
        blendMultiply: false,
        options: ['Estojo MagSafe USB-C'],
        colors: [
          {
            name: 'Branco',
            hex: '#F3F4F6',
            image: APPLE_IMG.airpodsPro3,
            blendMultiply: false,
            aura: 'rgba(220, 222, 228, 0.26)',
          },
        ],
      },
      {
        label: 'AirPods 4 · ANC',
        title: 'AirPods 4',
        specLine: 'Cancelamento Ativo · Áudio Espacial · USB-C',
        description:
          'Design aberto ultraconfortável agora com Cancelamento Ativo de Ruído, Áudio Adaptativo e estojo compacto USB-C.',
        image: APPLE_IMG.airpods4,
        blendMultiply: false,
        options: ['Padrão · USB-C', 'Com ANC · USB-C'],
        colors: [
          {
            name: 'Branco',
            hex: '#F3F4F6',
            image: APPLE_IMG.airpods4,
            blendMultiply: false,
            aura: 'rgba(220, 222, 228, 0.26)',
          },
        ],
      },
      {
        label: 'Max 2 · Over-Ear',
        title: 'AirPods Max 2',
        specLine: 'Alumínio Anodizado · Áudio Espacial · USB-C',
        description:
          'Fidelidade sonora de estúdio em alumínio anodizado, Áudio Espacial personalizado e recarga USB-C.',
        image: APPLE_IMG.airpodsMax2MeiaNoite,
        blendMultiply: false,
        options: ['USB-C · Lacrado'],
        colors: [
          {
            name: 'Meia-noite',
            hex: '#2C313A',
            image: APPLE_IMG.airpodsMax2MeiaNoite,
            blendMultiply: false,
            aura: 'rgba(44, 49, 58, 0.18)',
          },
          {
            name: 'Azul',
            hex: '#7C93A6',
            image: APPLE_IMG.airpodsMax2Azul,
            blendMultiply: false,
            aura: 'rgba(124, 147, 166, 0.22)',
          },
          {
            name: 'Laranja',
            hex: '#E19E76',
            image: APPLE_IMG.airpodsMax2Laranja,
            blendMultiply: false,
            aura: 'rgba(225, 158, 118, 0.22)',
          },
        ],
      },
    ],
  },
  {
    id: 'familia-acessorios',
    category: 'Acessórios',
    condition: 'ecossistema',
    conditionLabel: 'Ecossistema',
    familyTitle: 'Acessórios Apple',
    keywords: 'acessorios apple pencil pro airtag magsafe carregador caneta ipad rastreador',
    variants: [
      {
        label: 'Pencil Pro',
        title: 'Apple Pencil Pro',
        specLine: 'Gesto Apertar · Giroscópio · Resposta Tátil · Buscar',
        description:
          'Precisão em nível de pixel com gesto de apertar, rotação por giroscópio, resposta tátil e recarga magnética no iPad Pro, Air e mini.',
        image: APPLE_IMG.applePencilPro,
        blendMultiply: false,
        options: ['Lacrado · Original Apple'],
        colors: [
          {
            name: 'Branco',
            hex: '#F3F4F6',
            image: APPLE_IMG.applePencilPro,
            blendMultiply: false,
            aura: 'rgba(220, 222, 228, 0.26)',
          },
        ],
      },
      {
        label: 'AirTag',
        title: 'AirTag',
        specLine: 'Busca Precisa UWB · App Buscar · IP67 · Bateria 1 ano',
        description:
          'Localize chaves, mochilas e malas direto no app Buscar com Busca Precisa por banda ultralarga e resistência à água IP67.',
        image: APPLE_IMG.airtag,
        blendMultiply: false,
        options: ['Unidade · Lacrado', 'Kit com 4 · Lacrado'],
        colors: [
          {
            name: 'Prateado / Branco',
            hex: '#E5E7EB',
            image: APPLE_IMG.airtag,
            blendMultiply: false,
            aura: 'rgba(209, 213, 219, 0.26)',
          },
        ],
      },
      {
        label: 'MagSafe',
        title: 'Carregador MagSafe',
        specLine: 'Recarga Sem Fio 25W · Qi2 · Cabo USB-C Trançado',
        description:
          'Alinhamento magnético perfeito para recarga sem fio rápida de até 25W no iPhone e estojos compatíveis de AirPods.',
        image: APPLE_IMG.magsafeCharger,
        blendMultiply: false,
        options: ['1 metro · USB-C', '2 metros · USB-C'],
        colors: [
          {
            name: 'Prateado / Branco',
            hex: '#E5E7EB',
            image: APPLE_IMG.magsafeCharger,
            blendMultiply: false,
            aura: 'rgba(209, 213, 219, 0.26)',
          },
        ],
      },
    ],
  },
];

// Pente Fino numbered services list (#0..#5)
export const NUMBERED_SERVICES = [
  {
    num: '#0',
    title: 'iPhone Lacrado',
    tag: 'LINHA COMPLETA',
    desc: 'Do iPhone 16 ao 18 Pro Max e iPhone Duo lacrados de fábrica com garantia real e procedência.',
    cta: 'Consultar no WhatsApp',
    previewImg: APPLE_IMG.iphone18ProBordo,
    waMessage: 'Olá iPlease! Quero consultar a tabela de hoje para iPhone Lacrado.',
  },
  {
    num: '#1',
    title: 'Seminovos',
    tag: 'SELECIONADOS',
    desc: 'Do iPhone 11 Pro ao 16 Pro Max revisados ponto a ponto, bateria checada e padrão impecável.',
    cta: 'Ver Seminovos',
    previewImg: APPLE_IMG.iphone15ProNatural,
    waMessage: 'Olá iPlease! Quais iPhones Seminovos vocês têm em estoque hoje?',
  },
  {
    num: '#2',
    title: 'Upgrade com Usado',
    tag: 'TROCA JUSTA',
    desc: 'Seu iPhone atual entra como parte do pagamento na hora, sem burocracia.',
    cta: 'Simular Upgrade',
    previewImg: APPLE_IMG.iphone14ProRoxo,
    waMessage: 'Olá iPlease! Quero simular um Upgrade dando meu iPhone usado na troca.',
  },
  {
    num: '#3',
    title: 'MacBook & iPad',
    tag: 'APPLE SILICON',
    desc: 'Linha M-Series para trabalho, faculdade e produção com configuração assistida.',
    cta: 'Consultar Mac / iPad',
    previewImg: APPLE_IMG.macbookProPreto,
    waMessage: 'Olá iPlease! Quero consultar valores de MacBook e iPad.',
  },
  {
    num: '#4',
    title: 'Watch & AirPods',
    tag: 'ECOSSISTEMA',
    desc: 'Apple Watch Series 12, Ultra e toda linha AirPods originais com garantia.',
    cta: 'Consultar Wearables',
    previewImg: APPLE_IMG.watchS12Titanio,
    waMessage: 'Olá iPlease! Quero consultar Apple Watch e AirPods disponíveis.',
  },
  {
    num: '#5',
    title: 'Assistência Técnica',
    tag: 'ESPECIALIZADA',
    desc: 'Diagnóstico transparente e manutenção dedicada em Campo Limpo Paulista e Jundiaí.',
    cta: 'Agendar Diagnóstico',
    previewImg: APPLE_IMG.airpodsPro3,
    waMessage: 'Olá iPlease! Preciso de atendimento na Assistência Técnica Apple.',
  },
];

export const SPOTLIGHT_COLUMNS = [
  {
    num: '#1',
    title: 'Golden Office Jundiaí',
    role: 'ATENDIMENTO PRESENCIAL AGENDADO',
    desc: 'Ambiente reservado e seguro em Jundiaí para retirar seu aparelho, conferir tudo na hora e migrar seus dados.',
    image: '/images/insta/2026-09-09_16-37-57_UTC.jpg',
  },
  {
    num: '#2',
    title: 'Campo Limpo Paulista',
    role: 'NOSSA BASE · REGIÃO DE JUNDIAÍ',
    desc: 'Atendimento próximo, direto com quem entende de Apple, das 09h às 20h.',
    image: '/images/insta/2026-08-28_14-48-46_UTC.jpg',
  },
  {
    num: '#3',
    title: 'Envio Todo Brasil',
    role: 'FRETE SEGURADO & RASTREADO',
    desc: 'Mais de 900 pedidos realizados com embalagem reforçada e acompanhamento até chegar na sua mão.',
    image: '/images/insta/2026-07-31_18-23-53_UTC_1.jpg',
  },
  {
    num: '#4',
    title: 'Procedência Real',
    role: 'GARANTIA & TRANSPARÊNCIA',
    desc: 'Sem surpresas: número de série verificado, histórico limpo e suporte pós-venda direto no WhatsApp.',
    image: '/images/insta/2026-07-31_18-23-53_UTC_2.jpg',
  },
];

export const EXTRA_REAL_PHOTOS = [
];

export const FAQ_ITEMS = [
  {
    q: 'Como funcionam os preços, o Pix e o parcelamento em até 18×?',
    a: 'Os valores exibidos no site servem como referência transparente de mercado (Pix à vista com condição especial e parcelamento em até 18× aceitando todas as bandeiras: Visa, Mastercard, Elo, Amex e Hipercard). Como o estoque gira diariamente, você confirma disponibilidade e simula a melhor condição pelo WhatsApp.',
  },
  {
    q: 'Vocês aceitam meu iPhone usado na troca?',
    a: 'Sim. Fazemos a avaliação justa do seu aparelho atual para abatimento imediato na compra de um lacrado ou seminovo, com valor final confirmado após avaliação presencial na loja.',
  },
  {
    q: 'Onde ficam as unidades presenciais da iPlease?',
    a: 'Atendemos com horário agendado no Golden Office em Jundiaí e em Campo Limpo Paulista, das 09h às 20h, além de atendimento online e envio segurado para todo o Brasil.',
  },
  {
    q: 'Os aparelhos seminovos têm garantia e como funciona a bateria?',
    a: 'Todos os seminovos contam com 6 meses de garantia real iPlease® e passam por revisão técnica de 30 pontos (bateria checada conforme disponibilidade de estoque, tela, câmeras, Face ID e procedência).',
  },
];

export const DRAWER_MODELS = [
  'iPhone 18 Pro / Pro Max',
  'iPhone Duo',
  'iPhone 17 / iPhone Air / 17 Pro / Pro Max',
  'iPhone 16 / 16 Pro / Pro Max / 16e',
  'iPhone 15 / 15 Pro / Pro Max',
  'iPhone 14 / 13 / 12 / 11 (Seminovos)',
  'Upgrade com Usado',
  'MacBook Pro / Air',
  'iPad Pro / Air / mini',
  'Apple Watch Series 12 / Ultra',
  'AirPods Pro 3 / Max 2',
  'Acessórios Apple (Pencil Pro / AirTag / MagSafe)',
  'Assistência Técnica Apple',
];
