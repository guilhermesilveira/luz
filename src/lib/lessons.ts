export type LuzLessonStep = {
  title: string;
  instruction: string;
  explanation: string;
  code: string;
  continuePrevious?: boolean;
};

export type LuzLesson = {
  slug: string;
  title: string;
  description: string;
  level: string;
  colors: [string, string];
  input?: "audio" | "camera";
  steps: LuzLessonStep[];
};

export const LUZ_LESSONS: LuzLesson[] = [
  {
    slug: "conheca-o-x",
    title: "Conheça o x",
    description: "Descubra como um número atravessa a tela da esquerda para a direita.",
    level: "Primeiro passo",
    colors: ["#ff665f", "#921c45"],
    steps: [
      {
        title: "A tela tem um x",
        instruction: "Faça o vermelho crescer da esquerda para a direita.",
        explanation: "Na esquerda, x vale 0. Na direita, x chega a 1. O vermelho cresce junto com ele.",
        code: "vermelho = x",
      },
      {
        title: "Multiplique por 2",
        instruction: "Agora faça o x crescer duas vezes mais rápido.",
        explanation: "Multiplicar por 2 acende o vermelho mais cedo. Valores acima de 1 ficam totalmente acesos.",
        code: "vermelho = x * 2",
      },
      {
        title: "Divida por 2",
        instruction: "Troque a multiplicação por uma divisão.",
        explanation: "Dividir por 2 deixa todos os valores menores. Até o lado direito fica com meio vermelho.",
        code: "vermelho = x / 2",
      },
      {
        title: "Some um pouquinho",
        instruction: "Acrescente 0.1 em toda a tela.",
        explanation: "Somar move todos os valores para cima. Até a borda esquerda ganha um pouco de luz.",
        code: "vermelho = x + 0.1",
      },
      {
        title: "Tire um pouquinho",
        instruction: "Agora subtraia 0.1.",
        explanation: "Subtrair atrasa o começo da luz. Valores menores que 0 continuam aparecendo apagados.",
        code: "vermelho = x - 0.1",
      },
      {
        title: "Vire a direção",
        instruction: "Faça 1 menos x.",
        explanation: "Se x cresce para a direita, 1 menos x faz o contrário: começa forte e termina apagado.",
        code: "vermelho = 1 - x",
      },
      {
        title: "Duas direções",
        instruction: "Use x no vermelho e 1 menos x no azul.",
        explanation: "Duas fórmulas contrárias se encontram no meio e criam uma passagem de vermelho para azul.",
        code: `vermelho = x
azul = 1 - x`,
      },
    ],
  },
  {
    slug: "conheca-o-y",
    title: "Conheça o y",
    description: "Suba e desça pela tela usando o segundo número mágico.",
    level: "Iniciante",
    colors: ["#67efb4", "#176d73"],
    steps: [
      {
        title: "De baixo para cima",
        instruction: "Faça o verde crescer de baixo para cima.",
        explanation: "y vale 0 embaixo e chega a 1 no alto. Agora a luz cresce para cima.",
        code: "verde = y",
      },
      {
        title: "Suba mais rápido",
        instruction: "Multiplique y por 2.",
        explanation: "O alto da tela chega ao verde máximo mais depressa.",
        code: "verde = y * 2",
      },
      {
        title: "Suba devagar",
        instruction: "Divida y por 2.",
        explanation: "A tela inteira fica mais suave porque y nunca passa de 0.5.",
        code: "verde = y / 2",
      },
      {
        title: "Desça a luz",
        instruction: "Inverta usando 1 menos y.",
        explanation: "O verde começa forte embaixo e desaparece quando sobe.",
        code: "verde = 1 - y",
      },
      {
        title: "Cruze x com y",
        instruction: "Coloque x no vermelho e y no verde.",
        explanation: "Cada canto recebe uma mistura diferente porque x anda de lado e y anda para cima.",
        code: `vermelho = x
verde = y`,
      },
      {
        title: "Faça uma diagonal",
        instruction: "Some x e y no azul.",
        explanation: "Pontos que têm a mesma soma ganham a mesma cor. Isso desenha faixas diagonais.",
        code: "azul = (x + y) / 2",
      },
    ],
  },
  {
    slug: "invente-valores",
    title: "Invente valores",
    description: "Dê nomes às continhas e monte ideias maiores sem se perder.",
    level: "Iniciante",
    colors: ["#ffd84f", "#eb6f30"],
    steps: [
      {
        title: "Crie um brilho",
        instruction: "Dê o nome brilho para x.",
        explanation: "Um nome guarda o resultado de uma continha para você usar depois.",
        code: `brilho = x
vermelho = brilho`,
      },
      {
        title: "Use duas vezes",
        instruction: "Coloque o mesmo brilho no vermelho e no verde.",
        explanation: "Vermelho mais verde vira amarelo. Um valor pode alimentar várias cores.",
        code: `brilho = x
vermelho = brilho
verde = brilho`,
      },
      {
        title: "Multiplique dois caminhos",
        instruction: "Crie brilho multiplicando x por y.",
        explanation: "A multiplicação só fica forte onde x e y também estão fortes: perto do canto superior direito.",
        code: `brilho = x * y
vermelho = brilho
verde = brilho`,
      },
      {
        title: "Faça uma média",
        instruction: "Some x e y e divida tudo por 2.",
        explanation: "A média mistura os dois caminhos sem deixar o resultado passar de 1.",
        code: `media = (x + y) / 2
azul = media`,
      },
      {
        title: "Crie o contrário",
        instruction: "Guarde x e também o seu inverso.",
        explanation: "Dar nomes deixa claro que uma luz cresce enquanto a outra diminui.",
        code: `vai = x
volta = 1 - x

vermelho = vai
azul = volta`,
      },
      {
        title: "Reaproveite uma mistura",
        instruction: "Use uma conta em três cores, mudando a força de cada uma.",
        explanation: "A mesma forma pode ganhar personalidades diferentes em cada canal de cor.",
        code: `forma = x * y

vermelho = forma
verde = forma * 0.5
azul = 1 - forma`,
      },
    ],
  },
  {
    slug: "misture-cores",
    title: "Misture cores",
    description: "Aprenda como vermelho, verde e azul constroem todas as outras cores.",
    level: "Iniciante",
    colors: ["#ff4fd2", "#5648ff"],
    steps: [
      {
        title: "Vermelho inteiro",
        instruction: "Acenda o vermelho com o valor 1.",
        explanation: "As cores começam em 0. Colocar 1 significa acender aquela cor totalmente.",
        code: "vermelho = 1",
      },
      {
        title: "Faça amarelo",
        instruction: "Acenda vermelho e verde juntos.",
        explanation: "Luzes vermelha e verde somadas parecem amarelas para nossos olhos.",
        code: `vermelho = 1
verde = 1`,
      },
      {
        title: "Faça ciano",
        instruction: "Agora acenda verde e azul.",
        explanation: "Verde com azul cria uma luz chamada ciano.",
        code: `verde = 1
azul = 1`,
      },
      {
        title: "Faça magenta",
        instruction: "Misture vermelho com azul.",
        explanation: "Vermelho e azul acesos juntos produzem magenta.",
        code: `vermelho = 1
azul = 1`,
      },
      {
        title: "Crie um mapa de cores",
        instruction: "Use x, y e o contrário de x nas três cores.",
        explanation: "Cada posição da tela monta sua própria receita de cor.",
        code: `vermelho = x
verde = y
azul = 1 - x`,
      },
      {
        title: "Faça quatro cantos",
        instruction: "Combine multiplicações diferentes em cada cor.",
        explanation: "Multiplicar coordenadas cria regiões de cor ligadas aos cantos da tela.",
        code: `vermelho = x * y
verde = (1 - x) * y
azul = x * (1 - y)`,
      },
    ],
  },
  {
    slug: "coloque-movimento",
    title: "Coloque movimento",
    description: "Use tempo e onda para fazer suas fórmulas respirarem e viajarem.",
    level: "Intermediário",
    colors: ["#ff506f", "#ffbb45"],
    steps: [
      {
        title: "Conheça o tempo",
        instruction: "Coloque tempo no vermelho.",
        explanation: "tempo começa em 0 e continua crescendo. A tela acende rapidamente e chega ao máximo.",
        code: "vermelho = tempo",
      },
      {
        title: "Faça o tempo voltar",
        instruction: "Coloque o tempo dentro de onda.",
        explanation: "onda transforma um número que cresce para sempre em um movimento que vai e volta entre 0 e 1.",
        code: "vermelho = onda(tempo)",
      },
      {
        title: "Acelere",
        instruction: "Multiplique o tempo por 3.",
        explanation: "Quando o número entra mais rápido na onda, a pulsação também fica mais rápida.",
        code: "vermelho = onda(tempo * 3)",
      },
      {
        title: "Desenhe listras",
        instruction: "Troque tempo por x multiplicado por 10.",
        explanation: "A onda agora se repete ao atravessar a tela e vira uma sequência de listras.",
        code: "vermelho = onda(x * 10)",
      },
      {
        title: "Faça as listras andar",
        instruction: "Some tempo às listras.",
        explanation: "x escolhe o lugar e tempo empurra a onda um pouco a cada instante.",
        code: "vermelho = onda(x * 10 + tempo)",
      },
      {
        title: "Mude a direção",
        instruction: "Troque mais tempo por menos tempo.",
        explanation: "O sinal da conta escolhe para qual lado a animação viaja.",
        code: "vermelho = onda(x * 10 - tempo * 3)",
      },
      {
        title: "Monte um plasma",
        instruction: "Dê uma direção e uma velocidade para cada cor.",
        explanation: "Três ondas diferentes se cruzam e criam uma animação que parece muito mais complicada que suas continhas.",
        code: `vermelho = onda(x * 10 + tempo)
verde = onda(y * 10 + tempo * 2)
azul = onda((x + y) * 10 - tempo)`,
      },
    ],
  },
  {
    slug: "desenhe-circulos",
    title: "Desenhe círculos",
    description: "Meça distâncias para construir pontos, discos e ondas circulares.",
    level: "Intermediário",
    colors: ["#45e8ff", "#2548c7"],
    steps: [
      {
        title: "Meça até o centro",
        instruction: "Guarde a distância de cada ponto até 0.5, 0.5.",
        explanation: "O meio da tela tem distância 0. Quanto mais longe do centro, maior fica d.",
        code: `d = distancia(x, y, 0.5, 0.5)
vermelho = d`,
      },
      {
        title: "Acenda o centro",
        instruction: "Use 1 menos a distância.",
        explanation: "Inverter a distância deixa o centro claro e as bordas escuras.",
        code: `d = distancia(x, y, 0.5, 0.5)
vermelho = 1 - d`,
      },
      {
        title: "Aperte a luz",
        instruction: "Multiplique a distância por 2 antes de inverter.",
        explanation: "A distância cresce mais depressa, então a região clara fica menor.",
        code: `d = distancia(x, y, 0.5, 0.5)
vermelho = 1 - d * 2`,
      },
      {
        title: "Recorte um disco",
        instruction: "Use degrau para separar aceso e apagado.",
        explanation: "degrau compara dois valores. Aqui ele cria uma borda dura e transforma o brilho em uma forma sólida.",
        code: `d = distancia(x, y, 0.5, 0.5)
circulo = degrau(1 - d, 0.7)
vermelho = circulo`,
      },
      {
        title: "Faça anéis",
        instruction: "Coloque a distância dentro de onda.",
        explanation: "Pontos com a mesma distância recebem a mesma luz. Por isso aparecem círculos dentro de círculos.",
        code: `d = distancia(x, y, 0.5, 0.5)
azul = onda(d * 40)`,
      },
      {
        title: "Anime os anéis",
        instruction: "Subtraia o tempo da onda circular.",
        explanation: "Agora os anéis viajam para fora do centro como ondas na água.",
        code: `d = distancia(x, y, 0.5, 0.5)
azul = onda(d * 40 - tempo * 4)
verde = azul * 0.35`,
      },
    ],
  },
  {
    slug: "siga-o-mouse",
    title: "Siga o mouse",
    description: "Transforme o dedo e o mouse em parte da fórmula.",
    level: "Intermediário",
    colors: ["#fff16b", "#ff6d31"],
    steps: [
      {
        title: "Siga para os lados",
        instruction: "Coloque mouse_x no vermelho e mova o ponteiro.",
        explanation: "mouse_x vale 0 na esquerda e 1 na direita, acompanhando onde você aponta.",
        code: "vermelho = mouse_x",
      },
      {
        title: "Siga para cima",
        instruction: "Use mouse_y no verde.",
        explanation: "mouse_y faz a mesma coisa no caminho de baixo para cima.",
        code: "verde = mouse_y",
      },
      {
        title: "Pinte com a posição",
        instruction: "Coloque cada posição do mouse em uma cor.",
        explanation: "Mover o ponteiro agora muda a mistura da tela inteira.",
        code: `vermelho = mouse_x
verde = mouse_y
azul = 1 - mouse_x`,
      },
      {
        title: "Meça até o ponteiro",
        instruction: "Calcule a distância até mouse_x e mouse_y.",
        explanation: "O ponto de distância zero agora viaja junto com você.",
        code: `d = distancia(x, y, mouse_x, mouse_y)
azul = 1 - d`,
      },
      {
        title: "Faça uma lanterna",
        instruction: "Aumente a distância e use limite.",
        explanation: "limite segura o resultado entre 0 e 1. A região clara vira uma lanterna bem definida.",
        code: `d = distancia(x, y, mouse_x, mouse_y)
brilho = 1 - limite(d * 4)

vermelho = brilho
verde = brilho * 0.7`,
      },
      {
        title: "Crie ondas no toque",
        instruction: "Use a distância móvel dentro de onda.",
        explanation: "O centro das ondas acompanha o mouse ou o dedo enquanto o tempo mantém tudo em movimento.",
        code: `d = distancia(x, y, mouse_x, mouse_y)
vermelho = onda(d * 35 - tempo * 5)
azul = onda(d * 20 + tempo * 2)`,
      },
    ],
  },
  {
    slug: "use-o-teclado",
    title: "Use o teclado",
    description: "Transforme a barra de espaço e as setas em números de 0 ou 1.",
    level: "Intermediário",
    colors: ["#fff16b", "#6ae4ff"],
    steps: [
      {
        title: "Aperte espaço",
        instruction: "Faça o vermelho acender enquanto segura a barra de espaço.",
        explanation: "espaco vale 1 enquanto a tecla está apertada e volta para 0 quando você solta.",
        code: "vermelho = espaco",
      },
      {
        title: "Troque duas cores",
        instruction: "Deixe o silêncio azul e o espaço vermelho.",
        explanation: "Sem apertar, espaco vale 0 e o azul recebe 1. Apertando, os dois valores se invertem.",
        code: `vermelho = espaco
azul = 1 - espaco`,
        continuePrevious: true,
      },
      {
        title: "Conheça duas setas",
        instruction: "Use a seta esquerda no vermelho e a direita no azul.",
        explanation: "Cada seta vale 1 somente enquanto está apertada. Elas ainda não guardam uma posição.",
        code: `vermelho = seta_esquerda
azul = seta_direita`,
        continuePrevious: false,
      },
      {
        title: "Escolha três posições",
        instruction: "Faça as setas escolherem esquerda, centro ou direita.",
        explanation: "Sem acumular: o centro vale 0.5, a seta direita soma 0.3 e a esquerda tira 0.3.",
        code: `centro_x = 0.5 + seta_direita * 0.3 - seta_esquerda * 0.3
d = distancia(x, y, centro_x, 0.5)
brilho = limite(1 - d * 25)

verde = brilho
azul = brilho`,
        continuePrevious: false,
      },
      {
        title: "Suba e desça",
        instruction: "Faça o mesmo com as setas para cima e para baixo.",
        explanation: "Agora três posições verticais são escolhidas diretamente, sem precisar lembrar o quadro anterior.",
        code: `centro_y = 0.5 + seta_cima * 0.3 - seta_baixo * 0.3
d = distancia(x, y, 0.5, centro_y)
brilho = limite(1 - d * 25)

vermelho = brilho
azul = brilho`,
        continuePrevious: false,
      },
      {
        title: "Controle um ponto",
        instruction: "Use as quatro setas e espaço no mesmo desenho.",
        explanation: "As setas escolhem nove posições. A barra de espaço acrescenta verde enquanto você segura.",
        code: `centro_x = 0.5 + seta_direita * 0.3 - seta_esquerda * 0.3
centro_y = 0.5 + seta_cima * 0.3 - seta_baixo * 0.3
d = distancia(x, y, centro_x, centro_y)
brilho = limite(1 - d * 25)

vermelho = brilho
verde = brilho * espaco
azul = brilho * (1 - espaco)`,
        continuePrevious: false,
      },
    ],
  },
  {
    slug: "deixe-rastros",
    title: "Deixe rastros",
    description: "Faça pontos, pincéis e cometas demorarem para desaparecer.",
    level: "Intermediário",
    colors: ["#6ae4ff", "#ff4f9a"],
    steps: [
      {
        title: "Faça um ponto viajar",
        instruction: "Crie um ponto que anda de um lado para o outro.",
        explanation: "onda move o centro do ponto. Sem rastro, cada quadro substitui completamente o anterior.",
        code: `d = distancia(x, y, onda(tempo * 0.7), 0.5)
brilho = limite(1 - d * 25)

vermelho = brilho
verde = brilho * 0.4`,
      },
      {
        title: "Guarde o quadro anterior",
        instruction: "Coloque rastro em 0.98 antes das outras linhas.",
        explanation: "rastro guarda 98% do quadro anterior. O ponto vira uma cauda luminosa comprida.",
        code: `rastro = 0.98
d = distancia(x, y, onda(tempo * 0.7), 0.5)
brilho = limite(1 - d * 25)

vermelho = brilho
verde = brilho * 0.4`,
        continuePrevious: true,
      },
      {
        title: "Apague mais depressa",
        instruction: "Troque 0.98 por 0.9 e acrescente azul.",
        explanation: "Um número menor esquece o quadro anterior mais rapidamente e cria uma cauda curta.",
        code: `rastro = 0.9
d = distancia(x, y, onda(tempo * 0.7), 0.5)
brilho = limite(1 - d * 25)

vermelho = brilho
verde = brilho * 0.4
azul = brilho`,
        continuePrevious: true,
      },
      {
        title: "Pinte com o mouse",
        instruction: "Faça um pincel luminoso acompanhar o mouse ou o dedo.",
        explanation: "Agora o quadro anterior funciona como memória do caminho que você desenhou.",
        code: `rastro = 0.97
d = distancia(x, y, mouse_x, mouse_y)
brilho = limite(1 - d * 30)

verde = brilho
azul = brilho`,
        continuePrevious: false,
      },
      {
        title: "Solte dois cometas",
        instruction: "Faça dois pontos viajarem em direções contrárias.",
        explanation: "Dois centros móveis deixam caminhos diferentes guardados na mesma memória visual.",
        code: `rastro = 0.985
ida = onda(tempo * 0.7)
volta = 1 - ida
d1 = distancia(x, y, ida, onda(tempo * 0.4))
d2 = distancia(x, y, volta, onda(tempo * 0.4 + 3))
p1 = limite(1 - d1 * 35)
p2 = limite(1 - d2 * 35)

vermelho = p1
verde = p2 * 0.5
azul = p2`,
        continuePrevious: false,
      },
    ],
  },
  {
    slug: "crie-natureza",
    title: "Crie natureza",
    description: "Use ruído e ângulo para inventar nuvens, fogo e espirais.",
    level: "Avançado",
    colors: ["#a0ff62", "#247c66"],
    steps: [
      {
        title: "Conheça o ruído",
        instruction: "Peça um ruído usando x, y e tempo.",
        explanation: "ruido cria valores suaves e imprevisíveis, parecidos com manchas naturais.",
        code: "vermelho = ruido(x, y, tempo)",
      },
      {
        title: "Veja mais detalhes",
        instruction: "Multiplique x e y por 5.",
        explanation: "Coordenadas maiores atravessam mais partes do ruído e revelam manchas menores.",
        code: "verde = ruido(x * 5, y * 5, tempo)",
      },
      {
        title: "Faça nuvens lentas",
        instruction: "Diminua a velocidade do tempo.",
        explanation: "Multiplicar tempo por 0.1 faz as mudanças acontecerem dez vezes mais devagar.",
        code: `nuvem = ruido(x * 4, y * 4, tempo * 0.1)
vermelho = nuvem
verde = nuvem
azul = nuvem`,
      },
      {
        title: "Faça fogo",
        instruction: "Mova o y com o tempo e dê forças diferentes às cores.",
        explanation: "As manchas sobem. Vermelho forte, verde menor e quase nenhum azul lembram uma chama.",
        code: `fogo = ruido(x * 5, y * 5 - tempo, tempo * 0.2)

vermelho = fogo
verde = fogo * fogo * 0.55
azul = fogo * fogo * fogo * 0.12`,
      },
      {
        title: "Descubra o ângulo",
        instruction: "Meça o ângulo em volta do centro.",
        explanation: "angulo dá um número diferente para cada direção ao redor de um ponto.",
        code: `a = angulo(x - 0.5, y - 0.5)
azul = onda(a * 6)`,
      },
      {
        title: "Faça uma espiral",
        instruction: "Misture ângulo, distância e tempo.",
        explanation: "O ângulo gira, a distância abre os braços e o rastro guarda um pouco de cada volta.",
        code: `rastro = 0.94
d = distancia(x, y, 0.5, 0.5)
a = angulo(x - 0.5, y - 0.5)

vermelho = onda(a * 6 + d * 30 - tempo * 3)
azul = onda(a * 6 - d * 20 + tempo)`,
      },
    ],
  },
  {
    slug: "dance-com-o-som",
    title: "Dance com o som",
    description: "Transforme palmas, voz e música em cores que pulsam.",
    level: "Intermediário",
    colors: ["#ff4f9a", "#ffb347"],
    input: "audio",
    steps: [
      {
        title: "Conheça o volume médio",
        instruction: "Faça o vermelho acompanhar a força do som.",
        explanation: "volumeMedio fica perto de 0 no silêncio e cresce suavemente com o som. Ele usa a média dos últimos 30 quadros.",
        code: "vermelho = volumeMedio",
      },
      {
        title: "Guarde mais som",
        instruction: "Faça a média lembrar dos últimos 60 quadros.",
        explanation: "volumeMedioTempo começa em 30. Ao trocar para 60, a reação fica mais lenta e macia.",
        code: `volumeMedioTempo = 60
vermelho = volumeMedio * 5`,
        continuePrevious: true,
      },
      {
        title: "Misture duas cores",
        instruction: "Use o volume médio no vermelho e seu contrário no azul.",
        explanation: "O silêncio fica azul e os sons fortes empurram a tela para o vermelho.",
        code: `vermelho = volumeMedio * 5
azul = 1 - volumeMedio`,
        continuePrevious: false,
      },
      {
        title: "Faça um alvo dançar",
        instruction: "Misture o volume médio com o tempo para empurrar ondas.",
        explanation: "O tempo mantém os anéis viajando e a média do som dá um empurrão suave em cada batida.",
        code: `d = distancia(x, y, 0.5, 0.5)
vermelho = onda(d * 30 - tempo * 4 - volumeMedio * 12)
azul = onda(d * 20 + tempo * 2 + volumeMedio * 8)`,
        continuePrevious: false,
      },
      {
        title: "Acenda uma explosão",
        instruction: "Deixe apenas o centro reagir aos sons.",
        explanation: "O volume médio aumenta o brilho central e o rastro segura cada batida por mais tempo.",
        code: `rastro = 0.96
d = distancia(x, y, 0.5, 0.5)
brilho = limite(volumeMedio * 4 - d * 3)
borda = onda(d * 40 - tempo * 6)

vermelho = brilho
verde = brilho * 0.4
azul = (1 - brilho) * borda`,
        continuePrevious: true,
      },
    ],
  },
  {
    slug: "pinte-com-a-camera",
    title: "Pinte com a câmera",
    description: "Use o quadrado central da câmera como matéria-prima para suas fórmulas.",
    level: "Intermediário",
    colors: ["#6ae4ff", "#7657ff"],
    input: "camera",
    steps: [
      {
        title: "Veja as cores",
        instruction: "Leve as três cores da câmera para a tela.",
        explanation: "Cada ponto usa vermelho, verde e azul do quadrado central capturado pela câmera.",
        code: `vermelho = camera_vermelho
verde = camera_verde
azul = camera_azul`,
      },
      {
        title: "Faça preto e branco",
        instruction: "Troque as três cores pela luz média da câmera.",
        explanation: "camera_luz junta as três cores em um único valor de claridade.",
        code: `vermelho = camera_luz
verde = camera_luz
azul = camera_luz`,
        continuePrevious: true,
      },
      {
        title: "Faça um negativo",
        instruction: "Inverta cada cor usando 1 menos a câmera.",
        explanation: "Partes claras ficam escuras e cada cor se transforma em sua cor contrária.",
        code: `vermelho = 1 - camera_vermelho
verde = 1 - camera_verde
azul = 1 - camera_azul`,
        continuePrevious: true,
      },
      {
        title: "Recorte uma silhueta",
        instruction: "Separe os pontos claros e escuros com degrau.",
        explanation: "A câmera vira um recorte de apenas duas cores.",
        code: `recorte = degrau(camera_luz, 0.5)

vermelho = recorte
azul = 1 - recorte`,
        continuePrevious: false,
      },
      {
        title: "Faça a câmera pulsar",
        instruction: "Misture a imagem com uma onda no tempo.",
        explanation: "A câmera continua visível enquanto as cores respiram e deixam uma lembrança curta do movimento.",
        code: `rastro = 0.9
pulso = onda(tempo * 2)

vermelho = camera_vermelho * pulso
verde = camera_verde
azul = camera_azul * (1 - pulso)`,
        continuePrevious: false,
      },
    ],
  },
  {
    slug: "suma-e-apareca",
    title: "Suma e apareça",
    description: "Controle a opacidade e deixe outras coisas aparecerem através da sua luz.",
    level: "Mais avançado",
    colors: ["#d8c8ff", "#6654db"],
    steps: [
      {
        title: "Conheça a opacidade",
        instruction: "Acenda o vermelho e coloque opacidade em 0.5.",
        explanation: "opacidade começa em 1, totalmente visível. Em 0.5, metade da luz deixa o fundo aparecer.",
        code: `vermelho = 1
opacidade = 0.5`,
      },
      {
        title: "Vá aparecendo",
        instruction: "Use x como opacidade.",
        explanation: "A luz fica invisível na esquerda e aparece aos poucos até a direita.",
        code: `vermelho = 1
azul = 0.4
opacidade = x`,
      },
      {
        title: "Vá desaparecendo",
        instruction: "Inverta com 1 menos x.",
        explanation: "Agora a luz começa sólida e some enquanto atravessa a tela.",
        code: `verde = 1
azul = 0.5
opacidade = 1 - x`,
      },
      {
        title: "Respire",
        instruction: "Coloque tempo dentro de onda para controlar a opacidade.",
        explanation: "A cor continua igual, mas a camada inteira aparece e desaparece sem parar.",
        code: `vermelho = 0.8
azul = 1
opacidade = onda(tempo * 2)`,
      },
      {
        title: "Recorte um fantasma",
        instruction: "Use a distância para deixar apenas o centro visível.",
        explanation: "A opacidade pode desenhar a forma mesmo quando as cores continuam acesas em toda a tela.",
        code: `d = distancia(x, y, 0.5, 0.5)

vermelho = 0.7
azul = 1
opacidade = limite(1 - d * 3)`,
      },
      {
        title: "Faça fumaça",
        instruction: "Use ruído na cor e também na opacidade.",
        explanation: "Partes do ruído ficam visíveis e outras deixam o fundo passar, criando uma textura de fumaça.",
        code: `fumaca = ruido(x * 4, y * 4 - tempo * 0.3, tempo * 0.1)

vermelho = fumaca * 0.7
verde = fumaca * 0.8
azul = fumaca
opacidade = fumaca * 0.75`,
      },
      {
        title: "Aprenda o nome técnico",
        instruction: "Troque opacidade por alpha.",
        explanation: "Nos shaders de verdade, opacidade costuma se chamar alpha. Luz entende os dois nomes.",
        code: `vermelho = onda(x * 12 + tempo)
azul = onda(y * 12 - tempo)
alpha = onda(tempo)`,
      },
    ],
  },
];

