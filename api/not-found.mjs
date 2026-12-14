export default function handler(req, res) {
  const rawPath = typeof req.query?.path === 'string' ? req.query.path : '';
  const requestedPath = rawPath ? `/${rawPath.replace(/^\/+/, '')}` : req.url || '/';

  const markdown = `# 404 — Página não encontrada (iPlease®)

O caminho solicitado (\`${requestedPath}\`) não existe em **https://iplease.ryanncds.tech**.

## Rotas válidas e recursos úteis
- [Página inicial da iPlease®](https://iplease.ryanncds.tech/) — Vitrine de iPhones lacrados e seminovos, Ecossistema Apple, comparador de upgrade e assistência técnica.
- [Resumo para agentes e LLMs (/llms.txt)](https://iplease.ryanncds.tech/llms.txt) — Catálogo, serviços, unidades e contato oficial em texto estruturado.
- [Mapa do site (/sitemap.xml)](https://iplease.ryanncds.tech/sitemap.xml) — Lista canônica de URLs públicas.
- [Atendimento oficial via WhatsApp](https://wa.me/5511950905981) — (+55 11 95090-5981).
`;

  res.status(404);
  res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
  res.setHeader('Vary', 'Accept');
  res.setHeader('Cache-Control', 'no-store');
  res.send(markdown);
}
