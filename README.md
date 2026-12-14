# iPlease — Vitrine e Catálogo Apple

Site e catálogo interativo da **iPlease®**, loja especializada em iPhones lacrados e seminovos, MacBook, iPad, Apple Watch, AirPods, troca com aparelho usado e assistência técnica em Campo Limpo Paulista e Jundiaí (SP).

**Site no ar:** [https://iplease.ryanncds.tech](https://iplease.ryanncds.tech)

## Stack

- **Front-end:** React 18, TypeScript e Vite
- **Estilo e animações:** Tailwind CSS, GSAP, Framer Motion e Lenis
- **3D:** Three.js, React Three Fiber e Drei (modelos `.glb` em `public/models/`)
- **Hospedagem:** Vercel (`vercel.json` com headers de segurança e rotas `/api/markdown-home` e `/api/not-found`)

## O que tem no projeto

- Catálogo completo de iPhones (lacrados e seminovos) e ecossistema Apple com seleção de cor, capacidade, disponibilidade e busca rápida.
- Simulador de troca com usado, sacola e fechamento de pedido direto pelo WhatsApp.
- Tabela de preços centralizada em `src/data/pricing.ts` (guia de edição em `PRECOS-COMO-ATUALIZAR.md`).
- Suporte a `Accept: text/markdown` na rota principal e manifesto `/llms.txt`.

## Rodando localmente

```bash
npm install
npm run dev
```

Para gerar o build de produção e testar localmente:

```bash
npm run build
npm run preview
```

## Direitos autorais e marcas

Código e materiais visuais deste repositório pertencem ao projeto e à **iPlease®**. Não há licença pública de redistribuição ou uso comercial sem autorização.

Apple, iPhone, MacBook, iPad, Apple Watch e AirPods são marcas registradas da Apple Inc., utilizadas apenas para identificação dos produtos comercializados pela loja.
