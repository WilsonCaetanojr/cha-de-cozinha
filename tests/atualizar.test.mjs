import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aplicarPrecos } from '../scripts/atualizar-precos.mjs';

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
