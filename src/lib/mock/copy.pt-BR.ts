import type { SampleCopy } from "./sample-data";

// Brazilian Portuguese sample copy. Follows docs/voice.md (Portuguese section).
export const sampleCopyPtBR: SampleCopy = {
  chartName: "mapa de exemplo",
  goals: "Publicar meu primeiro livro e ir para um time com mais autonomia.",

  yearSummary: {
    title: "2027",
    theme: "Mostrar o próprio trabalho",
    body:
      "Júpiter passa pelo seu Sol de outubro de 2026 a abril de 2027, e Saturno apoia com um trígono de março a dezembro. Juntos, eles favorecem projetos que levam o seu nome, desde que planejados com tempo. A pressão vem de Plutão, em quadratura com o seu Marte durante o ano todo, mexendo com disputas em equipes e grupos. Em agosto, um eclipse solar total perto do seu Sol fecha um ciclo que começou em 2026.",
    keyDates: [
      { date: "2027-03-08", label: "Plutão em quadratura com o seu Marte, primeira passagem exata", nature: "tense" },
      { date: "2027-04-14", label: "Última passagem de Júpiter pelo seu Sol", nature: "favorable" },
      { date: "2027-08-02", label: "Eclipse solar total perto do seu Sol", nature: "eclipse" },
      { date: "2027-10-18", label: "Último trígono de Saturno com o seu Sol", nature: "favorable" },
    ],
    focus: [
      "Começar um curso ou um projeto com o seu nome antes de abril.",
      "Formalizar acordos enquanto Saturno apoia o seu Sol.",
    ],
    avoid: [
      "Assinar contratos nos primeiros dias de agosto, perto do eclipse.",
      "Resolver disputas de grupo no calor do momento, principalmente em março e julho.",
    ],
  },

  transits: {
    "jup-sun": {
      title: "Júpiter passa pelo seu Sol",
      summary:
        "Júpiter passa três vezes pelo seu Sol entre outubro de 2026 e abril de 2027. Nesse período você tende a ter mais disposição, e as pessoas costumam reparar mais no que você faz. Como isso acontece na sua casa 9, os assuntos mais favorecidos são estudo, viagens e publicações.",
      positives: [
        "Você tende a ter mais energia e confiança para se expor.",
        "Projetos que levam o seu nome costumam ganhar reconhecimento.",
        "É uma boa época para começar um curso, viajar ou publicar algo.",
      ],
      negatives: [
        "Dá vontade de aceitar tudo, e a agenda pode encher rápido.",
        "Prazos e orçamentos tendem a ser calculados com otimismo demais.",
      ],
      attention: [
        "Antes de assumir um compromisso novo, espere passar o entusiasmo do primeiro dia.",
        "Por volta de 11 de fevereiro, com Júpiter retrógrado, releia contratos e orçamentos antes de assinar.",
      ],
      opportunities: [
        "Um projeto com o seu nome que você vem adiando tende a encontrar o seu momento agora.",
        "Em 14 de abril, Júpiter toca o seu Sol pela última vez, e o que você começou em outubro tende a se firmar.",
      ],
      connections: ["Primeira passagem pelo Sol", "Segunda passagem, com Júpiter retrógrado", "Última passagem pelo Sol", "Júpiter volta ao seu Sol"],
    },

    "pluto-mars": {
      title: "Plutão em quadratura com o seu Marte",
      summary:
        "De dezembro de 2026 a novembro de 2028, Plutão forma uma quadratura com o seu Marte. É um trânsito longo, que costuma mexer com a forma como você defende o que quer. No seu mapa, Marte está na casa 11, então as tensões tendem a aparecer em equipes, grupos e redes de contato. Essas situações ajudam a ver onde você gasta energia sem retorno.",
      positives: ["Fica mais fácil encerrar o que tira a sua energia.", "Você tende a ter mais foco e mais resistência física."],
      negatives: [
        "Podem surgir disputas de poder no trabalho ou em grupos de que você participa.",
        "Irritação e cansaço tendem a aparecer com mais frequência.",
      ],
      attention: [
        "Evite dar ultimatos ou decidir algo importante no meio de uma discussão.",
        "Cuide do sono e do treino, porque o corpo costuma sentir esse trânsito.",
      ],
      opportunities: [
        "É uma boa época para rever sociedades e parcerias profissionais.",
        "Decisões tomadas com planejamento e sem pressa tendem a durar.",
      ],
      connections: ["Plutão entra em Aquário", "Primeira quadratura exata", "Segunda, com Plutão retrógrado", "Terceira e última"],
    },

    "eclipse-aug": {
      title: "Eclipse solar total perto do seu Sol",
      summary:
        "Em 2 de agosto acontece um eclipse solar total a 10° de Leão, a 4° do seu Sol. Eclipses costumam coincidir com mudanças que já vinham se desenhando, e este toca em temas de identidade e de como você se apresenta. Ele faz parte da mesma série do eclipse de 12 de agosto de 2026, que caiu a 20° de Leão.",
      positives: [
        "Fica mais claro o que é essencial para você neste momento.",
        "O começo de agosto é um bom ponto de partida para projetos pessoais.",
      ],
      negatives: ["Cansaço e sensação de perder o controle são comuns nesses dias.", "Alguns ciclos podem terminar antes do que você gostaria."],
      attention: [
        "Evite fechar contratos grandes entre 1 e 4 de agosto.",
        "Se algo sair da sua vida nesses dias, observe antes de tentar segurar.",
      ],
      opportunities: [
        "Anote o que você quer começar e releia em 26 de janeiro de 2028, no próximo eclipse da série.",
        "É um bom momento para atualizar a forma como você se apresenta no trabalho.",
      ],
      connections: ["Eclipse anular em Aquário", "Eclipse total a 20° de Leão", "Eclipse total a 10° de Leão, perto do seu Sol", "Eclipse anular em Aquário"],
    },

    "sat-sun": {
      title: "Saturno em trígono com o seu Sol",
      summary:
        "De março a dezembro, Saturno faz um trígono com o seu Sol, com momentos exatos em 30 de abril e 18 de outubro. Esse aspecto ajuda a dar forma ao que começou com Júpiter passando pelo seu Sol no início do ano. As coisas andam mais devagar, e o que você organizar agora tende a durar.",
      positives: ["Suas decisões tendem a ser levadas a sério pelas pessoas ao redor.", "Projetos de longo prazo ganham uma base mais firme."],
      negatives: ["As coisas podem andar mais devagar do que você gostaria."],
      attention: ["Cuidado para a prudência não virar motivo para adiar decisões que já estão maduras."],
      opportunities: ["Formalize acordos e combine as rotinas que você quer manter.", "Vale montar um plano de carreira para os próximos três anos."],
      connections: ["Primeiro trígono exato", "Segundo e último"],
    },

    "ura-mer": {
      title: "Urano em quadratura com o seu Mercúrio",
      summary:
        "Entre maio de 2027 e fevereiro de 2028, Urano forma uma quadratura com o seu Mercúrio. A cabeça tende a funcionar mais rápido, com ideias novas e mudanças de planos. Interrupções e imprevistos também ficam mais comuns, principalmente no trabalho do dia a dia, que é o tema da casa 6.",
      positives: ["Ideias e soluções diferentes aparecem com mais facilidade.", "Ferramentas e métodos novos ficam mais fáceis de adotar."],
      negatives: ["A ansiedade e a dispersão podem atrapalhar a concentração.", "Mensagens mal entendidas e falhas de tecnologia ficam mais frequentes."],
      attention: ["Faça backup dos arquivos importantes e releia mensagens antes de enviar."],
      opportunities: ["É uma boa época para aprender uma habilidade técnica."],
      connections: ["Primeira quadratura exata", "Segunda e última"],
    },

    "mars-moon": {
      title: "Marte em oposição à sua Lua",
      summary:
        "Entre 18 e 24 de agosto, Marte fica em oposição à sua Lua. Costumam ser dias de reação rápida, principalmente em conversas que misturam casa e trabalho.",
      positives: ["Sobra energia para resolver pendências práticas."],
      negatives: ["Discussões em casa podem começar por pouca coisa.", "A paciência tende a ficar curta."],
      attention: ["Se puder, deixe as conversas difíceis para depois do dia 22."],
      opportunities: ["Atividade física ajuda a gastar a energia extra desses dias."],
      connections: [],
    },
  },

  lunationTouches: {
    "2027-08-02": "conjunção ao Sol natal",
    "2027-08-17": "conjunção a Saturno natal",
    "2027-08-31": "conjunção a Mercúrio natal",
  },

  dayNotes: {
    "2027-08-12": "A Lua passa pelo ponto da quadratura entre Plutão e o seu Marte. Pode ser um dia tenso em grupos.",
  },

  monthSummary: {
    title: "Agosto de 2027",
    theme: "Um mês com dois eclipses",
    body:
      "O primeiro eclipse é em 2 de agosto, um eclipse solar total a 4° do seu Sol. Ele fecha a série de eclipses em Leão que começou em 2026, e temas ligados a identidade e a projetos pessoais tendem a ganhar destaque. O segundo é em 17 de agosto, uma Lua Cheia eclipsada sobre o seu Saturno natal. Essa Lua costuma trazer à tona compromissos que ficaram pesados e precisam de ajuste.",
    keyDates: [
      { date: "2027-08-02", label: "Eclipse solar total perto do seu Sol", nature: "eclipse" },
      { date: "2027-08-17", label: "Lua Cheia eclipsada em Aquário", nature: "eclipse" },
      { date: "2027-08-21", label: "Marte em oposição à sua Lua", nature: "tense" },
      { date: "2027-08-31", label: "Lua Nova sobre o seu Mercúrio", nature: "favorable" },
    ],
    focus: ["Revisar as suas prioridades pessoais.", "Retomar projetos de estudo e de escrita."],
    avoid: ["Assinar contratos entre 1 e 4 de agosto.", "Discutir assuntos de família entre 20 e 22 de agosto."],
  },

  weekSummary: {
    title: "Semana de 15 a 21 de agosto",
    theme: "Lua Cheia e Marte",
    body:
      "Na terça, dia 17, a Lua Cheia eclipsada mostra o que está pesando demais na sua agenda. No fim de semana, Marte fica em oposição à sua Lua, e os ânimos em casa podem esquentar. Se der, deixe os assuntos delicados para depois de domingo.",
    keyDates: [
      { date: "2027-08-17", label: "Lua Cheia eclipsada", nature: "eclipse" },
      { date: "2027-08-21", label: "Marte em oposição à sua Lua", nature: "tense" },
    ],
    focus: ["Renegociar prazos que ficaram apertados.", "Fazer exercício para descarregar a tensão."],
    avoid: ["Tomar decisões por impulso no sábado."],
  },

  eclipseLabels: {
    "2027-02-06": "Eclipse solar anular em Aquário",
    "2027-02-20": "Eclipse lunar penumbral em Virgem",
    "2027-07-18": "Eclipse lunar penumbral em Capricórnio",
    "2027-08-02": "Eclipse solar total em Leão",
    "2027-08-17": "Eclipse lunar penumbral em Aquário",
  },
};
