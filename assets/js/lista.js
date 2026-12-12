// Funções puras da lista de presentes. Usadas pela página e pelos testes (node --test).

export const TAG = 'achadin0cb8a3-20';

export const CATEGORIAS = [
  { id: 'todos', rotulo: 'Todos' },
  { id: 'potes', rotulo: 'Potes' },
  { id: 'mesa', rotulo: 'Mesa posta' },
  { id: 'utensilios', rotulo: 'Utensílios' },
  { id: 'facas', rotulo: 'Facas' },
  { id: 'casa', rotulo: 'Casa' },
];

const ORDEM = CATEGORIAS.map((c) => c.id);
const reais = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
const diaMes = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Sao_Paulo' });

export const linkAfiliado = (asin) => `https://www.amazon.com.br/dp/${asin}?tag=${TAG}`;

/** "R$ 89" para 89.16; null quando não há preço válido. */
export function formatarPreco(valor) {
  if (typeof valor !== 'number' || !Number.isFinite(valor) || valor <= 0) return null;
  return `R$ ${reais.format(valor)}`;
}

/** Itens da categoria pedida; "todos" agrupa pela ordem das categorias, mantendo a ordem da planilha dentro de cada uma. */
export function filtrarItens(itens, categoria) {
  if (categoria !== 'todos') return itens.filter((item) => item.categoria === categoria);
  return [...itens].sort((a, b) => ORDEM.indexOf(a.categoria) - ORDEM.indexOf(b.categoria));
}

/** Frase lida por leitores de tela quando a pessoa troca de categoria. */
export function anuncioDoFiltro(qtd, categoria) {
  if (categoria.id === 'todos') return `Mostrando todos os ${qtd} presentes`;
  return `Mostrando ${qtd} ${qtd === 1 ? 'presente' : 'presentes'} em ${categoria.rotulo}`;
}

/** "11/12" a partir de uma data ISO, no horário de Brasília. */
export const formatarData = (iso) => diaMes.format(new Date(iso));
