const HOMEPAGE_MARKDOWN = `# iPlease® — Loja Apple Especializada em iPhone Lacrado, Seminovo, MacBook e Assistência Técnica

> Especialistas em produtos Apple em Campo Limpo Paulista e Golden Office Jundiaí (SP), com mais de 900 pedidos realizados, parcelamento em até 18x, garantia real, upgrade com seu aparelho usado e envio seguro para todo o Brasil.

## Vitrine de Produtos Apple

### iPhones Lacrados (1 ano de garantia mundial Apple)
- **iPhone 18 Pro Max e iPhone 18 Pro** — Tela Super Retina XDR 120 Hz, Chip A20 Pro, acabamentos Bordô, Glacial, Prateado e Preto.
- **iPhone Duo Fold** — Tela dobrável 7,6" + tela externa 5,4", titânio grau 5, Branco-estrela e Céu Noturno.
- **iPhone 17 Pro Max, iPhone 17 Pro, iPhone Air, iPhone 17 e iPhone 17e** — Linha completa lacrada com disponibilidade imediata ou sob encomenda.
- **iPhone 16 Pro Max, iPhone 16 Pro, iPhone 16 Plus, iPhone 16 e iPhone 16e** — Modelos lacrados com garantia oficial Apple.

### iPhones Seminovos Selecionados
- Aparelhos revisados em bancada técnica própria com bateria verificada, Face ID e True Tone preservados e garantia real iPlease.
- Modelos disponíveis: iPhone 11, 12, 13, 14, 15, 16, 17 e 18 (linhas padrão, Plus, mini, Pro e Pro Max).

### Ecossistema Apple Completo
- **MacBook Pro e MacBook Air** — Chips Apple Silicon série M com alto desempenho e autonomia.
- **iPad Pro** — Tela Ultra Retina XDR OLED, compatível com Apple Pencil Pro.
- **Apple Watch Series 12 e Apple Watch Ultra** — Monitoramento avançado de saúde, treino e titânio.
- **AirPods Pro 3 e AirPods 4** — Cancelamento Ativo de Ruído, Áudio Adaptativo e estojo USB-C.

## Upgrade e Troca com seu Usado (Trade-in)
- Seu iPhone atual entra como parte do pagamento na compra do novo modelo lacrado ou seminovo.
- Comparador interativo na página inicial para simular ganho de bateria, câmera, tela 120 Hz e Apple Intelligence.

## Assistência Técnica Especializada Apple
- Bancada técnica própria em Jundiaí e Campo Limpo Paulista sem perda de dados:
  - Troca de tela e vidro preservando True Tone e brilho original.
  - Substituição de bateria de alta densidade com calibração limpa.
  - Reparo de câmeras, foco, estabilização óptica e cristal de safira.
  - Diagnóstico eletrônico de placa lógica, microssoldagem e Face ID.

## Unidades, Horários e Contato Oficial
- **Unidades presenciais**: Campo Limpo Paulista (SP) e Golden Office Jundiaí (SP).
- **Horário de atendimento**: Segunda a sábado, das 09h às 20h.
- **Pagamento**: Pix à vista ou parcelamento em até 18x no cartão.
- **Envio**: Entrega rápida na região de Jundiaí/SP e envio segurado para todo o Brasil.
- **WhatsApp Oficial**: [Atendimento iPlease (+55 11 95090-5981)](https://wa.me/5511950905981)
- **Instagram Oficial**: [@ipleaseoficial](https://www.instagram.com/ipleaseoficial/)

## Recursos para Agentes e Indexação
- [Resumo estruturado para LLMs (/llms.txt)](https://iplease.ryanncds.tech/llms.txt)
- [Mapa do site (/sitemap.xml)](https://iplease.ryanncds.tech/sitemap.xml)
- [Página inicial em HTML](https://iplease.ryanncds.tech/)
`;

export const config = {
  matcher: '/',
};

export default function middleware(request) {
  const accept = (request.headers.get('accept') || '').toLowerCase();
  if (accept.includes('text/markdown')) {
    return new Response(HOMEPAGE_MARKDOWN, {
      status: 200,
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
        'Vary': 'Accept',
        'Cache-Control': 'public, max-age=300, stale-while-revalidate=600',
      },
    });
  }
  return undefined;
}
