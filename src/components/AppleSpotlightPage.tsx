import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowLeft,
  BatteryCharging,
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Cpu,
  Pause,
  Play,
  RefreshCw,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import type { FlatCatalogItem } from '../lib/catalogSearch';
import { getProductEditorialSlides } from '../lib/storeState';
import { isPageReload, patchSessionSnapshot, readSessionSnapshot } from '../lib/navigationState';
import { AppleColorMorphImage } from './AppleColorMorphImage';
import { PAYMENT_TERMS, getProductPricing, resolveProductStartingPrice } from '../data/pricing';
import { formatBRL, formatInstallment } from '../lib/pricingFormat';

gsap.registerPlugin(ScrollTrigger);
const APPLE_EASE: [number, number, number, number] = [0.32, 0.72, 0, 1];

interface SpotlightFeatureItem {
  id: string;
  label: string;
  title: string;
  body: string;
  mode: 'colors' | 'sizes' | 'editorial';
  editorialImage?: string;
}

interface SpotlightBentoItem {
  eyebrow: string;
  metric: string;
  title: string;
  description: string;
  icon: 'camera' | 'chip' | 'battery';
}

interface UpgradeComparisonProfile {
  fromModel: string;
  tiles: Array<{ label: string; value: string; note: string }>;
}

interface SpotlightConfig {
  eyebrow: string;
  heroBackdropWord: string;
  headline: string;
  subheadline: string;
  manifesto: string;
  accentGradient: string;
  glowColor: string;
  hasTwoSizes?: {
    smallLabel: string;
    smallInch: string;
    smallMm: string;
    largeLabel: string;
    largeInch: string;
    largeMm: string;
  };
  features: SpotlightFeatureItem[];
  bento: SpotlightBentoItem[];
  upgrades: UpgradeComparisonProfile[];
}

