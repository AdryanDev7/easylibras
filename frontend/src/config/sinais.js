// Como cada sinal aparece na tela. A chave é o nome da pasta em
// dataset/sinais/. Sinal que não estiver aqui aparece com a primeira
// letra maiúscula e "_" trocado por espaço.
export const NOMES_SINAIS = {
  OCULOS: "Óculos",
  SAUDADE: "Saudade",
  TCHAU: "Tchau",
  OBRIGADO: "Obrigado",
  DESCULPA: "Desculpa",
  POR_FAVOR: "Por favor",
  BOM_DIA: "Bom dia",
  OI: "Oi",
  SIM: "Sim",
  NAO: "Não",
};

export function nomeDoSinal(chave) {
  if (!chave) return "";
  if (NOMES_SINAIS[chave]) return NOMES_SINAIS[chave];
  const texto = chave.replace(/_/g, " ").toLowerCase();
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
