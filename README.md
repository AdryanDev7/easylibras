# EasyLibras

Tradutor de Libras em tempo real com visão computacional. A câmera reconhece
o **alfabeto manual** e **sinais com movimento** (como ÓCULOS, TCHAU e
SAUDADE) e transforma o que vê em texto.

Trabalho de TCD. Equipe: Adryan Lima, Arthur Rocha, Enzo da Costa,
Fabrício Lins e Marcos Muniz.

---

## Como as peças se encaixam

```
┌──────────── navegador (front-end React) ────────────┐        ┌──────── API (FastAPI) ────────┐
│ webcam → MediaPipe (acha 21 pontos de cada mão)     │  /ws   │ Random Forest  → letra        │
│        → manda só os PONTOS (não o vídeo)  ─────────┼───────►│ /sinais/predict (DTW) → sinal │
│ mostra letra, texto e sinal                          │◄───────┤ serve a página compilada      │
└──────────────────────────────────────────────────────┘        └───────────────────────────────┘
                                                                        ▲
                       models/libras_rf.joblib  (alfabeto)  ────────────┤  gerados pelo treino
                       models/sinais_knn.joblib (sinais)    ────────────┘
```

- O **MediaPipe roda no navegador**; a API recebe só coordenadas (~1 KB por quadro).
- Em uso normal **é um servidor só**: a API (porta 8000) também entrega o
  front-end já compilado. O modo com dois servidores (Vite na 5173) é só para
  quem vai mexer no código da página.
- A API **sobe mesmo sem modelo**, mas a aba correspondente responde erro 503
  até você treinar. Por isso o passo 3 abaixo importa.

---

## Passo a passo

### 0. Requisitos

