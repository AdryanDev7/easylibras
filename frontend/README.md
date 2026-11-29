# Front-end do EasyLibras

Página web em **React + Vite** (JavaScript). Em produção a API (FastAPI) serve
a versão compilada; em desenvolvimento o Vite serve a página com recarga
automática e repassa as chamadas para a API.

Precisa do **Node.js 18+** (https://nodejs.org).

## Comandos

```powershell
cd frontend
npm install        # só na primeira vez
npm run dev        # desenvolvimento: http://localhost:5173 (a API precisa estar na 8000)
npm run build      # gera frontend/dist, que a API serve em http://localhost:8000
npm test           # testes (Vitest)
npm run lint       # ESLint
```

Em desenvolvimento, suba a API em outro terminal
(`uvicorn backend_api.app:app --port 8000`). O Vite repassa `/health`,
`/labels`, `/sinais`, `/models` e a WebSocket `/ws` para ela
(`vite.config.js`). Para a API em outro endereço: `VITE_API_URL=http://host:porta npm run dev`.

> A câmera só funciona em `http://localhost` ou `https://`. A primeira abertura
> precisa de internet para baixar os arquivos WASM do MediaPipe.

## Organização

O código segue uma regra simples: **quanto mais embaixo, menos React.**

```
src/
├── main.jsx · App.jsx        entrada e composição (cabeçalho, rota, rodapé)
├── pages/                    uma tela por rota
│   ├── EstudioPage.jsx         Alfabeto e Sinais: junta câmera + modo + painel
│   └── SobrePage.jsx
├── components/               só apresentação (recebem props, não falam com a API)
│   ├── layout/                 Header, Abas, StatusApi, Footer
│   ├── camera/                 CameraView, AvisoCamera
│   ├── alfabeto/               PainelAlfabeto
│   ├── sinais/                 PainelSinais, OpcoesSinais
│   └── ui/                     Cartao, Botao, Medidor, ListaEtiquetas
├── hooks/                    lógica com estado do React
│   ├── useCamera               câmera + detectores (liga/desliga, erros, pose sob demanda)
│   ├── useLacoQuadros          laço de animação: 1 quadro por frame da tela
│   ├── useAlfabeto             modo Alfabeto (WebSocket, suavização, texto)
│   ├── useSinais               modo Sinais (corte, envio, frase, opções)
│   ├── useSaudeApi · useListaApi · useRota · useAtalhos · useLatest
├── services/                 comunicação com o backend
│   ├── api.js                  chamadas HTTP
│   └── conexaoAlfabeto.js      WebSocket com reconexão
├── lib/                      lógica pura, sem React (e com testes)
│   ├── segmentador.js          corte automático do sinal
│   ├── suavizador.js           quando a letra entra no texto
│   ├── referencial.js          coordenadas relativas ao corpo
│   ├── visao.js · mediapipe.js câmera e detectores (MediaPipe)
│   └── desenho.js · quadros.js · statusApi.js · erros.js · fala.js
├── config/                   constantes ajustáveis (ver abaixo)
├── data/sobre.js             textos da aba Sobre
└── styles/                   CSS dividido por área (tokens, cards, camera...)
```

### Como os dados fluem

```
webcam ──► lib/visao.js ──► useLacoQuadros ──► useAlfabeto ──► WebSocket /ws ──► letra
              (MediaPipe)    (1 quadro/frame)  useSinais   ──► POST /sinais/predict ──► sinal
                                                    │
                                                    └──► estado do React ──► painéis
```

Decisões que valem saber:

- **O laço da câmera não passa pelo estado do React.** Os quadros chegam ~30
  vezes por segundo; só o que muda na tela (letra, texto, selo, FPS a cada
  0,5 s) vira estado. O que é só "memória" do laço (buffers, contadores) fica em
  `useRef` ou em classes de `lib/`.
- **Callbacks do laço leem o estado mais recente por `useLatest`**, então o laço
  não é recriado a cada render.
- **A lógica que decide algo importante é pura e testada** (`segmentador`,
  `suavizador`): ela precisa continuar idêntica à do Python (`core_ai/`).
- **O MediaPipe é carregado sob demanda** (chunk separado) e cada detector é criado
  uma vez só. A aba Sobre abre sem baixá-lo, e voltar para uma aba com câmera não
  recarrega o modelo.
- **A câmera desliga ao entrar em "Sobre"** (o componente desmonta e solta o
  dispositivo); trocar entre Alfabeto e Sinais mantém a câmera ligada.
- **Rotas por `#hash`** (`#alfabeto`, `#sinais`, `#sobre`): o FastAPI serve só o
  `index.html` na raiz, então não há fallback de SPA para caminhos como `/sinais`.

## Tarefas comuns

| Quero… | Onde |
|---|---|
| mudar as cores e medidas | `src/styles/tokens.css` (variáveis `--cor-*`) |
| trocar o texto da aba Sobre ou a equipe | `src/data/sobre.js` |
| mostrar um sinal novo com acento ("Óculos") | `src/config/sinais.js`, `NOMES_SINAIS` |
| deixar o corte do sinal mais ou menos sensível | `src/config/reconhecimento.js`, `SINAIS` (mesmos valores do Python) |
| usar para canhoto | `src/config/reconhecimento.js`, `MAO_DOMINANTE = "Left"` (e o mesmo em `core_ai/config.py`) |
| camera lenta no celular | `src/config/mediapipe.js`: `DELEGADO = "CPU"` ou `CAMERA` em 640×480 |
| trocar a versão do MediaPipe | `package.json` **e** `MEDIAPIPE_VERSAO` em `src/config/mediapipe.js` (precisam ser iguais) |
| adicionar uma aba nova | `config/rotas.js`, uma página em `pages/` e o caso em `App.jsx` |

Um sinal novo gravado e treinado aparece sozinho na lista "Sinais cadastrados":
a página busca a lista em `/sinais/labels`. Depois de treinar, recarregue o
modelo sem reiniciar a API:

```powershell
Invoke-RestMethod -Method Post http://localhost:8000/reload
```
