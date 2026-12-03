import type { AspectId } from "@/lib/astro/symbols";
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

export const ptBR: Dictionary = {
  app: {
    name: "Astrology Planner",
    tagline: "O seu ano no céu, dia a dia.",
    underConstruction: "Em construção. O design system está em revisão.",
    viewDesignSystem: "Ver design system",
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
    openFull: (title) => `${title}: abrir a leitura completa`,
  },

  summary: {
    month: "Resumo do mês",
    week: "Resumo da semana",
    keyDates: "Datas-chave",
    focus: "Privilegiar",
    avoid: "Evitar",
  },

  calendar: {
    year: "Ano",
    month: "Mês",
    week: "Semana",
    day: "Dia",
    previous: "Anterior",
    next: "Próximo",
    quietWeekday: "Nenhum trânsito de destaque.",
    quietDay: "Nenhum trânsito importante para o seu mapa neste dia. É um bom dia para cuidar da rotina.",
    exactTooltip: (date) => `Exato em ${date}`,
    house: (n) => `casa ${n}`,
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
    houseSystem: "Sistema de casas",
    placidus: "Placidus",
    wholeSign: "Signos inteiros",
    goals: "O que você quer para 2027?",
    goalsPlaceholder: "Por exemplo: mudar de área, publicar um livro, cuidar melhor da saúde...",
    goalsHint: "Com isso, a leitura consegue falar da sua vida.",
    errorExample: "Exemplo de erro",
    errorMessage: "Informe uma data entre 1900 e 2026.",
    submit: "Calcular meu mapa",
    clear: "Limpar",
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
