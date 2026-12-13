import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Pause, Play } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/iplease';
import { LAB_REPAIR_DISCLAIMER, LAB_REPAIR_PRICING, type LabServicePricingGroup } from '../data/pricing';
import { formatBRL } from '../lib/pricingFormat';

interface IPleaseLabSectionProps {
  onOpenDrawer?: (presetModel?: string) => void;
}

const SERVICES = [
  {
    title: 'Tela e vidro',
    description: 'Troca de tela ou vidro preservando True Tone, brilho e toque original.',
  },
  {
    title: 'Bateria',
    description: 'Célula de alta densidade com troca rápida em bancada e calibração limpa.',
  },
  {
    title: 'Câmeras',
    description: 'Reparo de foco, estabilização óptica e troca do cristal de safira.',
  },
  {
    title: 'Placa Lógica e Face ID',
    description: 'Diagnóstico eletrônico e microssoldagem para aparelhos molhados ou sem sinal.',
  },
] as const;

export function IPleaseLabSection({ onOpenDrawer }: IPleaseLabSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const userPausedRef = useRef(false);
  const [isPaused, setIsPaused] = useState(false);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const [selectedServiceId, setSelectedServiceId] = useState<LabServicePricingGroup['id']>('tela');

  const activePricingGroup =
    LAB_REPAIR_PRICING.find((group) => group.id === selectedServiceId) ?? LAB_REPAIR_PRICING[0];

  // Só baixa o MP4 (2,4 MB) quando o usuário se aproxima da seção — evita baixar 4,9 MB no carregamento inicial
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldLoadVideo(true);
      return;
    }
    const loader = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoadVideo(true);
          loader.disconnect();
        }
      },
      { rootMargin: '500px 0px', threshold: 0.01 }
    );
    loader.observe(el);
    return () => loader.disconnect();
  }, []);

  // Reproduz/pausa automaticamente conforme visibilidade na viewport
  useEffect(() => {
    if (!shouldLoadVideo) return;
    const el = sectionRef.current;
    const vid = videoRef.current;
    if (!el || !vid || typeof IntersectionObserver === 'undefined') return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        if (visible && !userPausedRef.current) {
          vid.play().catch(() => {});
          setIsPaused(false);
        } else if (!visible) {
          vid.pause();
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [shouldLoadVideo]);

  const togglePlayback = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      userPausedRef.current = false;
      vid.play().catch(() => {});
      setIsPaused(false);
    } else {
      userPausedRef.current = true;
      vid.pause();
      setIsPaused(true);
    }
  };

  const whatsappUrl = buildWhatsAppUrl(
    'Olá, equipe iPlease! Preciso de assistência técnica especializada para o meu iPhone. Pode me passar como funciona o diagnóstico?',
  );

  return (
    <section
      id="assistencia"
      ref={sectionRef}
      aria-label="Assistência técnica especializada iPlease"
      className="bg-[#F5F5F7] text-[#1D1D1F] scroll-mt-20 sm:scroll-mt-24 pt-20 sm:pt-28 lg:pt-32 pb-14 sm:pb-28 overflow-x-clip"
    >
      <div className="w-full max-w-[1120px] mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-3 sm:gap-6 mb-6 sm:mb-12">
          <h2 className="text-[28px] sm:text-[44px] lg:text-[50px] font-semibold tracking-[-0.04em] leading-[1.06] text-[#1D1D1F] max-w-[660px]">
            <span className="font-light text-[#00A82D]">i</span>Please Lab.
            <br />
            <span className="text-[#6E6E73]">Assistência técnica especializada, por dentro.</span>
          </h2>

          <p className="text-[14px] sm:text-[16px] leading-[1.52] sm:leading-[1.58] text-[#6E6E73] max-w-[400px] lg:pb-1">
            Assistência técnica independente especializada em produtos Apple (não homologada pela Apple) em Jundiaí e Campo Limpo Paulista — peças de alta qualidade e preservação dos seus dados.
          </p>
        </div>

        <div className="relative w-full aspect-[16/9] rounded-[20px] sm:rounded-[34px] overflow-hidden bg-black shadow-[0_24px_60px_rgba(0,0,0,0.12)]">
          <video
            ref={videoRef}
            src={shouldLoadVideo ? '/videos/iphone-engenharia-apple.mp4' : undefined}
            poster="/videos/iphone-engenharia-poster.webp"
            loop
            muted
            playsInline
            preload="none"
            className="w-full h-full object-cover"
          />

          <button
            type="button"
            onClick={togglePlayback}
            aria-label={isPaused ? 'Reproduzir vídeo' : 'Pausar vídeo'}
            className="absolute bottom-3.5 right-3.5 sm:bottom-5 sm:right-5 w-10 h-10 rounded-full bg-black/50 hover:bg-black/75 text-white md:backdrop-blur-md border border-white/15 flex items-center justify-center transition-colors cursor-pointer"
          >
            {isPaused ? (
              <Play className="w-4 h-4 fill-white ml-0.5" />
            ) : (
              <Pause className="w-4 h-4 fill-white" />
            )}
          </button>
        </div>

        <div className="mt-4 sm:mt-8 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
          {SERVICES.map((service) => (
            <div
              key={service.title}
              className="rounded-[18px] sm:rounded-[22px] bg-white border border-black/[0.05] p-3.5 sm:p-6"
            >
              <h3 className="text-[14.5px] sm:text-[17px] font-semibold tracking-[-0.008em] [word-spacing:0.04em] leading-snug text-[#1D1D1F]">
                {service.title}
              </h3>
              <p className="mt-1.5 sm:mt-2 text-[12px] sm:text-[14px] leading-[1.45] sm:leading-[1.55] text-[#6E6E73]">
                {service.description}
              </p>
            </div>
          ))}
        </div>

        {/* Tabela de valores de referência da bancada (iPlease Lab) */}
        <div className="mt-5 sm:mt-7 rounded-[18px] sm:rounded-[22px] bg-white border border-black/[0.06] p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-black/[0.07]">
            <div>
              <h3 className="text-[16px] sm:text-[18px] font-semibold tracking-[-0.02em] text-[#1D1D1F]">
                Tabela de referência · Serviços iPlease Lab
              </h3>
              <p className="text-[12px] sm:text-[13px] text-[#6E6E73] mt-0.5">
                {activePricingGroup.subtitle}
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Serviços da assistência técnica"
              className="flex flex-wrap gap-1.5"
            >
              {LAB_REPAIR_PRICING.map((group) => {
                const active = group.id === activePricingGroup.id;
                return (
                  <button
                    key={group.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedServiceId(group.id)}
                    className={`min-h-[44px] sm:min-h-9 px-3.5 rounded-full text-[12px] font-medium border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#1D1D1F] text-white border-[#1D1D1F]'
                        : 'bg-[#F5F5F7] text-[#1D1D1F]/80 border-black/[0.06] hover:bg-black/[0.06]'
                    }`}
                  >
                    {group.title}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="divide-y divide-black/[0.06]">
            {activePricingGroup.rows.map((row) => (
              <div
                key={`${activePricingGroup.id}-${row.familia}`}
                className="py-3 sm:py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-4"
              >
                <div className="min-w-0">
                  <div className="text-[13.5px] sm:text-[14.5px] font-medium text-[#1D1D1F]">
                    {row.familia}
                  </div>
                  <div className="text-[11.5px] sm:text-[12px] text-[#6E6E73] mt-0.5">
                    Prazo estimado: {row.prazo} · Garantia: {row.garantia}
                  </div>
                </div>

                <div className="shrink-0 sm:text-right">
                  {row.aPartirDe !== null ? (
                    <span className="text-[13.5px] sm:text-[14.5px] font-semibold text-[#1D1D1F] tabular-nums">
                      A partir de {formatBRL(row.aPartirDe)}
                    </span>
                  ) : (
                    <span className="text-[12.5px] sm:text-[13px] font-medium text-[#0066CC]">
                      Confirmar via WhatsApp
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <p className="mt-3 pt-3 border-t border-black/[0.06] text-[11px] sm:text-[11.5px] text-[#6E6E73] leading-relaxed">
            {LAB_REPAIR_DISCLAIMER}
          </p>
        </div>

        <div className="mt-6 sm:mt-10 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-4">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="h-12 px-6 rounded-full bg-[#1D1D1F] hover:bg-black text-white text-[14px] font-medium tracking-[-0.01em] inline-flex items-center justify-center gap-2 transition-colors"
          >
            <span>Agendar diagnóstico no WhatsApp</span>
            <ArrowUpRight className="w-4 h-4 stroke-[2.1]" />
          </a>

          {onOpenDrawer && (
            <button
              type="button"
              onClick={() => onOpenDrawer('Troca por iPhone novo')}
              className="h-11 sm:h-auto text-[14px] font-medium text-[#1D1D1F]/75 hover:text-[#1D1D1F] transition-colors cursor-pointer px-1 text-center sm:text-left"
            >
              Prefere trocar por um novo? Simular avaliação →
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
