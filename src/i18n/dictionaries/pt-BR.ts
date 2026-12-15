import type { AspectId, PlanetId } from "@/lib/astro/symbols";
import type { Dictionary } from "./en";

/** Brazilian Portuguese UI dictionary. Must match the shape of `en`. */

const MONTHS = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];
const MONTHS_SHORT = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
const WEEKDAYS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
const WEEKDAYS_SHORT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

const ASPECT_NOUN: Record<AspectId, string> = {
  conjunction: "conjunção",
  opposition: "oposição",
  square: "quadratura",
  trine: "trígono",
  sextile: "sextil",
  quincunx: "quincúncio",
};

/** Points with a feminine name in Portuguese, which change "o seu" to "a sua" and adjective endings. */
const FEMININE = new Set<PlanetId>(["moon", "venus"]);
const yourPt = (id: PlanetId) => (FEMININE.has(id) ? "a sua" : "o seu");
/** "pelo Sol", "pela Lua", "por Vênus": astrologers use the article only with the luminaries. */
const byPt = (id: PlanetId) => (id === "sun" ? "pelo " : id === "moon" ? "pela " : "por ") + ptBR.planets[id];
const listPt = (items: string[]) => new Intl.ListFormat("pt-BR").format(items);
const ECLIPSE_KIND_PT: Record<string, string> = { total: "total", annular: "anular", partial: "parcial", penumbral: "penumbral" };

