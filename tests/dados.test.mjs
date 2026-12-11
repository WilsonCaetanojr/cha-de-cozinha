import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const dados = JSON.parse(readFileSync(new URL('../data/produtos.json', import.meta.url), 'utf8'));
const itens = dados.itens;

test('a lista tem os 45 itens da planilha', () => {
  assert.equal(itens.length, 45);
});

test('os ids são únicos', () => {
  assert.equal(new Set(itens.map((i) => i.id)).size, itens.length);
});

test('cada categoria tem a quantidade combinada no design', () => {
  const contagem = {};
  for (const item of itens) contagem[item.categoria] = (contagem[item.categoria] ?? 0) + 1;
  assert.deepEqual(contagem, { potes: 13, mesa: 11, utensilios: 11, facas: 5, casa: 5 });
});

test('todo ASIN tem 10 caracteres maiúsculos ou dígitos', () => {
  for (const item of itens) {
    assert.ok(item.opcoes.length >= 1, `${item.id} sem opções`);
    for (const opcao of item.opcoes) assert.match(opcao.asin, /^[A-Z0-9]{10}$/, item.id);
  }
});

test('itens com mais de um link viram opções do mesmo card', () => {
  const porNome = (trecho) => itens.find((i) => i.nome.startsWith(trecho));
  assert.equal(porNome('Jogo americano').opcoes.length, 3);
  assert.equal(porNome('Argola para guardanapo').opcoes.length, 2);
  assert.equal(porNome('Porta-copos de pedra').opcoes.length, 2);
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
