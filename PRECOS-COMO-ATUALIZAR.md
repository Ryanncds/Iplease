# Como atualizar os preços do site da iPlease®

Todo o sistema de preços do site (vitrine, configuradores, busca, comparador de troca, sacola, mensagem do WhatsApp e tabela da assistência técnica) lê **um único arquivo**:

`src/data/pricing.ts`

Você **não** precisa editar páginas ou componentes individuais. Mudou um número nesse arquivo, o site inteiro atualiza junto após publicar.

---

## 1. Como alterar o preço de um aparelho

Abra `src/data/pricing.ts` e localize a lista `PRODUCT_PRICING`. Cada aparelho tem a condição (`lacrado` ou `seminovo`) e as capacidades:

```ts
{
  id: 'iphone-17-pro-lacrado',
  modelo: 'iPhone 17 Pro',
  condicao: 'lacrado',
  capacidades: [
    { gb: '256 GB', precoPix: 7999, precoCartao: 8799, estoque: 'pronta-entrega' },
    { gb: '512 GB', precoPix: 9499, precoCartao: 10449, estoque: 'sob-encomenda' },
    { gb: '1 TB', precoPix: null, precoCartao: null, estoque: 'sob-encomenda' },
  ],
  atualizadoEm: '2026-12-13',
}
```

O que cada campo faz:
- **`precoPix`**: valor à vista no Pix em reais inteiros (ex.: `7999` aparece como `R$ 7.999`).
- **`precoCartao`**: valor total para parcelamento em até 18× no cartão (o site calcula automaticamente `18x de R$ ...` e exibe todas as bandeiras).
- **`null` (sem preço)**: se você escrever `null` em `precoPix` e `precoCartao`, o site mostra automaticamente **"Confirmar via WhatsApp"** naquela capacidade — sem quebrar nada.
- **`estoque`**:
  - `'pronta-entrega'` — disponível na loja/envio imediato;
  - `'sob-encomenda'` — disponível por encomenda;
  - `'esgotado'` — marca como indisponível no momento.
- **`atualizadoEm`**: data da última revisão (`'AAAA-MM-DD'`).

---

## 2. Como ajustar seminovos e faixas de Troca Inteligente

1. **Garantia e bateria dos seminovos** (`seminovo` dentro do item):
   - `garantiaMeses: 6` (padrão iPlease de 6 meses);
   - `condicaoDescricao: 'Bateria conforme estoque · Revisado 30 pontos · 6 meses de garantia'`.
2. **Faixa estimada de troca** (`TRADE_IN_ESTIMATES` no mesmo arquivo):
   - Cada modelo usado tem `min` e `max` (ex.: `min: 2000, max: 2450`).
   - O site sempre exibe o aviso de que o valor final é fechado apenas após avaliação presencial na loja.

---

## 3. Como alterar condições de pagamento (Pix, 18× e bandeiras)

No topo de `src/data/pricing.ts`, edite o bloco `PAYMENT_TERMS`:
- `maxInstallments`: número máximo de parcelas (atualmente `18`);
- `acceptedBrands`: bandeiras aceitas (`'Visa, Mastercard, Elo, Amex e Hipercard'`);
- `pixSummary` e `cardSummary`: textos exibidos nos modais e rodapé;
- `referenceDisclaimer`: aviso de que os valores são referências sujeitas à cotação do dia e estoque.

---

## 4. Como alterar a tabela da assistência técnica (iPlease Lab)

Ainda em `src/data/pricing.ts`, localize `LAB_REPAIR_PRICING`.
- Cada aba (`tela`, `bateria`, `cameras`, `placa`) possui linhas com:
  - `familia`: família do iPhone;
  - `aPartirDe`: preço inicial em reais (ou `null` para exibir **"Confirmar via WhatsApp"**);
  - `prazo`: prazo médio;
  - `garantia`: descrição da garantia da peça (varia conforme o fabricante).
- Logo abaixo está `LAB_REPAIR_DISCLAIMER` com o aviso de assistência técnica especializada independente (não homologada pela Apple).

---

## 5. Como testar e publicar depois de editar

1. Salve `src/data/pricing.ts`.
2. Rode no terminal da pasta do projeto:
   ```powershell
   npm run build
   ```
   Se finalizar sem erro, todos os valores já estão válidos no bundle.
3. Envie o commit para o repositório no GitHub/Vercel (ou rode um deploy Preview antes de promover para produção).
