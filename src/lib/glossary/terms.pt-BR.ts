import type { GlossaryText } from "./terms";

// The glossary in Brazilian Portuguese. Written natively, following docs/voice.md.
// `forms` lists how each term appears in a reading, where it is highlighted. Only technical words belong there:
// planets and everyday words ("casa" alone, "exato") have none, so a reading is never painted over.

export const glossaryPtBR: GlossaryText = {
  categories: {
    chart: { title: "O mapa", intro: "As peças do mapa natal: onde cada coisa estava no céu quando você nasceu." },
    houses: { title: "As casas", intro: "As 12 áreas da vida. A casa de um trânsito diz em que parte da vida ele acontece." },
    aspects: { title: "Aspectos", intro: "Os ângulos entre dois pontos do céu, que dizem como as energias de cada um conversam." },
    planets: { title: "Planetas e pontos", intro: "Quem age no mapa. Cada planeta representa uma parte da vida e um jeito de agir." },
    motion: { title: "Movimento no céu", intro: "Como os planetas se movem depois do seu nascimento e tocam o seu mapa." },
    moon: { title: "Lua e eclipses", intro: "O ritmo mais rápido do céu, que marca o tempo de semanas e meses." },
    techniques: { title: "Técnicas", intro: "As ferramentas que dão o tema de cada ano da sua vida." },
  },

  terms: {
    natalChart: {
      name: "Mapa natal",
      forms: ["mapa natal", "mapas natais"],
      short: "O retrato do céu no momento e no lugar exatos do seu nascimento.",
      long: "O mapa natal mostra onde o Sol, a Lua e os planetas estavam quando você nasceu, vistos da cidade onde você nasceu. Ele fica fixo a vida toda. Tudo o que acontece no céu depois, como os trânsitos, é lido em relação a ele.",
    },
    sign: {
      name: "Signo",
      forms: ["signo", "signos"],
      short: "Uma das 12 faixas do zodíaco, que dá o estilo com que um planeta se expressa.",
      long: "O zodíaco é dividido em 12 signos de 30 graus cada, de Áries a Peixes. Cada planeta do seu mapa está em um signo, e o signo diz o jeito dele agir. Vênus em Touro, por exemplo, costuma demonstrar afeto com presença e constância.",
    },
    house: {
      name: "Casa",
      forms: [],
      short: "Uma das 12 áreas da vida no mapa, como trabalho, lar ou relacionamentos.",
      long: "As casas dividem o mapa em 12 áreas da vida, contadas a partir do Ascendente. A seção As casas explica a área de cada uma. Quando um trânsito toca um ponto, a casa desse ponto diz em que área da vida o tema aparece.",
    },
    angles: {
      name: "Ângulos",
      forms: ["ângulo", "ângulos", "angular", "angulares"],
      short: "Os quatro pontos mais sensíveis do mapa: Ascendente, Descendente, Meio do Céu e Fundo do Céu.",
      long: "Os ângulos marcam o horizonte e o meridiano do lugar onde você nasceu. Eles dependem da hora exata do nascimento e mudam a cada poucos minutos. Um planeta perto de um ângulo ganha força e costuma aparecer mais na vida da pessoa.",
    },
    ascendant: {
      name: "Ascendente",
      forms: ["Ascendente"],
      short: "O signo que nascia no horizonte leste na hora do seu nascimento.",
      long: "O Ascendente fala do corpo, da aparência e do jeito de começar as coisas. Ele abre a casa 1 e organiza todas as outras casas do mapa. Como muda de signo a cada duas horas, depende de uma hora de nascimento bem precisa.",
    },
    descendant: {
      name: "Descendente",
      forms: ["Descendente"],
      short: "O ponto oposto ao Ascendente, ligado às parcerias e aos relacionamentos.",
      long: "O Descendente fica no horizonte oeste e abre a casa 7. Ele descreve o que você busca nos outros e como vive as parcerias, do casamento às sociedades de trabalho. Trânsitos sobre ele costumam mexer com os relacionamentos próximos.",
    },
    midheaven: {
      name: "Meio do Céu",
      forms: ["Meio do Céu"],
      short: "O ponto mais alto do mapa, ligado à carreira e à imagem pública.",
      long: "O Meio do Céu abre a casa 10 e fala da vocação, da carreira e de como o mundo vê você. Trânsitos sobre ele costumam coincidir com mudanças de cargo, reconhecimento ou novas responsabilidades profissionais.",
    },
    imumCoeli: {
      name: "Fundo do Céu",
      forms: ["Fundo do Céu"],
      short: "O ponto mais baixo do mapa, ligado ao lar, à família e às raízes.",
      long: "O Fundo do Céu fica oposto ao Meio do Céu e abre a casa 4. Ele fala da casa onde você vive, da família de origem e da sensação de ter uma base segura. Trânsitos sobre ele costumam trazer mudanças em casa ou na família.",
    },
    ruler: {
      name: "Regente",
      forms: ["regente", "regentes", "regência"],
      short: "O planeta que governa um signo, e por isso também as casas que começam nesse signo.",
      long: "Cada signo tem um planeta regente: Marte rege Áries, Vênus rege Touro e Libra, e assim por diante. Quando uma casa começa em Libra, Vênus passa a falar pelos assuntos dessa casa. O regente do Ascendente tem um peso especial no mapa inteiro.",
    },
    houseSystem: {
      name: "Sistema de casas",
      forms: ["sistema de casas", "Placidus", "signo inteiro"],
      short: "O método usado para dividir o mapa nas 12 casas.",
      long: "Existem vários jeitos de dividir o mapa em casas. O Placidus, o mais usado hoje, divide o céu pelo tempo que cada parte leva para subir no horizonte. O signo inteiro, mais antigo, faz de cada signo uma casa completa, a partir do signo do Ascendente.",
    },
    house1: {
      name: "Casa 1",
      forms: ["casa 1"],
      short: "A identidade, o corpo e o jeito de começar as coisas.",
      long: "Fala de quem você é diante do mundo: aparência, vitalidade e a forma como você inicia o que quer. Um trânsito aqui costuma mexer com a imagem que você passa e com o rumo que você dá à própria vida.",
    },
    house2: {
      name: "Casa 2",
      forms: ["casa 2"],
      short: "O dinheiro, os bens e o que dá segurança.",
      long: "Fala da renda, do que você possui e dos talentos que viram sustento. Também mostra o que faz você se sentir firme. Um trânsito aqui costuma mexer com as finanças e com a sensação de valor próprio.",
    },
    house3: {
      name: "Casa 3",
      forms: ["casa 3"],
      short: "A comunicação, os estudos curtos, os irmãos e o bairro.",
      long: "Fala da forma como você pensa, fala e aprende no dia a dia. Inclui irmãos, vizinhos, trajetos curtos e mensagens. Um trânsito aqui costuma movimentar conversas, cursos e deslocamentos.",
    },
    house4: {
      name: "Casa 4",
      forms: ["casa 4"],
      short: "O lar, a família e as raízes.",
      long: "Fala da casa onde você mora, da família de origem e da base emocional. É o ponto mais íntimo do mapa. Um trânsito aqui costuma mexer com mudanças de casa, reformas e laços familiares.",
    },
    house5: {
      name: "Casa 5",
      forms: ["casa 5"],
      short: "A criatividade, o prazer, os romances e os filhos.",
      long: "Fala do que você faz por alegria: arte, lazer, paqueras e filhos. Também mostra a coragem de se expressar. Um trânsito aqui costuma trazer vontade de criar, brincar e se apaixonar.",
    },
    house6: {
      name: "Casa 6",
      forms: ["casa 6"],
      short: "A rotina, o trabalho diário e a saúde.",
      long: "Fala dos hábitos, das tarefas e do cuidado com o corpo. Inclui o ambiente de trabalho e quem trabalha com você. Um trânsito aqui costuma pedir ajustes na agenda, na alimentação e na forma de trabalhar.",
    },
    house7: {
      name: "Casa 7",
      forms: ["casa 7"],
      short: "As parcerias, o casamento e os contratos.",
      long: "Fala das relações de um a um: casamento, sócios, clientes e também rivais declarados. Um trânsito aqui costuma colocar os relacionamentos em primeiro plano e trazer acordos ou rupturas.",
    },
    house8: {
      name: "Casa 8",
      forms: ["casa 8"],
      short: "As crises, a intimidade e o dinheiro compartilhado.",
      long: "Fala do que é dividido com os outros: heranças, dívidas, investimentos e sexualidade. Também mostra as perdas e as transformações profundas. Um trânsito aqui costuma trazer fins de ciclo e renovação.",
    },
    house9: {
      name: "Casa 9",
      forms: ["casa 9"],
      short: "As viagens longas, os estudos superiores e as crenças.",
      long: "Fala da busca por sentido: faculdade, filosofia, fé, publicações e o estrangeiro. Um trânsito aqui costuma abrir horizontes, com viagens, cursos e novas visões de mundo.",
    },
    house10: {
      name: "Casa 10",
      forms: ["casa 10"],
      short: "A carreira, a reputação e os objetivos de vida.",
      long: "Fala do lugar que você ocupa no mundo: profissão, status e como os outros enxergam o seu trabalho. Um trânsito aqui costuma mexer com promoções, mudanças de rumo e cobranças públicas.",
    },
    house11: {
      name: "Casa 11",
      forms: ["casa 11"],
      short: "Os amigos, os grupos e os planos para o futuro.",
      long: "Fala das redes de que você faz parte: amizades, comunidades, causas e projetos coletivos. Também mostra os sonhos de longo prazo. Um trânsito aqui costuma trazer novas turmas e planos em conjunto.",
    },
    house12: {
      name: "Casa 12",
      forms: ["casa 12"],
      short: "O isolamento, o descanso e o que fica nos bastidores.",
      long: "Fala do que acontece longe dos olhos: o inconsciente, a espiritualidade, os hospitais e os retiros. Também guarda medos antigos. Um trânsito aqui costuma pedir pausa, recolhimento e cuidado interno.",
    },

    aspect: {
      name: "Aspecto",
      forms: ["aspecto", "aspectos", "aspectado", "aspectados", "aspectada"],
      short: "Um ângulo entre dois pontos do céu que faz as energias deles se relacionarem.",
      long: "Quando dois planetas estão a certas distâncias um do outro, como 90 ou 120 graus, eles formam um aspecto. Alguns aspectos facilitam a troca entre os dois planetas e outros criam atrito. A leitura de um trânsito começa por ele: qual planeta, qual aspecto e qual ponto do seu mapa.",
    },
    conjunction: {
      name: "Conjunção",
      forms: ["conjunção", "conjunções"],
      short: "Dois pontos no mesmo lugar do céu, que somam e misturam as suas energias.",
      long: "Na conjunção, os dois planetas estão praticamente no mesmo grau. Ela é o aspecto mais forte e marca começos: o tema dos dois planetas se junta e ganha intensidade. O tom depende dos planetas envolvidos.",
    },
    opposition: {
      name: "Oposição",
      forms: ["oposição", "oposições"],
      short: "Dois pontos em lados opostos do céu, que puxam a pessoa em direções contrárias.",
      long: "Na oposição, os planetas estão a 180 graus. Ela costuma aparecer como tensão entre duas áreas da vida ou como algo que chega pelos outros. Também traz clareza, porque mostra os dois lados de uma questão ao mesmo tempo.",
    },
    square: {
      name: "Quadratura",
      forms: ["quadratura", "quadraturas"],
      short: "Um ângulo de 90 graus que gera atrito e pede ação.",
      long: "A quadratura é o aspecto da tensão que pede movimento. Ela costuma trazer obstáculos, pressão ou decisões que não dá para adiar. Bem vivida, é o aspecto que mais faz as coisas acontecerem.",
    },
    trine: {
      name: "Trígono",
      forms: ["trígono", "trígonos"],
      short: "Um ângulo de 120 graus que facilita e faz as coisas fluírem.",
      long: "No trígono, os planetas estão em signos do mesmo elemento e se entendem com facilidade. Ele traz apoio, talento e boas oportunidades. Como tudo flui, o trígono rende mais quando você aproveita o momento.",
    },
    sextile: {
      name: "Sextil",
      forms: ["sextil", "sextis"],
      short: "Um ângulo de 60 graus que abre oportunidades leves.",
      long: "O sextil é um aspecto favorável, mais suave que o trígono. Ele costuma trazer chances, contatos e boas conversas, que crescem quando você dá um passo em direção a elas.",
    },
    quincunx: {
      name: "Quincúncio",
      forms: ["quincúncio", "quincúncios"],
      short: "Um ângulo de 150 graus entre signos que pouco se entendem, que pede ajustes.",
      long: "No quincúncio, os dois planetas estão em signos sem nada em comum. Ele costuma trazer desconforto e a necessidade de ajustar a rotina, a saúde ou os hábitos para que as duas partes caibam na mesma vida.",
    },
    orb: {
      name: "Orbe",
      forms: ["orbe", "orbes", "margem de influência"],
      short: "A margem de graus em que um aspecto já faz efeito antes e depois de ficar exato.",
      long: "Um aspecto raramente fica exato por muito tempo, mas começa a agir quando os planetas se aproximam dele. O orbe é essa margem. Quanto mais perto do exato, mais forte o efeito.",
    },

    sun: {
      name: "Sol",
      forms: [],
      short: "A identidade, a vitalidade e o que dá sentido à vida.",
      long: "O Sol fala de quem você é no centro, da vontade e da energia vital. Trânsitos sobre o Sol costumam mexer com a autoestima, a saúde em geral e os rumos da vida.",
    },
    moon: {
      name: "Lua",
      forms: [],
      short: "As emoções, as necessidades e o que traz segurança.",
      long: "A Lua fala do mundo emocional, da memória, do corpo e do que faz você se sentir em casa. É o astro mais rápido: em trânsito, muda de signo a cada dois dias e meio e dá o clima de cada dia.",
    },
    mercury: {
      name: "Mercúrio",
      forms: [],
      short: "A mente, a fala, os estudos e as trocas do dia a dia.",
      long: "Mercúrio rege o pensamento, a comunicação, os contratos, as viagens curtas e o aprendizado. Fica retrógrado três ou quatro vezes por ano, períodos que costumam pedir revisão de planos e de mensagens.",
    },
    venus: {
      name: "Vênus",
      forms: [],
      short: "O amor, o prazer, a beleza e o dinheiro que entra.",
      long: "Vênus fala dos afetos, do gosto, das parcerias e do que você valoriza, inclusive financeiramente. Os trânsitos de Vênus costumam trazer dias mais leves para encontros e acordos.",
    },
    mars: {
      name: "Marte",
      forms: [],
      short: "A ação, a coragem, a raiva e a energia física.",
      long: "Marte fala de como você age, compete e se defende. Em trânsito, dá impulso e coragem, e também pode trazer pressa, discussões e cansaço quando a tensão é alta.",
    },
    jupiter: {
      name: "Júpiter",
      forms: [],
      short: "O crescimento, a confiança, os estudos e as oportunidades.",
      long: "Júpiter expande o que toca. Ele fica cerca de um ano em cada signo, e os seus trânsitos costumam trazer abertura, viagens, aprendizado e sorte, às vezes com excesso.",
    },
    saturn: {
      name: "Saturno",
      forms: [],
      short: "A estrutura, a responsabilidade, o tempo e a maturidade.",
      long: "Saturno pede compromisso e testa o que é sólido. Os seus trânsitos costumam ser lentos e exigentes, e recompensam o esforço feito com paciência. Ele fica cerca de dois anos e meio em cada signo.",
    },
    uranus: {
      name: "Urano",
      forms: [],
      short: "A mudança, a liberdade e as surpresas.",
      long: "Urano quebra a rotina e traz o novo, muitas vezes de forma inesperada. Os seus trânsitos costumam coincidir com mudanças de rumo, rupturas e a vontade de mais liberdade.",
    },
    neptune: {
      name: "Netuno",
      forms: [],
      short: "A sensibilidade, a imaginação, a fé e a confusão.",
      long: "Netuno dissolve limites. Em trânsito, aumenta a intuição e a criatividade, e também pode trazer cansaço, dúvidas e ilusões. Costuma pedir atenção a acordos pouco claros.",
    },
    pluto: {
      name: "Plutão",
      forms: [],
      short: "A transformação profunda, o poder e os recomeços.",
      long: "Plutão é o planeta mais lento e age em camadas profundas. Os seus trânsitos duram anos e costumam encerrar ciclos para que algo mais verdadeiro tome o lugar.",
    },
    chiron: {
      name: "Quíron",
      forms: [],
      short: "As feridas antigas e a capacidade de cuidar delas.",
      long: "Quíron é um corpo pequeno entre Saturno e Urano. No mapa, mostra onde a pessoa se sente vulnerável e onde, com o tempo, aprende a cuidar de si e dos outros.",
    },
    lunarNodes: {
      name: "Nodos lunares",
      forms: ["Nodo Norte", "Nodo Sul", "nodos lunares", "eixo nodal"],
      short: "Os dois pontos onde o caminho da Lua cruza o do Sol, ligados à direção da vida.",
      long: "O Nodo Norte e o Nodo Sul ficam sempre opostos. O Norte costuma indicar para onde a vida pede para crescer, e o Sul o que já é familiar. Os eclipses acontecem perto desse eixo.",
    },
    luminaries: {
      name: "Luminares",
      forms: ["luminar", "luminares"],
      short: "O Sol e a Lua, os dois astros mais importantes do mapa.",
      long: "A astrologia chama o Sol e a Lua de luminares, porque são as luzes do céu. Eles têm peso especial: trânsitos sobre eles costumam ser sentidos com mais força.",
    },

    transit: {
      name: "Trânsito",
      forms: ["trânsito", "trânsitos"],
      short: "Um planeta de hoje formando um aspecto com um ponto do seu mapa natal.",
      long: "Os planetas continuam se movendo depois do seu nascimento. Quando um deles forma um aspecto com um ponto do seu mapa, isso é um trânsito. Os trânsitos dos planetas lentos duram meses e contam a história do ano.",
    },
    exactPass: {
      name: "Passagem exata",
      forms: ["passagem exata", "passagens exatas", "passagem", "passagens"],
      short: "O momento em que um trânsito fica exato, no grau preciso.",
      long: "Um trânsito pode ficar exato mais de uma vez. Quando o planeta fica retrógrado, ele passa pelo mesmo grau duas ou três vezes, e cada uma é uma passagem. O tema costuma evoluir da primeira à última.",
    },
    retrograde: {
      name: "Retrogradação",
      forms: ["retrógrado", "retrógrada", "retrógrados", "retrógradas", "retrogradação", "retrogradações"],
      short: "O período em que um planeta parece andar para trás no céu.",
      long: "Da Terra, cada planeta, menos o Sol e a Lua, parece voltar no zodíaco de tempos em tempos. Esses períodos costumam pedir revisão, retomada e paciência com os assuntos daquele planeta.",
    },
    station: {
      name: "Estação",
      forms: ["estação", "estações", "estacionário", "estacionária"],
      short: "O momento em que um planeta para no céu antes de mudar de direção.",
      long: "Antes de ficar retrógrado ou de voltar a andar para frente, o planeta parece parado por alguns dias. Nesse período, o tema dele fica mais forte, principalmente se a estação cai sobre um ponto do seu mapa.",
    },
    ingress: {
      name: "Ingresso",
      forms: ["ingresso", "ingressos"],
      short: "A entrada de um planeta em um novo signo.",
      long: "Quando um planeta muda de signo, muda também o estilo com que ele age e a casa do seu mapa que ele atravessa. Um planeta retrógrado pode voltar ao signo anterior antes de seguir em frente.",
    },
    cycle: {
      name: "Ciclo",
      forms: ["ciclo", "ciclos"],
      short: "A sequência de contatos de um planeta com um ponto do seu mapa ao longo dos anos.",
      long: "Cada planeta volta a tocar os mesmos pontos do seu mapa em intervalos regulares. Saturno, por exemplo, forma uma conjunção, uma quadratura e uma oposição com o mesmo ponto a cada sete anos, mais ou menos. Ligar um trânsito ao começo do ciclo ajuda a entender o que está amadurecendo.",
    },

    lunation: {
      name: "Lunação",
      forms: ["lunação", "lunações", "ciclo lunar"],
      short: "Uma fase da Lua, como a Lua Nova ou a Lua Cheia.",
      long: "A Lua dá a volta no zodíaco em cerca de 29 dias e meio, passando pelas fases Nova, Quarto Crescente, Cheia e Quarto Minguante. Cada fase cai em uma casa do seu mapa e marca o tempo dos assuntos dela.",
    },
    newMoon: {
      name: "Lua Nova",
      forms: ["Lua Nova", "Luas Novas"],
      short: "O começo do ciclo lunar, bom para plantar intenções.",
      long: "Na Lua Nova, o Sol e a Lua estão juntos. É o começo de um ciclo de cerca de um mês, e costuma favorecer inícios nos assuntos da casa do seu mapa onde ela cai.",
    },
    fullMoon: {
      name: "Lua Cheia",
      forms: ["Lua Cheia", "Luas Cheias"],
      short: "O ponto alto do ciclo lunar, quando as coisas ficam visíveis.",
      long: "Na Lua Cheia, o Sol e a Lua estão opostos. Ela costuma trazer clareza, emoções mais intensas e a colheita do que começou na Lua Nova anterior.",
    },
    quarterMoon: {
      name: "Quarto Crescente e Minguante",
      forms: ["Quarto Crescente", "Quarto Minguante", "quarto de Lua"],
      short: "As fases do meio do ciclo lunar, que pedem ajuste e balanço.",
      long: "O Quarto Crescente, uma semana depois da Lua Nova, costuma pedir ação e ajustes no que foi começado. O Quarto Minguante, uma semana depois da Lua Cheia, favorece o balanço e deixar de lado o que já cumpriu o seu papel.",
    },
    eclipse: {
      name: "Eclipse",
      forms: ["eclipse", "eclipses"],
      short: "Uma Lua Nova ou Cheia perto dos nodos lunares, que marca viradas.",
      long: "Os eclipses acontecem em pares, duas vezes por ano, perto do eixo dos nodos lunares. O eclipse solar é uma Lua Nova e o lunar uma Lua Cheia. Os efeitos costumam se desdobrar por meses, principalmente na casa do seu mapa onde eles caem.",
    },

    profection: {
      name: "Profecção anual",
      forms: ["profecção", "profecções", "ano de casa"],
      short: "Uma técnica antiga que dá a cada ano da vida o tema de uma casa do mapa.",
      long: "A cada aniversário, o foco avança uma casa no mapa: o primeiro ano de vida é da casa 1, o segundo da casa 2, e assim por diante, recomeçando a cada 12 anos. A casa do ano diz que área da vida pede atenção, e o regente dela vira o regente do ano.",
    },
    lordOfTheYear: {
      name: "Regente do ano",
      forms: ["regente do ano", "regentes do ano"],
      short: "O planeta que rege a casa do ano na profecção, e por isso ganha peso nesse ano.",
      long: "O regente do ano é o planeta que governa o signo da casa ativada pela profecção. Os trânsitos que ele faz, e os que tocam ele no seu mapa, costumam ser os mais sentidos do ano.",
    },
    solarReturn: {
      name: "Revolução solar",
      forms: ["revolução solar", "revoluções solares"],
      short: "O mapa do momento em que o Sol volta ao grau exato do seu nascimento, perto do aniversário.",
      long: "Todo ano, o Sol volta à posição que tinha quando você nasceu. O mapa desse instante é a revolução solar, e ele dá o tom do ano que vai de um aniversário ao outro. Os planetas perto dos ângulos desse mapa costumam marcar o ano.",
    },
    progression: {
      name: "Progressão secundária",
      forms: ["progressão", "progressões", "progredido", "progredida", "progredidos"],
      short: "Uma técnica em que cada dia depois do nascimento representa um ano da vida.",
      long: "Nas progressões, o céu do 30º dia de vida descreve o 30º ano, e assim por diante. Elas mostram o amadurecimento interno, que muda devagar. A Lua progredida, que troca de signo a cada dois anos e meio, é a mais usada.",
    },
  },
};
