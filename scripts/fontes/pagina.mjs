// Fonte de preço "pagina": lê a página pública do produto na Amazon.
// Uma futura fonte "api" (scripts/fontes/api.mjs) deve exportar o mesmo buscarPreco(asin).

import { extrairPreco, paginaBloqueada } from '../lib/amazon.mjs';

const CABECALHOS = {
  'User-Agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'pt-BR,pt;q=0.9,en;q=0.6',
};

/** HTML da página do produto, ou null se a Amazon recusar, bloquear ou demorar demais. */
export async function baixarPagina(asin) {
  try {
    const resposta = await fetch(`https://www.amazon.com.br/dp/${asin}`, {
      headers: CABECALHOS,
      signal: AbortSignal.timeout(20_000),
    });
    if (resposta.status !== 200) return null;
    const html = await resposta.text();
    return paginaBloqueada(html) ? null : html;
  } catch {
    return null;
  }
}

/** { preco } lido da página, ou null quando não foi possível ler. */
export async function buscarPreco(asin) {
  const html = await baixarPagina(asin);
  const preco = html ? extrairPreco(html) : null;
  return preco === null ? null : { preco };
}
