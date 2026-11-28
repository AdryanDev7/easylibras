# EasyLibras

Tradutor de Libras em tempo real com visão computacional. A câmera reconhece
o **alfabeto manual** e **sinais com movimento** (como ÓCULOS, TCHAU e
SAUDADE) e transforma o que vê em texto.

Trabalho de TCD. Equipe: Adryan Lima, Arthur Rocha, Enzo da Costa,
Fabrício Lins e Marcos Muniz.

## Início rápido (Windows)

Precisa do Python **3.10, 3.11 ou 3.12** (o MediaPipe ainda não suporta 3.13+).

```powershell
powershell -ExecutionPolicy Bypass -File scripts\instalar.ps1   # só na primeira vez
powershell -ExecutionPolicy Bypass -File scripts\iniciar.ps1    # abre http://localhost:8000
```

A página tem três abas: **Alfabeto**, **Sinais** e **Sobre**. A primeira
abertura precisa de internet para baixar o MediaPipe.

## Como funciona

1. O navegador captura a webcam e o **MediaPipe** encontra 21 pontos em cada
   mão, além dos pontos do rosto e dos ombros.
2. **Alfabeto:** a forma da mão dominante vai para um **Random Forest**
   (scikit-learn), que devolve a letra.
3. **Sinais:** a sequência de frames, com a posição das mãos em relação ao
   corpo, é comparada com gravações de exemplo usando **DTW**. Cerca de 5
   gravações bastam para ensinar um sinal novo.
4. Se nada for parecido o bastante, o sistema responde que não reconheceu.

## Estrutura

```text
easylibras/
├── backend_api/          API FastAPI: predição, WebSocket e o front-end
│   ├── app.py
│   ├── schemas.py        validação de entrada (Pydantic)
│   └── services/         inferência do alfabeto
├── core_ai/              IA: coleta, features, treino e tempo real
│   └── config.py         caminhos, letras e limiares (ajuste aqui)
├── frontend/             página web (HTML, CSS e JS puros), ver frontend/README.md
├── tools/                importação de datasets externos
├── scripts/              atalhos do Windows: instalar, iniciar, testar
├── tests/                testes automáticos (pytest)
├── dataset/              gravações (sinais/ vai para o git; CSVs gerados não)
├── models/               modelos treinados (gerados, fora do git)
├── docs/
│   ├── GUIA.md           guia completo do projeto
│   └── legado/           código da primeira versão, só como referência
├── pyproject.toml        configuração do pytest e do ruff
└── requirements.txt
```

## Comandos

Com o ambiente ativado (`.\.venv\Scripts\Activate.ps1`):

| Tarefa | Comando |
|---|---|
| Subir API + front-end | `uvicorn backend_api.app:app --reload --port 8000` |
| Gravar letras | `python -m core_ai.collect_data --letras A,B,C --sessao nome_1` |
| Treinar o alfabeto | `python -m core_ai.preprocess` e depois `python -m core_ai.train --cv` |
| Gravar sinais | `python -m core_ai.coletar_sinais --sinais OCULOS,TCHAU --sessao nome_1` |
| Treinar os sinais | `python -m core_ai.treinar_sinais` |
| Testar ao vivo sem navegador | `python -m core_ai.realtime` ou `python -m core_ai.realtime_sinais` |
| Importar o dataset do Kaggle | `python -m tools.importar_dataset --baixar` |
| Recarregar os modelos na API | `Invoke-RestMethod -Method Post http://localhost:8000/reload` |
| Rodar os testes | `python -m pytest` |

Documentação interativa da API: http://localhost:8000/docs

## Adicionar um sinal novo

1. Grave de 5 a 10 repetições, começando e terminando com as mãos abaixadas:
   `python -m core_ai.coletar_sinais --sinais OBRIGADO --sessao seunome_1`
2. Treine: `python -m core_ai.treinar_sinais`
3. Com a API no ar, recarregue: `Invoke-RestMethod -Method Post http://localhost:8000/reload`
4. Para o nome aparecer com acento na tela, adicione-o em
   `NOMES_SINAIS`, no arquivo `frontend/assets/js/config.js`.

Mais detalhes, limitações e como avaliar a acurácia: [`docs/GUIA.md`](docs/GUIA.md).

## Dados utilizados

- **LibraSign (Kaggle):** pontos da mão do alfabeto de A a Z.
  https://www.kaggle.com/datasets/heitorccf/librasign
- **Gravações do grupo:** sinais com movimento, gravados com a ferramenta de
  coleta do projeto (`dataset/sinais/`).

## Tecnologias

Python, FastAPI, MediaPipe (Python e navegador), scikit-learn, NumPy, OpenCV,
HTML, CSS e JavaScript.
