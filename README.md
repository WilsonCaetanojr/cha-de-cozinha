# Chá de Cozinha · lista de presentes

Página estática com a lista de presentes do chá de cozinha, publicada no GitHub Pages.
Os preços são aproximados e se atualizam sozinhos uma vez por dia.

Endereço, depois de publicado: https://wilsoncaetanojr.github.io/cha-de-cozinha/

## Publicar pela primeira vez (GitHub Desktop)

1. No GitHub Desktop: **File → Add Local Repository…** e escolha esta pasta (`cha-de-cozinha`).
2. Clique em **Publish repository**. Nome: `cha-de-cozinha`. **Desmarque "Keep this code private"**: no plano gratuito, o GitHub Pages só funciona em repositório público.
   - Logo depois de publicar, o GitHub tenta rodar o workflow e **essa primeira execução falha** (aparece um X vermelho e pode chegar um e-mail), porque o Pages ainda não está ligado. É esperado: siga os passos abaixo.
3. No site do GitHub, no repositório: **Settings → Pages → Build and deployment → Source: GitHub Actions**. Só isso: **não clique** nos modelos de workflow que o GitHub sugere nessa tela, o projeto já tem o seu.
4. Em **Actions**, abra o workflow **"Site e preços"** e clique em **Run workflow**. Ele atualiza os preços e publica o site (leva uns 5 minutos).

Daí em diante, todo push na `main` publica o site, e todo dia às 6h (horário de Brasília) os preços são atualizados e o site é republicado.

## Editar o conteúdo

> **Antes de editar qualquer arquivo, clique em "Fetch origin" e depois em "Pull origin" no GitHub Desktop.** A rotina diária faz commit dos preços quase todo dia; sem puxar essas mudanças antes, você pode ter conflito ao enviar as suas.

O que ainda falta preencher está marcado com `EDITAR` no `index.html` (procure por essa palavra):

- **Data, horário e local:** no topo e no bloco "Quando/Onde".
- **Contato:** link do WhatsApp no rodapé (`https://wa.me/55DDDNUMERO`).

Já preenchido, caso queiram mudar:

- **Nomes do casal:** aparecem em 5 lugares do `index.html`: título da aba (`<title>`), `og:title` (prévia do WhatsApp), abertura animada, topo e rodapé.
- **Fotos:** ficam em `assets/img/fotos/`. `casal.jpg` é a do círculo do topo (quadrada, 600 × 600). Em "Um pouco de nós", `1.jpg`, `2.jpg` e `3.jpg` são verticais na proporção 3:4 (900 × 1200); a do meio (`2.jpg`) aparece mais alta no computador, com as laterais um pouco cortadas. Para trocar, substitua o arquivo mantendo nome e proporção, e ajuste o `alt` no `index.html`.
- **Cores e fontes:** variáveis no começo de `assets/css/estilo.css`.
- **Prévia do WhatsApp:** `assets/img/og.jpg` (1200 × 630), com a foto `casal.jpg` e os nomes. Se mudar a foto ou os nomes (texto em `assets/img/og.svg`), rode `npm run og` (no Mac). **Faça isso antes de mandar o link para alguém:** o WhatsApp guarda a prévia da primeira vez que o link é compartilhado e demora a atualizá-la.

## A lista

`data/produtos.json` tem todos os itens (nome, categoria e as opções de cada um, com ASIN, imagem e preço).
Os links para a Amazon são montados em `assets/js/lista.js` (`linkProduto`), sempre com a tag `achadin0cb8a3-20`.

Para incluir um item: adicione-o no JSON (o `id` não pode repetir e a `categoria` deve ser `potes`, `mesa`, `utensilios`, `facas` ou `casa`), rode `npm run imagens` para baixar a foto e `npm test` para conferir.

## Preços

- `npm run precos` lê o preço de cada produto e grava no JSON. Se a Amazon bloquear um produto, o preço anterior é mantido; a data "atualizados em" só avança quando ao menos um preço é lido.
- O GitHub Actions faz isso todo dia (`.github/workflows/site.yml`). A página de cada execução (em **Actions**) mostra um resumo: quantos preços foram lidos, quais ficaram sem leitura e quais não foram consultados por falta de tempo. Quem fica sem leitura mantém o preço anterior.
- A Amazon às vezes bloqueia os servidores do GitHub. Se isso acontecer com frequência, faça Pull origin, rode `npm run precos` no seu computador e faça commit do `data/produtos.json`.
- O GitHub desliga rotinas agendadas de repositórios sem atividade por 60 dias. Se isso acontecer, é só reativar em **Actions**.

### Trocar para a API oficial da Amazon (futuro)

A leitura do preço fica isolada em `scripts/fontes/`. Para usar a API:

1. Crie `scripts/fontes/api.mjs` exportando `buscarPreco(asin)`, que devolve `{ preco }` ou `null` (mesmo formato de `pagina.mjs`).
2. Guarde as credenciais em **Settings → Secrets and variables → Actions**.
3. No workflow, troque `PRECO_FONTE: pagina` por `PRECO_FONTE: api` e passe os secrets como variáveis de ambiente.

## Rodar no computador

Precisa de Node 20 ou mais novo.

```bash
npm test                         # testes
npm run og                       # gera a prévia do WhatsApp (macOS)
python3 -m http.server 8080      # abre em http://localhost:8080
```

## Estrutura

```
index.html                 página (textos, flores em SVG)
assets/css/estilo.css      visual
assets/js/lista.js         funções da lista (link, preço, filtros)
assets/js/app.js           desenha filtros e cards
assets/js/animacoes.js     abertura, entrada ao rolar, movimento das flores
assets/img/produtos/       fotos dos produtos
assets/img/fotos/          fotos do casal
data/produtos.json         lista e preços
scripts/                   atualização de preços e download de fotos
tests/                     testes (node --test)
docs/superpowers/          design e plano
```
