// Desenha os filtros e os cards da lista a partir de data/produtos.json.

import { CATEGORIAS, linkAfiliado, formatarPreco, filtrarItens, formatarData, anuncioDoFiltro } from './lista.js';

const lista = document.getElementById('lista');
const trilho = document.querySelector('[data-filtros]');
const atualizado = document.querySelector('[data-atualizado]');
const anuncio = document.querySelector('[data-anuncio]');
const rolagem = () => (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');

const escapar = (texto) =>
  String(texto).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function precoHtml(valor) {
  const texto = formatarPreco(valor);
  return texto
    ? `<strong>${texto}</strong><span>aprox.</span>`
    : `<span class="cartao__preco--sem">Ver preço na Amazon</span>`;
}

function cartaoHtml(item, indice) {
  const [primeira] = item.opcoes;
  const opcoes = item.opcoes.length > 1
    ? `<div class="cartao__opcoes" role="group" aria-label="Opções de ${escapar(item.nome)}">
         <span class="cartao__opcoes-rotulo">Escolha a opção</span>
         ${item.opcoes.map((_, i) => `<button type="button" class="opcao" data-opcao="${i}" aria-pressed="${i === 0}" aria-label="Opção ${i + 1}">${i + 1}</button>`).join('')}
       </div>`
    : '';

  return `
    <li class="cartao revelar" data-id="${escapar(item.id)}" style="--atraso:${(indice % 6) * 70}ms">
      <div class="cartao__foto">
        <img src="${escapar(primeira.imagem)}" alt="${escapar(item.nome)}" width="600" height="600" loading="lazy" decoding="async">
        <svg class="cartao__reserva" viewBox="0 0 100 100" aria-hidden="true"><use href="#flor-cinco"/></svg>
      </div>
      <div class="cartao__corpo">
        <h3 class="cartao__nome">${escapar(item.nome)}</h3>
        <p class="cartao__preco">${precoHtml(primeira.preco)}</p>
        ${opcoes}
        <a class="cartao__botao" href="${linkAfiliado(primeira.asin)}" target="_blank" rel="noopener sponsored">Ver na Amazon<span class="visualmente-oculto">: ${escapar(item.nome)}</span></a>
      </div>
    </li>`;
}

function filtrosHtml(itens) {
  return CATEGORIAS.map(({ id, rotulo }) => {
    const qtd = id === 'todos' ? itens.length : itens.filter((i) => i.categoria === id).length;
    return `<button type="button" class="filtro" data-categoria="${id}" aria-pressed="${id === 'todos'}">${rotulo}<span class="filtro__qtd">${qtd}</span></button>`;
  }).join('');
}

function ligarFotos(raiz) {
  // O evento "error" sempre chega depois deste código (imagens carregam de forma assíncrona),
  // então basta ouvi-lo. Não usar img.complete: em imagens "lazy" ainda não carregadas, alguns
  // navegadores o informam de jeitos diferentes, e isso trocaria fotos boas pela flor.
  for (const img of raiz.querySelectorAll('.cartao__foto img')) {
    img.addEventListener('error', () => img.parentElement.classList.add('sem-foto'));
  }
}

function desenhar(itens, categoria) {
  const visiveis = filtrarItens(itens, categoria);
  lista.innerHTML = visiveis.map(cartaoHtml).join('');
  ligarFotos(lista);
  document.dispatchEvent(new CustomEvent('lista:desenhada'));
  return visiveis.length;
}

function trocarOpcao(botao, itens) {
  const cartao = botao.closest('.cartao');
  const item = itens.find((i) => i.id === cartao.dataset.id);
  const opcao = item.opcoes[Number(botao.dataset.opcao)];

  for (const outro of cartao.querySelectorAll('.opcao')) outro.setAttribute('aria-pressed', String(outro === botao));
  cartao.querySelector('.cartao__preco').innerHTML = precoHtml(opcao.preco);
  cartao.querySelector('.cartao__botao').href = linkAfiliado(opcao.asin);

  const foto = cartao.querySelector('.cartao__foto');
  const img = foto.querySelector('img');
  foto.classList.remove('sem-foto');
  foto.classList.add('trocando');
  img.addEventListener('load', () => foto.classList.remove('trocando'), { once: true });
  img.addEventListener('error', () => foto.classList.remove('trocando'), { once: true });
  img.src = opcao.imagem;
}

async function iniciar() {
  let dados;
  try {
    const resposta = await fetch('data/produtos.json', { cache: 'no-cache' });
    if (!resposta.ok) throw new Error(String(resposta.status));
    dados = await resposta.json();
  } catch {
    lista.outerHTML = '<p class="aviso">Não conseguimos carregar a lista agora. Tente recarregar a página em instantes.</p>';
    return;
  }

  const { itens } = dados;
  atualizado.textContent = formatarData(dados.atualizadoEm);
  trilho.innerHTML = filtrosHtml(itens);
  desenhar(itens, 'todos');

  trilho.addEventListener('click', (evento) => {
    const botao = evento.target.closest('.filtro');
    if (!botao || botao.getAttribute('aria-pressed') === 'true') return;
    for (const outro of trilho.querySelectorAll('.filtro')) outro.setAttribute('aria-pressed', String(outro === botao));
    const categoria = CATEGORIAS.find((c) => c.id === botao.dataset.categoria);
    anuncio.textContent = anuncioDoFiltro(desenhar(itens, categoria.id), categoria);
    trilho.scrollTo({ left: botao.offsetLeft - (trilho.clientWidth - botao.offsetWidth) / 2, behavior: rolagem() });

    // Se a pessoa estava no meio da lista, volta para o começo dela.
    const inicioDaLista = lista.getBoundingClientRect().top + scrollY - trilho.offsetHeight - 24;
    if (scrollY > inicioDaLista) scrollTo({ top: inicioDaLista, behavior: rolagem() });
  });

  lista.addEventListener('click', (evento) => {
    const botao = evento.target.closest('.opcao');
    if (botao) trocarOpcao(botao, itens);
  });
}

iniciar();
