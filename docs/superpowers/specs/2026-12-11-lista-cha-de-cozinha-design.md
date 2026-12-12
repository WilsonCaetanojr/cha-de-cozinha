# Lista de presentes do chá de cozinha: design

Data: 11/12/2026 · Status: aguardando aprovação

## Intenção

Uma página estática e bonita com a lista de presentes do chá de cozinha do casal. Os convidados recebem o link (quase sempre pelo WhatsApp, no celular), escolhem um item, compram onde preferirem e levam o presente no dia do chá. A página precisa transmitir o clima do casamento (branco/off-white e verde oliva, flores brancas, clássico contemporâneo) e causar boa impressão logo na abertura.

O acesso é baixo, então a hospedagem gratuita do GitHub Pages basta.

## Objetivos

- Mostrar os 45 itens da planilha "Lista do chá de cozinha" em cards com foto, nome, preço aproximado e link para a Amazon.
- Manter o preço próximo do atual com atualização automática diária, sem servidor.
- Visual no estilo C dos modelos: topo verde oliva com flores brancas, lista em off-white e uma abertura animada caprichada.
- Deixar espaços prontos para as fotos do casal, a serem enviadas depois.

## Fora do escopo agora

- Reserva ou marcação de presente pelo convidado: o casal controla "quem vai dar" por fora.
- Quantidade de cada item, colunas "Lava-louças", "Sugestão" e "Quem vai dar".
- Paleta e fotos definitivas: virão depois; o design deve facilitar a troca.
- API oficial da Amazon: fica preparada para entrar no futuro (ver Abordagens).
- Ler a planilha ao vivo: os itens são copiados uma vez para o repositório.

## O que seria um fracasso, mesmo funcionando

- A página demorar a abrir no 4G ou a animação atrasar o acesso à lista.
- Preço quebrado na tela (vazio, "NaN", zero) quando a Amazon bloquear a leitura.
- Algum link perder a tag de afiliado `achadin0cb8a3-20`.
- Ficar com cara de template genérico.

## Restrições

- Site 100% estático (HTML, CSS, JS), servido pelo GitHub Pages a partir da branch `main`, raiz do repositório. No plano gratuito, o repositório precisa ser público.
- Todos os links seguem o formato `https://www.amazon.com.br/dp/<ASIN>?tag=achadin0cb8a3-20`, exatamente como na planilha.
- O navegador não consegue ler a Amazon (bloqueio entre sites), por isso os preços ficam gravados num arquivo e são atualizados fora do navegador.
- A Amazon bloqueia acessos automáticos com frequência, especialmente vindos de servidores.

## Abordagens consideradas (preço)

1. **Rotina diária no GitHub lendo a página do produto (escolhida).** Um GitHub Action roda uma vez por dia, abre a página de cada produto, lê o preço e grava no arquivo de dados se mudou. Não tem custo nem configuração. O risco é a Amazon bloquear o servidor do GitHub em alguns dias, e aí o site mostra o último preço conhecido.
2. **Mesma rotina usando a API oficial da Amazon.** É o mais confiável e o que segue as regras do programa de afiliados. Depende da conta de afiliado ganhar acesso à API, o que o casal espera para breve. **Fica para o futuro:** o código de leitura de preço é isolado para que a troca seja só de uma "fonte".
3. **Atualização rodando no Mac do casal.** Usa a internet de casa (no teste, a Amazon respondeu normalmente), mas só atualiza quando o Mac está ligado. Descartada como principal; serve de plano B se a opção 1 for bloqueada demais.

O casal escolheu a 1, com a 2 prevista para depois.

## Decisões do casal

- Preço exibido como aproximado; fixo no arquivo, com atualização diária automática.
- A tag de afiliado é deles e permanece em todos os links.
- O convidado leva o presente no dia do chá, então a página tem um bloco com data, horário e local.
- Estilo visual C (verde oliva) e a estrutura de página mostrada no segundo modelo.
- Itens com mais de um link ("Opção 1 · 2 · 3") viram um card só, com seletor de opção.

