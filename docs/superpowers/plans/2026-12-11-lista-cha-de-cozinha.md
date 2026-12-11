# Lista do chá de cozinha: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Página estática da lista de presentes (estilo C, verde oliva) com 45 itens, preços aproximados atualizados diariamente por GitHub Action.

**Architecture:** HTML/CSS/JS puro servido pelo GitHub Pages. `data/produtos.json` é a única fonte da lista e é lido no navegador. Scripts Node sem dependências baixam as imagens (uma vez) e atualizam os preços (todo dia), com a leitura de preço isolada numa "fonte" trocável (`pagina` hoje, `api` no futuro).

**Tech Stack:** HTML5, CSS (variáveis, grid), JavaScript ES modules, Node 20 (`node:test`, `fetch` nativo), GitHub Actions, Google Fonts (Playfair Display, Outfit).

**Spec:** `docs/superpowers/specs/2026-12-11-lista-cha-de-cozinha-design.md`

## Global Constraints

- Link de produto: `https://www.amazon.com.br/dp/<ASIN>?tag=achadin0cb8a3-20`, montado só em `linkAfiliado()`.
- Sem dependências npm, sem build. `package.json` só com `"type": "module"` e scripts.
- Cores: oliva `#535B3B`, oliva escuro `#3F4529`, oliva claro `#8B935F`, off-white `#F4F0E6`, branco `#FFFEFB`, miolo `#E3D69E`, em variáveis CSS.
- Fontes: Playfair Display (títulos, itálico nos nomes) e Outfit (texto).
- Textos fixos: recado "Escolham um presente da lista, comprem onde preferirem e tragam no dia do chá."; aviso "Como associado da Amazon, recebemos por compras qualificadas."
- Categorias (ids e rótulos): `potes` Potes · `mesa` Mesa posta · `utensilios` Utensílios · `facas` Facas · `casa` Casa.
- Espaços reservados: "Nome & Nome", "Sábado · 00 de mês · 16h", "Nome do local", contato e fotos.
- `prefers-reduced-motion: reduce` desliga a abertura e as animações.

## Review Focus

1. Amazon devolve captcha, erro ou página sem preço: manter o preço anterior e não avançar `atualizadoEm` (Task 2 e 3).
2. Preço com milhar, como "1.234,56", deve virar 1234.56 (Task 2).
3. Opção sem preço (`null`): o card mostra "Ver preço na Amazon", nunca "R$ NaN" (Task 4).
4. Imagem que falhou no download: o card mostra uma flor no lugar, sem ícone quebrado (Task 5, verificação manual).
5. Abertura em celular lento: não pode bloquear a lista; pula com toque e some sozinha (Task 6, verificação manual).

## Estrutura de arquivos

```
index.html                     página (marcação, sprite SVG das flores)
assets/css/estilo.css          todo o visual
assets/js/lista.mjs            funções puras: linkAfiliado, formatarPreco, filtrarItens
assets/js/app.mjs              carrega o JSON e desenha filtros e cards
assets/js/animacoes.mjs        abertura, revelar ao rolar, parallax das flores
assets/img/produtos/<ASIN>.jpg imagens dos produtos (600 px)
assets/img/og.png              prévia do WhatsApp
data/produtos.json             lista + preços
scripts/lib/amazon.mjs         extrairPreco, extrairImagem, paginaBloqueada
scripts/fontes/pagina.mjs      buscarPreco(asin) lendo a página
scripts/atualizar-precos.mjs   aplicarPrecos + execução
scripts/baixar-imagens.mjs     baixa imagens que faltam
tests/*.test.mjs               node:test
.github/workflows/atualizar-precos.yml
```

---

### Task 1: Dados da lista

**Files:**
- Create: `data/produtos.json`, `package.json`, `.gitignore`
- Test: `tests/dados.test.mjs`

**Interfaces:**
- Produces: `{ atualizadoEm: string ISO, itens: [{ id, nome, categoria, opcoes: [{ asin, imagem, preco: number|null }] }] }`. `imagem` = `assets/img/produtos/<ASIN>.jpg`.