const SPOTLIGHT_BY_KEY: Record<string, SpotlightConfig> = {
  'iphone-18-pro': {
    eyebrow: 'Destaque Apple · Linha Pro',
    heroBackdropWord: 'PRO',
    headline: 'iPhone 18 Pro.',
    subheadline:
      'Estrutura unibody em alumínio aeroespacial, chip A20 Pro e câmera Fusion Pro de 48 MP com teleobjetiva de qualidade óptica 8x.',
    manifesto:
      'Forjado em alumínio aeroespacial com resfriamento interno a vapor — potência sustentada para gravar em 4K 120 fps e atravessar dias inteiros longe da tomada.',
    accentGradient: 'from-[#FF9F68] via-[#E86F52] to-[#9E2B44]',
    glowColor: 'rgba(158, 43, 68, 0.34)',
    hasTwoSizes: {
      smallLabel: 'iPhone 18 Pro',
      smallInch: '6,3"',
      smallMm: '149 mm',
      largeLabel: 'iPhone 18 Pro Max',
      largeInch: '6,9"',
      largeMm: '163 mm',
    },
    features: [
      {
        id: 'colors',
        label: 'Cores',
        title: 'Quatro acabamentos profissionais.',
        body: 'Bordô profundo, Glacial, Prateado e Preto com textura fosca acetinada e Ceramic Shield 2 na frente e atrás.',
        mode: 'colors',
      },
      {
        id: 'sizes',
        label: 'Dois tamanhos',
        title: '6,3" compacto ou 6,9" máximo.',
        body: 'Compare a proporção física real entre o iPhone 18 Pro (ideal para usar com uma mão) e o 18 Pro Max (tela e bateria máximas).',
        mode: 'sizes',
      },
      {
        id: 'design',
        label: 'Design unibody',
        title: 'Engenharia térmica de precisão.',
        body: 'Chassi unibody de alumínio forjado a quente com câmara de vapor interna para manter o A20 Pro em desempenho máximo por horas.',
        mode: 'editorial',
        editorialImage: '/editorial/iphone-18-pro-gal-1.webp',
      },
      {
        id: 'camera',
        label: 'Câmera Fusion 48 MP',
        title: 'Oito lentes profissionais no bolso.',
        body: 'Sistema triplo Fusion de 48 MP com teleobjetiva tetraprisma de até 8x de qualidade óptica e gravação 4K Dolby Vision a 120 fps.',
        mode: 'editorial',
        editorialImage: '/editorial/iphone-18-pro-camera.webp',
      },
      {
        id: 'ecosystem',
        label: 'Ecossistema',
        title: 'Feito para trabalhar com Mac e AirPods.',
        body: 'Transferência imediata via AirDrop, continuidade de câmera e emparelhamento sem esforço com todo o seu ecossistema Apple.',
        mode: 'editorial',
        editorialImage: '/editorial/ecosystem-lineup-editorial.webp',
      },
    ],
    bento: [
      {
        eyebrow: 'Sistema Pro de Câmeras',
        metric: '48 MP · 8x',
        title: 'Zoom óptico de cinema.',
        description: 'Três sensores Fusion de 48 MP, macro de altíssima nitidez e controle dedicado de câmera para foto e vídeo profissional.',
        icon: 'camera',
      },
      {
        eyebrow: 'Chip Apple Silicon',
        metric: 'A20 Pro',
        title: 'Potência de estúdio portátil.',
        description: 'Arquitetura de nova geração com Neural Engine acelerado para Apple Intelligence, jogos com ray tracing e edição ProRes.',
        icon: 'chip',
      },
      {
        eyebrow: 'Autonomia',
        metric: 'Até 40h',
        title: 'A maior bateria já vista em um iPhone.',
        description: 'Gerenciamento térmico com câmara de vapor e eficiência do A20 Pro para atravessar dias inteiros sem procurar tomada.',
        icon: 'battery',
      },
    ],
    upgrades: [
      {
        fromModel: 'iPhone 13 Pro',
        tiles: [
          { label: 'Bateria', value: '+18 horas', note: 'Mais reprodução de vídeo no dia a dia' },
          { label: 'Câmera principal', value: '4× mais resolução', note: 'De 12 MP para sistema triplo Fusion 48 MP' },
          { label: 'Zoom óptico', value: '3x → 8x', note: 'Salto gigante em retratos e shows' },
          { label: 'Desempenho', value: 'Até 2,4× mais rápido', note: 'Chip A20 Pro com Apple Intelligence' },
          { label: 'Conexão', value: 'USB-C rápido', note: 'Um cabo único para iPhone, iPad e Mac' },
          { label: 'Troca Inteligente', value: 'Seu usado abate na hora', note: 'Avaliação transparente nas lojas iPlease®' },
        ],
      },
      {
        fromModel: 'iPhone 14 Pro',
        tiles: [
          { label: 'Bateria', value: '+14 horas', note: 'Autonomia estendida com câmara de vapor' },
          { label: 'Zoom óptico', value: '3x → 8x', note: 'Teleobjetiva tetraprisma de nova geração' },
          { label: 'Corpo', value: 'Mais leve e ergonômico', note: 'Bordas contornadas e Botão de Ação' },
          { label: 'Desempenho', value: 'Até 2,0× mais rápido', note: 'Chip A20 Pro pronto para Apple Intelligence' },
          { label: 'Conexão', value: 'USB-C 10 Gbps', note: 'Gravação ProRes direto em SSD externo' },
          { label: 'Troca Inteligente', value: 'Upgrade facilitado', note: 'Diferença em até 18× no cartão ou Pix' },
        ],
      },
      {
        fromModel: 'iPhone 15 Pro',
        tiles: [
          { label: 'Bateria', value: '+11 horas', note: 'Salto expressivo em autonomia real' },
          { label: 'Tela', value: '6,3" / 6,9"', note: 'Bordas ainda mais finas e brilho de 3.000 nits' },
          { label: 'Câmera', value: 'Tripla 48 MP', note: 'Ultra-angular e teleobjetiva agora em 48 MP' },
          { label: 'Vídeo', value: '4K 120 fps', note: 'Dolby Vision com controle de câmera dedicado' },
          { label: 'Térmica', value: 'Câmara de vapor', note: 'Desempenho sustentado sem aquecer' },
          { label: 'Troca Inteligente', value: 'Alta valorização', note: 'Seu 15 Pro entra com ótima avaliação na iPlease®' },
        ],
      },
    ],
  },
  'iphone-duo': {
    eyebrow: 'Edição Exclusiva · Dobrável',
    heroBackdropWord: 'FOLD',
    headline: 'iPhone Duo Fold.',
    subheadline:
      'O primeiro iPhone dobrável da Apple em titânio polido grau 5. Compacto de 5,4" fechado, tela imersiva de 7,6" aberto.',
    manifesto:
      'Dobradiça de engenharia aeroespacial quase imperceptível ao toque: velocidade de desktop no bolso para abrir duas janelas lado a lado onde você estiver.',
    accentGradient: 'from-[#D8E2EF] via-[#9BB5CE] to-[#4A627A]',
    glowColor: 'rgba(155, 181, 206, 0.28)',
    features: [
      {
        id: 'colors',
        label: 'Cores',
        title: 'Branco-estrela e Céu noturno.',
        body: 'Acabamento em titânio polido grau 5 com dobradiça de precisão quase invisível ao toque.',
        mode: 'colors',
      },
      {
        id: 'design',
        label: 'Tela dupla 7,6"',
        title: 'Um iPhone compacto que vira cinema.',
        body: 'Use a tela externa de 5,4" com uma mão e abra para 7,6" OLED ProMotion 120 Hz para multitarefa, leitura e vídeo.',
        mode: 'editorial',
        editorialImage: '/editorial/iphone-duo-gal-1.webp',
      },
      {
        id: 'ecosystem',
        label: 'Produtividade',
        title: 'Duas janelas lado a lado.',
        body: 'Chip A20 Pro otimizado para fluxos de trabalho divididos, continuidade com Mac e câmera Dual Fusion de 48 MP.',
        mode: 'editorial',
        editorialImage: '/editorial/ecosystem-lineup-editorial.webp',
      },
    ],
    bento: [
      {
        eyebrow: 'Display Expansível',
        metric: '7,6" + 5,4"',
        title: 'Dois mundos em um só aparelho.',
        description: 'Painel interno OLED ProMotion 120 Hz sem vinco perceptível e tela externa instantânea para o dia a dia.',
        icon: 'camera',
      },
      {
        eyebrow: 'Chip Apple Silicon',
        metric: 'A20 Pro',
        title: 'Multitarefa sem engasgos.',
        description: 'Potência de desktop para rodar dois apps simultâneos, Apple Intelligence e edição avançada em tela cheia.',
        icon: 'chip',
      },
      {
        eyebrow: 'Construção',
        metric: 'Titânio G5',
        title: 'Dobradiça de engenharia aeroespacial.',
        description: 'Testada para centenas de milhares de aberturas com perfil surpreendentemente fino no bolso.',
        icon: 'battery',
      },
    ],
    upgrades: [
      {
        fromModel: 'iPhone 15 Pro Max',
        tiles: [
          { label: 'Área de tela', value: '+55% maior', note: 'Experiência de iPad mini no seu bolso' },
          { label: 'Portabilidade', value: '5,4" fechado', note: 'Mais confortável para mensagens com uma mão' },
          { label: 'Multitarefa', value: 'Tela dividida', note: 'WhatsApp, planilhas e vídeo ao mesmo tempo' },
          { label: 'Chip', value: 'A20 Pro', note: 'Nova geração com Apple Intelligence' },
          { label: 'Exclusividade', value: 'Pronta entrega', note: 'Disponível sob curadoria iPlease® SP' },
          { label: 'Troca Inteligente', value: 'Abate imediato', note: 'Use seu iPhone atual como entrada' },
        ],
      },
      {
        fromModel: 'iPhone 16 Pro Max',
        tiles: [
          { label: 'Experiência', value: 'Tela 7,6"', note: 'Salto definitivo para produtividade e mídia' },
          { label: 'Acabamento', value: 'Titânio Grau 5', note: 'Branco-estrela ou Céu noturno' },
          { label: 'Câmera', value: 'Dual Fusion 48 MP', note: 'Selfies usando a câmera principal aberta' },
          { label: 'Armazenamento', value: 'Até 2 TB', note: 'Espaço completo para arquivos e vídeos' },
          { label: 'Garantia', value: '1 ano Apple', note: 'Lacrado com procedência verificada' },
          { label: 'Troca Inteligente', value: 'Alta valorização', note: 'Avaliamos seu 16 Pro Max na hora' },
        ],
      },
    ],
  },
  'iphone-17-pro': {
    eyebrow: 'Destaque Apple · Linha Pro',
    heroBackdropWord: '17 PRO',
    headline: 'iPhone 17 Pro.',
    subheadline:
      'Plateau redesenhado com câmera tripla de 48 MP, câmara de vapor interna, chip A19 Pro e brilho de 3.000 nits.',
    manifesto:
      'Do macro à teleobjetiva tetraprisma com 3× 48 MP em uníssono — desempenho térmico estável e tela legível mesmo sob o sol forte do meio-dia.',
    accentGradient: 'from-[#F59B5E] via-[#D86A2B] to-[#6A351E]',
    glowColor: 'rgba(216, 106, 43, 0.30)',
    hasTwoSizes: {
      smallLabel: 'iPhone 17 Pro',
      smallInch: '6,3"',
      smallMm: '149 mm',
      largeLabel: 'iPhone 17 Pro Max',
      largeInch: '6,9"',
      largeMm: '163 mm',
    },
    features: [
      {
        id: 'colors',
        label: 'Cores',
        title: 'Laranja Cósmico, Azul-intenso e Prateado.',
        body: 'Acabamento unibody em alumínio com anodização profunda e Ceramic Shield 2.',
        mode: 'colors',
      },
      {
        id: 'sizes',
        label: 'Dois tamanhos',
        title: '6,3" ou 6,9" Super Retina XDR.',
        body: 'Veja lado a lado a diferença real de escala entre o 17 Pro e o 17 Pro Max antes de escolher.',
        mode: 'sizes',
      },
      {
        id: 'camera',
        label: 'Câmera Tripla 48 MP',
        title: 'Todas as lentes em 48 MP.',
        body: 'Teleobjetiva tetraprisma 48 MP, ultra-angular macro 48 MP e vídeo 4K 120 fps com áudio de estúdio.',
        mode: 'editorial',
        editorialImage: '/editorial/iphone-17-pro-gal-1.webp',
      },
    ],
    bento: [
      {
        eyebrow: 'Câmera Pro',
        metric: '3× 48 MP',
        title: 'Detalhe impecável em qualquer lente.',
        description: 'Do macro ao zoom tetraprisma de longo alcance com cores consistentes e gravação ProRes.',
        icon: 'camera',
      },
      {
        eyebrow: 'Chip Apple Silicon',
        metric: 'A19 Pro',
        title: 'Resfriamento por câmara de vapor.',
        description: 'Desempenho sustentado para edição de vídeo, jogos pesados e Apple Intelligence local.',
        icon: 'chip',
      },
      {
        eyebrow: 'Autonomia',
        metric: 'Até 37h',
        title: 'Bateria de sobra o dia todo.',
        description: 'Eficiência energética combinada com recarga rápida USB-C e MagSafe.',
        icon: 'battery',
      },
    ],
    upgrades: [
      {
        fromModel: 'iPhone 13 Pro',
        tiles: [
          { label: 'Bateria', value: '+15 horas', note: 'Muito mais tempo longe da tomada' },
          { label: 'Câmera', value: 'Tripla 48 MP', note: 'Salto dramático em nitidez e zoom' },
          { label: 'Tela', value: '3.000 nits', note: 'Leitura perfeita sob sol forte' },
          { label: 'Chip', value: 'A19 Pro', note: 'Apple Intelligence e 2× mais velocidade' },
          { label: 'Conexão', value: 'USB-C', note: 'Recarga e transferência ultrarrápidas' },
          { label: 'Troca Inteligente', value: 'Abate na hora', note: 'Seu usado entra como parte do pagamento' },
        ],
      },
      {
        fromModel: 'iPhone 14 Pro',
        tiles: [
          { label: 'Bateria', value: '+12 horas', note: 'Autonomia líder da geração 17' },
          { label: 'Térmica', value: 'Câmara de vapor', note: 'Muito mais frio sob carga intensa' },
          { label: 'Câmera', value: 'Teleobjetiva 48 MP', note: 'Fotos com zoom limpo mesmo à noite' },
          { label: 'Recursos', value: 'Botão de Ação + Câmera', note: 'Acesso instantâneo em 1 toque' },
          { label: 'Conexão', value: 'USB-C', note: 'Compatibilidade universal de cabos' },
          { label: 'Troca Inteligente', value: 'Avaliação justa', note: 'Parcelamento da diferença em até 18×' },
        ],
      },
    ],
  },
  'iphone-17-air': {
    eyebrow: 'Destaque Apple · Ultrafino',
    heroBackdropWord: 'AIR',
    headline: 'iPhone Air.',
    subheadline:
      'O iPhone mais fino já criado: 5,64 mm e apenas 165 g em titânio polido, com tela ProMotion 120 Hz de 6,5".',
    manifesto:
      'Quase imperceptível no bolso com moldura em titânio polido, fluidez de 120 Hz e sensor Fusion de 48 MP em uma silhueta que redefine leveza.',
    accentGradient: 'from-[#DCE6F0] via-[#A9C4DC] to-[#58748F]',
    glowColor: 'rgba(169, 196, 220, 0.28)',
    features: [
      {
        id: 'colors',
        label: 'Cores',
        title: 'Quatro tons leves e luminosos.',
        body: 'Azul-céu, Branco-nuvem, Dourado-claro e Preto-espacial com moldura em titânio ultrarresistente.',
        mode: 'colors',
      },
      {
        id: 'design',
        label: '5,64 mm',
        title: 'Leveza que muda a sensação na mão.',
        body: 'Desaparece no bolso sem abrir mão de tela OLED 6,5" ProMotion 120 Hz e câmera Fusion de 48 MP.',
        mode: 'editorial',
        editorialImage: '/editorial/iphone-17-air-gal-3.webp',
      },
    ],
    bento: [
      {
        eyebrow: 'Espessura Recorde',
        metric: '5,64 mm',
        title: 'O iPhone mais fino da história.',
        description: 'Apenas 165 gramas com chassi em titânio e Ceramic Shield 2 frente e verso.',
        icon: 'camera',
      },
      {
        eyebrow: 'Tela ProMotion',
        metric: '6,5" · 120 Hz',
        title: 'Fluidez Pro em corpo ultrafino.',
        description: 'Super Retina XDR de 6,5" com rolagem ultrafluida e brilho intenso ao ar livre.',
        icon: 'chip',
      },
      {
        eyebrow: 'Câmera Fusion',
        metric: '48 MP',
        title: 'Simplicidade e definição.',
        description: 'Sensor Fusion de 48 MP com teleobjetiva 2x de qualidade óptica integrada.',
        icon: 'battery',
      },
    ],
    upgrades: [
      {
        fromModel: 'iPhone 13 / 14',
        tiles: [
          { label: 'Espessura', value: '5,64 mm', note: 'Visivelmente mais fino e leve na mão' },
          { label: 'Tela', value: '60 Hz → 120 Hz', note: 'O dobro de fluidez com 6,5"' },
          { label: 'Câmera', value: '12 MP → 48 MP', note: 'Fotos com 4× mais detalhes' },
          { label: 'Conexão', value: 'USB-C', note: 'Adeus cabo Lightning' },
          { label: 'IA', value: 'Apple Intelligence', note: 'Recursos inteligentes nativos no iOS' },
          { label: 'Troca Inteligente', value: 'Upgrade direto', note: 'Seu usado abate direto na iPlease®' },
        ],
      },
    ],
  },
  'macbook-pro': {
    eyebrow: 'Destaque Apple · Mac Pro',
    heroBackdropWord: 'PRO',
    headline: 'MacBook Pro.',
    subheadline:
      'Poder Apple Silicon Pro/Max, tela Liquid Retina XDR 120 Hz e autonomia para o dia inteiro fora da tomada.',
    manifesto:
      'Estação silenciosa em alumínio anodizado que compila, renderiza e reproduz cor XDR de referência com o mesmo fôlego conectado ou longe da tomada.',
    accentGradient: 'from-[#E2E4E9] via-[#9BA3B4] to-[#3B4252]',
    glowColor: 'rgba(155, 163, 180, 0.25)',
    features: [
      {
        id: 'colors',
        label: 'Cores',
        title: 'Preto-espacial e Prateado.',
        body: 'Alumínio 100% reciclado com selo anodizado que reduz marcas de dedo no Preto-espacial.',
        mode: 'colors',
      },
      {
        id: 'design',
        label: 'Liquid Retina XDR',
        title: 'Contraste de referência em 14" e 16".',
        body: 'Mini-LED com até 1.600 nits de pico HDR e ProMotion 120 Hz para edição de cor, código e design.',
        mode: 'editorial',
        editorialImage: '/editorial/macbook-pro-gal-1.webp',
      },
    ],
    bento: [
      {
        eyebrow: 'Tela de Referência',
        metric: '120 Hz XDR',
        title: 'Preto profundo e brilho extremo.',
        description: 'Disponível em 14" e 16" com fidelidade de cor profissional e taxa adaptativa ProMotion.',
        icon: 'camera',
      },
      {
        eyebrow: 'Apple Silicon',
        metric: 'Pro / Max',
        title: 'Compila, renderiza e cria em silêncio.',
        description: 'Memória unificada de altíssima largura de banda para vídeo 4K/8K, 3D e IA local.',
        icon: 'chip',
      },
      {
        eyebrow: 'Autonomia',
        metric: 'Até 24h',
        title: 'Mesmo desempenho na bateria.',
        description: 'Sem queda de performance ao desconectar da tomada, com portas HDMI, SDXC e MagSafe 3.',
        icon: 'battery',
      },
    ],
    upgrades: [
      {
        fromModel: 'MacBook Intel / M1',
        tiles: [
          { label: 'Velocidade', value: 'Até 3× mais rápido', note: 'Salto massivo em projetos pesados' },
          { label: 'Tela', value: 'Liquid Retina XDR', note: 'ProMotion 120 Hz e HDR real' },
          { label: 'Bateria', value: 'Até 24 horas', note: 'Trabalhe o dia inteiro sem carregador' },
          { label: 'Portas', value: 'HDMI + SD + MagSafe', note: 'Dispensa adaptadores no dia a dia' },
          { label: 'Migração', value: 'Assistida iPlease®', note: 'Ajudamos a transferir seus arquivos' },
          { label: 'Troca Inteligente', value: 'Aceitamos seu Mac', note: 'Avaliação presencial ou online' },
        ],
      },
    ],
  },
  'watch-ultra': {
    eyebrow: 'Destaque Apple · Aventura',
    heroBackdropWord: 'ULTRA',
    headline: 'Apple Watch Ultra.',
    subheadline:
      'Caixa de titânio de 49 mm, tela de 3.000 nits, GPS de precisão em dupla frequência e bateria para vários dias.',
    manifesto:
      'Cristal de safira plano protegido por titânio aeroespacial de 49 mm — construído para trilha, mergulho e dias inteiros longe do carregador.',
    accentGradient: 'from-[#F2B179] via-[#C69C6D] to-[#5D4938]',
    glowColor: 'rgba(198, 156, 109, 0.28)',
    features: [
      {
        id: 'colors',
        label: 'Acabamentos',
        title: 'Titânio Natural e Titânio Preto.',
        body: 'Cristal de safira plano protegido por borda elevada de titânio aeroespacial de 49 mm.',
        mode: 'colors',
      },
      {
        id: 'design',
        label: 'Aventura & Saúde',
        title: 'Feito para corrida, trilha e mergulho.',
        body: 'Botão de Ação personalizável, sirene de emergência, resistência à água de 100 m e métricas completas de treino.',
        mode: 'editorial',
        editorialImage: '/editorial/watch-ultra-gal-1.webp',
      },
    ],
    bento: [
      {
        eyebrow: 'Caixa 49 mm',
        metric: '3.000 nits',
        title: 'Visível em qualquer ambiente.',
        description: 'A maior e mais brilhante tela em um Apple Watch, com Modo Noite automático.',
        icon: 'camera',
      },
      {
        eyebrow: 'Precisão',
        metric: 'GPS L1 + L5',
        title: 'Rota exata em cidades e trilhas.',
        description: 'Dupla frequência de precisão para corrida, ciclismo, natação e esportes outdoor.',
        icon: 'chip',
      },
      {
        eyebrow: 'Autonomia',
        metric: 'Até 72h',
        title: 'Dias de uso sem recarregar.',
        description: 'Até 36h em uso normal e até 72h no Modo Pouca Energia para provas longas e viagens.',
        icon: 'battery',
      },
    ],
    upgrades: [
      {
        fromModel: 'Apple Watch Series 7 / 8',
        tiles: [
          { label: 'Bateria', value: '2× a 3× mais duração', note: 'Chega de carregar todo fim de tarde' },
          { label: 'Brilho', value: '3.000 nits', note: '3× mais brilho sob sol direto' },
          { label: 'Construção', value: 'Titânio + Safira', note: 'Resistência extrema a impactos e riscos' },
          { label: 'Atalho físico', value: 'Botão de Ação', note: 'Inicie treinos ou lanterna em 1 clique' },
          { label: 'Pareamento', value: 'Assistido na loja', note: 'Configuração completa com seu iPhone' },
          { label: 'Troca Inteligente', value: 'Seu Watch entra', note: 'Use seu modelo atual na troca' },
        ],
      },
    ],
  },
};