## Estrutura da página

1. **Abertura** (cerca de 2,5 s, só na primeira visita; tocar na tela pula). Fundo verde oliva, uma flor branca se desenha no centro, depois se preenche, os nomes surgem e a tela se abre como uma cortina, revelando o topo.
2. **Topo:** "Chá de Cozinha", foto do casal em círculo, nomes em Playfair Display itálico e a data. Flores brancas espalhadas, com leve movimento ao rolar a página. Uma curva faz a transição para o off-white.
3. **Bloco do chá:** quando, onde (com link para o mapa) e o recado: "Escolham um presente da lista, comprem onde preferirem e tragam no dia do chá."
4. **Lista de presentes:** subtítulo "preços aproximados · atualizados em DD/MM" e botões de categoria fixos ao rolar (Todos, Potes, Mesa posta, Utensílios, Facas, Casa). Cards com 2 por linha no celular e 3 ou 4 no computador, surgindo em sequência ao rolar.
5. **Card:** foto do produto sobre branco, nome, "R$ 89 aprox." e botão "Ver na Amazon", que abre numa nova aba. Nos itens com opções, os botões "Opção 1 / 2 / 3" trocam a foto, o preço e o link.
6. **Um pouco de nós:** três espaços para fotos do casal.
7. **Rodapé:** nomes, agradecimento, contato para dúvidas (espaço reservado) e o aviso de afiliado exigido pela Amazon.

Nomes, data, horário, local, contato e fotos ficam como espaços reservados até o casal enviar. Atenção ao local: se o chá for na casa do casal, vale mostrar só o bairro e o link do mapa, porque a página é pública.

## Visual

- **Cores:** verde oliva `#535B3B` (escuro `#3F4529`, claro `#8B935F`), off-white `#F4F0E6`, branco `#FFFEFB` nos cards e um dourado suave `#E3D69E` só no miolo das flores. Ficam todas em variáveis CSS, para trocar fácil quando a paleta definitiva chegar.
- **Fontes (Google Fonts):** Playfair Display (títulos, itálico nos nomes) e Outfit (texto).
- **Flores:** desenhos SVG originais feitos à mão no código: flor de cinco pétalas, flor em camadas, botões e raminhos de folhas oliva. São mais detalhadas que nos modelos.
- **Movimento:** CSS e JavaScript puro, sem bibliotecas. Quem ativou "reduzir movimento" no aparelho vê tudo parado, sem a abertura.

## Dados

`data/produtos.json` é a única fonte da lista:

```json
{
  "atualizadoEm": "2026-12-11T09:00:00Z",
  "itens": [
    {
      "id": "potes-tampa-bambu",
      "nome": "Potes herméticos com tampa de bambu (kit c/ 4)",
      "categoria": "potes",
      "opcoes": [
        { "asin": "B094S8TXCT", "imagem": "assets/img/produtos/B094S8TXCT.jpg", "preco": 89.16 }
      ]
    }
  ]
}
```

O link é montado a partir do ASIN com a tag fixa, num único lugar do código. Os nomes vêm da coluna "Item" da planilha, sem alteração. A ordem segue a planilha dentro de cada categoria.

**Categorias (proposta, já mostrada ao casal):**

| Categoria | Itens |
|---|---|
| Potes | potes de bambu, pote para hortaliças, potes de tempero, bowls com tampa, bowls de vidro, kit de 6 Electrolux, organizadores (kit de 3), pote de 1,75 L, organizador de 2,3 L, organizador de 5 L, kit de 4 de 0,6 L, porta-ovos, porta-frios |
| Mesa posta | jogo americano, toalha de mesa, caminho de mesa, argola para guardanapo, porta-copos de pedra, jarra de suco, jogo de taças, canecas, pratos rasos, tábua de ardósia, potes de sobremesa |
| Utensílios | peneira, escorredor de macarrão, kit de utensílios de madeira, espátula para bolo, luva térmica, rolo de massa, descascador, medidores, colher bailarina, moedor de café, balança digital |
| Facas | faca santoku, faca para pão, faca para churrasco e frutas, afiador, chaira |
| Casa | pano de prato, porta papel toalha, tabletes para lava-louças, kit de tabletes com secante, cesto de roupa dobrável |

