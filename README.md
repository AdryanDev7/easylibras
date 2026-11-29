teste 1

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

# EasyLibras

Traduz Libras em texto usando a webcam.

- **Alfabeto:** você faz uma letra com a mão e ela aparece no texto.
- **Sinais:** você faz um sinal com movimento (como TCHAU) e a palavra aparece.

Como funciona: a câmera acha os pontos da mão (e do rosto e dos ombros, nos sinais). O programa compara esses pontos com o que aprendeu e mostra o resultado.

---

## O que você precisa

| Item | Detalhe |
|---|---|
| Sistema | Windows com PowerShell |
| Python | 3.10, 3.11 ou 3.12 (o 3.13 não funciona) |
| Node.js | 18 ou mais novo |
| Webcam | qualquer uma |
| Internet | na primeira vez, para baixar modelos e o dataset |

---

## Rodar pela primeira vez

### 1. Instalar

```powershell
powershell -ExecutionPolicy Bypass -File scripts\instalar.ps1
```

Isso cria a pasta `.venv`, instala as bibliotecas do Python e monta o site (`npm install` e `npm run build`).

### 2. Ativar o ambiente

```powershell
.\.venv\Scripts\Activate.ps1
```

O terminal passa a mostrar `(.venv)` no começo da linha. Faça isso toda vez que abrir um terminal novo, antes dos comandos `python` abaixo.

### 3. Treinar o alfabeto

```powershell
python -m tools.preparar_alfabeto
```

Em um comando só, ele baixa o dataset do Kaggle, junta com as letras que você gravou (se houver), treina e salva o modelo. Se o Kaggle falhar, ele segue só com as suas gravações.

### 4. Treinar os sinais (só se você gravou sinais)

```powershell
python -m core_ai.treinar_sinais
```

Como gravar os sinais está mais abaixo.

### 5. Ligar

```powershell
powershell -ExecutionPolicy Bypass -File scripts\iniciar.ps1
```

O navegador abre em **http://localhost:8000**. Para parar, aperte `Ctrl + C` no terminal.

> A câmera só funciona em `http://localhost:8000` (ou `https://`). Não abra por IP.

---

## Usando o site

O site tem três abas: **Alfabeto**, **Sinais** e **Sobre**.

**Alfabeto**
- Faça a letra com uma mão, parada, de frente para a câmera.
- A letra entra no texto quando fica firme por um instante.
- Tirar a mão da frente da câmera por cerca de 1 segundo adiciona um espaço.

**Sinais**
- Mostre o rosto e os ombros.
- Comece com as mãos abaixo da linha tracejada, faça o sinal e abaixe as mãos. A palavra aparece.
- Opções na tela:
  - **Corte automático:** abaixar as mãos termina o sinal. Se desmarcar, aparece um botão para começar e parar a gravação.
  - **Mostrar pontos do rosto e do corpo.**
  - **Falar o resultado em voz alta.**

**Atalhos do teclado**

| Tecla | Alfabeto | Sinais |
|---|---|---|
| `Espaço` | adiciona um espaço | começa e para a gravação (corte automático desligado) |
| `Backspace` | apaga a última letra | apaga a última palavra |
| `C` | limpa o texto | limpa o texto |

---

## Todos os comandos

Rode todos na pasta do projeto, com o ambiente ativado (`.\.venv\Scripts\Activate.ps1`).

### Scripts prontos

| Comando | O que faz |
|---|---|
| `powershell -ExecutionPolicy Bypass -File scripts\instalar.ps1` | Instala tudo (Python e site) |
| `powershell -ExecutionPolicy Bypass -File scripts\iniciar.ps1` | Liga a API e abre o site |
| `powershell -ExecutionPolicy Bypass -File scripts\testar.ps1` | Roda os testes automáticos |

### Conferir se o computador está pronto

```powershell
python -m core_ai.check_setup
```

Confere o Python, as bibliotecas e a câmera, e mostra o esqueleto da sua mão na tela. Se esse comando funcionar, o resto funciona.

| Opção | O que faz |
|---|---|
| `--camera 1` | usa a câmera número 1 (a padrão é a 0) |
| `--sem-camera` | pula o teste da câmera |

---

### Alfabeto

**Termo importante: sessão.** É uma rodada de gravação. Use um nome novo para cada pessoa, dia ou luz diferente. O treino usa isso para testar o modelo em gravações que ele não viu.

#### Gravar as suas letras

```powershell
python -m core_ai.collect_data --sessao (SEU_NOME) --letras A,B,C
```

Na janela da câmera: `Espaço` começa (com contagem de 3 segundos), `N` pula a letra e `ESC` sai. O que já foi gravado fica salvo.

Para o alfabeto inteiro:

```powershell
python -m core_ai.collect_data --sessao (SEU_NOME)--letras A,B,C,D,E,F,G,H,I,J,K,L,M,N,O,P,Q,R,S,T,U,V,W,X,Y,Z
```