| O quê | Versão | Observação |
|---|---|---|
| Python | **3.10, 3.11 ou 3.12** | o `pyproject.toml` bloqueia 3.13+ |
| Node.js | **18+** | só para compilar o front-end (<https://nodejs.org>) |
| Webcam | | a câmera só abre em `http://localhost` ou `https://` |
| Internet | | na 1ª vez: baixa o MediaPipe (WASM e modelos `.task`) e o dataset do Kaggle |

### 1. Instalar (só na primeira vez)

**Windows** — um comando faz tudo (cria o `.venv`, instala o Python e compila o front):

```powershell
powershell -ExecutionPolicy Bypass -File scripts\instalar.ps1
```

**Linux / macOS** (ou se preferir manual):

```bash
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

cd frontend
npm install
npm run build        # gera frontend/dist, que a API serve
cd ..
```

> `frontend/dist` não vai para o git. Sem `npm run build` a API sobe, mas a
> página não abre (`/` redireciona para `/docs`).

Nos próximos passos, ative o ambiente antes de rodar comandos Python:
`.\.venv\Scripts\Activate.ps1` (Windows) ou `source .venv/bin/activate`.

### 2. Treinar o alfabeto com o dataset do Kaggle

O alfabeto A–Z vem do dataset
[LibraSign (Kaggle)](https://www.kaggle.com/datasets/heitorccf/librasign).
Um comando baixa, importa, pré-processa e treina:

```bash
python -m tools.preparar_alfabeto
```

Resultado: `models/libras_rf.joblib`.

O que ele faz, por ordem:

1. Baixa o dataset (`kagglehub`) e grava `dataset/externos/kaggle_librasign.csv`.
2. Se existirem gravações suas (`dataset/raw_landmarks.csv`), **junta as duas fontes**.
3. Roda o `preprocess` e o `train`. Com Kaggle + gravações suas, o Kaggle fica
   sempre no treino e a acurácia mostrada é medida **nas suas gravações**, que
   é o número honesto.

Leia a saída do passo 1: ela diz qual coluna virou "letra", quantas amostras
há por letra e se as coordenadas estão em 0..1. Se ele errar a coluna da letra,
veja a seção [Se a letra sair errada](#se-a-letra-sair-errada).

### 3. Se o Kaggle falhar: grave as suas letras

O Kaggle é opcional. Se o download falhar (sem internet, dataset fora do ar,
formato mudou), o `preparar_alfabeto` **avisa e continua com o que você gravou**.
Se não houver nada gravado, ele diz o que fazer. Os dois caminhos:

**a) Gravar com a webcam** (abre uma janela do OpenCV):

```bash
python -m core_ai.collect_data --letras A,B,C,D,E --sessao seunome_1
python -m tools.preparar_alfabeto --so-meu
```

- `ESPAÇO` começa a gravar a letra (contagem de 3 s), `N` pula, `ESC` sai.
- Mude ângulo, distância e altura da mão durante a gravação.
- **Use um nome de sessão novo a cada gravação** (`seunome_1`, `seunome_2`,
  outra pessoa, outro dia, outra luz). O treino separa treino e teste por
  sessão; com uma sessão só, a acurácia sai inflada.
- `--so-meu` ignora o Kaggle de propósito.

**b) Baixar o Kaggle na mão** e apontar a pasta (quando só o download automático falha):

```bash
# baixe o zip em https://www.kaggle.com/datasets/heitorccf/librasign e extraia
python -m tools.preparar_alfabeto --origem C:\caminho\da\pasta
```

Também dá para **misturar**: importe o Kaggle e grave só as letras em que o
modelo erra. Depois de gravar mais, rode `python -m tools.preparar_alfabeto`
de novo (ele reaproveita o Kaggle já importado; `--refazer` reimporta).

### 4. Treinar os sinais (ÓCULOS, TCHAU, SAUDADE)

As gravações de exemplo já estão em `dataset/sinais/`:

```bash
python -m core_ai.treinar_sinais
```

Resultado: `models/sinais_knn.joblib`. Sem isso a aba **Sinais** não funciona.

### 5. Subir a API + front-end

**Windows:** `powershell -ExecutionPolicy Bypass -File scripts\iniciar.ps1`
(sobe e abre o navegador).

**Qualquer sistema:**

```bash
uvicorn backend_api.app:app --port 8000
```

Abra **<http://localhost:8000>** e permita a câmera. Na 1ª subida a API baixa
`hand_landmarker.task` e `pose_landmarker_lite.task` para `models/` (precisa de
internet uma vez).

Confira se está tudo no ar em <http://localhost:8000/health>:
`modelo_carregado: true` (alfabeto) e `sinais_carregados: true` (sinais).

Para **retreinar sem reiniciar** o servidor:

```powershell
Invoke-RestMethod -Method Post http://localhost:8000/reload       # PowerShell
curl -X POST http://localhost:8000/reload                          # Linux/macOS
```

### 6. (Só para quem vai mexer no front) Modo desenvolvimento

Dois terminais, com recarga automática da página:

```bash
# terminal 1 — API
uvicorn backend_api.app:app --reload --port 8000

# terminal 2 — front-end
cd frontend
npm install        # só na 1ª vez
npm run dev        # abre http://localhost:5173
```

O Vite repassa `/health`, `/labels`, `/sinais`, `/models`, `/reload` e a
WebSocket `/ws` para a API na porta 8000 (`frontend/vite.config.js`). Para a API
em outro endereço: `VITE_API_URL=http://host:porta npm run dev`.
Detalhes da organização do código: [`frontend/README.md`](frontend/README.md).

---

## A API

Documentação interativa (Swagger): <http://localhost:8000/docs>

| Rota | Para quê |
|---|---|
| `GET /health` | estado da API, quais modelos carregaram e por quê não (se falhou) |
| `GET /labels` | letras que o modelo conhece |
| `WS /ws` | **usada pelo front**: a cada quadro o cliente manda os 21 pontos e recebe a letra |
| `POST /predict` | o mesmo, uma vez, via HTTP: `{landmarks: 21×[x,y,z], lado, img_w, img_h}` |
| `POST /predict/frame` | manda uma imagem em base64 e a API roda o MediaPipe (mais pesado; para protótipos) |
| `GET /sinais/labels` | sinais que o modelo conhece |
| `POST /sinais/predict` | manda a **sequência** de quadros (mãos + pose) e recebe o sinal, ou `null` se não parecer nenhum |
| `POST /reload` | recarrega os modelos do disco depois de treinar |
| `GET /models/{nome}` | entrega os `.task` do MediaPipe ao navegador |
| `GET /` | o front-end compilado (`frontend/dist`) |

Teste rápido sem câmera:

```bash
curl -s localhost:8000/health
```

---

## Como funciona o reconhecimento

1. O navegador captura a webcam e o **MediaPipe** encontra 21 pontos em cada
   mão, além dos pontos do rosto e dos ombros.
2. **Alfabeto:** a forma da mão dominante (`MAO_DOMINANTE` em
   `core_ai/config.py`) vai para um **Random Forest** (scikit-learn), que devolve a letra.
   A letra só entra no texto depois de vários quadros estáveis.
3. **Sinais:** a sequência de quadros, com a posição das mãos em relação ao
   corpo, é comparada com gravações de exemplo usando **DTW**. Cerca de 5
   gravações bastam para ensinar um sinal novo.
4. Se nada for parecido o bastante, o sistema responde que não reconheceu.

As letras H, J, K, X, Z e Ç têm movimento e **não** são reconhecidas pelo
modelo de letra estática (o importador do Kaggle já as descarta). Veja
[`docs/GUIA.md`](docs/GUIA.md), seção 8.

---

## Adicionar um sinal novo

1. Grave de 5 a 10 repetições, começando e terminando com as mãos abaixadas:
   `python -m core_ai.coletar_sinais --sinais OBRIGADO --sessao seunome_1`
2. Treine: `python -m core_ai.treinar_sinais`
3. Com a API no ar, recarregue: `POST /reload` (passo 5).
4. Para o nome aparecer com acento na tela, adicione-o em `NOMES_SINAIS`, no
   arquivo `frontend/src/config/sinais.js` (e recompile o front: `npm run build`).

---

## Se a letra sair errada

Se o Kaggle importou mas o modelo erra na sua câmera:

| Sintoma | Tente |
|---|---|
| Letras assimétricas (L, G, P, Q) erradas e simétricas (A, B, S) certas | `python -m tools.preparar_alfabeto --refazer --espelhar` |
| Tudo meio torto / confuso | `--refazer --resolucao 1280x720` (o padrão é 640x480; a proporção x/y importa) |
| Uma letra específica sempre erra | grave essa letra (passo 3a); a variação regional da Libras pode diferir do dataset |
| O importador achou a coluna errada | `python -m tools.importar_dataset --baixar --inspecionar` e use `--col-rotulo` / `--col-pessoa` |
| Quer só ver o que tem no dataset, sem gravar | `python -m tools.importar_dataset --baixar --inspecionar` |

Mais contexto sobre avaliação honesta e variações: [`docs/GUIA.md`](docs/GUIA.md), seção 14.

---

## Comandos úteis

| Tarefa | Comando |
|---|---|
| Alfabeto: Kaggle + suas gravações → treino | `python -m tools.preparar_alfabeto` |
| Alfabeto: só suas gravações | `python -m tools.preparar_alfabeto --so-meu` |
| Gravar letras | `python -m core_ai.collect_data --letras A,B,C --sessao nome_1` |
| Gravar sinais | `python -m core_ai.coletar_sinais --sinais OCULOS,TCHAU --sessao nome_1` |
| Treinar sinais | `python -m core_ai.treinar_sinais` |
| Testar ao vivo, sem navegador | `python -m core_ai.realtime` ou `python -m core_ai.realtime_sinais` |
| Verificar ambiente e câmera | `python -m core_ai.check_setup` |
| Testes do Python | `python -m pytest` (Windows: `scripts\testar.ps1`) |
| Testes e lint do front | `cd frontend && npm test` · `npm run lint` |

## Problemas comuns

| Sintoma | Causa / solução |
|---|---|
| `pip install mediapipe` falha | Python fora de 3.10–3.12; recrie o `.venv` com 3.12 (`py -3.12 -m venv .venv`) |
| Abrir `localhost:8000` redireciona para `/docs` | falta compilar o front: `cd frontend && npm install && npm run build` |
| Aba Alfabeto com erro 503 / "Modelo não carregado" | falta treinar: `python -m tools.preparar_alfabeto` e depois `POST /reload` |
| Aba Sinais indisponível | falta `python -m core_ai.treinar_sinais` e `POST /reload` |
| Câmera não abre no navegador | use `http://localhost:8000` (não o IP da rede); em celular precisa de HTTPS |
| `/models/hand_landmarker.task` dá 404 | a API ainda não baixou o modelo: reinicie com internet |
| Câmera lenta no celular | `frontend/src/config/mediapipe.js`: `DELEGADO = "CPU"` ou `CAMERA` em 640×480 |
| `execução de scripts foi desabilitada` (PowerShell) | `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` |
| `Modelo treinado com outra versão de features` | mudou `features.py`: rode `tools.preparar_alfabeto` de novo |

---

## Estrutura

```text
easylibras/
├── backend_api/          API FastAPI: predição, WebSocket e entrega do front-end
│   ├── app.py
│   ├── schemas.py        validação de entrada (Pydantic)
│   └── services/         inferência do alfabeto
├── core_ai/              IA: coleta, features, treino e tempo real
│   └── config.py         caminhos, letras e limiares (ajuste aqui)
├── frontend/             página web (React + Vite), ver frontend/README.md
├── tools/
│   ├── preparar_alfabeto.py   Kaggle (se der) + suas gravações → modelo
│   └── importar_dataset.py    importador do Kaggle / qualquer CSV de landmarks
├── scripts/              atalhos do Windows: instalar, iniciar, testar
├── tests/                testes automáticos (pytest)
├── dataset/              gravações (sinais/ vai para o git; CSVs gerados não)
├── models/               modelos treinados (gerados, fora do git)
├── docs/GUIA.md          guia completo do projeto
├── pyproject.toml        configuração do pytest e do ruff
└── requirements.txt
```

## Dados utilizados

- **LibraSign (Kaggle):** pontos da mão do alfabeto de A a Z.
  <https://www.kaggle.com/datasets/heitorccf/librasign>
- **Gravações do grupo:** sinais com movimento, gravados com a ferramenta de
  coleta do projeto (`dataset/sinais/`).

## Tecnologias

Python, FastAPI, MediaPipe (Python e navegador), scikit-learn, NumPy, OpenCV,
React, Vite e JavaScript.
