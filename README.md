# Chá de Cozinha · lista de presentes

Página estática com a lista de presentes do chá de cozinha, publicada no GitHub Pages.
Os preços são aproximados e se atualizam sozinhos uma vez por dia.

Endereço, depois de publicado: https://wilsoncaetanojr.github.io/cha-de-cozinha/

## Publicar pela primeira vez (GitHub Desktop)

1. No GitHub Desktop: **File → Add Local Repository…** e escolha esta pasta (`cha-de-cozinha`).
2. Clique em **Publish repository**. Nome: `cha-de-cozinha`. **Desmarque "Keep this code private"**: no plano gratuito, o GitHub Pages só funciona em repositório público.
3. No site do GitHub, no repositório: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
4. Em **Actions**, abra o workflow **"Site e preços"** e clique em **Run workflow**. Ele atualiza os preços e publica o site (leva uns 5 minutos).

Daí em diante, todo push na `main` publica o site, e todo dia às 6h (horário de Brasília) os preços são atualizados e o site é republicado.

## Editar o conteúdo

Tudo que é para trocar está marcado com `EDITAR` no `index.html`:

- **Nomes, data, horário e local:** no topo, no bloco "Quando/Onde" e no rodapé. Troque também o `<title>` e as tags `og:` no começo do arquivo.
- **Foto do casal (topo):** salve em `assets/img/fotos/casal.jpg` e troque o bloco `reserva-foto` do topo por `<img src="assets/img/fotos/casal.jpg" alt="Nome e Nome">`.
- **"Um pouco de nós":** mesma ideia, com até 3 fotos.
- **Contato:** link do WhatsApp no rodapé (`https://wa.me/55DDDNUMERO`).
- **Cores e fontes:** variáveis no começo de `assets/css/estilo.css`.
- **Prévia do WhatsApp:** `assets/img/og.jpg` (1200 × 630). Gerada a partir de `assets/img/og.svg`.

## A lista

`data/produtos.json` tem os 45 itens (nome, categoria e as opções de cada um, com ASIN, imagem e preço).
Os links para a Amazon são montados em `assets/js/lista.js` sempre com a tag de afiliado `achadin0cb8a3-20`.

Para incluir um item: adicione-o no JSON (o `id` não pode repetir e a `categoria` deve ser `potes`, `mesa`, `utensilios`, `facas` ou `casa`), rode `npm run imagens` para baixar a foto e `npm test` para conferir.

## Preços

- `npm run precos` lê o preço de cada produto e grava no JSON. Se a Amazon bloquear um produto, o preço anterior é mantido; a data "atualizados em" só avança quando ao menos um preço é lido.
- O GitHub Actions faz isso todo dia (`.github/workflows/site.yml`). O resumo de cada execução mostra quantos preços foram lidos e quais foram bloqueados.
- A Amazon às vezes bloqueia os servidores do GitHub. Se isso acontecer com frequência, rode `npm run precos` no seu computador e faça commit do `data/produtos.json`.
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
data/produtos.json         lista e preços
scripts/                   atualização de preços e download de fotos
tests/                     testes (node --test)
docs/superpowers/          design e plano
```