| Opção | O que faz |
|---|---|
| `--sessao NOME` | nome da gravação (obrigatório) |
| `--letras A,B,C` | letras que vai gravar, separadas por vírgula (obrigatório) |
| `--amostras 400` | quantas amostras por letra (padrão: 300) |
| `--camera 1` | número da câmera (padrão: 0) |
| `--resolucao 640x480` | tamanho da imagem (padrão: 1280x720) |
| `--saida arquivo.csv` | onde salvar (padrão: `dataset/raw_landmarks.csv`) |

#### Importar o dataset do Kaggle

```powershell
python -m tools.importar_dataset --baixar
```

Salva em `dataset/externos/kaggle_librasign.csv`. As letras H, J, K, X, Z e Ç entram por padrão.

| Opção | O que faz |
|---|---|
| `--baixar` | baixa do Kaggle |
| `--origem CAMINHO` | usa uma pasta ou arquivo que você já baixou (use `--baixar` **ou** `--origem`) |
| `--inspecionar` | só mostra o que encontrou, sem salvar nada |
| `--nome NOME` | nome do arquivo de saída (padrão: `kaggle_librasign`) |
| `--excluir-dinamicas` | tira as letras com movimento (H, J, K, X, Z, Ç) |
| `--max-por-letra 300` | limita as amostras por letra |
| `--espelhar` | inverte a mão (use se as letras saírem trocadas no teste) |
| `--lado Left` | lado da mão quando o dataset não informa (padrão: `Right`) |
| `--resolucao 640x480` | tamanho das imagens originais |
| `--col-rotulo NOME` | coluna que tem a letra, se não for achada sozinha |
| `--col-pessoa NOME` | coluna que diz quem gravou |
| `--ordem blocos` | para CSV sem nomes de coluna: `x0..x20,y0..y20,z0..z20` (padrão: `intercalado`, ou seja, `x0,y0,z0,x1...`) |
| `--seed 42` | número usado para sortear amostras |

#### Preparar tudo de uma vez

```powershell
python -m tools.preparar_alfabeto
```

Baixa o Kaggle, junta com as suas gravações, processa e treina.

| Opção | O que faz |
|---|---|
| `--refazer` | importa o Kaggle de novo (sem isso, ele pula se já foi importado) |
| `--so-meu` | ignora o Kaggle e treina só com as suas gravações |
| `--origem CAMINHO` | usa o Kaggle que você já baixou |
| `--max-por-letra 300` | limita as amostras do Kaggle por letra |
| `--cv` | faz o teste honesto no final (explicado abaixo) |
| `--espelhar` | repassa `--espelhar` ao importador |
| `--resolucao 640x480` | repassa `--resolucao` ao importador |

#### Processar e treinar, passo a passo

Use quando quiser controlar cada etapa.

```powershell
python -m core_ai.preprocess
python -m core_ai.train
```

`preprocess` junta suas gravações com o Kaggle e prepara os números. `train` treina o modelo e salva em `models\libras_rf.joblib`.

**`preprocess`**

| Opção | O que faz |
|---|---|
| `--sem-externos` | usa só as suas gravações, sem o Kaggle |
| `--entrada a.csv b.csv` | usa só esses arquivos |
| `--saida arquivo.npz` | onde salvar (padrão: `dataset/processed.npz`) |

**`train`**

| Opção | O que faz |
|---|---|
| `--cv` | **teste honesto:** treina e testa várias vezes, sempre em sessões que o modelo não viu. A nota fica perto da vida real |
| `--sempre-treino "kaggle_*"` | o Kaggle fica sempre no treino. O teste é feito só nas suas gravações |
| `--teste-sessoes adryan_1,enzo_1` | escolhe quais sessões ficam no teste |
| `--so-avaliar` | salva o modelo do split de treino, em vez de retreinar com tudo |
| `--arvores 400` | quantidade de árvores do modelo (padrão: 400) |
| `--aug 3` | cópias levemente alteradas de cada amostra no treino (padrão: 3) |
| `--entrada` / `--saida` | trocam os arquivos de entrada e saída |

Comando que mais vale rodar depois de gravar letras suas:

```powershell
python -m core_ai.train --cv --sempre-treino "kaggle_*"
```

#### Testar o alfabeto sem o site

```powershell
python -m core_ai.realtime
```

Abre uma janela com a câmera. Teclas: `ESC` sai, `C` limpa o texto, `B` apaga a última letra.

| Opção | O que faz |
|---|---|
| `--camera 1` | número da câmera |
| `--conf 0.65` | confiança mínima para aceitar uma letra |
| `--resolucao 640x480` | tamanho da imagem |
| `--modelo caminho.joblib` | usa outro modelo |

---

### Sinais

#### Gravar sinais

```powershell
python -m core_ai.coletar_sinais --sinais OCULOS,SAUDADE,TCHAU --sessao (SEU_NOME)
```

Na janela: `Espaço` começa (contagem de 2 segundos) e termina a gravação, `D` descarta a última, `N` pula para o próximo sinal e `ESC` sai. A gravação também termina sozinha quando você abaixa as mãos.