export function resolveSpotlightKey(item: FlatCatalogItem): string | null {
  const title = item.variant.title.toLowerCase();
  if (title.includes('iphone 18 pro')) return 'iphone-18-pro';
  if (title.includes('iphone duo')) return 'iphone-duo';
  if (title.includes('iphone 17 pro')) return 'iphone-17-pro';
  if (title.includes('iphone air') || title.includes('iphone 17 air')) return 'iphone-17-air';
  if (title === 'macbook pro') return 'macbook-pro';
  if (title.includes('watch ultra')) return 'watch-ultra';
  return null;
}

export function hasSpotlightPage(item: FlatCatalogItem): boolean {
  return resolveSpotlightKey(item) !== null;
}

interface AppleSpotlightPageProps {
  item: FlatCatalogItem;
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
  hasPendingRestoreScroll?: boolean;
  onBackToCatalog: () => void;
  onSwitchToBuy: (preferredColorIdx?: number) => void;
  onCloseModal: () => void;
}

type SpotlightSectionId = 'highlights' | 'closer' | 'engineering' | 'upgrade';

const SUBNAV_ANCHORS: Array<{ id: SpotlightSectionId; domId: string; label: string }> = [
  { id: 'highlights', domId: 'spotlight-highlights', label: 'Destaques' },
  { id: 'closer', domId: 'spotlight-closer-look', label: 'Conhecer' },
  { id: 'engineering', domId: 'spotlight-engineering', label: 'Engenharia' },
  { id: 'upgrade', domId: 'spotlight-upgrade', label: 'Troca' },
];

