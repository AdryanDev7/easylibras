# Front-end do EasyLibras

Página web servida pela própria API. Não precisa de Node, build ou
instalação: é HTML, CSS e JavaScript puro (módulos ES).

```powershell
uvicorn backend_api.app:app --port 8000
```

Abra **http://localhost:8000**. Para ver as mudanças, salve o arquivo e
recarregue a página (Ctrl + F5 limpa o cache).

> A câmera só funciona em `http://localhost` ou `https://`. A primeira
> abertura precisa de internet para baixar o MediaPipe do CDN.

## Onde mexer

```
frontend/
├── index.html              estrutura da página (abas, painéis, textos do "Sobre")
└── assets/
    ├── css/styles.css      visual; cores e medidas nas variáveis do topo (:root)
    ├── img/                logo e favicon
    └── js/
        ├── app.js          início, abas, status da API, laço da câmera, atalhos
        ├── config.js       valores ajustáveis e NOMES_SINAIS (como cada sinal aparece)
        ├── api.js          chamadas HTTP e WebSocket para a API
        ├── visao.js        câmera + MediaPipe (mãos e pose) no navegador
        ├── desenho.js      desenho das mãos e dos pontos do rosto no vídeo
        ├── alfabeto.js     aba Alfabeto (letra, suavização, texto)
        └── sinais.js       aba Sinais (corte do sinal, envio, resultado)
```

### Tarefas comuns

| Quero… | Onde |
|---|---|
| mudar as cores | `styles.css`, variáveis `--cor-*` no topo |
| trocar o texto da aba Sobre ou a equipe | `index.html`, seção `id="sobre"` |
| mostrar um sinal novo com acento ("Óculos") | `config.js`, `NOMES_SINAIS` |
| deixar o corte do sinal mais ou menos sensível | `config.js`, `SINAIS` (mesmos valores do Python) |
| usar para canhoto | `config.js`, `MAO_DOMINANTE = "Left"` (e o mesmo em `core_ai/config.py`) |

Um sinal novo gravado e treinado aparece sozinho na lista "Sinais
cadastrados": a página busca a lista em `/sinais/labels`. Depois de
treinar, recarregue o modelo sem reiniciar a API:

```powershell
Invoke-RestMethod -Method Post http://localhost:8000/reload
```