- [ ] **Step 1: Teste da forma dos dados**: `tests/dados.test.mjs` verifica que há 45 itens; ids únicos; `categoria` em {potes, mesa, utensilios, facas, casa}, com contagens 13/11/11/5/5; todo `asin` casa `/^[A-Z0-9]{10}$/`; o jogo americano tem 3 opções, argola 2 e porta-copos 2; `preco` é número > 0 ou null.
- [ ] **Step 2: Rodar `node --test tests/`**: esperado FAIL (arquivo não existe).
- [ ] **Step 3: Escrever `data/produtos.json`** a partir da planilha (nomes da coluna Item sem alteração, ordem da planilha, categoria pela tabela do spec, preço da coluna "Preço (10/12)" como valor inicial; itens com várias opções recebem o mesmo preço da planilha em cada opção até a primeira leitura). `package.json`: `{"name":"cha-de-cozinha","private":true,"type":"module","scripts":{"test":"node --test tests/","precos":"node scripts/atualizar-precos.mjs","imagens":"node scripts/baixar-imagens.mjs"}}`.
- [ ] **Step 4: Rodar `node --test tests/`**: esperado PASS.
- [ ] **Step 5: Commit** `feat: dados da lista a partir da planilha`.

### Task 2: Leitura da página da Amazon

**Files:**
- Create: `scripts/lib/amazon.mjs`, `scripts/fontes/pagina.mjs`
- Test: `tests/amazon.test.mjs`, `tests/fixtures/*.html` (trechos mínimos escritos à mão, não páginas inteiras)

**Interfaces:**
- Produces: `extrairPreco(html: string): number|null`, `extrairImagem(html: string, tamanho = 600): string|null`, `paginaBloqueada(html: string): boolean`, `buscarPreco(asin: string): Promise<{ preco: number } | null>`, `baixarPagina(asin: string): Promise<string|null>`.

- [ ] **Step 1: Testes**:
  - `extrairPreco` de `priceToPay ... a-price-whole">89<span class="a-price-decimal">,</span></span><span class="a-price-fraction">16` → `89.16`.
  - `a-price-whole">1.234<...>56` → `1234.56`.
  - sem `priceToPay`, mas com `id="corePrice_feature_div"` seguido de `class="a-offscreen">R$ 52,18` → `52.18`.
  - HTML sem preço → `null`.
  - `paginaBloqueada` é `true` para HTML com `validateCaptcha` ou "api-services-support@amazon.com"; `false` para a página normal.
  - `extrairImagem` de `<img ... id="landingImage" data-old-hires="https://m.media-amazon.com/images/I/61caPiaI40L._AC_SL1000_.jpg">` → `https://m.media-amazon.com/images/I/61caPiaI40L._AC_SL600_.jpg`; sem `data-old-hires`, usa o primeiro `"hiRes":"..."`; nada → `null`.
- [ ] **Step 2: Rodar testes**: esperado FAIL.
- [ ] **Step 3: Implementar.** `extrairPreco`: procura `priceToPay` e, nos 1500 caracteres seguintes, `a-price-whole">([\d.]+)<span class="a-price-decimal">,</span></span><span class="a-price-fraction">(\d{2})`; fallback no primeiro `a-offscreen">R$\s?([\d.]+,\d{2})` depois de `corePrice`. `extrairImagem` troca o sufixo `._…_.jpg` por `._AC_SL{tamanho}_.jpg`. `baixarPagina` usa `fetch` com User-Agent de Chrome desktop, `Accept-Language: pt-BR`, timeout de 20 s e retorna `null` se o status não for 200 ou se `paginaBloqueada`. `buscarPreco` = `baixarPagina` + `extrairPreco`.
- [ ] **Step 4: Rodar testes**: esperado PASS.
- [ ] **Step 5: Commit** `feat: leitura de preço e imagem da página da Amazon`.

### Task 3: Atualizar preços e baixar imagens

**Files:**
- Create: `scripts/atualizar-precos.mjs`, `scripts/baixar-imagens.mjs`
- Test: `tests/atualizar.test.mjs`

**Interfaces:**
- Consumes: `buscarPreco`, `baixarPagina`, `extrairImagem` (Task 2).
- Produces: `aplicarPrecos(dados, resultados: Map<asin, number|null>, agora: Date): { dados, lidos: number, falhas: string[] }` (função pura, exportada). `carregarFonte(nome = process.env.PRECO_FONTE ?? 'pagina')` importa `./fontes/<nome>.mjs`.