export function AppleSpotlightPage({
  item,
  scrollContainerRef,
  hasPendingRestoreScroll = false,
  onBackToCatalog,
  onSwitchToBuy,
  onCloseModal,
}: AppleSpotlightPageProps) {
  const key = resolveSpotlightKey(item) ?? 'iphone-18-pro';
  const config = SPOTLIGHT_BY_KEY[key] ?? SPOTLIGHT_BY_KEY['iphone-18-pro'];

  const [colorIdx, setColorIdx] = useState(0);
  const [activeFeatureId, setActiveFeatureId] = useState(config.features[0]?.id ?? 'colors');
  const [upgradeIdx, setUpgradeIdx] = useState(0);
  const [activeSection, setActiveSection] = useState<SpotlightSectionId>('highlights');
  const [highlightIdx, setHighlightIdx] = useState(0);
  const [isHighlightPlaying, setIsHighlightPlaying] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? !window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : true
  );
  const [isHighlightsInView, setIsHighlightsInView] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const progressLineRef = useRef<HTMLDivElement | null>(null);
  const heroWordRef = useRef<HTMLDivElement | null>(null);
  const heroRenderRef = useRef<HTMLDivElement | null>(null);
  const highlightsSectionRef = useRef<HTMLElement | null>(null);
  const highlightsTrackRef = useRef<HTMLDivElement | null>(null);
  const isProgrammaticScrollRef = useRef(false);
  const syncTimerRef = useRef<number | null>(null);
  const restoreSpotlightOnMountRef = useRef(Boolean(hasPendingRestoreScroll || isPageReload()));

  useEffect(() => {
    if (restoreSpotlightOnMountRef.current) {
      restoreSpotlightOnMountRef.current = false;
      const saved = readSessionSnapshot().spotlightConfig;
      if (saved && saved.productUid === item.uid) {
        const safeColor =
          saved.colorIdx >= 0 && saved.colorIdx < item.variant.colors.length ? saved.colorIdx : 0;
        const hasFeature = config.features.some((f) => f.id === saved.activeFeatureId);
        const safeUpgrade =
          saved.upgradeIdx >= 0 && saved.upgradeIdx < config.upgrades.length ? saved.upgradeIdx : 0;
        setColorIdx(safeColor);
        setActiveFeatureId(hasFeature ? saved.activeFeatureId : config.features[0]?.id ?? 'colors');
        setUpgradeIdx(safeUpgrade);
        setHighlightIdx(0);
        return;
      }
    }
    setColorIdx(0);
    setActiveFeatureId(config.features[0]?.id ?? 'colors');
    setUpgradeIdx(0);
    setHighlightIdx(0);
  }, [key, config.features, config.upgrades.length, item.uid, item.variant.colors.length]);

  useEffect(() => {
    patchSessionSnapshot({
      spotlightConfig: {
        productUid: item.uid,
        colorIdx,
        activeFeatureId,
        upgradeIdx,
      },
    });
  }, [item.uid, colorIdx, activeFeatureId, upgradeIdx]);

  const colors = item.variant.colors;
  const activeColor = colors[colorIdx] ?? {
    name: 'Padrão',
    hex: '#FFFFFF',
    image: item.variant.image,
    aura: config.glowColor,
  };

  const activeFeatureIdx = Math.max(
    0,
    config.features.findIndex((f) => f.id === activeFeatureId)
  );
  const activeFeature = config.features[activeFeatureIdx] ?? config.features[0];
  const activeUpgrade = config.upgrades[upgradeIdx] ?? config.upgrades[0];

  const highlightSlides = useMemo(() => {
    const editorialSlides = getProductEditorialSlides(item.variant.title, item.category);
    return config.bento.map((b, idx) => {
      const slide = editorialSlides[idx % editorialSlides.length];
      return {
        id: `${key}-hl-${idx}`,
        eyebrow: b.eyebrow,
        title: b.title,
        description: b.description,
        metric: b.metric,
        image: slide?.src ?? item.variant.image,
        caption: slide?.caption ?? b.title,
      };
    });
  }, [config.bento, item.category, item.variant.image, item.variant.title, key]);

  const scrollToSpotlightSection = useCallback(
    (domId: string) => {
      const target = document.getElementById(domId);
      const scroller = scrollContainerRef?.current;
      if (!target) return;
      if (scroller) {
        const scrollerRect = scroller.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();
        const top = scroller.scrollTop + (targetRect.top - scrollerRect.top) - 48;
        scroller.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      } else {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [scrollContainerRef]
  );

  const goToHighlight = useCallback(
    (nextIdx: number) => {
      const count = highlightSlides.length;
      if (count === 0) return;
      const wrapped = ((nextIdx % count) + count) % count;
      setHighlightIdx(wrapped);

      const track = highlightsTrackRef.current;
      const cardEl = track?.children[wrapped] as HTMLElement | undefined;
      if (track && cardEl) {
        isProgrammaticScrollRef.current = true;
        if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
        const targetLeft = cardEl.offsetLeft - (track.clientWidth - cardEl.clientWidth) * 0.5;
        track.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
        syncTimerRef.current = window.setTimeout(() => {
          isProgrammaticScrollRef.current = false;
        }, 520);
      }
    },
    [highlightSlides.length]
  );

  useEffect(() => {
    return () => {
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    };
  }, []);

  // Pausa auto-play do carrossel Destaques quando sai da viewport
  useEffect(() => {
    const el = highlightsSectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(
      (entries) => {
        setIsHighlightsInView(entries.some((e) => e.isIntersecting));
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Auto-avanço 5s apenas quando visível e ativo
  useEffect(() => {
    if (!isHighlightPlaying || !isHighlightsInView || highlightSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      goToHighlight(highlightIdx + 1);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [goToHighlight, highlightIdx, highlightSlides.length, isHighlightPlaying, isHighlightsInView]);

  // GSAP ScrollTrigger no scroller real do modal (AppleCatalogModal)
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof window === 'undefined') return;

    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      if (progressLineRef.current) {
        progressLineRef.current.style.transform = 'scaleX(1)';
      }
      return;
    }

    const scroller = scrollContainerRef?.current ?? undefined;
    if (scroller && !hasPendingRestoreScroll) {
      scroller.scrollTop = 0;
    }
    let refreshRaf = 0;

    const ctx = gsap.context(() => {
      // 1. Barra de progresso contínua na sub-barra sticky
      if (progressLineRef.current) {
        gsap.to(progressLineRef.current, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: root,
            scroller,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
          },
        });
      }

      // 2. Hero 3-Layer Z-Interleaving Parallax
      const heroSection = root.querySelector<HTMLElement>('[data-sp-hero]');
      if (heroSection && heroWordRef.current && heroRenderRef.current) {
        gsap.to(heroWordRef.current, {
          y: 68,
          scale: 1.15,
          opacity: 0.22,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSection,
            scroller,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6,
          },
        });
        gsap.to(heroRenderRef.current, {
          y: -26,
          scale: 0.96,
          ease: 'none',
          scrollTrigger: {
            trigger: heroSection,
            scroller,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.6,
          },
        });
      }

      // 3. Manifesto com opacidade progressiva no scroll (padrão apple.com/br/iphone-18-pro)
      gsap.utils.toArray<HTMLElement>('[data-sp-manifesto-line]', root).forEach((line) => {
        gsap.fromTo(
          line,
          { opacity: 0.24, y: 12 },
          {
            opacity: 1,
            y: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: line,
              scroller,
              start: 'top 84%',
              end: 'top 46%',
              scrub: 0.4,
            },
          }
        );
      });

      // 4. Linhas hairline desenhadas no scroll
      gsap.utils.toArray<HTMLElement>('[data-sp-hairline]', root).forEach((rule) => {
        gsap.fromTo(
          rule,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.75,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: rule,
              scroller,
              start: 'top 88%',
              once: true,
              fastScrollEnd: true,
            },
          }
        );
      });

      // 5. Reveals de seções e cards (once + fastScrollEnd + clearProps)
      gsap.utils.toArray<HTMLElement>('[data-sp-reveal]', root).forEach((el, idx) => {
        const delayAttr = Number(el.dataset.spDelay ?? '0');
        gsap.fromTo(
          el,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.68,
            delay: delayAttr || (idx % 3) * 0.05,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              scroller,
              start: 'top 94%',
              once: true,
              fastScrollEnd: true,
            },
          }
        );
      });

      // 6. Barras de acento colorido dos cards de Engenharia
      gsap.utils.toArray<HTMLElement>('[data-sp-accent-bar]', root).forEach((bar, idx) => {
        gsap.fromTo(
          bar,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 0.65,
            delay: idx * 0.09,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: bar,
              scroller,
              start: 'top 88%',
              once: true,
              fastScrollEnd: true,
            },
          }
        );
      });

      // 7. Sincronização de âncora ativa na sub-barra sticky
      SUBNAV_ANCHORS.forEach((anchor) => {
        const secEl = root.querySelector<HTMLElement>(`#${anchor.domId}`);
        if (!secEl) return;
        ScrollTrigger.create({
          trigger: secEl,
          scroller,
          start: 'top 42%',
          end: 'bottom 42%',
          onEnter: () => setActiveSection(anchor.id),
          onEnterBack: () => setActiveSection(anchor.id),
        });
      });
    }, root);

    refreshRaf = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(refreshRaf);
      ctx.revert();
    };
  }, [key, scrollContainerRef]);

  const handleTrackScroll = () => {
    if (isProgrammaticScrollRef.current) return;
    const track = highlightsTrackRef.current;
    if (!track || track.children.length === 0) return;
    const centerX = track.scrollLeft + track.clientWidth * 0.5;
    let closest = highlightIdx;
    let bestDist = Infinity;
    for (let i = 0; i < track.children.length; i++) {
      const child = track.children[i] as HTMLElement;
      const childCenter = child.offsetLeft + child.clientWidth * 0.5;
      const dist = Math.abs(childCenter - centerX);
      if (dist < bestDist) {
        bestDist = dist;
        closest = i;
      }
    }
    if (closest !== highlightIdx) {
      setHighlightIdx(closest);
    }
  };

  return (
    <div ref={rootRef} className="min-h-full bg-[#000000] text-[#F5F5F7] selection:bg-[#0071E3] selection:text-white">
      {/* Sub-barra sticky estilo Apple.com/br/iphone-18-pro/ (Explorar | Âncoras | Comprar) */}
      <div className="sticky top-0 z-30 bg-[#121214]/95 md:bg-[#121214]/[0.84] md:backdrop-blur-xl border-b border-white/[0.1] px-4 sm:px-6">
        <div className="max-w-[1160px] mx-auto h-12 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBackToCatalog}
              className="h-8 px-2.5 -ml-2 rounded-full hover:bg-white/10 inline-flex items-center gap-1 text-[12px] font-medium text-[#2997FF] transition-colors cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Catálogo</span>
            </button>
            <span className="text-white/20 hidden sm:inline">|</span>
            <span className="text-[14px] sm:text-[15px] font-semibold tracking-[-0.02em] text-white truncate">
              {item.variant.title}
            </span>
          </div>

          <nav aria-label="Seções do modelo" className="hidden lg:flex items-center gap-6">
            {SUBNAV_ANCHORS.map((anchor) => {
              const active = activeSection === anchor.id;
              return (
                <button
                  key={anchor.id}
                  type="button"
                  onClick={() => scrollToSpotlightSection(anchor.domId)}
                  className={`text-[12px] font-medium transition-colors cursor-pointer ${
                    active ? 'text-white' : 'text-white/55 hover:text-white/90'
                  }`}
                >
                  {anchor.label}
                </button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <span className="hidden sm:inline lg:hidden text-[12px] font-medium text-white border-b-2 border-white py-3.5">
              Explorar
            </span>
            <button
              type="button"
              onClick={() => onSwitchToBuy(colorIdx)}
              className="h-7 px-3.5 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white text-[12px] font-medium transition-colors cursor-pointer"
            >
              Configurar e cotar
            </button>
            <button
              type="button"
              onClick={onCloseModal}
              aria-label="Fechar"
              className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Linha de progresso de leitura via ScrollTrigger */}
        <div
          ref={progressLineRef}
          aria-hidden="true"
          className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#2997FF] origin-left scale-x-0 pointer-events-none"
        />
      </div>

      {/* SEÇÃO 1: HERO CINEMATOGRÁFICO COM PARALLAX 3-LAYER Z-INTERLEAVED */}
      <section data-sp-hero className="relative overflow-hidden bg-[#000000] pt-12 sm:pt-20 pb-16 sm:pb-24 px-5 sm:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 68% 55% at 50% 42%, ${config.glowColor} 0%, rgba(0,0,0,0) 72%)`,
          }}
        />

        <div className="max-w-[1120px] mx-auto text-center relative z-10">
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: APPLE_EASE }}
            className="text-[40px] sm:text-[64px] font-semibold tracking-[-0.04em] leading-[1.03] text-white"
          >
            {item.variant.title}.
          </motion.h1>

          {/* Palco com Wordmark Gigante (parallax atrás do hardware) */}
          <div className="relative mt-6 sm:mt-8 h-[300px] sm:h-[430px] flex items-center justify-center">
            <div
              ref={heroWordRef}
              aria-hidden="true"
              className={`pointer-events-none select-none absolute inset-0 flex items-center justify-center ${
                config.heroBackdropWord.length >= 5
                  ? 'text-[clamp(62px,18.5vw,240px)]'
                  : 'text-[clamp(96px,25vw,270px)]'
              } font-bold tracking-[-0.06em] leading-none bg-gradient-to-b ${config.accentGradient} bg-clip-text text-transparent opacity-85 will-change-transform`}
            >
              {config.heroBackdropWord}
            </div>

            <div ref={heroRenderRef} className="relative z-10 h-[250px] sm:h-[380px] flex items-center justify-center will-change-transform">
              <motion.div
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.7, ease: APPLE_EASE }}
                className="h-full flex items-center justify-center"
              >
                <AppleColorMorphImage
                  src={activeColor.image}
                  alt={`${item.variant.title} — ${activeColor.name}`}
                  accentHex={activeColor.hex}
                  preloadUrls={colors.map((c) => c.image)}
                  imgClassName="max-h-[250px] sm:max-h-[380px] drop-shadow-[0_32px_64px_rgba(0,0,0,0.85)]"
                />
              </motion.div>
            </div>
          </div>

          {/* Seletor rápido de cores logo abaixo do Hero */}
          {colors.length > 1 && (
            <div className="mt-4 flex flex-col items-center gap-2.5">
              <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/[0.07] border border-white/[0.1]">
                {colors.map((c, idx) => {
                  const selected = idx === colorIdx;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setColorIdx(idx)}
                      aria-label={`Ver em ${c.name}`}
                      className={`relative before:content-[''] before:absolute before:-inset-2.5 w-5 h-5 rounded-full p-[2px] transition-transform cursor-pointer ${
                        selected ? 'ring-2 ring-white ring-offset-2 ring-offset-black scale-110' : 'opacity-80 hover:opacity-100'
                      }`}
                    >
                      <span
                        className="block w-full h-full rounded-full border border-white/20"
                        style={{ backgroundColor: c.hex }}
                      />
                    </button>
                  );
                })}
              </div>
              <span className="text-[12px] text-white/60">{activeColor.name}</span>
            </div>
          )}

          <p className="mt-6 text-[16px] sm:text-[20px] text-[#A1A1A6] max-w-2xl mx-auto leading-relaxed">
            {config.subheadline}
          </p>

          {(() => {
            const spCond = item.supportsLacrado ? 'lacrado' : 'seminovo';
            const resolved = resolveProductStartingPrice(item.variant.title, spCond, true);
            const spStart = resolved?.price;
            const spPricing = getProductPricing(
              item.variant.title,
              resolved?.condicao ?? spCond
            );
            if (!spStart?.precoPix) return null;
            const capsLine = (spPricing?.capacidades ?? [])
              .filter((c) => typeof c.precoPix === 'number')
              .map((c) => `${c.gb}: ${formatBRL(c.precoPix!)}`)
              .join(' · ');
            return (
              <div className="mt-4 space-y-1 text-center">
                <div className="text-[14px] sm:text-[15px] text-white/90 font-medium tabular-nums">
                  A partir de <strong>{formatBRL(spStart.precoPix)}</strong> no Pix
                  {spStart.precoCartao
                    ? ` · ou ${formatInstallment(spStart.precoCartao, PAYMENT_TERMS.maxInstallments)} no cartão`
                    : ''}
                </div>
                {capsLine && (
                  <div className="text-[11.5px] text-white/55 tabular-nums">
                    {capsLine}
                  </div>
                )}
              </div>
            );
          })()}

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onSwitchToBuy(colorIdx)}
              className="h-11 px-7 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white text-[14px] font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>Configurar e cotar</span>
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollToSpotlightSection('spotlight-highlights')}
              className="h-11 px-6 rounded-full bg-white/[0.09] hover:bg-white/[0.15] border border-white/[0.12] text-white text-[14px] font-medium transition-colors cursor-pointer"
            >
              Conhecer melhor
            </button>
          </div>
        </div>
      </section>

      {/* SEÇÃO 2: MANIFESTO SCROLL-SCRUBBED + 3 KPIS HAIRLINE */}
      <section className="bg-[#101012] border-t border-white/[0.08] py-16 sm:py-24 px-5 sm:px-8">
        <div className="max-w-[920px] mx-auto text-center">
          <p
            data-sp-manifesto-line
            className="text-[24px] sm:text-[38px] lg:text-[44px] font-semibold tracking-[-0.036em] leading-[1.12] text-white"
          >
            {config.manifesto}
          </p>
          {config.features[2] && (
            <p
              data-sp-manifesto-line
              className="mt-5 text-[18px] sm:text-[26px] font-medium tracking-[-0.025em] leading-[1.28] text-[#A1A1A6]"
            >
              {config.features[2].body}
            </p>
          )}

          <div
            data-sp-hairline
            aria-hidden="true"
            className="h-px bg-white/[0.12] origin-left my-10 sm:my-14"
          />

          <div className="grid grid-cols-3 gap-4 sm:gap-8 text-center">
            {config.bento.map((stat, idx) => (
              <div
                key={stat.eyebrow}
                data-sp-reveal
                data-sp-delay={String(idx * 0.08)}
              >
                <div className="text-[10.5px] sm:text-[12px] font-medium text-[#A1A1A6] tracking-[0.02em]">
                  {stat.eyebrow}
                </div>
                <div className="mt-2 text-[22px] sm:text-[38px] lg:text-[42px] font-semibold tracking-[-0.04em] leading-none text-white">
                  {stat.metric}
                </div>
                <div className="mt-2 text-[11px] sm:text-[13.5px] font-medium text-white/75 leading-snug">
                  {stat.title}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SEÇÃO 3: CARROSSEL HORIZONTAL "DESTAQUES." COM PEEK LATERAL E CÁPSULA PLAY/PAUSE */}
      <section
        ref={highlightsSectionRef}
        id="spotlight-highlights"
        className="scroll-mt-14 bg-[#000000] border-t border-white/[0.08] py-16 sm:py-24 overflow-hidden"
      >
        <div className="max-w-[1140px] mx-auto px-5 sm:px-8 flex items-end justify-between gap-4 mb-8 sm:mb-10">
          <div data-sp-reveal>
            <h2 className="text-[32px] sm:text-[50px] font-semibold tracking-[-0.038em] leading-[1.05] text-white">
              Destaques.
            </h2>
            <p className="text-[14px] sm:text-[16px] text-[#A1A1A6] mt-2">
              Os avanços reais de hardware do {item.variant.title}.
            </p>
          </div>

          {highlightSlides.length > 1 && (
            <div className="hidden sm:flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setIsHighlightPlaying(false);
                  goToHighlight(highlightIdx - 1);
                }}
                aria-label="Destaque anterior"
                className="w-10 h-10 rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-white/[0.1] text-white inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsHighlightPlaying(false);
                  goToHighlight(highlightIdx + 1);
                }}
                aria-label="Próximo destaque"
                className="w-10 h-10 rounded-full bg-white/[0.08] hover:bg-white/[0.16] border border-white/[0.1] text-white inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>

        <div
          ref={highlightsTrackRef}
          onScroll={handleTrackScroll}
          className="flex gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory px-5 sm:px-[max(2rem,calc((100vw-1140px)/2+2rem))]"
        >
          {highlightSlides.map((slide, idx) => (
            <div
              key={slide.id}
              onClick={() => {
                if (idx !== highlightIdx) {
                  setIsHighlightPlaying(false);
                  goToHighlight(idx);
                }
              }}
              className="relative w-[88%] sm:w-[78%] lg:w-[74%] max-w-[860px] aspect-[16/10] sm:aspect-[16/9] shrink-0 snap-center rounded-[28px] overflow-hidden bg-[#141416] border border-white/[0.08] cursor-pointer"
            >
              <img
                src={slide.image}
                alt={slide.caption}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(0,0,0,0.72) 0%, rgba(0,0,0,0.18) 44%, rgba(0,0,0,0.68) 100%)',
                }}
              />
              <div className="absolute inset-x-0 top-0 p-6 sm:p-9 max-w-xl">
                <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-white/75">
                  {slide.eyebrow}
                </div>
                <h3 className="mt-1.5 text-[22px] sm:text-[32px] font-semibold tracking-[-0.03em] leading-[1.1] text-white">
                  {slide.title}
                </h3>
              </div>
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-9 flex items-end justify-between gap-4">
                <p className="text-[12.5px] sm:text-[14px] text-white/80 max-w-md line-clamp-2">
                  {slide.description}
                </p>
                <span className="hidden sm:inline-block text-[18px] font-semibold tracking-[-0.02em] text-white shrink-0">
                  {slide.metric}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Cápsula estilo Apple Play/Pause + dots */}
        {highlightSlides.length > 1 && (
          <div className="mt-7 flex items-center justify-center gap-2.5 px-5">
            <div className="h-10 px-4 rounded-full bg-[#1C1C1E] border border-white/[0.1] inline-flex items-center gap-2">
              {highlightSlides.map((slide, idx) => {
                const active = idx === highlightIdx;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    aria-label={`Ver destaque ${idx + 1}`}
                    onClick={() => {
                      setIsHighlightPlaying(false);
                      goToHighlight(idx);
                    }}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      active ? 'w-7 bg-white' : 'w-2 bg-white/35 hover:bg-white/60'
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              aria-label={isHighlightPlaying ? 'Pausar destaques' : 'Reproduzir destaques'}
              onClick={() => setIsHighlightPlaying((prev) => !prev)}
              className="w-10 h-10 rounded-full bg-[#1C1C1E] hover:bg-[#2C2C2E] border border-white/[0.1] text-white inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              {isHighlightPlaying ? (
                <Pause className="w-3.5 h-3.5 fill-white" />
              ) : (
                <Play className="w-3.5 h-3.5 fill-white ml-0.5" />
              )}
            </button>
          </div>
        )}
      </section>

      {/* SEÇÃO 4: "CONHECER MELHOR." (ACORDEÃO ANIMADO + CONTROLES VERTICAIS + PALCO AO VIVO) */}
      <section
        id="spotlight-closer-look"
        className="scroll-mt-14 bg-[#101012] py-16 sm:py-24 px-5 sm:px-8 border-t border-white/[0.08]"
      >
        <div className="max-w-[1140px] mx-auto">
          <div data-sp-reveal className="flex items-end justify-between gap-4 mb-10">
            <h2 className="text-[32px] sm:text-[48px] font-semibold tracking-[-0.035em] leading-[1.06] text-white">
              Conhecer melhor.
            </h2>

            {config.features.length > 1 && (
              <div className="hidden sm:flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  aria-label="Tópico anterior"
                  onClick={() => {
                    const prev =
                      (activeFeatureIdx - 1 + config.features.length) % config.features.length;
                    setActiveFeatureId(config.features[prev].id);
                  }}
                  className="w-9 h-9 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/[0.1] text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Próximo tópico"
                  onClick={() => {
                    const next = (activeFeatureIdx + 1) % config.features.length;
                    setActiveFeatureId(config.features[next].id);
                  }}
                  className="w-9 h-9 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/[0.1] text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <div
            data-sp-reveal
            className="rounded-[32px] bg-[#141416] border border-white/[0.08] p-5 sm:p-8 lg:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            {/* Coluna Esquerda: Acordeão expansível fluido */}
            <div className="lg:col-span-5 space-y-2.5">
              {config.features.map((feat) => {
                const isActive = feat.id === activeFeature.id;
                return (
                  <button
                    key={feat.id}
                    type="button"
                    onClick={() => setActiveFeatureId(feat.id)}
                    className={`w-full text-left rounded-[22px] p-4 sm:p-5 border transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-[#1F1F23] border-white/[0.2] shadow-[0_12px_32px_rgba(0,0,0,0.4)]'
                        : 'bg-white/[0.03] border-white/[0.06] hover:bg-white/[0.06]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-[14px] font-semibold text-white">
                        {feat.label}
                      </span>
                      <span
                        className={`w-6 h-6 rounded-full inline-flex items-center justify-center text-[13px] transition-colors ${
                          isActive ? 'bg-white text-black' : 'bg-white/10 text-white/70'
                        }`}
                      >
                        {isActive ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : '+'}
                      </span>
                    </div>

                    <AnimatePresence initial={false}>
                      {isActive && (
                        <motion.div
                          key={`spotlight-feat-${feat.title}`}
                          initial={{ height: 0, opacity: 0 }}
                          animate={{
                            height: 'auto',
                            opacity: 1,
                            transition: { duration: 0.28, ease: APPLE_EASE },
                          }}
                          exit={{
                            height: 0,
                            opacity: 0,
                            transition: { duration: 0.2, ease: APPLE_EASE },
                          }}
                          className="overflow-hidden"
                        >
                          <div className="mt-3 pt-3 border-t border-white/[0.08] space-y-1.5">
                            <div className="text-[15px] font-semibold text-white">{feat.title}</div>
                            <p className="text-[13px] text-[#A1A1A6] leading-relaxed">{feat.body}</p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </button>
                );
              })}
            </div>

            {/* Coluna Direita: Palco Dinâmico com crossfade e zoom óptico */}
            <div className="lg:col-span-7">
              <div className="relative rounded-[26px] bg-[#09090B] border border-white/[0.07] min-h-[340px] sm:min-h-[430px] flex flex-col items-center justify-center overflow-hidden p-6 sm:p-10">
                <AnimatePresence mode="wait">
                  {activeFeature.mode === 'sizes' && config.hasTwoSizes ? (
                    <motion.div
                      key="stage-sizes"
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1, transition: { duration: 0.35, ease: APPLE_EASE } }}
                      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.2 } }}
                      className="w-full flex flex-col items-center justify-center gap-6"
                    >
                      <div className="flex items-end justify-center gap-6 sm:gap-12 w-full pt-4">
                        <div className="flex flex-col items-center gap-3">
                          <div className="h-[195px] sm:h-[255px] flex items-end justify-center">
                            <div className="h-[88.5%] w-[140px] sm:w-[190px] flex items-end justify-center">
                              <AppleColorMorphImage
                                src={activeColor.image}
                                alt={config.hasTwoSizes.smallLabel}
                                accentHex={activeColor.hex}
                                imgClassName="max-h-full drop-shadow-[0_20px_38px_rgba(0,0,0,0.75)]"
                              />
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="text-[15px] font-semibold text-white">
                              {config.hasTwoSizes.smallInch}
                            </div>
                            <div className="text-[11px] text-[#A1A1A6]">
                              {config.hasTwoSizes.smallLabel} · {config.hasTwoSizes.smallMm}
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col items-center gap-3">
                          <div className="h-[195px] sm:h-[255px] flex items-end justify-center">
                            <div className="h-full w-[155px] sm:w-[210px] flex items-end justify-center">
                              <AppleColorMorphImage
                                src={activeColor.image}
                                alt={config.hasTwoSizes.largeLabel}
                                accentHex={activeColor.hex}
                                imgClassName="max-h-full drop-shadow-[0_24px_44px_rgba(0,0,0,0.85)]"
                              />
                            </div>
                          </div>
                          <div className="text-center">
                            <div className="text-[15px] font-semibold text-white">
                              {config.hasTwoSizes.largeInch}
                            </div>
                            <div className="text-[11px] text-[#A1A1A6]">
                              {config.hasTwoSizes.largeLabel} · {config.hasTwoSizes.largeMm}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="px-3.5 py-1.5 rounded-full bg-white/[0.08] border border-white/[0.1] text-[11px] text-white/80">
                        Proporção real lado a lado · mesmo chip e câmeras Pro nos dois tamanhos
                      </div>
                    </motion.div>
                  ) : activeFeature.mode === 'editorial' && activeFeature.editorialImage ? (
                    <motion.div
                      key={`stage-ed-${activeFeature.id}`}
                      initial={{ opacity: 0, scale: 1.04 }}
                      animate={{ opacity: 1, scale: 1, transition: { duration: 0.45, ease: APPLE_EASE } }}
                      exit={{ opacity: 0, transition: { duration: 0.2 } }}
                      className="absolute inset-0"
                    >
                      <img
                        src={activeFeature.editorialImage}
                        alt={activeFeature.title}
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/80 via-black/30 to-transparent"
                      />
                      <div className="absolute bottom-4 left-5 right-5 text-[12px] font-medium text-white/85">
                        {activeFeature.title}
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="stage-colors"
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1, transition: { duration: 0.35, ease: APPLE_EASE } }}
                      exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.2 } }}
                      className="w-full flex flex-col items-center justify-center gap-6"
                    >
                      <div className="h-[230px] sm:h-[290px] flex items-center justify-center">
                        <AppleColorMorphImage
                          src={activeColor.image}
                          alt={`${item.variant.title} — ${activeColor.name}`}
                          accentHex={activeColor.hex}
                          preloadUrls={colors.map((c) => c.image)}
                          imgClassName="max-h-[230px] sm:max-h-[290px] drop-shadow-[0_24px_48px_rgba(0,0,0,0.8)]"
                        />
                      </div>
                      {colors.length > 1 && (
                        <div className="flex flex-wrap items-center justify-center gap-2">
                          {colors.map((c, idx) => (
                            <button
                              key={c.name}
                              type="button"
                              onClick={() => setColorIdx(idx)}
                              className={`px-3 py-1.5 rounded-full text-[12px] font-medium inline-flex items-center gap-2 border transition-all cursor-pointer ${
                                idx === colorIdx
                                  ? 'bg-white text-black border-white'
                                  : 'bg-white/[0.06] text-white/80 border-white/[0.1] hover:bg-white/[0.12]'
                              }`}
                            >
                              <span
                                className="w-3 h-3 rounded-full border border-black/20"
                                style={{ backgroundColor: c.hex }}
                              />
                              <span>{c.name}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SEÇÃO 5: ENGENHARIA (CÂMERA · CHIP · BATERIA COM BARRAS DE ACENTO SCROLLTRIGGER) */}
      <section
        id="spotlight-engineering"
        className="scroll-mt-14 bg-[#000000] py-16 sm:py-24 px-5 sm:px-8 border-t border-white/[0.08]"
      >
        <div className="max-w-[1140px] mx-auto">
          <div data-sp-reveal className="mb-10">
            <h2 className="text-[32px] sm:text-[48px] font-semibold tracking-[-0.035em] leading-[1.06] text-white">
              Engenharia de ponta.
            </h2>
            <p className="text-[14px] sm:text-[16px] text-[#A1A1A6] mt-2">
              Desempenho, óptica e autonomia calibrados na prática.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {config.bento.map((card, idx) => {
              const barColor =
                card.icon === 'camera'
                  ? '#2997FF'
                  : card.icon === 'chip'
                  ? '#FF9F68'
                  : '#30D158';
              return (
                <div
                  key={card.title}
                  data-sp-reveal
                  data-sp-delay={String(idx * 0.09)}
                  className="relative overflow-hidden rounded-[28px] bg-[#141416] border border-white/[0.08] p-7 flex flex-col justify-between gap-6"
                >
                  <div
                    data-sp-accent-bar
                    aria-hidden="true"
                    className="absolute top-0 inset-x-0 h-[2px] origin-left"
                    style={{ backgroundColor: barColor }}
                  />
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-5">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#A1A1A6]">
                        {card.eyebrow}
                      </span>
                      {card.icon === 'camera' ? (
                        <Camera className="w-5 h-5 text-[#2997FF]" />
                      ) : card.icon === 'chip' ? (
                        <Cpu className="w-5 h-5 text-[#FF9F68]" />
                      ) : (
                        <BatteryCharging className="w-5 h-5 text-[#30D158]" />
                      )}
                    </div>

                    <div className="text-[36px] sm:text-[42px] font-semibold tracking-[-0.04em] leading-none text-white">
                      {card.metric}
                    </div>

                    <h3 className="text-[18px] font-semibold tracking-[-0.02em] leading-[1.3] text-white mt-3">
                      {card.title}
                    </h3>
                    <p className="text-[13px] text-[#A1A1A6] leading-relaxed mt-2">
                      {card.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SEÇÃO 6: COMPARATIVO DE EVOLUÇÃO (CONTAINER ELEVADO + TRANSIÇÃO AO TROCAR) */}
      <section
        id="spotlight-upgrade"
        className="scroll-mt-14 py-16 sm:py-24 px-5 sm:px-8 border-t border-white/[0.08] bg-[#000000]"
      >
        <div
          data-sp-reveal
          className="max-w-[1140px] mx-auto rounded-[32px] bg-[#161618] border border-white/[0.08] p-6 sm:p-10"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <h2 className="text-[32px] sm:text-[48px] font-semibold tracking-[-0.035em] leading-[1.06] text-white">
                Seu próximo salto.{' '}
                <span className="text-[#A1A1A6]">Compare na prática.</span>
              </h2>
              <p className="text-[14px] sm:text-[15px] text-[#A1A1A6] mt-2">
                Veja o que evolui ao sair do seu aparelho atual para o {item.variant.title}.
              </p>
            </div>

            {config.upgrades.length > 1 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[12px] text-[#A1A1A6] mr-1">Seu aparelho atual:</span>
                {config.upgrades.map((u, idx) => (
                  <button
                    key={u.fromModel}
                    type="button"
                    onClick={() => setUpgradeIdx(idx)}
                    className={`h-9 px-4 rounded-full text-[12px] font-medium border transition-all cursor-pointer ${
                      idx === upgradeIdx
                        ? 'bg-white text-black border-white'
                        : 'bg-white/[0.06] text-white/80 border-white/[0.12] hover:bg-white/[0.12]'
                    }`}
                  >
                    {u.fromModel}
                  </button>
                ))}
              </div>
            )}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeUpgrade.fromModel}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.28, ease: APPLE_EASE } }}
              exit={{ opacity: 0, y: -6, transition: { duration: 0.18 } }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {activeUpgrade.tiles.map((tile) => (
                <div
                  key={tile.label}
                  className="rounded-[22px] bg-[#0A0A0C] border border-white/[0.07] p-6 space-y-2"
                >
                  <div className="text-[12px] font-medium text-[#A1A1A6]">{tile.label}</div>
                  <div className="text-[24px] sm:text-[26px] font-semibold tracking-[-0.03em] text-white leading-tight">
                    {tile.value}
                  </div>
                  <p className="text-[12.5px] text-[#86868B] leading-relaxed">{tile.note}</p>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* SEÇÃO 7: POR QUE COMPRAR NA IPLEASE® + CTA FINAL */}
      <section className="py-16 sm:py-24 px-5 sm:px-8 border-t border-white/[0.08] bg-[#000000]">
        <div className="max-w-[1140px] mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-12">
            <div data-sp-reveal data-sp-delay="0" className="rounded-[24px] bg-[#141416] border border-white/[0.08] p-6 flex flex-col gap-2.5">
              <ShieldCheck className="w-6 h-6 text-[#30D158] shrink-0" />
              <h3 className="text-[16px] font-semibold leading-[1.35] tracking-[-0.015em] [text-wrap:pretty] text-white">Procedência e garantia oficial</h3>
              <p className="text-[13px] text-[#A1A1A6] leading-[1.55]">
                Lacrados com 1 ano de garantia mundial Apple e verificação de IMEI na hora.
              </p>
            </div>
            <div data-sp-reveal data-sp-delay="0.08" className="rounded-[24px] bg-[#141416] border border-white/[0.08] p-6 flex flex-col gap-2.5">
              <RefreshCw className="w-6 h-6 text-[#2997FF] shrink-0" />
              <h3 className="text-[16px] font-semibold leading-[1.35] tracking-[-0.015em] [text-wrap:pretty] text-white">Troca Inteligente na hora</h3>
              <p className="text-[13px] text-[#A1A1A6] leading-[1.55]">
                Avalie seu iPhone ou Apple atual e use o valor direto na entrada do novo modelo.
              </p>
            </div>
            <div data-sp-reveal data-sp-delay="0.16" className="rounded-[24px] bg-[#141416] border border-white/[0.08] p-6 flex flex-col gap-2.5">
              <Truck className="w-6 h-6 text-[#FF9F68] shrink-0" />
              <h3 className="text-[16px] font-semibold leading-[1.35] tracking-[-0.015em] [text-wrap:pretty] text-white">Retirada SP ou envio Brasil</h3>
              <p className="text-[13px] text-[#A1A1A6] leading-[1.55]">
                Retire com atendimento em Jundiaí e Campo Limpo Paulista ou receba com envio segurado.
              </p>
            </div>
          </div>

          <div
            data-sp-reveal
            className="rounded-[32px] bg-gradient-to-br from-[#1C1C20] to-[#111114] border border-white/[0.1] p-8 sm:p-12 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
          >
            <div>
              <div className="text-[12px] font-medium text-[#A1A1A6] mb-1">
                <span className="font-light text-[#30D158]">i</span>
                <span className="font-semibold text-white">Please</span>® · Pronto para escolher o seu?
              </div>
              <h3 className="text-[26px] sm:text-[34px] font-semibold tracking-[-0.03em] leading-[1.12] text-white">
                Configure seu {item.variant.title}.
              </h3>
              <p className="text-[13.5px] text-[#A1A1A6] mt-1">
                {(() => {
                  const spCond = item.supportsLacrado ? 'lacrado' : 'seminovo';
                  const spStart = resolveProductStartingPrice(item.variant.title, spCond, true)?.price;
                  if (spStart?.precoPix) {
                    return `A partir de ${formatBRL(spStart.precoPix)} no Pix${
                      spStart.precoCartao
                        ? ` ou ${formatInstallment(spStart.precoCartao, PAYMENT_TERMS.maxInstallments)}`
                        : ''
                    } · Escolha cor, armazenamento e adicione à Sacola.`;
                  }
                  return 'Escolha cor, armazenamento, modalidade e adicione à sua Sacola iPlease®.';
                })()}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSwitchToBuy(colorIdx)}
              className="h-12 px-8 rounded-full bg-[#0071E3] hover:bg-[#0077ED] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 transition-colors cursor-pointer"
            >
              <span>Configurar e cotar</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
