import type { DesignSystemContent } from "./content.en";

// Copy for the design system page (Brazilian Portuguese). Must match the shape of content.en.ts.
// Lines marked "voice-ignore" quote banned patterns on purpose.

export const designSystemPtBR: DesignSystemContent = {
  title: "Design system",
  footer: "Design system v0.1 · dados de exemplo de um mapa fictício",

  hero: {
    eyebrow: "Design system",
    title: ["Astrology", "Planner"],
    tagline: ["Marca, componentes", "e padrões de uso"],
  },

  nav: {
    principles: "Princípios",
    color: "Cores",
    type: "Tipografia",
    icons: "Ícones",
    shape: "Formas e movimento",
    primitives: "Primitivos",
    astro: "Componentes astrais",
    calendar: "Calendário",
    voice: "Voz",
  },

  principles: {
    title: "Um baralho de oráculo",
    intro: "Quatro ideias guiam as decisões visuais do app. Quando houver dúvida sobre um detalhe, vale voltar aqui.",
    ideas: [
      { t: "Papelaria mística", d: "O app lembra um baralho de oráculo, com papel pêssego, azul de gravura e ilustrações em traço." },
      { t: "2D e vetorial", d: "Tudo é desenhado em traço fino e cor sólida. O app não usa 3D, gradientes de vidro nem fotos." },
      {
        t: "Portais e arcos",
        d: "O arco emoldura o conteúdo mais importante de cada tela, como o tema do mês ou o trânsito do dia. Cada tela tem um portal só.",
      },
      { t: "Movimento suave", d: "Estrelas cintilam, portais se abrem e cartas sobem devagar. Nada pula ou chacoalha na tela." },
    ],
    neverTitle: "Nunca",
    never: [
      "Cards brancos genéricos com sombra cinza e cantos de 8px",
      "Gradientes roxo-rosa de startup, glassmorphism, ícones 3D",
      "Dashboards de métricas, gráficos de pizza, KPIs",
      "Tom de app de produtividade e de hype",
    ],
  },

  color: {
    title: "Paleta",
    intro:
      "A paleta vem das cartas de referência, com o pêssego do papel, o azul-céu das ilustrações, o azul-noite e o cobalto. Os componentes usam só os tokens semânticos.",
    brandTitle: "Cores da marca",
    swatches: {
      paper: { name: "Papel", use: "Fundo principal" },
      cream: { name: "Creme", use: "Superfícies, cartas" },
      peach: { name: "Pêssego", use: "Superfície rebaixada" },
      night: { name: "Noite", use: "Texto, traço, carta escura" },
      cobalt: { name: "Cobalto", use: "Ação principal, destaque" },
      cornflower: { name: "Celeste", use: "Fundos ilustrados, ornamentos" },
      lavender: { name: "Lavanda", use: "Preenchimento de ilustração" },
      abyss: { name: "Abismo", use: "Fundo do modo escuro" },
    },
    natureTitle: "Natureza dos trânsitos (o código de cor do app)",
    natures: {
      favorable: { name: "Sálvia", d: "Trígonos e sextis: apoio e fluidez." },
      tense: { name: "Terracota", d: "Quadraturas e oposições: atrito que pede ação." },
      mixed: { name: "Ouro", d: "Conjunções e quincúncios: depende do planeta." },
      eclipse: { name: "Ametista", d: "Eclipses e nodos: viradas de ciclo." },
    },
    tintRule:
      "Toda superfície tintada fica a uma distância perceptual (OKLab) de pelo menos 0,06 do fundo, para nunca se confundir com o papel. O texto sobre ela é sempre azul-noite ou o tom de tinta da própria cor (pelo menos 4,5:1), nunca o cinza-violeta.",
    elementsTitle: "Elementos (glifos dos signos)",
    modesTitle: "Modos claro e escuro",
    light: { label: "Papel · claro", text: "Fundo pêssego, texto azul-noite, ações em cobalto. Contraste do texto 12:1." },
    dark: {
      label: "Noite · escuro",
      text: "Inspirado na carta azul-marinho: fundo abismo, texto papel, ações em celeste. Contraste 13:1.",
    },
  },

  type: {
    title: "Duas fontes",
    intro:
      "Títulos e rótulos usam uma fonte geométrica em caixa alta, como nas cartas. Os textos de leitura usam uma serifada. Os glifos astrológicos têm uma fonte própria para nunca aparecerem como emoji.",
    displayLabel: "Display · Jost",
    displaySamples: ["O céu de 2027", "Trânsitos do mês"],
    labelSample: "Rótulo · pontos de atenção",
    displayNote:
      "Títulos: 700, caixa alta, espaçamento 0,08em. Rótulos: 600, 11–12px, espaçamento 0,18em. Números e datas sempre com algarismos tabulares.",
    readingLabel: "Leitura · Crimson Pro",
    readingSample: {
      before: "Júpiter passa pelo seu Sol entre outubro e abril, e você tende a ter ",
      em: "mais disposição",
      after: " para mostrar o seu trabalho.",
    },
    readingNote: "Corpo de 17px com entrelinha 1,55. O itálico marca temas e dados secundários. Textos interpretativos nunca usam caixa alta.",
    glyphLabel: "Glifos · Noto Sans Symbols",
    scale: "Escala tipográfica: 12 · 14 · 17 · 20 · 24 · 30 · 40 · 60.",
  },

  icons: {
    title: "Traço fino, 2D",
    intro: "Os ornamentos têm traço de 1,25px, pontas arredondadas e uma cor só. Cada ícone tem um papel fixo na leitura.",
    ornamentsTitle: "Ornamentos",
    roles: {
      crystal: { name: "Cristal", use: "Impactos positivos" },
      comet: { name: "Cometa", use: "Impactos negativos" },
      eye: { name: "Olho", use: "Pontos de atenção" },
      key: { name: "Chave", use: "Oportunidades" },
      constellation: { name: "Constelação", use: "Conexões com o passado" },
      sparkle: { name: "Brilho", use: "Destaque, intensidade" },
    },
    planetsTitle: "Planetas e pontos",
    signsTitle: "Signos",
    aspectsTitle: "Aspectos",
    moonTitle: "Fases da Lua (hemisfério sul) e eclipses",
    hoverNote: "Passe o mouse sobre um glifo para ver o nome.",
  },

  shape: {
    title: "Carta, portal, brilho",
    intro: "A marca se apoia em três formas. O movimento é lento e para quando o sistema pede movimento reduzido.",
    card: { label: "Carta do oráculo", text: "Cantos côncavos e um filete interno. A superfície padrão de conteúdo." },
    portal: { label: "Portal", note: "Arco com filete duplo. Ele se abre de baixo para cima ao entrar." },
    starsNote: "Campo de estrelas cintilando e raios de canto.",
    motion: [
      { name: "Cintilar", d: "3,2s, estrelas e brilhos, em cascata" },
      { name: "Abrir portal", d: "0,9s, revelado de baixo para cima" },
      { name: "Subir", d: "0,7s mais 70ms por item, cartas e listas" },
      { name: "Flutuar", d: "5s, a lua e ornamentos isolados" },
    ],
    easingNote: "Curva padrão: cubic-bezier(0.22, 1, 0.36, 1). Raios: 6 · 12 · 20 · arco.",
  },

  primitives: {
    title: "Peças básicas",
    buttonsTitle: "Botões",
    buttons: { primary: "Primário", ink: "Tinta", outline: "Contorno", ghost: "Discreto", small: "Pequeno", large: "Grande", disabled: "Desativado" },
    badgesTitle: "Etiquetas",
    overlaysTitle: "Abas, tooltip e modal",
    archedTabs: "Abas em arco",
    tooltipButton: "Passe o mouse (tooltip)",
    modalButton: "Abrir uma leitura (modal)",
    formTitle: "Formulário de nascimento",
    statesTitle: "Estados: erro de campo, avisos, lista vazia",
    personCardTitle: "Cartão de pessoa",
  },

  astro: {
    title: "A leitura",
    intro:
      "Estes componentes mostram a interpretação. Todo trânsito segue a mesma estrutura, com fórmula, natureza, intensidade, período, os quatro blocos de leitura e as conexões com o ciclo.",
    fullTitle: "Carta de trânsito (completa)",
    compactTitle: "Carta de trânsito (compacta)",
    compactNote: "Usada em listas e resumos. Mostra o título, a data e a intensidade, e abre a leitura completa num modal.",
    intensityTitle: "Intensidade",
    cycleTitle: "Linha do ciclo (eclipses Leão–Aquário)",
    chartTitle: "Mapa natal",
  },

  calendar: {
    title: "Do ano ao dia",
    intro:
      "Troque o zoom pelas abas. Na visão do mês, toque num dia para abrir o detalhe ou passe o mouse para ver o resumo. Os dias com arco no topo são os mais importantes do mês.",
  },

  voice: {
    title: "Como uma astróloga escreve",
    intro:
      "O texto do app soa como uma astróloga experiente escrevendo para uma cliente que ela conhece. Ela explica o que vê no mapa, dá datas e sugere o que fazer. O guia completo está em docs/voice.md.",
    rules: [
      {
        t: "Tópicos com frase completa",
        d: "Os tópicos existem para a pessoa escanear a leitura. Cada um tem uma ideia só, com sujeito e verbo, em até duas linhas.",
        ex: "Prazos e orçamentos tendem a ser calculados com otimismo demais.",
      },
      {
        t: "Contexto junto da data",
        d: "Quando o texto cita um momento, diz ali mesmo o que acontece nele. A pessoa não precisa voltar ao começo do parágrafo.",
        ex: "Em 14 de abril, Júpiter toca o seu Sol pela última vez, e o que você começou em outubro tende a se firmar.",
      },
      {
        t: "Tendência, nunca certeza",
        d: "A astróloga fala do que costuma acontecer. Palavras como costuma, tende a e pode deixam espaço para a vida real.",
        ex: "Irritação e cansaço tendem a aparecer com mais frequência.",
      },
      {
        t: "Situação concreta",
        d: "O texto descreve a situação em que o trânsito aparece, com exemplos do dia a dia.",
        ex: "Se existe um projeto com o seu nome que você vem adiando, comece agora.",
      },
      {
        t: "Sem marcar gênero",
        d: "O app não sabe o gênero de quem lê. As frases são escritas de um jeito que serve para qualquer pessoa.",
        ex: "Cansaço e sensação de perder o controle são comuns nesses dias.",
      },
      {
        t: "Termo técnico com tradução",
        d: "Casa, aspecto ou retrogradação aparecem sempre com o que significam na vida da pessoa.",
        ex: "No seu mapa, Marte está na casa 11, então as tensões tendem a aparecer em equipes e grupos.",
      },
    ],
    bannedTitle: "Padrões que o app não usa",
    banned: [
      "Contraste corretivo, como “não é X, é Y” ou “menos X, mais Y”", // voice-ignore
      "Frase de efeito no fim do parágrafo",
      "Antíteses em par e trios só pelo ritmo",
      "Dois-pontos para revelar uma conclusão",
      "Título com subtítulo de efeito",
      "Exclamações, emojis, “jornada”, “convite para”", // voice-ignore
    ],
    checkerNote: "O comando npm run voice procura esses padrões nos textos do projeto.",
  },
};