- [ ] **Step 1: Testes de `aplicarPrecos`**: preço lido substitui o anterior; `null` mantém o anterior e entra em `falhas`; `atualizadoEm` vira `agora.toISOString()` se `lidos > 0` e fica igual se `lidos === 0`; a entrada não é modificada.
- [ ] **Step 2: Rodar testes**: esperado FAIL.
- [ ] **Step 3: Implementar.** `atualizar-precos.mjs`: só executa o `main` quando chamado direto (`import.meta.url === pathToFileURL(process.argv[1]).href`); percorre os ASINs únicos com pausa aleatória de 3 a 6 s; grava o JSON com 2 espaços e quebra de linha final; imprime "lidos X de Y; bloqueados: …"; sai com código 0 mesmo com falhas. `baixar-imagens.mjs`: para cada opção sem arquivo em `imagem`, `baixarPagina` → `extrairImagem` → baixa e salva; lista as que falharam.
- [ ] **Step 4: Rodar testes**: esperado PASS.
- [ ] **Step 5: Rodar de verdade, daqui:** `npm run imagens` e depois `npm run precos`. Esperado: 50 imagens em `assets/img/produtos/` e "lidos" perto de 50. As que falharem continuam com o preço da planilha.
- [ ] **Step 6: Commit** `feat: atualização de preços e imagens dos produtos` (inclui imagens e JSON atualizado).

### Task 4: Funções da lista no navegador

**Files:**
- Create: `assets/js/lista.mjs`
- Test: `tests/lista.test.mjs`

**Interfaces:**
- Produces: `TAG = 'achadin0cb8a3-20'`, `CATEGORIAS = [{id:'todos',rotulo:'Todos'}, {id:'potes',rotulo:'Potes'}, {id:'mesa',rotulo:'Mesa posta'}, {id:'utensilios',rotulo:'Utensílios'}, {id:'facas',rotulo:'Facas'}, {id:'casa',rotulo:'Casa'}]`, `linkAfiliado(asin): string`, `formatarPreco(valor: number|null): string|null`, `filtrarItens(itens, categoria: string): item[]`, `formatarData(iso: string): string` ("DD/MM").

- [ ] **Step 1: Testes**: `linkAfiliado('B094S8TXCT') === 'https://www.amazon.com.br/dp/B094S8TXCT?tag=achadin0cb8a3-20'`; `formatarPreco(89.16) === 'R$ 89'`; `formatarPreco(1234.5) === 'R$ 1.235'`; `formatarPreco(null)` e `formatarPreco(NaN)` → `null`; `filtrarItens(itens,'todos')` devolve todos na ordem das categorias acima; `filtrarItens(itens,'facas')` só facas; `formatarData('2026-12-11T09:00:00Z') === '11/12'`.
- [ ] **Step 2: Rodar testes**: esperado FAIL.
- [ ] **Step 3: Implementar** com `Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 })` e data no fuso `America/Sao_Paulo`.
- [ ] **Step 4: Rodar testes**: esperado PASS.
- [ ] **Step 5: Commit** `feat: funções da lista`.

### Task 5: Página e cards

**Files:**
- Create: `index.html`, `assets/css/estilo.css`, `assets/js/app.mjs`

**Interfaces:**
- Consumes: `lista.mjs` (Task 4), `data/produtos.json` (Task 1).
- Produces: classes que a Task 6 anima: `.abertura`, `.topo`, `.flor-flutuante[data-velocidade]`, `.revelar` (recebe `.visivel`), `#lista` com os cards.

