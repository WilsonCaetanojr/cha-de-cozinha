// Abertura animada, entrada do topo, revelar ao rolar e parallax das flores.

const raiz = document.documentElement;
const reduzir = matchMedia('(prefers-reduced-motion: reduce)').matches;
const topo = document.querySelector('.topo');

/* ---------- Revelar ao rolar ---------- */

const observador = !reduzir && 'IntersectionObserver' in window
  ? new IntersectionObserver((entradas) => {
      for (const entrada of entradas) {
        if (!entrada.isIntersecting) continue;
        entrada.target.classList.add('visivel');
        observador.unobserve(entrada.target);
      }
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 })
  : null;

function observar(dentro = document) {
  for (const el of dentro.querySelectorAll('.revelar:not(.visivel)')) {
    if (observador) observador.observe(el);
    else el.classList.add('visivel');
  }
}

observar();
document.addEventListener('lista:desenhada', () => observar(document.getElementById('lista')));

/* ---------- Topo e abertura ---------- */

const entrarTopo = () => topo.classList.add('topo--entrou');
const depoisDoProximoQuadro = (fn) => requestAnimationFrame(() => requestAnimationFrame(fn));

function abertura() {
  const tela = document.querySelector('.abertura');
  if (!raiz.classList.contains('com-abertura') || !tela) {
    tela?.remove();
    depoisDoProximoQuadro(entrarTopo);
    return;
  }

  try { localStorage.setItem('abertura-vista', '1'); } catch { /* navegação privada */ }

  const etapas = [];
  let fechando = false;

  const terminar = () => {
    tela.remove();
    raiz.classList.remove('com-abertura');
  };

  const fechar = () => {
    if (fechando) return;
    fechando = true;
    etapas.forEach(clearTimeout);
    tela.classList.add('abertura--preenchida', 'abertura--abrindo');
    setTimeout(entrarTopo, 220);
    setTimeout(terminar, 760);
  };

  depoisDoProximoQuadro(() => tela.classList.add('abertura--desenhando'));
  etapas.push(setTimeout(() => tela.classList.add('abertura--preenchida'), 1150));
  etapas.push(setTimeout(fechar, 2000));
  tela.addEventListener('click', fechar);
  addEventListener('keydown', fechar, { once: true });
}

abertura();

/* ---------- Parallax das flores do topo ---------- */

if (!reduzir) {
  const flores = [...topo.querySelectorAll('.flor-flutuante')];
  let topoVisivel = true;
  let agendado = false;

  const mover = () => {
    agendado = false;
    const y = scrollY;
    for (const flor of flores) {
      flor.style.transform = `translate3d(0, ${(y * Number(flor.dataset.velocidade)).toFixed(1)}px, 0)`;
    }
  };

  // Ao voltar a aparecer, reposiciona: um salto de rolagem (recarregar, voltar ao topo) chega antes deste aviso.
  new IntersectionObserver(([entrada]) => {
    topoVisivel = entrada.isIntersecting;
    if (topoVisivel) requestAnimationFrame(mover);
  }).observe(topo);

  addEventListener('scroll', () => {
    if (topoVisivel && !agendado) {
      agendado = true;
      requestAnimationFrame(mover);
    }
  }, { passive: true });
}

// Avisa o script do <head> que as animações carregaram (senão ele mostra a página sem elas).
window.animacoesProntas = true;
