import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TAG, CATEGORIAS, linkAfiliado, formatarPreco, filtrarItens, formatarData } from '../assets/js/lista.js';

const { itens } = JSON.parse(readFileSync(new URL('../data/produtos.json', import.meta.url), 'utf8'));

test('linkAfiliado monta o link da Amazon com a tag do casal', () => {
  assert.equal(TAG, 'achadin0cb8a3-20');
  assert.equal(linkAfiliado('B094S8TXCT'), 'https://www.amazon.com.br/dp/B094S8TXCT?tag=achadin0cb8a3-20');
});

test('todo produto da lista gera link com a tag', () => {
  for (const item of itens) {
    for (const opcao of item.opcoes) assert.ok(linkAfiliado(opcao.asin).endsWith('?tag=achadin0cb8a3-20'));
  }
});

test('formatarPreco arredonda para reais inteiros', () => {
  assert.equal(formatarPreco(89.16), 'R$ 89');
  assert.equal(formatarPreco(92.5), 'R$ 93');
  assert.equal(formatarPreco(1234.5), 'R$ 1.235');
});

test('formatarPreco devolve null para preço ausente ou inválido', () => {
  assert.equal(formatarPreco(null), null);
  assert.equal(formatarPreco(undefined), null);
  assert.equal(formatarPreco(NaN), null);
  assert.equal(formatarPreco(0), null);
});

test('CATEGORIAS tem "Todos" seguido das cinco categorias na ordem do design', () => {
  assert.deepEqual(CATEGORIAS.map((c) => c.id), ['todos', 'potes', 'mesa', 'utensilios', 'facas', 'casa']);
  assert.deepEqual(CATEGORIAS.map((c) => c.rotulo), ['Todos', 'Potes', 'Mesa posta', 'Utensílios', 'Facas', 'Casa']);
});

test('filtrarItens com "todos" devolve todos agrupados na ordem das categorias', () => {
  const todos = filtrarItens(itens, 'todos');
  assert.equal(todos.length, 45);
  const ordem = ['potes', 'mesa', 'utensilios', 'facas', 'casa'];
  const indices = todos.map((i) => ordem.indexOf(i.categoria));
  assert.deepEqual(indices, [...indices].sort((a, b) => a - b));
  assert.equal(todos.find((i) => i.categoria === 'casa').id, 'pano-prato');
});

test('filtrarItens com uma categoria devolve só os itens dela, na ordem da planilha', () => {
  const facas = filtrarItens(itens, 'facas');
  assert.deepEqual(facas.map((i) => i.id), ['faca-santoku', 'faca-pao', 'faca-churrasco', 'afiador', 'chaira']);
});

test('formatarData mostra dia e mês no horário de Brasília', () => {
  assert.equal(formatarData('2026-12-11T09:00:00Z'), '11/12');
  assert.equal(formatarData('2026-12-11T02:00:00Z'), '10/12');
});
