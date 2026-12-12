// Atualiza os preços de data/produtos.json. Roda todo dia pelo GitHub Actions.
// A fonte do preço é escolhida por PRECO_FONTE: "pagina" (padrão) ou, no futuro, "api".

import { appendFile } from 'node:fs/promises';
import { lerDados, gravarDados, asinsUnicos, pausa, executadoDireto } from './lib/arquivo.mjs';

// O job tem 20 minutos no GitHub Actions; parar de consultar aos 15 garante que o que foi lido é salvo.
const PRAZO_MS = 15 * 60_000;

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

/**
 * Consulta os ASINs um a um, com pausa entre as consultas, até acabar o prazo.
 * Devolve resultados (Map<asin, number|null>) e os ASINs que ficaram sem consulta.
 */
export async function lerPrecos(asins, buscarPreco, {
  prazoMs = PRAZO_MS, agora = Date.now, esperar = pausa, registrar = console.log,
} = {}) {
  const inicio = agora();
  const resultados = new Map();
  for (const [i, asin] of asins.entries()) {
    if (i > 0) await esperar();
    if (agora() - inicio >= prazoMs) {
      registrar(`prazo de ${prazoMs / 60_000} minutos atingido; ${asins.length - i} produtos ficam para amanhã`);
      return { resultados, pulados: asins.slice(i) };
    }
    const lido = await buscarPreco(asin);
    resultados.set(asin, lido?.preco ?? null);
    registrar(`${String(i + 1).padStart(2)}/${asins.length} ${asin} ${lido ? `R$ ${lido.preco}` : 'sem leitura'}`);
  }
  return { resultados, pulados: [] };
}

/** Texto do resumo da execução, em Markdown (vai para o log e para a página da execução no GitHub). */
export function resumo({ total, lidos, falhas, pulados }) {
  const linhas = ['### Preços'];
  linhas.push(lidos === 0
    ? `Lidos 0 de ${total}. A Amazon pode estar bloqueando as consultas hoje; amanhã a rotina tenta de novo.`
    : `Lidos ${lidos} de ${total}.`);
  if (falhas.length) linhas.push(`- Sem leitura, mantido o preço anterior: ${falhas.join(', ')}`);
  if (pulados.length) linhas.push(`- Não consultados (acabou o tempo), mantido o preço anterior: ${pulados.join(', ')}`);
  return linhas.join('\n');
}

export async function carregarFonte(nome = process.env.PRECO_FONTE ?? 'pagina') {
  return import(`./fontes/${nome}.mjs`);
}

async function main() {
  const fonte = await carregarFonte();
  const dados = await lerDados();
  const asins = asinsUnicos(dados);
  const { resultados, pulados } = await lerPrecos(asins, fonte.buscarPreco);

  const { dados: novo, lidos, falhas } = aplicarPrecos(dados, resultados, new Date());
  await gravarDados(novo);

  const texto = resumo({ total: asins.length, lidos, falhas, pulados });
  console.log(`\n${texto}`);
  if (process.env.GITHUB_STEP_SUMMARY) await appendFile(process.env.GITHUB_STEP_SUMMARY, `${texto}\n`);
}

if (executadoDireto(import.meta.url)) await main();
