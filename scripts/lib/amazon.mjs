// Leitura de preço e imagem a partir do HTML de uma página de produto da Amazon.

const PRECO_A_PAGAR = /a-price-whole">([\d.]+)<span class="a-price-decimal">,<\/span><\/span><span class="a-price-fraction">(\d{2})/;
// Cada preço do bloco corePrice: atributos do <span class="a-price"> e o valor em "R$ 1.234,56".
const PRECOS_DO_BLOCO = /<span ([^>]*a-price[^>]*)>\s*<span class="a-offscreen">\s*R\$\s?([\d.]+),(\d{2})/g;
const JANELA = 1500;

const paraNumero = (inteiro, centavos) => Number(`${inteiro.replaceAll('.', '')}.${centavos}`);

/** Preço principal de compra, em reais, ou null se a página não mostrar um. */
export function extrairPreco(html) {
  const inicio = html.indexOf('priceToPay');
  if (inicio !== -1) {
    const achado = html.slice(inicio, inicio + JANELA).match(PRECO_A_PAGAR);
    if (achado) return paraNumero(achado[1], achado[2]);
  }

  const bloco = html.indexOf('id="corePrice');
  if (bloco !== -1) {
    // Em páginas antigas o bloco traz "De:" (riscado), "Por:" (apexPriceToPay) e "Você economiza".
    const precos = [...html.slice(bloco, bloco + JANELA).matchAll(PRECOS_DO_BLOCO)]
      .filter(([, atributos]) => !atributos.includes('data-a-strike="true"'));
    const achado = precos.find(([, atributos]) => atributos.includes('apexPriceToPay')) ?? precos[0];
    if (achado) return paraNumero(achado[2], achado[3]);
  }

  return null;
}

/** URL da foto principal do produto no tamanho pedido (lado maior, em px), ou null. */
export function extrairImagem(html, tamanho = 600) {
  const url =
    html.match(/data-old-hires="(https:\/\/m\.media-amazon\.com\/images\/I\/[^"]+)"/)?.[1] ??
    html.match(/"hiRes":"(https:\/\/m\.media-amazon\.com\/images\/I\/[^"]+)"/)?.[1];
  if (!url) return null;
  return url.replace(/\._[^/]*_\.(jpg|png)$/, `._AC_SL${tamanho}_.$1`);
}

/** true quando a Amazon respondeu com captcha ou aviso de acesso automático. */
export function paginaBloqueada(html) {
  return html.includes('validateCaptcha') || html.includes('api-services-support@amazon.com');
}
