import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

export const RAIZ = fileURLToPath(new URL('../../', import.meta.url));
const ARQUIVO = new URL('../../data/produtos.json', import.meta.url);

export const lerDados = async () => JSON.parse(await readFile(ARQUIVO, 'utf8'));
export const gravarDados = (dados) => writeFile(ARQUIVO, JSON.stringify(dados, null, 2) + '\n');

export const opcoesDe = (dados) => dados.itens.flatMap((item) => item.opcoes);
export const asinsUnicos = (dados) => [...new Set(opcoesDe(dados).map((o) => o.asin))];

/** Espera um tempo aleatório entre min e max milissegundos, para não sobrecarregar a Amazon. */
export const pausa = (min = 3000, max = 6000) =>
  new Promise((ok) => setTimeout(ok, min + Math.random() * (max - min)));

/** true quando o módulo foi chamado direto pelo node, e não importado. */
export const executadoDireto = (metaUrl) => process.argv[1] && fileURLToPath(metaUrl) === process.argv[1];
