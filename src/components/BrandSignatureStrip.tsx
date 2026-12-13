import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from '../data/iplease';
import { HolidaySantaHat } from './HolidayAccent';

export function BrandSignatureStrip() {
  return (
    <section
      aria-label="Identidade iPlease"
      className="relative z-10 bg-white border-b border-black/[0.06] text-[#1D1D1F]"
    >
      <div className="max-w-[1380px] mx-auto px-5 sm:px-10 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Assinatura oficial e posicionamento da marca */}
          <div className="lg:col-span-5">
            <div className="inline-flex items-baseline text-[26px] sm:text-[30px] tracking-[-0.04em] text-[#1D1D1F] leading-none select-none">
              <span className="font-light text-[#00A82D]">i</span>
              <span className="font-semibold">Pleas</span>
              <span className="relative inline-block leading-none font-semibold">
                e
                <HolidaySantaHat
                  className="absolute rotate-[4deg]"
                  style={{ width: '0.74em', height: 'auto', top: '-0.06em', right: '-0.26em' }}
                />
              </span>
              <sup className="text-[0.44em] font-normal text-[#1D1D1F]/45 ml-1">®</sup>
            </div>

            <p className="mt-2.5 text-[13.5px] sm:text-[14.5px] leading-[1.55] text-[#6E6E73] max-w-[420px]">
              Aqui te ajudamos a realizar o seu sonho. Loja especializada Apple com atendimento
              presencial em SP e envio segurado para todo o Brasil.
            </p>
          </div>

          {/* Fatos reais da loja separados por hairline editorial */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-y-6 gap-x-5 sm:gap-0 sm:divide-x sm:divide-black/[0.08]">
            <div className="sm:px-5 first:sm:pl-0">
              <div className="text-[24px] sm:text-[26px] font-semibold tracking-[-0.03em] text-[#1D1D1F] leading-none">
                +900
              </div>
              <div className="mt-1.5 text-[12px] text-[#6E6E73] leading-snug">
                pedidos realizados
              </div>
            </div>

            <div className="sm:px-5">
              <div className="text-[24px] sm:text-[26px] font-semibold tracking-[-0.03em] text-[#1D1D1F] leading-none">
                2 lojas
              </div>
              <div className="mt-1.5 text-[12px] text-[#6E6E73] leading-snug">
                Jundiaí &amp; Campo Limpo
              </div>
            </div>

            <div className="sm:px-5">
              <div className="text-[24px] sm:text-[26px] font-semibold tracking-[-0.03em] text-[#1D1D1F] leading-none">
                30 pontos
              </div>
              <div className="mt-1.5 text-[12px] text-[#6E6E73] leading-snug">
                revisão em bancada
              </div>
            </div>

            <div className="sm:px-5">
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 text-[16px] sm:text-[17px] font-semibold tracking-[-0.025em] text-[#1D1D1F] hover:text-[#00A82D] transition-colors leading-none"
              >
                <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#00A82D] shrink-0" />
                <span>{INSTAGRAM_HANDLE}</span>
              </a>
              <div className="mt-2 text-[12px] text-[#6E6E73] leading-snug">
                estoque real todo dia
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
