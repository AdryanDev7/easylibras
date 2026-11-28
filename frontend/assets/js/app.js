// =====================================================================
// Ponto de entrada: abas, status da API, laço da câmera e atalhos.
// =====================================================================
import { api } from "./api.js";
import { nomeDoSinal } from "./config.js";
import { Visao } from "./visao.js";
import { ModoAlfabeto } from "./alfabeto.js";
import { ModoSinais } from "./sinais.js";

const $ = (id) => document.getElementById(id);

const visao = new Visao($("video"), $("tela"));

const modos = {
  alfabeto: new ModoAlfabeto(
    {
      letra: $("letra"),
      barra: $("letraBarra"),
      confianca: $("letraConfianca"),
      texto: $("textoAlfabeto"),
      lista: $("listaLetras"),
    },
    (estado) => { conexaoAberta = estado === "aberta"; atualizarStatus(); },
  ),
  sinais: new ModoSinais({
    sinal: $("sinal"),
    barra: $("sinalBarra"),
    detalhe: $("sinalDetalhe"),
    fase: $("fase"),
    frase: $("frase"),
    lista: $("listaSinais"),
    botaoGravar: $("btnGravar"),
  }),
};

const DICAS = {
  alfabeto: "Faça uma letra com uma mão, parada, na frente da câmera. Tirar a mão de vista por um instante adiciona um espaço.",
  sinais: "Fique de modo que o rosto e os ombros apareçam. Comece com as mãos abaixo da linha tracejada, faça o sinal e abaixe as mãos.",
};

let abaAtual = null;
let saude = null;
let conexaoAberta = false;
let cameraPronta = false;
let fps = 0;
let ultimoQuadro = performance.now();

// ---------------------------------------------------------------------
// Status da API (canto superior direito)
// ---------------------------------------------------------------------
async function verificarSaude() {
  try {
    saude = await api.saude();
  } catch {
    saude = null;
  }
  atualizarStatus();
}

function atualizarStatus() {
  const ponto = $("statusPonto");
  const texto = $("statusTexto");
  ponto.className = "status__ponto";

  if (!saude) {
    ponto.classList.add("status__ponto--erro");
    texto.textContent = "API fora do ar";
    return;
  }
  const modelos = [];
  if (saude.modelo_carregado) modelos.push("alfabeto");
  if (saude.sinais_carregados) modelos.push("sinais");
  if (!modelos.length) {
    texto.textContent = "API no ar, sem modelos treinados";
    return;
  }
  if (abaAtual === "alfabeto" && !conexaoAberta) {
    texto.textContent = "Conectando…";
    return;
  }
  ponto.classList.add("status__ponto--ok");
  texto.textContent = `Modelos: ${modelos.join(" e ")}`;
}

// ---------------------------------------------------------------------
// Listas de letras e sinais conhecidos
// ---------------------------------------------------------------------
function preencherEtiquetas(container, valores, rotulo = (v) => v) {
  container.replaceChildren();
  if (!valores.length) {
    const vazio = document.createElement("span");
    vazio.className = "vazio";
    vazio.textContent = "Nenhum ainda";
    container.append(vazio);
    return;
  }
  for (const valor of valores) {
    const etiqueta = document.createElement("span");
    etiqueta.className = "etiqueta";
    etiqueta.dataset.valor = valor;
    etiqueta.textContent = rotulo(valor);
    container.append(etiqueta);
  }
}

function avisoNaLista(container, texto) {
  container.replaceChildren();
  const span = document.createElement("span");
  span.className = "vazio";
  span.textContent = texto;
  container.append(span);
}

async function carregarListas() {
  try {
    preencherEtiquetas($("listaLetras"), await api.letras());
  } catch {
    avisoNaLista($("listaLetras"), "Modelo do alfabeto não carregado. Rode: python -m core_ai.train");
  }
  try {
    preencherEtiquetas($("listaSinais"), await api.sinais(), nomeDoSinal);
  } catch {
    avisoNaLista($("listaSinais"), "Modelo de sinais não carregado. Rode: python -m core_ai.treinar_sinais");
  }
}

