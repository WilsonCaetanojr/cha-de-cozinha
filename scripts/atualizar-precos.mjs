// Atualiza os preços de data/produtos.json. Roda todo dia pelo GitHub Actions.
// A fonte do preço é escolhida por PRECO_FONTE: "pagina" (padrão) ou, no futuro, "api".

import { lerDados, gravarDados, asinsUnicos, pausa, executadoDireto } from './lib/arquivo.mjs';

/**
 * Aplica os preços lidos sem alterar a entrada.
 * resultados: Map<asin, number|null>; null significa "não foi possível ler" e mantém o preço anterior.
 */
export function aplicarPrecos(dados, resultados, agora) {
  const novo = structuredClone(dados);
  for (const item of novo.itens) {
    for (const opcao of item.opcoes) {
      const preco = resultados.get(opcao.asin);
      if (typeof preco === 'number') opcao.preco = preco;
    }
  }
  const lidos = [...resultados.values()].filter((p) => typeof p === 'number').length;
  const falhas = [...resultados].filter(([, p]) => p === null).map(([asin]) => asin);
  if (lidos > 0) novo.atualizadoEm = agora.toISOString();
  return { dados: novo, lidos, falhas };
}

export async function carregarFonte(nome = process.env.PRECO_FONTE ?? 'pagina') {
  return import(`./fontes/${nome}.mjs`);
}

async function main() {
  const fonte = await carregarFonte();
  const dados = await lerDados();
  const asins = asinsUnicos(dados);
  const resultados = new Map();

  for (const [i, asin] of asins.entries()) {
    const lido = await fonte.buscarPreco(asin);
    resultados.set(asin, lido?.preco ?? null);
    console.log(`${String(i + 1).padStart(2)}/${asins.length} ${asin} ${lido ? `R$ ${lido.preco}` : 'sem leitura'}`);
    if (i < asins.length - 1) await pausa();
  }

  const { dados: novo, lidos, falhas } = aplicarPrecos(dados, resultados, new Date());
  await gravarDados(novo);
  console.log(`\nlidos ${lidos} de ${asins.length}; bloqueados ou sem preço: ${falhas.join(', ') || 'nenhum'}`);
}

if (executadoDireto(import.meta.url)) await main();