export const INITIAL_CODE = LUZ_LESSONS[4].steps[6].code;

export function getLesson(slug: string): LuzLesson | undefined {
  return LUZ_LESSONS.find((lesson) => lesson.slug === slug);
}

export const TOTAL_LESSON_STEPS = LUZ_LESSONS.reduce(
  (total, lesson) => total + lesson.steps.length,
  0,
);

export function getLessonStepStartingCode(lesson: LuzLesson, stepIndex: number): string {
  if (stepIndex <= 0) return "";
  const step = lesson.steps[stepIndex];
  const previousStep = lesson.steps[stepIndex - 1];
  if (!step || !previousStep) return "";
  if (step.continuePrevious === false) return "";
  if (step.continuePrevious === true) return previousStep.code;

  const assignmentNames = (code: string) => code
    .split("\n")
    .map((line) => line.trim().match(/^([A-Za-zÀ-ÖØ-öø-ÿ_][A-Za-zÀ-ÖØ-öø-ÿ_0-9]*)\s*=/)?.[1])
    .filter((name): name is string => Boolean(name));
  const previousNames = assignmentNames(previousStep.code);
  const nextNames = assignmentNames(step.code);

  const sameShape =
    previousNames.length === nextNames.length &&
    previousNames.every((name, index) => name === nextNames[index]);
  const growsFromPrevious =
    nextNames.length <= previousNames.length + 1 &&
    previousNames.every((name) => nextNames.includes(name));

  return sameShape || growsFromPrevious ? previousStep.code : "";
}
