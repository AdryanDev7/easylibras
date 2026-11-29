// Textos da aba "Sobre". Para trocar o conteúdo ou a equipe, é só editar aqui.
export const INTRO = {
  sobrelinha: "Projeto de TCD",
  titulo: "Tradução de Libras em tempo real com visão computacional",
  lead:
    "O EasyLibras usa a câmera do computador para reconhecer o alfabeto manual e sinais com movimento da Língua Brasileira de Sinais, e transforma o que vê em texto.",
};

export const PASSOS = [
  { titulo: "Câmera.", texto: "O navegador captura o vídeo da webcam." },
  { titulo: "Pontos do corpo.", texto: "O MediaPipe encontra 21 pontos em cada mão e os pontos do rosto e dos ombros." },
  { titulo: "Alfabeto.", texto: "A forma de uma mão vai para um Random Forest, que devolve a letra." },
  { titulo: "Sinais.", texto: "A sequência de frames é comparada com gravações de exemplo usando DTW, que aceita velocidades diferentes." },
  { titulo: "Resultado.", texto: "A letra ou palavra aparece na tela. Se nada for parecido, o sistema responde que não reconheceu." },
];

export const PARAMETROS = [
  { termo: "Configuração de mão", descricao: "formato dos dedos e da palma" },
  { termo: "Ponto de articulação", descricao: "onde a mão está: olho, bochecha, peito…" },
  { termo: "Movimento", descricao: "a trajetória da mão ao longo do tempo" },
  { termo: "Orientação da palma", descricao: "para frente, para dentro, para o lado" },
];
export const NOTA_PARAMETROS = "Expressão facial ainda não é usada: é um dos próximos passos.";

export const TECNOLOGIAS = [
  "Python, FastAPI e WebSocket",
  "MediaPipe (mãos e pose), no Python e no navegador",
  "scikit-learn (Random Forest) para o alfabeto",
  "DTW com vizinho mais próximo para os sinais",
  "React e Vite no front-end",
];

export const DADOS = [
  { titulo: "LibraSign (Kaggle):", texto: "pontos da mão do alfabeto de A a Z" },
  { titulo: "Gravações do grupo:", texto: "sinais com movimento, gravados com a ferramenta de coleta do projeto" },
];

export const PROXIMO_PASSO = {
  titulo: "Próximo passo: perfis de sinal-nome",
  texto:
    'O sinal-nome é o "nome" que a comunidade surda dá a cada pessoa a partir de uma característica, como óculos, cabelo cacheado ou covinha. Ele é único e só faz sentido dentro do grupo que o criou. A ideia é que cada usuário tenha um perfil com os sinais-nome das pessoas que conhece, cadastrados com poucas gravações.',
};

export const EQUIPE = ["Adryan Lima", "Arthur Rocha", "Enzo da Costa", "Fabrício Lins", "Marcos Muniz"];
