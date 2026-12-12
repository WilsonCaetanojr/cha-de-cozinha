import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const ler = (caminho) => readFileSync(new URL(`../${caminho}`, import.meta.url), 'utf8');

test('o site não traz aviso sobre a Amazon além dos botões dos produtos', () => {
  for (const arquivo of ['index.html', 'assets/js/app.js', 'assets/js/lista.js', 'assets/css/estilo.css']) {
    assert.doesNotMatch(ler(arquivo), /associad|comiss|afiliad|compras qualificadas|sponsored/i, arquivo);
  }
});
