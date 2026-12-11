// Baixa a foto principal de cada produto que ainda não tem imagem em assets/img/produtos/.
// Roda à mão, quando um item novo entra na lista.

import { access, mkdir, writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { lerDados, opcoesDe, pausa, RAIZ } from './lib/arquivo.mjs';
import { baixarPagina } from './fontes/pagina.mjs';
import { extrairImagem } from './lib/amazon.mjs';

const existe = (caminho) => access(caminho).then(() => true, () => false);

const dados = await lerDados();
const faltando = [];
for (const opcao of opcoesDe(dados)) {
  if (!(await existe(join(RAIZ, opcao.imagem)))) faltando.push(opcao);
}

const falhas = [];
for (const [i, opcao] of faltando.entries()) {
  const html = await baixarPagina(opcao.asin);
  const url = html && extrairImagem(html);
  const resposta = url && (await fetch(url).catch(() => null));
  if (resposta?.ok) {
    const destino = join(RAIZ, opcao.imagem);
    await mkdir(dirname(destino), { recursive: true });
    await writeFile(destino, Buffer.from(await resposta.arrayBuffer()));
    console.log(`${i + 1}/${faltando.length} ${opcao.asin} ok`);
  } else {
    falhas.push(opcao.asin);
    console.log(`${i + 1}/${faltando.length} ${opcao.asin} falhou`);
  }
  if (i < faltando.length - 1) await pausa();
}

console.log(`\n${faltando.length - falhas.length} de ${faltando.length} imagens baixadas; falharam: ${falhas.join(', ') || 'nenhuma'}`);
