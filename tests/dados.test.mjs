import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dados = JSON.parse(readFileSync(new URL('../data/produtos.json', import.meta.url), 'utf8'));
const itens = dados.itens;

// Estes testes conferem regras, não quantidades: o casal pode incluir ou tirar itens à vontade.

test('a lista tem pelo menos um item', () => {
  assert.ok(Array.isArray(itens) && itens.length > 0);
});

test('os ids são únicos', () => {
  assert.equal(new Set(itens.map((i) => i.id)).size, itens.length);
});

test('toda categoria é uma das cinco do site', () => {
  const permitidas = ['potes', 'mesa', 'utensilios', 'facas', 'casa'];
  for (const item of itens) assert.ok(permitidas.includes(item.categoria), `${item.id}: categoria "${item.categoria}"`);
});

test('todo item tem nome', () => {
  for (const item of itens) assert.ok(typeof item.nome === 'string' && item.nome.trim(), item.id);
});

test('todo ASIN tem 10 caracteres maiúsculos ou dígitos', () => {
  for (const item of itens) {
    assert.ok(item.opcoes.length >= 1, `${item.id} sem opções`);
    for (const opcao of item.opcoes) assert.match(opcao.asin, /^[A-Z0-9]{10}$/, item.id);
  }
});

test('as opções de um mesmo item têm produtos diferentes', () => {
  for (const item of itens) {
    const asins = item.opcoes.map((o) => o.asin);
    assert.equal(new Set(asins).size, asins.length, item.id);
  }
});

test('a imagem de cada opção aponta para o arquivo local do ASIN', () => {
  for (const item of itens) {
    for (const opcao of item.opcoes) assert.equal(opcao.imagem, `assets/img/produtos/${opcao.asin}.jpg`);
  }
});

test('preço é um número positivo ou null', () => {
  for (const item of itens) {
    for (const opcao of item.opcoes) {
      assert.ok(opcao.preco === null || (typeof opcao.preco === 'number' && opcao.preco > 0), item.id);
    }
  }
});

test('atualizadoEm é uma data ISO válida', () => {
  assert.ok(!Number.isNaN(Date.parse(dados.atualizadoEm)));
});