export const ptBR: Dictionary = {
  app: {
    name: "Astro Plan",
    tagline: "O seu ano no céu, dia a dia.",
    nav: { people: "Pessoas", glossary: "Glossário", settings: "Configurações" },
    menu: "Menu",
    closeMenu: "Fechar o menu",
  },

  notFound: {
    title: "Nada por aqui",
    body: "Esta página não existe, ou a pessoa ou o planejamento foram removidos.",
    back: "Voltar para pessoas",
  },

  people: {
    title: "Pessoas",
    intro: "Cada pessoa tem um mapa natal e um planejamento por ano.",
    add: "Adicionar pessoa",
    empty: {
      title: "Ninguém por aqui ainda",
      body: "Adicione a primeira pessoa com data, hora e cidade de nascimento para calcular o mapa.",
    },
    born: (date, city) => `Nasceu em ${date}, em ${city}`,
    plansCount: (n) => (n === 1 ? "1 planejamento" : `${n} planejamentos`),
  },

  person: {
    newTitle: "Nova pessoa",
    editTitle: "Editar pessoa",
    edit: "Editar",
    save: "Salvar",
    saving: "Salvando...",
    cancel: "Cancelar",
    delete: "Apagar pessoa",
    deleteTitle: (name) => `Apagar ${name}?`,
    deleteBody: "Os dados de nascimento e os planejamentos serão removidos deste computador. Não dá para desfazer.",
    deleteConfirm: "Apagar",
    chartTitle: "Mapa natal",
    plansTitle: "Anos",
    openYear: "Abrir o ano",
    areas: { chart: "Mapa", year: "Ano", calendar: "Calendário" },
    planHint: "Trânsitos, Luas e o calendário do ano.",
    planAnother: "Planejar outro ano",
    planAnotherHint: "Escolha um ano para ver os trânsitos, as Luas e o calendário dele.",
    planYear: (year: number) => `Planejar ${year}`,
    timeNote: {
      exact: "Hora de nascimento exata",
      approximate: "Hora aproximada: casas e ângulos ficam menos confiáveis.",
      unknown: "Hora desconhecida: o mapa é feito para o meio-dia e as casas ficam de fora.",
    },
  },

  plan: {
    title: (year) => `Planejamento ${year}`,
    transitTitle: (transiting, aspect, natal) =>
      `${ptBR.planets[transiting]} em ${ASPECT_NOUN[aspect]} com ${yourPt(natal)} ${ptBR.planets[natal]}`,
    touches: (natal) => `Sobre ${yourPt(natal)} ${ptBR.planets[natal]} natal`,
    links: {
      opening: "Conjunção que abriu este ciclo",
      pass: (n, total) => `Passagem ${n} de ${total}`,
      eclipse: "Eclipse no mesmo eixo",
      lunation: "Lua sobre o mesmo grau",
    },
    yearTheme: (house, lord) => `Ano de casa ${house}, regido ${byPt(lord)}`,
    profectionStarts: (house, lord) => `Começa o ano de casa ${house}, regido ${byPt(lord)}`,
    periods: {
      choose: "Parte do ano",
      until: (date) => `Até ${date}`,
      from: (date) => `A partir de ${date}`,
      line: (house, sign, lord) => `Casa ${house} · ${ptBR.signs[sign]} · regente ${ptBR.planets[lord]}`,
      solarReturn: (date, sign, angular) =>
        `Revolução Solar de ${date}, com Ascendente em ${sign}${angular.length ? ` e ${listPt(angular.map((p) => ptBR.planets[p]))} nos ângulos` : ""}.`,
      hint: "A cada aniversário, o tema do ano passa para a casa seguinte do seu mapa (a profecção anual) e começa uma nova Revolução Solar. Por isso o ano é lido em duas partes.",
      houses: [
        "Você, o seu corpo e o jeito como você começa as coisas.",
        "Dinheiro, renda e aquilo que você valoriza.",
        "Estudos, irmãos, viagens curtas e conversas do dia a dia.",
        "Lar, família e as suas raízes.",
        "Criatividade, romance, filhos e prazer.",
        "Rotina de trabalho, saúde e hábitos diários.",
        "Parcerias, casamento e colaboradores próximos.",
        "Recursos compartilhados, intimidade e transformações profundas.",
        "Viagens longas, estudos superiores, crenças e publicações.",
        "Carreira, reputação e metas públicas.",
        "Amigos, grupos e planos para o futuro.",
        "Descanso, recolhimento, o inconsciente e fechamento de ciclos.",
      ],
    },
    yearThemeNoTime: "Lido apenas pelos trânsitos",
    progressions: (items) => `Progressões ativas no ano: ${items.join("; ")}.`,
    noTimeBody: "Sem a hora de nascimento, a profecção e a Revolução Solar não podem ser calculadas. O ano é lido pelos trânsitos aos seus planetas.",
    station: (planet, kind) =>
      `${ptBR.planets[planet]} ${kind === "retrograde" ? `fica retrógrad${FEMININE.has(planet) ? "a" : "o"}` : `volta a ficar diret${FEMININE.has(planet) ? "a" : "o"}`}`,
    ingress: (planet, sign, retrograde) => `${ptBR.planets[planet]} ${retrograde ? "volta para" : "entra em"} ${ptBR.signs[sign]}`,
    eclipseLabel: (type, kind) => `Eclipse ${type === "solar" ? "solar" : "lunar"} ${ECLIPSE_KIND_PT[kind] ?? kind}`,
    keyTransits: "Trânsitos-chave do ano",
    asTimeline: "Linha do tempo",
    asList: "Lista",
    noPlan: (year) => `Ainda não há planejamento para ${year}`,
  },

  readings: {
    intro: (count) => `${count === 1 ? "Falta escrever 1 leitura" : `Faltam escrever ${count} leituras`} deste planejamento.`,
    writeAll: "Escrever as leituras",
    progress: (done, total) => `Escrevendo a leitura ${done} de ${total}. Você pode continuar lendo o planejamento enquanto isso.`,
    failed: (count) => `${count === 1 ? "Uma leitura não pôde ser escrita" : `${count} leituras não puderam ser escritas`}. Tente de novo daqui a pouco.`,
    writeOne: "Escrever esta leitura",
    rewrite: "Escrever de novo",
    rewriting: "Escrevendo de novo",
    writing: "Escrevendo a leitura",
    oneFailed: "Não foi possível escrever a leitura. Tente de novo daqui a pouco.",
    problems: {
      missingKey: "Para escrever as leituras, adicione a sua chave de API com npm run setup no seu terminal.",
      missingModel: "Para escrever as leituras, escolha um modelo nas Configurações.",
      unknownProvider: "Para escrever as leituras, escolha um provedor nas Configurações.",
    },
    scope: {
      label: "O que escrever agora",
      base: "Ano e meses",
      weeks: "Incluir as semanas",
      days: "Incluir semanas e dias",
      hint: "Semanas e dias que ficarem de fora agora são escritos quando você os abrir.",
    },
  },

  glossary: {
    eyebrow: "Glossário",
    title: "As palavras do céu",
    intro: "Os termos que as leituras usam, explicados em poucas linhas. Numa leitura, um termo destacado mostra o seu significado quando você aponta para ele ou toca nele.",
    search: "Buscar um termo",
    sections: "Seções",
    related: "Veja também",
    seeInGlossary: "Ver no glossário",
    empty: (query) => `Nenhum termo corresponde a “${query}”.`,
  },

  onboarding: {
    chooseLanguage: "Escolha o seu idioma",
  },

  settings: {
    title: "Configurações",
    appearance: "Aparência",
    language: "Idioma",
    theme: "Tema",
    themeHint: "Segue o sistema até você escolher um.",
    glossaryHighlight: "Destacar termos do glossário",
    glossaryHighlightHint: "Marca as palavras técnicas nas leituras, com uma definição curta.",
    on: "Ligado",
    off: "Desligado",
    llm: {
      title: "Interpretações",
      intro: "Escolha o provedor, o modelo e a chave de API que escrevem as leituras. A chave fica no arquivo .env.local deste computador e nunca aparece no app.",
      provider: "Provedor",
      model: "Modelo",
      modelHint: "O identificador do modelo, como o seu provedor escreve.",
      modelInvalid: "Escreva o identificador do modelo com letras, números, pontos, hifens ou barras.",
      apiKey: "Chave de API",
      keySet: "Há uma chave salva neste computador. Digite uma nova para trocar.",
      keyMissing: "Nenhuma chave salva ainda. Ela fica no arquivo .env.local deste computador e não aparece de novo.",
      keyInvalid: "Cole a chave inteira, sem espaços.",
      keyWhere: "Crie uma chave em console.anthropic.com ou platform.openai.com. O uso é cobrado pelo seu provedor.",
      ready: (model) => `As leituras são escritas com ${model}.`,
      save: "Salvar",
      saved: "Salvo.",
      welcome: {
        eyebrow: "Antes de começar",
        title: "Quem escreve as leituras",
        body: "Os mapas e as datas são calculados neste computador. As leituras são escritas por um modelo de linguagem, com a sua própria chave. Escolha o que você quer usar; dá para trocar depois nas Configurações.",
      },
    },
    usage: {
      title: "Uso",
      intro: "O que as leituras escritas usaram, dia a dia. O custo vem dos preços que você informa abaixo, por milhão de tokens, como o seu provedor cobra.",
      empty: "Nenhuma leitura foi escrita ainda.",
      total: "Total",
      perReading: "Média por leitura",
      readings: (count) => `${count} ${count === 1 ? "leitura" : "leituras"}`,
      tokens: (count) => `${count} tokens`,
      perDay: "Custo por dia",
      tokensPerDay: "Tokens por dia",
      inputPrice: "Entrada, por milhão de tokens",
      outputPrice: "Saída, por milhão de tokens",
      pricesHint: "Sem preços, a visão mostra só os tokens.",
      pricesInvalid: "Informe os dois preços como números, ou deixe os dois vazios.",
      savePrices: "Salvar preços",
    },
    data: {
      title: "Seus dados",
      body: "Tudo fica guardado neste computador. Exporte um arquivo de backup para proteger as pessoas, os planejamentos e as leituras já escritas, ou para levá-los a outro computador.",
      export: "Exportar",
      import: "Importar",
      exportPerson: "Exportar backup",
      importing: "Importando",
      imported: (people, readings) =>
        `${people === 1 ? "1 pessoa importada" : `${people} pessoas importadas`} e ${readings === 1 ? "1 leitura" : `${readings} leituras`}.`,
      importFailed: "Este arquivo não é um backup do Astro Plan, então nada foi importado.",
      erase: "Apagar tudo",
      eraseBody:
        "Isto apaga deste computador todas as pessoas, planejamentos e leituras escritas, junto com o idioma, o provedor, as chaves de API e os preços. O app abre como no primeiro uso. Não dá para desfazer, então exporte um backup antes se quiser recuperar as suas pessoas depois.",
      eraseConfirm: "Apagar tudo permanentemente",
    },
  },

  planets: {
    sun: "Sol",
    moon: "Lua",
    mercury: "Mercúrio",
    venus: "Vênus",
    mars: "Marte",
    jupiter: "Júpiter",
    saturn: "Saturno",
    uranus: "Urano",
    neptune: "Netuno",
    pluto: "Plutão",
    chiron: "Quíron",
    northNode: "Nodo Norte",
    southNode: "Nodo Sul",
    asc: "Ascendente",
    mc: "Meio do Céu",
  },

  signs: {
    aries: "Áries",
    taurus: "Touro",
    gemini: "Gêmeos",
    cancer: "Câncer",
    leo: "Leão",
    virgo: "Virgem",
    libra: "Libra",
    scorpio: "Escorpião",
    sagittarius: "Sagitário",
    capricorn: "Capricórnio",
    aquarius: "Aquário",
    pisces: "Peixes",
  },

  aspects: {
    conjunction: "Conjunção",
    opposition: "Oposição",
    square: "Quadratura",
    trine: "Trígono",
    sextile: "Sextil",
    quincunx: "Quincúncio",
  },

  nature: {
    favorable: "Favorável",
    tense: "Desafiador",
    mixed: "Misto",
    eclipse: "Eclipse",
  },

  elements: {
    fire: "Fogo",
    earth: "Terra",
    air: "Ar",
    water: "Água",
  },

  lunations: {
    new: "Lua Nova",
    firstQuarter: "Quarto Crescente",
    full: "Lua Cheia",
    lastQuarter: "Quarto Minguante",
  },

  eclipse: {
    prefix: "Eclipse",
    solar: "Eclipse solar",
    lunar: "Eclipse lunar",
  },

  dates: {
    months: MONTHS,
    monthsShort: MONTHS_SHORT,
    weekdays: WEEKDAYS,
    weekdaysShort: WEEKDAYS_SHORT,
    short: (m, d, y) => `${d} ${MONTHS_SHORT[m - 1]}${y ? ` ${y}` : ""}`,
    dayMonthYear: (m, d, y) => `${d} de ${MONTHS[m - 1].toLowerCase()} de ${y}`,
    long: (weekday, m, d, y) => `${WEEKDAYS[weekday]}, ${d} de ${MONTHS[m - 1].toLowerCase()} de ${y}`,
  },

  reading: {
    positives: "Impactos positivos",
    negatives: "Impactos negativos",
    attention: "Pontos de atenção",
    opportunities: "Oportunidades",
    connections: "Conexões com o ciclo",
    transitLine: (transiting, aspect, natal, house) =>
      `${transiting} ${ASPECT_NOUN[aspect]} ${natal} natal${house ? ` · casa ${house}` : ""}`,
    periodLine: (range, exacts, sign) => `${range} · exato em ${exacts} · em ${sign}`,
    intensity: (v) => `Intensidade ${v} de 5`,
    exactOn: "Exato em",
    until: "até",
    openReading: "Abrir a leitura",
    seeInCalendar: "Ver no calendário",
    seeTransitInCalendar: (title) => `${title}: ver no calendário`,
  },

  summary: {
    year: "Tema do ano",
    month: "Resumo do mês",
    week: "Resumo da semana",
    keyDates: "Datas-chave",
    focus: "Privilegiar",
    avoid: "Evitar",
    missing: {
      year: "A leitura do ano ainda não foi escrita.",
      month: "O resumo deste mês ainda não foi escrito.",
      week: "O resumo desta semana ainda não foi escrito.",
    },
    write: { year: "Escrever a leitura do ano", month: "Escrever o resumo do mês", week: "Escrever o resumo da semana" },
  },

  calendar: {
    year: "Ano",
    month: "Mês",
    week: "Semana",
    day: "Dia",
    asMonths: "Meses",
    today: "Hoje",
    prev: { year: "Ano anterior", month: "Mês anterior", week: "Semana anterior", day: "Dia anterior" },
    next: { year: "Próximo ano", month: "Próximo mês", week: "Próxima semana", day: "Próximo dia" },
    openWeek: (range) => `Abrir a semana de ${range}`,
    quietWeekday: "Nenhum trânsito de destaque.",
    quietDay: "Nenhum trânsito importante para o seu mapa neste dia. É um bom dia para cuidar da rotina.",
    exactTooltip: (date) => `Exato em ${date}`,
    house: (n) => `casa ${n}`,
    writeWeekDays: "Escrever o resumo de cada dia",
    writeDay: "Escrever o resumo do dia",
    alsoToday: "Também hoje",
    activeThisMonth: "Trânsitos-chave ativos neste mês",
    lordOfTheYear: "regente do ano",
  },

  chart: {
    wheelLabel: (name) => `Roda zodiacal do ${name}`,
    point: "Ponto",
    position: "Posição",
    house: "Casa",
    retrograde: "R",
  },

  form: {
    name: "Nome",
    namePlaceholder: "Seu nome ou apelido",
    birthDate: "Data de nascimento",
    birthTime: "Hora de nascimento",
    birthTimeHint: "Está na certidão de nascimento.",
    timePrecision: "Precisão da hora",
    precision: {
      exact: { label: "Exata", hint: "Certidão ou registro" },
      approximate: { label: "Aproximada", hint: "Margem de 30 minutos" },
      unknown: { label: "Não sei", hint: "Mapa solar, sem casas" },
    },
    birthCity: "Cidade de nascimento",
    cityPlaceholder: "Digite a cidade de nascimento",
    timeZone: "fuso",
    houseSystem: "Como dividir as casas",
    houseSystemHint: "As casas dividem o mapa em 12 áreas da vida, como trabalho, lar e relacionamentos. Se tiver dúvida, deixe a recomendada.",
    houseSystems: {
      placidus: {
        label: "Placidus (recomendado)",
        hint: "O método mais usado pelas astrólogas hoje. O tamanho das casas varia com o lugar e a hora do nascimento.",
      },
      wholeSign: {
        label: "Signos inteiros",
        hint: "O método mais antigo: cada signo é uma casa inteira. Uma boa escolha quando a hora de nascimento é incerta.",
      },
    },
    goals: "O que você quer para 2027?",
    goalsPlaceholder: "Por exemplo: mudar de área, publicar um livro, cuidar melhor da saúde...",
    goalsHint: "Com isso, a leitura consegue falar da sua vida.",
    errorMessage: "Informe uma data entre 1900 e hoje.",
    errors: {
      nameRequired: "Informe um nome.",
      dateInvalid: "Informe uma data válida.",
      dateRange: "Informe uma data entre 1900 e hoje.",
      timeRequired: "Informe a hora de nascimento ou marque que não sabe.",
      cityRequired: "Escolha a cidade na lista.",
    },
    submit: "Calcular meu mapa",
  },

  ui: {
    close: "Fechar",
    lightMode: "Mudar para modo claro",
    darkMode: "Mudar para modo escuro",
    moonPhase: "Fase da Lua",
    language: "Idioma",
    fullReading: "Leitura completa",
  },
};
