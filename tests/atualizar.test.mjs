import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aplicarPrecos, lerPrecos, resumo } from '../scripts/atualizar-precos.mjs';

const base = () => ({
  atualizadoEm: '2026-12-10T12:00:00.000Z',
  itens: [
    { id: 'a', nome: 'A', categoria: 'potes', opcoes: [{ asin: 'AAAAAAAAAA', imagem: 'x', preco: 10 }] },
    {
      id: 'b', nome: 'B', categoria: 'mesa',
      opcoes: [
        { asin: 'BBBBBBBBB1', imagem: 'y', preco: 20 },
        { asin: 'BBBBBBBBB2', imagem: 'z', preco: 30 },
      ],
    },
  ],
});
const agora = new Date('2026-12-11T09:00:00.000Z');

test('preço lido substitui o anterior', () => {
  const { dados, lidos } = aplicarPrecos(base(), new Map([['AAAAAAAAAA', 12.5]]), agora);
  assert.equal(dados.itens[0].opcoes[0].preco, 12.5);
  assert.equal(lidos, 1);
});

test('preço não lido mantém o anterior e entra em falhas', () => {
  const resultados = new Map([['AAAAAAAAAA', 11], ['BBBBBBBBB1', null], ['BBBBBBBBB2', 33]]);
  const { dados, falhas } = aplicarPrecos(base(), resultados, agora);
  assert.equal(dados.itens[1].opcoes[0].preco, 20);
  assert.equal(dados.itens[1].opcoes[1].preco, 33);
  assert.deepEqual(falhas, ['BBBBBBBBB1']);
});

test('atualizadoEm avança quando pelo menos um preço foi lido', () => {
  const { dados } = aplicarPrecos(base(), new Map([['AAAAAAAAAA', null], ['BBBBBBBBB1', 21]]), agora);
  assert.equal(dados.atualizadoEm, '2026-12-11T09:00:00.000Z');
});

test('atualizadoEm não muda quando nenhum preço foi lido', () => {
  const resultados = new Map([['AAAAAAAAAA', null], ['BBBBBBBBB1', null], ['BBBBBBBBB2', null]]);
  const { dados, lidos } = aplicarPrecos(base(), resultados, agora);
  assert.equal(dados.atualizadoEm, '2026-12-10T12:00:00.000Z');
  assert.equal(lidos, 0);
});

test('os dados de entrada não são modificados', () => {
  const entrada = base();
  aplicarPrecos(entrada, new Map([['AAAAAAAAAA', 99]]), agora);
  assert.deepEqual(entrada, base());
});

const quieto = { esperar: async () => {}, registrar: () => {} };

test('lerPrecos consulta cada ASIN, com pausa entre as consultas', async () => {
  const pedidos = [];
  let pausas = 0;
  const buscar = async (asin) => { pedidos.push(asin); return asin === 'A2' ? null : { preco: 10 }; };
  const { resultados, pulados } = await lerPrecos(['A1', 'A2', 'A3'], buscar, { ...quieto, esperar: async () => { pausas++; } });
  assert.deepEqual(pedidos, ['A1', 'A2', 'A3']);
  assert.deepEqual([...resultados], [['A1', 10], ['A2', null], ['A3', 10]]);
  assert.deepEqual(pulados, []);
  assert.equal(pausas, 2);
});

test('lerPrecos para quando o prazo acaba e devolve o que já leu', async () => {
  let relogio = 0;
  const pedidos = [];
  const buscar = async (asin) => { pedidos.push(asin); relogio += 6 * 60_000; return { preco: 1 }; };
  const { resultados, pulados } = await lerPrecos(['A1', 'A2', 'A3', 'A4', 'A5'], buscar, {
    ...quieto, prazoMs: 15 * 60_000, agora: () => relogio,
  });
  assert.deepEqual(pedidos, ['A1', 'A2', 'A3']);
  assert.deepEqual([...resultados.keys()], ['A1', 'A2', 'A3']);
  assert.deepEqual(pulados, ['A4', 'A5']);
});

test('ASIN não consultado mantém o preço e não conta como falha', () => {
  const { dados, falhas, lidos } = aplicarPrecos(base(), new Map([['AAAAAAAAAA', 11]]), agora);
  assert.equal(dados.itens[1].opcoes[0].preco, 20);
  assert.deepEqual(falhas, []);
  assert.equal(lidos, 1);
});

test('resumo lista o que ficou sem leitura e o que não foi consultado', () => {
  assert.equal(
    resumo({ total: 49, lidos: 46, falhas: ['B0FPHCT2PC'], pulados: ['X1', 'X2'] }),
    '### Preços\n' +
      'Lidos 46 de 49.\n' +
      '- Sem leitura, mantido o preço anterior: B0FPHCT2PC\n' +
      '- Não consultados (acabou o tempo), mantido o preço anterior: X1, X2',
  );
});

test('resumo explica quando nenhum preço foi lido', () => {
  assert.equal(
    resumo({ total: 3, lidos: 0, falhas: ['A', 'B', 'C'], pulados: [] }),
    '### Preços\n' +
      'Lidos 0 de 3. A Amazon pode estar bloqueando as consultas hoje; amanhã a rotina tenta de novo.\n' +
      '- Sem leitura, mantido o preço anterior: A, B, C',
  );
});

test('resumo curto quando tudo foi lido', () => {
  assert.equal(resumo({ total: 3, lidos: 3, falhas: [], pulados: [] }), '### Preços\nLidos 3 de 3.');
});
