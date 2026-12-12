import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { extrairPreco, extrairImagem, paginaBloqueada } from '../scripts/lib/amazon.mjs';

const fixture = (nome) => readFileSync(new URL(`./fixtures/${nome}`, import.meta.url), 'utf8');

test('extrairPreco lê o preço principal de compra (priceToPay)', () => {
  assert.equal(extrairPreco(fixture('preco-simples.html')), 89.16);
});

test('extrairPreco entende separador de milhar', () => {
  assert.equal(extrairPreco(fixture('preco-milhar.html')), 1234.56);
});

test('extrairPreco usa o preço do bloco corePrice quando não há priceToPay', () => {
  assert.equal(extrairPreco(fixture('preco-offscreen.html')), 52.18);
});

test('extrairPreco prefere o preço "Por:" (apexPriceToPay) ao "De:" riscado', () => {
  assert.equal(extrairPreco(fixture('preco-de-por.html')), 89.9);
});

test('extrairPreco ignora preço riscado no bloco corePrice', () => {
  assert.equal(extrairPreco(fixture('preco-riscado.html')), 1049.9);
});

test('extrairPreco devolve null quando a página não tem preço', () => {
  assert.equal(extrairPreco(fixture('sem-preco.html')), null);
  assert.equal(extrairPreco(''), null);
});

test('paginaBloqueada reconhece captcha e aviso de acesso automático', () => {
  assert.equal(paginaBloqueada(fixture('captcha.html')), true);
  assert.equal(paginaBloqueada(fixture('bloqueio-503.html')), true);
  assert.equal(paginaBloqueada(fixture('preco-simples.html')), false);
});

test('extrairImagem pega a foto principal no tamanho pedido', () => {
  assert.equal(
    extrairImagem(fixture('preco-simples.html')),
    'https://m.media-amazon.com/images/I/61caPiaI40L._AC_SL600_.jpg',
  );
});

test('extrairImagem usa o primeiro hiRes quando não há data-old-hires', () => {
  assert.equal(
    extrairImagem(fixture('preco-offscreen.html'), 800),
    'https://m.media-amazon.com/images/I/71byJunyuJL._AC_SL800_.jpg',
  );
});

test('extrairImagem devolve null quando não há imagem', () => {
  assert.equal(extrairImagem(fixture('sem-preco.html')), null);
});