## Imagens dos produtos

São baixadas uma vez, a partir da página de cada produto (imagem principal), no tamanho de 600 px que a própria Amazon oferece, e salvas em `assets/img/produtos/<ASIN>.jpg`. Ficam no repositório, sem depender da Amazon para exibir. A rotina diária não baixa imagens de novo.

## Atualização diária de preços

- `scripts/atualizar-precos.mjs` (Node 20, sem dependências) lê `data/produtos.json` e consulta cada ASIN pela "fonte" configurada. Grava preço e data só quando a leitura dá certo.
- **Fonte "página"** (`scripts/fontes/pagina.mjs`): abre `amazon.com.br/dp/<ASIN>` com cabeçalhos de navegador e lê o preço principal de compra. Se encontrar captcha, erro ou nenhum preço, devolve "sem preço" e o valor anterior é mantido. Faz uma pausa de alguns segundos entre os produtos.
- **Fonte "api"** (futura, `scripts/fontes/api.mjs`): mesma interface, `buscarPreco(asin) → { preco } | null`. A escolha é feita pela variável `PRECO_FONTE`, e as credenciais vão nos "secrets" do GitHub.
- `.github/workflows/site.yml`: roda todo dia às 6h de Brasília e também pode ser disparado à mão. Faz commit de `data/produtos.json` só se algo mudou e, no mesmo workflow, publica o site no GitHub Pages. Um push na `main` só publica.
- A leitura para de consultar aos 15 minutos (o job tem 20) e salva o que já leu; os produtos que ficaram de fora mantêm o preço anterior e entram na próxima execução.
- `atualizadoEm` só avança quando ao menos um preço foi lido com sucesso. O resumo de cada execução, no log e na página da execução no GitHub, informa quantos preços foram lidos, quais ficaram sem leitura e quais não foram consultados.

## Prévia no WhatsApp

Título, descrição e imagem de prévia (Open Graph) para o link ficar bonito quando compartilhado. A imagem definitiva entra quando chegarem as fotos; até lá, uma arte com as flores e os nomes.

## Repositório

- Repositório git local em `~/Documents/GitHub/cha-de-cozinha`, branch `main`, com commits prontos. O casal publica pelo GitHub Desktop.
- Na publicação: repositório `cha-de-cozinha`, público, na conta `WilsonCaetanojr`. Depois, em Settings → Pages, escolher Source: GitHub Actions. Endereço: `https://wilsoncaetanojr.github.io/cha-de-cozinha/`.
- Na execução, decidimos que o workflow `.github/workflows/site.yml` faz as duas coisas: atualiza os preços e publica o site. Um commit feito pela própria rotina do GitHub pode não disparar a publicação a partir da branch; publicando no mesmo workflow, o site sempre sai com os preços novos.

## Escolhas minhas (para o casal conferir)

- Categorias e a distribuição dos itens (tabela acima).
- Preço arredondado para reais inteiros, com "aprox.".
- A abertura aparece só na primeira visita (lembrada pelo navegador) e pode ser pulada com um toque.
- Aviso de afiliado no rodapé: "Como associado da Amazon, recebemos por compras qualificadas." É exigência do programa.
- Os preços iniciais vêm da leitura de hoje, não da coluna de 10/12 da planilha. Se algum produto não for lido hoje, entra o preço da planilha. Nos itens com opções, cada opção tem o próprio preço.
- Nome do repositório `cha-de-cozinha`.

## Fica a critério de quem constrói

- Forma exata das flores, tempos e curvas das animações, dentro do clima mostrado nos modelos.
- Organização interna de CSS e JS.
- Testes do leitor de preço com um trecho de HTML de exemplo.
