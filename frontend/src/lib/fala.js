export function falar(texto) {
  if (!("speechSynthesis" in window)) return;
  const fala = new SpeechSynthesisUtterance(texto);
  fala.lang = "pt-BR";
  speechSynthesis.cancel();
  speechSynthesis.speak(fala);
}
