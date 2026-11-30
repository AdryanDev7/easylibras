// Pontuação disponível nos botões e no teclado, e como ela entra no texto.
export const PONTUACAO = [
  { sinal: ".", nome: "Ponto final" },
  { sinal: ",", nome: "Vírgula" },
  { sinal: "?", nome: "Interrogação" },
  { sinal: "!", nome: "Exclamação" },
  { sinal: ":", nome: "Dois-pontos" },
  { sinal: ";", nome: "Ponto e vírgula" },
];

export const SINAIS_PONTUACAO = PONTUACAO.map((p) => p.sinal);

export const ehPontuacao = (valor) => SINAIS_PONTUACAO.includes(valor);

// Alfabeto: a pontuação cola na última letra (tira o espaço que sobrou).
export function acrescentarPontuacao(texto, sinal) {
  return texto ? texto.replace(/ +$/, "") + sinal : texto;
}

// Sinais: a frase é uma lista de palavras e pontuações; a pontuação não
// leva espaço antes.
export function juntarFrase(itens) {
  return itens.reduce((frase, item, i) => (i === 0 || ehPontuacao(item) ? frase + item : `${frase} ${item}`), "");
}