Dicas:
- Comece e termine com as mãos abaixadas.
- Enquadre do quadril para cima, com o rosto inteiro na tela.
- Grave pelo menos 5 vezes cada sinal, com 2 ou mais pessoas (uma `--sessao` por pessoa).
- Nomes de sinal usam letras, números e `_` (exemplo: `POR_FAVOR`, `NOME_ADRYAN`).

Grave também gestos que o sistema deve **ignorar**, como coçar o rosto ou ajeitar o cabelo. O nome começa com `_`:

```powershell
python -m core_ai.coletar_sinais --sinais _NADA --sessao (SEU_NOME) --repeticoes 10
```

| Opção | O que faz |
|---|---|
| `--sinais A,B` | sinais que vai gravar (obrigatório) |
| `--sessao NOME` | nome da gravação, pessoa e dia (obrigatório) |
| `--repeticoes 5` | quantas vezes grava cada sinal (padrão: 5) |
| `--camera 1` | número da câmera |
| `--resolucao 640x480` | tamanho da imagem |

#### Treinar os sinais

```powershell
python -m core_ai.treinar_sinais
```

Leva alguns segundos. No final mostra a nota (testada em sessões que ele não viu) e quais sinais se confundem.

| Opção | O que faz |
|---|---|
| `--sem-avaliar` | pula o teste e só treina |
| `--sem-espelho` | não cria a cópia espelhada das gravações (a cópia faz o sinal funcionar também para canhotos) |
| `--fator-limiar 1.3` | quanto maior, mais ele aceita. Quanto menor, mais vezes responde "não reconheci" |
| `--k 1` | quantas gravações parecidas ele considera (padrão: 1) |
| `--pasta caminho` | pasta das gravações (padrão: `dataset\sinais`) |
| `--saida arquivo.joblib` | onde salvar o modelo |

#### Testar os sinais sem o site

```powershell
python -m core_ai.realtime_sinais
```

Faça o sinal e abaixe as mãos. Teclas: `ESC` sai, `C` limpa, `B` apaga a última palavra.

| Opção | O que faz |
|---|---|
| `--debug` | mostra na tela os pontos olho, bochecha, peito etc. |
| `--manual` | `Espaço` marca o começo e o fim do sinal |
| `--camera 1` | número da câmera |
| `--resolucao 640x480` | tamanho da imagem |
| `--modelo caminho.joblib` | usa outro modelo |

---

### API (o servidor)

O `iniciar.ps1` já liga a API. Para ligar na mão:

```powershell
python -m uvicorn backend_api.app:app --host 127.0.0.1 --port 8000
```

Endereços úteis (com a API ligada):

| Endereço | O que faz |
|---|---|
| `http://localhost:8000` | o site |
| `http://localhost:8000/docs` | página que lista e permite testar todos os endereços |
| `GET /health` | mostra se a API está no ar e quais modelos carregaram |
| `GET /labels` | letras que o modelo conhece |
| `GET /sinais/labels` | sinais que o modelo conhece |
| `POST /predict` | recebe os pontos de uma mão e devolve a letra |
| `POST /predict/frame` | recebe uma imagem e devolve a letra |
| `POST /sinais/predict` | recebe a sequência de um sinal e devolve a palavra |
| `POST /reload` | recarrega os modelos do disco, sem reiniciar a API |
| `WebSocket /ws` | usado pelo site para mandar a mão a cada quadro |

Depois de treinar de novo, você pode reiniciar a API ou rodar:

```powershell
Invoke-RestMethod -Method Post http://localhost:8000/reload
```

---

### Site (pasta `frontend`)

Só precisa disto se for mexer no site.

```powershell
cd frontend
npm install
```

| Comando | O que faz |
|---|---|
| `npm install` | instala as bibliotecas (só na primeira vez) |
| `npm run build` | monta o site em `frontend\dist`, que a API serve. **Rode depois de mudar qualquer arquivo do site** |
| `npm run dev` | modo desenvolvimento em `http://localhost:5173`, com recarga automática. A API precisa estar ligada na porta 8000 |
| `npm test` | roda os testes do site |
| `npm run lint` | procura erros de estilo no código |

---

### Testes do Python

```powershell
python -m pytest
```

---

## Receitas

**Melhorar o alfabeto com as suas letras**

```powershell
python -m core_ai.collect_data --sessao (SEU_NOME) --letras A,B,C,D,E,F,G,H,I,J,K,L,M,N,O,P,Q,R,S,T,U,V,W,X,Y,Z
python -m core_ai.preprocess
python -m core_ai.train --cv --sempre-treino "kaggle_*"
```

Depois reinicie a API.

**Adicionar um sinal novo**

```powershell
python -m core_ai.coletar_sinais --sinais NOME_DO_SINAL --sessao (SEU_NOME)
python -m core_ai.treinar_sinais
```

Depois reinicie a API.

**Usar a mão esquerda**

Troque `MAO_DOMINANTE` para `"Left"` nestes dois arquivos:
- `core_ai\config.py`
- `frontend\src\config\reconhecimento.js` (e rode `npm run build`)

**Usar só as suas gravações, sem o Kaggle**

```powershell
python -m tools.preparar_alfabeto --so-meu
```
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