- [ ] **Step 1: `index.html`**: `lang="pt-BR"`, meta viewport, título "Chá de Cozinha · Nome & Nome", Open Graph (título, descrição, `assets/img/og.png`), Google Fonts com `display=swap`. Sprite SVG inline com os símbolos `flor-cinco`, `flor-camadas`, `botao`, `ramo` (desenhos originais). Seções na ordem do spec: abertura, topo (foto em círculo, nomes, data, flores, curva), bloco do chá (quando, onde + "ver no mapa", recado), lista (título, "preços aproximados · atualizados em DD/MM", barra de categorias fixa ao rolar, `#lista`), "Um pouco de nós" (3 espaços de foto), rodapé (nomes, agradecimento, contato reservado, aviso de afiliado). `<noscript>` com link para a planilha não é necessário: mensagem curta pedindo para ativar o JavaScript.
- [ ] **Step 2: `estilo.css`**: variáveis de cor, tipografia fluida com `clamp()`, grid de 2 colunas até 699 px, 3 de 700 a 1099 px e 4 a partir de 1100 px. Card branco com raio de 18 px e sombra suave; imagem quadrada com `object-fit: contain` sobre branco; botão oliva "Ver na Amazon"; seletor "Opção 1 / 2 / 3"; foco visível em todos os controles.
- [ ] **Step 3: `app.mjs`**: busca `data/produtos.json` (`cache: 'no-cache'`), desenha os botões de categoria (`aria-pressed`) e os cards. Imagem com `loading="lazy"`, `width`/`height` e `onerror`, que troca a imagem pelo símbolo de flor. O preço mostra `formatarPreco` + "aprox.", ou "Ver preço na Amazon" se for `null`. O link usa `target="_blank" rel="noopener sponsored"`, e o seletor de opção troca a imagem, o preço e o `href`. Se o JSON falhar, mostra uma mensagem amigável no lugar da lista.
- [ ] **Step 4: Verificar** com `python3 -m http.server 8080` no navegador do app, em 375 px e 1280 px: 45 cards; filtros funcionando; seletor de opções trocando o link; nenhum "NaN"; todo `href` com `tag=achadin0cb8a3-20` (conferir com `document.querySelectorAll('#lista a[href]')`).
- [ ] **Step 5: Commit** `feat: página e cards da lista`.

### Task 6: Animações

**Files:**
- Create: `assets/js/animacoes.mjs`
- Modify: `assets/css/estilo.css`, `index.html` (carregar o módulo)

**Interfaces:**
- Consumes: classes da Task 5.

- [ ] **Step 1: Abertura**: só se `localStorage['abertura-vista']` estiver vazio e sem `prefers-reduced-motion`. A flor se desenha (`stroke-dashoffset`, 1,2 s), se preenche e os nomes sobem (0,6 s); depois a cortina abre para cima (0,7 s) e o topo entra com as flores "desabrochando" em sequência. Clique, toque ou tecla pulam a abertura, que é removida do DOM ao fim. Nas outras visitas, o topo entra direto com a animação curta.
- [ ] **Step 2: Revelar ao rolar**: `IntersectionObserver` adiciona `.visivel` aos `.revelar`; os cards entram com atraso escalonado (máximo de 6 por vez).
- [ ] **Step 3: Parallax**: as `.flor-flutuante` se deslocam por `data-velocidade` com `requestAnimationFrame`, só enquanto o topo está visível, além de um leve balanço contínuo em CSS.
- [ ] **Step 4: Verificar** no navegador: a abertura roda uma vez; recarregar não repete; tocar pula; com "reduzir movimento" (emulado) tudo aparece sem animação; a rolagem fica fluida em 375 px.
- [ ] **Step 5: Commit** `feat: abertura animada e movimento das flores`.

### Task 7: Rotina diária, prévia e documentação

**Files:**
- Create: `.github/workflows/atualizar-precos.yml`, `assets/img/og.svg`, `assets/img/og.png`, `README.md`

- [ ] **Step 1: Workflow**: `on: schedule: cron '0 9 * * *'` (6h de Brasília) e `workflow_dispatch`; `permissions: contents: write`; `actions/checkout@v4`, `actions/setup-node@v4` (Node 20), `npm test`, `npm run precos`. Commit como `github-actions[bot]` com a mensagem `chore: atualiza preços` só se `git diff --quiet data/produtos.json` falhar. `env: PRECO_FONTE: pagina`.
- [ ] **Step 2: Prévia**: `og.svg` de 1200×630 (verde oliva, flores, "Chá de Cozinha", "Nome & Nome"), convertido em PNG com `qlmanage -t -s 1200 -o`. Se o PNG sair errado, remover `og:image` e avisar.
- [ ] **Step 3: README**: o que é; como rodar localmente; como editar nomes, data e fotos; como funciona a rotina diária; como publicar pelo GitHub Desktop (Pages na `main` pela raiz; permissão de escrita em Actions); como trocar para a fonte `api` no futuro.
- [ ] **Step 4: Verificar**: `npm test` passa; o YAML é válido (`ruby -ryaml -e 'YAML.load_file(".github/workflows/atualizar-precos.yml")'`).
- [ ] **Step 5: Commit** `feat: atualização diária de preços e documentação`.
