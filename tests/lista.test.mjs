import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TAG, CATEGORIAS, linkAfiliado, formatarPreco, filtrarItens, formatarData, anuncioDoFiltro } from '../assets/js/lista.js';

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

const exemplo = [
  { id: 'faca-1', categoria: 'facas' },
  { id: 'pote-1', categoria: 'potes' },
  { id: 'pano', categoria: 'casa' },
  { id: 'faca-2', categoria: 'facas' },
  { id: 'jarra', categoria: 'mesa' },
  { id: 'pote-2', categoria: 'potes' },
];

test('filtrarItens com "todos" agrupa pela ordem das categorias e mantém a ordem dentro de cada uma', () => {
  assert.deepEqual(filtrarItens(exemplo, 'todos').map((i) => i.id), ['pote-1', 'pote-2', 'jarra', 'faca-1', 'faca-2', 'pano']);
});

test('filtrarItens com uma categoria devolve só os itens dela, na ordem original', () => {
  assert.deepEqual(filtrarItens(exemplo, 'facas').map((i) => i.id), ['faca-1', 'faca-2']);
});

test('filtrarItens com "todos" devolve todos os itens da lista real', () => {
  assert.equal(filtrarItens(itens, 'todos').length, itens.length);
});

test('formatarData mostra dia e mês no horário de Brasília', () => {
  assert.equal(formatarData('2026-12-11T09:00:00Z'), '11/12');
  assert.equal(formatarData('2026-12-11T02:00:00Z'), '10/12');
});

test('anuncioDoFiltro diz quantos presentes aparecem e em qual categoria', () => {
  const categoria = (id) => CATEGORIAS.find((c) => c.id === id);
  assert.equal(anuncioDoFiltro(45, categoria('todos')), 'Mostrando todos os 45 presentes');
  assert.equal(anuncioDoFiltro(5, categoria('facas')), 'Mostrando 5 presentes em Facas');
  assert.equal(anuncioDoFiltro(1, categoria('mesa')), 'Mostrando 1 presente em Mesa posta');
});