// ---------------------------------------------------------------------
// Abas (pelo endereço: #alfabeto, #sinais, #sobre)
// ---------------------------------------------------------------------
async function irPara(aba) {
  if (!["alfabeto", "sinais", "sobre"].includes(aba)) aba = "alfabeto";
  if (aba === abaAtual) return;

  if (modos[abaAtual]) modos[abaAtual].desativar();
  abaAtual = aba;

  for (const link of document.querySelectorAll(".abas__item")) {
    if (link.dataset.aba === aba) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  $("sobre").hidden = aba !== "sobre";
  $("estudio").hidden = aba === "sobre";
  $("painelAlfabeto").hidden = aba !== "alfabeto";
  $("painelSinais").hidden = aba !== "sinais";

  if (aba === "sobre") { atualizarStatus(); return; }

  $("dicaCamera").textContent = DICAS[aba];
  modos[aba].ativar();
  atualizarStatus();

  if (aba === "sinais" && !visao.detectorPose && visao.arquivos) {
    mostrarSelo("Carregando modelo do corpo…", "inativo");
    try {
      await visao.carregarPose();
    } catch (erro) {
      mostrarAviso("Modelo do corpo indisponível",
        "Não consegui carregar <code>models/pose_landmarker_lite.task</code>. Reinicie a API com internet para ela baixar o arquivo.");
      console.error(erro);
    }
  }
}

// ---------------------------------------------------------------------
// Câmera e laço principal
// ---------------------------------------------------------------------
function mostrarSelo(texto, estado) {
  const selo = $("seloEstado");
  if (selo.textContent !== texto) selo.textContent = texto;
  selo.className = `camera__selo camera__selo--${estado}`;
}

function mostrarAviso(titulo, html) {
  $("avisoTitulo").textContent = titulo;
  $("avisoTexto").innerHTML = html;
  $("aviso").hidden = false;
}

function laco() {
  requestAnimationFrame(laco);
  if (!cameraPronta || !visao.pronta || abaAtual === "sobre") return;

  const modo = modos[abaAtual];
  const quadro = visao.processar(abaAtual === "sinais");
  const { selo, estado } = modo.aoQuadro(quadro, visao.ctx);
  mostrarSelo(selo, estado);

  const agora = performance.now();
  fps = 0.9 * fps + 0.1 * (1000 / Math.max(agora - ultimoQuadro, 1));
  ultimoQuadro = agora;
  $("fps").textContent = `${fps.toFixed(0)} fps`;
}

async function iniciar() {
  $("aviso").hidden = true;
  mostrarSelo("Carregando modelo da mão…", "inativo");
  try {
    if (!visao.detectorMaos) await visao.carregarMaos();
    if (abaAtual === "sinais") await visao.carregarPose();
    mostrarSelo("Iniciando câmera…", "inativo");
    await visao.iniciarCamera();
    cameraPronta = true;
  } catch (erro) {
    console.error(erro);
    if (erro.name === "ContextoInseguro") {
      mostrarAviso("Câmera bloqueada pelo navegador",
        "O navegador só libera a câmera em <code>http://localhost</code> ou em <code>https://</code>. Abra a página pelo endereço <code>http://localhost:8000</code>.");
    } else if (erro.name === "NotAllowedError") {
      mostrarAviso("Permissão de câmera negada",
        "Libere a câmera para este site no ícone ao lado do endereço e clique em tentar de novo.");
    } else if (erro.name === "NotFoundError" || erro.name === "NotReadableError") {
      mostrarAviso("Câmera não encontrada",
        "Confira se a webcam está conectada e se nenhum outro programa (Zoom, Teams, OBS) está usando ela.");
    } else {
      mostrarAviso("Não foi possível iniciar",
        `Confira se a API está no ar e se há internet para baixar o MediaPipe.<br><br><code>${erro.message}</code>`);
    }
  }
}

// ---------------------------------------------------------------------
// Botões e atalhos
// ---------------------------------------------------------------------
$("btnEspaco").onclick = () => modos.alfabeto.espaco();
$("btnApagarLetra").onclick = () => modos.alfabeto.apagar();
$("btnLimparTexto").onclick = () => modos.alfabeto.limpar();
$("btnApagarSinal").onclick = () => modos.sinais.apagar();
$("btnLimparFrase").onclick = () => modos.sinais.limpar();
$("btnGravar").onclick = () => modos.sinais.alternarGravacao();
$("btnTentarDeNovo").onclick = () => iniciar();

$("optAutomatico").onchange = (e) => modos.sinais.definirAutomatico(e.target.checked);
$("optReferencias").onchange = (e) => { modos.sinais.mostrarReferencias = e.target.checked; };
$("optFalar").onchange = (e) => { modos.sinais.falar = e.target.checked; };

document.addEventListener("keydown", (e) => {
  if (e.target.closest("input, textarea, select, button") || e.ctrlKey || e.metaKey || e.altKey) return;
  const modo = modos[abaAtual];
  if (!modo) return;
  if (e.key === " ") {
    e.preventDefault();
    if (abaAtual === "alfabeto") modo.espaco();
    else modo.alternarGravacao();
  } else if (e.key === "Backspace") {
    e.preventDefault();
    modo.apagar();
  } else if (e.key === "c" || e.key === "C") {
    modo.limpar();
  }
});

window.addEventListener("hashchange", () => irPara(location.hash.slice(1)));

// ---------------------------------------------------------------------
// Início
// ---------------------------------------------------------------------
await irPara(location.hash.slice(1) || "alfabeto");
verificarSaude();
setInterval(verificarSaude, 10000);
carregarListas();
await iniciar();
laco();
