import type { GlossaryText } from "./terms";

// The glossary in English. Written natively, following docs/voice.md.
// `forms` lists how each term appears in a reading, where it is highlighted. Only technical words belong there:
// planets and everyday words ("houses" alone, "exact") have none, so a reading is never painted over.

export const glossaryEn: GlossaryText = {
  categories: {
    chart: { title: "The chart", intro: "The pieces of the birth chart: where everything stood in the sky when you were born." },
    houses: { title: "The houses", intro: "The 12 areas of life. A transit's house shows the part of life where it plays out." },
    aspects: { title: "Aspects", intro: "The angles between two points in the sky, which describe how their energies relate." },
    planets: { title: "Planets and points", intro: "The actors of the chart. Each planet stands for a part of life and a way of acting." },
    motion: { title: "Movement in the sky", intro: "How the planets keep moving after your birth and reach your chart." },
    moon: { title: "The Moon and eclipses", intro: "The fastest rhythm of the sky, which sets the timing of weeks and months." },
    techniques: { title: "Techniques", intro: "The tools that give each year of your life its theme." },
  },

  terms: {
    natalChart: {
      name: "Birth chart",
      forms: ["birth chart", "birth charts", "natal chart"],
      short: "A picture of the sky at the exact moment and place of your birth.",
      long: "The birth chart shows where the Sun, the Moon and the planets stood when you were born, seen from the city of your birth. It stays the same for life. Everything that happens in the sky later, such as transits, is read against it.",
    },
    sign: {
      name: "Sign",
      forms: ["sign", "signs"],
      short: "One of the 12 slices of the zodiac, which gives a planet its style.",
      long: "The zodiac is split into 12 signs of 30 degrees each, from Aries to Pisces. Each planet in your chart sits in a sign, and the sign describes how it acts. Venus in Taurus, for example, tends to show affection through presence and steadiness.",
    },
    house: {
      name: "House",
      forms: [],
      short: "One of the 12 areas of life in the chart, such as work, home or relationships.",
      long: "The houses split the chart into 12 areas of life, counted from the Ascendant. The section The houses explains the area of each one. When a transit touches a point, that point's house shows the area of life where the theme appears.",
    },
    angles: {
      name: "Angles",
      forms: ["angle", "angles", "angular"],
      short: "The four most sensitive points of the chart: Ascendant, Descendant, Midheaven and IC.",
      long: "The angles mark the horizon and the meridian of the place where you were born. They depend on the exact birth time and shift every few minutes. A planet near an angle gains strength and tends to show more in the person's life.",
    },
    ascendant: {
      name: "Ascendant",
      forms: ["Ascendant"],
      short: "The sign rising on the eastern horizon at the moment you were born.",
      long: "The Ascendant speaks of the body, the appearance and the way you start things. It opens house 1 and sets all the other houses of the chart. Since it changes sign every two hours, it needs a precise birth time.",
    },
    descendant: {
      name: "Descendant",
      forms: ["Descendant"],
      short: "The point opposite the Ascendant, tied to partnerships and relationships.",
      long: "The Descendant sits on the western horizon and opens house 7. It describes what you look for in others and how you live partnerships, from marriage to business. Transits over it tend to stir close relationships.",
    },
    midheaven: {
      name: "Midheaven",
      forms: ["Midheaven", "MC"],
      short: "The highest point of the chart, tied to career and public image.",
      long: "The Midheaven opens house 10 and speaks of vocation, career and how the world sees you. Transits over it tend to coincide with changes of role, recognition or new professional responsibilities.",
    },
    imumCoeli: {
      name: "IC (Imum Coeli)",
      forms: ["IC", "Imum Coeli"],
      short: "The lowest point of the chart, tied to home, family and roots.",
      long: "The IC sits opposite the Midheaven and opens house 4. It speaks of the home you live in, the family you come from and the feeling of a safe base. Transits over it tend to bring changes at home or in the family.",
    },
    ruler: {
      name: "Ruler",
      forms: ["ruler", "rulers", "rulership"],
      short: "The planet that governs a sign, and so the houses that begin in that sign.",
      long: "Each sign has a ruling planet: Mars rules Aries, Venus rules Taurus and Libra, and so on. When a house begins in Libra, Venus speaks for the matters of that house. The ruler of the Ascendant carries special weight across the whole chart.",
    },
    houseSystem: {
      name: "House system",
      forms: ["house system", "Placidus", "whole sign", "whole-sign"],
      short: "The method used to split the chart into its 12 houses.",
      long: "There are several ways to split the chart into houses. Placidus, the most common today, divides the sky by the time each part takes to rise over the horizon. Whole sign, an older method, makes each sign a full house, starting from the sign of the Ascendant.",
    },
    house1: {
      name: "1st house",
      forms: ["house 1", "1st house"],
      short: "Identity, the body and how you start things.",
      long: "It speaks of who you are in front of the world: appearance, vitality and the way you begin what you want. A transit here tends to stir the image you give and the direction you take.",
    },
    house2: {
      name: "2nd house",
      forms: ["house 2", "2nd house"],
      short: "Money, possessions and what makes you feel secure.",
      long: "It speaks of income, what you own and the talents that earn a living. It also shows what makes you feel steady. A transit here tends to stir your finances and your sense of worth.",
    },
    house3: {
      name: "3rd house",
      forms: ["house 3", "3rd house"],
      short: "Communication, short studies, siblings and the neighborhood.",
      long: "It speaks of how you think, talk and learn day to day. It includes siblings, neighbors, short trips and messages. A transit here tends to bring conversations, courses and travel around town.",
    },
    house4: {
      name: "4th house",
      forms: ["house 4", "4th house"],
      short: "Home, family and roots.",
      long: "It speaks of the place you live, your family of origin and your emotional base. It is the most private point of the chart. A transit here tends to stir moves, renovations and family ties.",
    },
    house5: {
      name: "5th house",
      forms: ["house 5", "5th house"],
      short: "Creativity, pleasure, romance and children.",
      long: "It speaks of what you do for joy: art, leisure, flirting and children. It also shows the courage to express yourself. A transit here tends to bring the wish to create, play and fall in love.",
    },
    house6: {
      name: "6th house",
      forms: ["house 6", "6th house"],
      short: "Routine, daily work and health.",
      long: "It speaks of habits, tasks and care for the body. It includes the workplace and the people who work with you. A transit here tends to ask for changes in your schedule, your food and your way of working.",
    },
    house7: {
      name: "7th house",
      forms: ["house 7", "7th house"],
      short: "Partnerships, marriage and contracts.",
      long: "It speaks of one-to-one relationships: spouses, business partners, clients and open rivals. A transit here tends to bring relationships to the front, with agreements or breakups.",
    },
    house8: {
      name: "8th house",
      forms: ["house 8", "8th house"],
      short: "Crises, intimacy and shared money.",
      long: "It speaks of what you share with others: inheritances, debts, investments and sexuality. It also shows losses and deep change. A transit here tends to close cycles and bring renewal.",
    },
    house9: {
      name: "9th house",
      forms: ["house 9", "9th house"],
      short: "Long journeys, higher studies and beliefs.",
      long: "It speaks of the search for meaning: university, philosophy, faith, publishing and other countries. A transit here tends to widen your horizon with travel, courses and new views of the world.",
    },
    house10: {
      name: "10th house",
      forms: ["house 10", "10th house"],
      short: "Career, reputation and life goals.",
      long: "It speaks of your place in the world: profession, status and how others see your work. A transit here tends to bring promotions, changes of direction and public pressure.",
    },
    house11: {
      name: "11th house",
      forms: ["house 11", "11th house"],
      short: "Friends, groups and plans for the future.",
      long: "It speaks of the networks you belong to: friendships, communities, causes and shared projects. It also shows long-term hopes. A transit here tends to bring new circles and joint plans.",
    },
    house12: {
      name: "12th house",
      forms: ["house 12", "12th house"],
      short: "Solitude, rest and what stays behind the scenes.",
      long: "It speaks of what happens out of sight: the unconscious, spirituality, hospitals and retreats. It also holds old fears. A transit here tends to ask for a pause, quiet and inner care.",
    },

    aspect: {
      name: "Aspect",
      forms: ["aspect", "aspects"],
      short: "An angle between two points in the sky that makes their energies interact.",
      long: "When two planets are a certain distance apart, such as 90 or 120 degrees, they form an aspect. Some aspects ease the exchange between the two planets and others create friction. Reading a transit starts here: which planet, which aspect and which point of your chart.",
    },
    conjunction: {
      name: "Conjunction",
      forms: ["conjunction", "conjunctions", "conjunct"],
      short: "Two points in the same place in the sky, which add up and blend their energies.",
      long: "In a conjunction, the two planets sit at nearly the same degree. It is the strongest aspect and marks beginnings: the themes of both planets merge and grow more intense. Its tone depends on the planets involved.",
    },
    opposition: {
      name: "Opposition",
      forms: ["opposition", "oppositions"],
      short: "Two points on opposite sides of the sky, which pull in contrary directions.",
      long: "In an opposition, the planets are 180 degrees apart. It tends to show as tension between two areas of life, or as something that arrives through other people. It also brings clarity, since it shows both sides of a question at once.",
    },
    square: {
      name: "Square",
      forms: ["square", "squares"],
      short: "A 90-degree angle that creates friction and calls for action.",
      long: "The square is the aspect of tension that asks for movement. It tends to bring obstacles, pressure or decisions that cannot wait. Lived well, it is the aspect that makes the most things happen.",
    },
    trine: {
      name: "Trine",
      forms: ["trine", "trines"],
      short: "A 120-degree angle that eases things and lets them flow.",
      long: "In a trine, the planets sit in signs of the same element and understand each other easily. It brings support, talent and good openings. Since everything flows, a trine gives the most when you make use of the moment.",
    },
    sextile: {
      name: "Sextile",
      forms: ["sextile", "sextiles"],
      short: "A 60-degree angle that opens light opportunities.",
      long: "The sextile is a favorable aspect, softer than the trine. It tends to bring chances, contacts and good conversations, which grow when you take a step toward them.",
    },
    quincunx: {
      name: "Quincunx",
      forms: ["quincunx", "quincunxes"],
      short: "A 150-degree angle between signs with little in common, which calls for adjustments.",
      long: "In a quincunx, the two planets sit in signs with nothing in common. It tends to bring discomfort and a need to adjust routines, health or habits so that both sides fit in the same life.",
    },
    orb: {
      name: "Orb",
      forms: ["orb", "orbs", "within orb"],
      short: "The margin of degrees in which an aspect already works before and after it is exact.",
      long: "An aspect is rarely exact for long, but it starts to work as the planets approach it. The orb is that margin. The closer to exact, the stronger the effect.",
    },

    sun: {
      name: "Sun",
      forms: [],
      short: "Identity, vitality and what gives life meaning.",
      long: "The Sun speaks of who you are at the core, of will and vital energy. Transits over the Sun tend to touch self-esteem, general health and the direction of life.",
    },
    moon: {
      name: "Moon",
      forms: [],
      short: "Emotions, needs and what makes you feel safe.",
      long: "The Moon speaks of the emotional world, memory, the body and what makes you feel at home. It is the fastest body in the sky: in transit, it changes sign every two and a half days and sets the mood of each day.",
    },
    mercury: {
      name: "Mercury",
      forms: [],
      short: "The mind, speech, study and everyday exchanges.",
      long: "Mercury rules thinking, communication, contracts, short trips and learning. It turns retrograde three or four times a year, stretches that tend to call for reviewing plans and messages.",
    },
    venus: {
      name: "Venus",
      forms: [],
      short: "Love, pleasure, beauty and the money that comes in.",
      long: "Venus speaks of affection, taste, partnerships and what you value, money included. Venus transits tend to bring lighter days for meetings and agreements.",
    },
    mars: {
      name: "Mars",
      forms: [],
      short: "Action, courage, anger and physical energy.",
      long: "Mars speaks of how you act, compete and defend yourself. In transit, it brings drive and courage, and it can also bring haste, arguments and fatigue when tension runs high.",
    },
    jupiter: {
      name: "Jupiter",
      forms: [],
      short: "Growth, confidence, study and opportunities.",
      long: "Jupiter expands whatever it touches. It stays about a year in each sign, and its transits tend to bring openness, travel, learning and luck, sometimes with excess.",
    },
    saturn: {
      name: "Saturn",
      forms: [],
      short: "Structure, responsibility, time and maturity.",
      long: "Saturn asks for commitment and tests what is solid. Its transits tend to be slow and demanding, and they reward patient effort. It stays about two and a half years in each sign.",
    },
    uranus: {
      name: "Uranus",
      forms: [],
      short: "Change, freedom and surprises.",
      long: "Uranus breaks routines and brings the new, often unexpectedly. Its transits tend to coincide with changes of direction, breaks and a wish for more freedom.",
    },
    neptune: {
      name: "Neptune",
      forms: [],
      short: "Sensitivity, imagination, faith and confusion.",
      long: "Neptune dissolves boundaries. In transit, it heightens intuition and creativity, and it can also bring tiredness, doubt and illusions. It tends to call for care with unclear agreements.",
    },
    pluto: {
      name: "Pluto",
      forms: [],
      short: "Deep transformation, power and new beginnings.",
      long: "Pluto is the slowest planet and works in deep layers. Its transits last years and tend to close cycles so that something truer can take their place.",
    },
    chiron: {
      name: "Chiron",
      forms: [],
      short: "Old wounds and the ability to tend to them.",
      long: "Chiron is a small body between Saturn and Uranus. In the chart, it shows where a person feels vulnerable and where, over time, they learn to care for themselves and others.",
    },
    lunarNodes: {
      name: "Lunar nodes",
      forms: ["North Node", "South Node", "lunar nodes", "nodal axis"],
      short: "The two points where the Moon's path crosses the Sun's, tied to the direction of life.",
      long: "The North Node and the South Node always sit opposite each other. The North tends to show where life asks you to grow, and the South what is already familiar. Eclipses happen near this axis.",
    },
    luminaries: {
      name: "Luminaries",
      forms: ["luminary", "luminaries"],
      short: "The Sun and the Moon, the two most important bodies of the chart.",
      long: "Astrology calls the Sun and the Moon the luminaries, the lights of the sky. They carry special weight: transits over them tend to be felt more strongly.",
    },

    transit: {
      name: "Transit",
      forms: ["transit", "transits"],
      short: "A planet in today's sky forming an aspect with a point of your birth chart.",
      long: "The planets keep moving after you are born. When one of them forms an aspect with a point of your chart, that is a transit. Transits of the slow planets last months and tell the story of the year.",
    },
    exactPass: {
      name: "Exact pass",
      forms: ["exact pass", "exact passes", "first pass", "second pass", "third pass", "last pass"],
      short: "The moment a transit becomes exact, at the precise degree.",
      long: "A transit can become exact more than once. When the planet turns retrograde, it crosses the same degree two or three times, and each crossing is a pass. The theme tends to evolve from the first to the last.",
    },
    retrograde: {
      name: "Retrograde",
      forms: ["retrograde", "retrogrades", "retrogradation"],
      short: "A stretch when a planet seems to move backward in the sky.",
      long: "From Earth, every planet except the Sun and the Moon seems to move back through the zodiac from time to time. These stretches tend to call for review, return and patience with that planet's matters.",
    },
    station: {
      name: "Station",
      forms: ["station", "stations", "stationary", "stations retrograde", "stations direct", "turns direct"],
      short: "The moment a planet pauses in the sky before changing direction.",
      long: "Before turning retrograde or moving forward again, the planet seems to stand still for a few days. In that stretch its theme grows stronger, especially when the station falls on a point of your chart.",
    },
    ingress: {
      name: "Ingress",
      forms: ["ingress", "ingresses"],
      short: "A planet entering a new sign.",
      long: "When a planet changes sign, its style changes too, and so does the house of your chart it crosses. A retrograde planet can move back into the previous sign before going on.",
    },
    cycle: {
      name: "Cycle",
      forms: ["cycle", "cycles"],
      short: "The sequence of contacts between a planet and a point of your chart over the years.",
      long: "Each planet returns to the same points of your chart at regular intervals. Saturn, for example, forms a conjunction, a square and an opposition with the same point roughly every seven years. Linking a transit to the start of its cycle helps show what is maturing.",
    },

    lunation: {
      name: "Lunation",
      forms: ["lunation", "lunations", "lunar cycle"],
      short: "A phase of the Moon, such as the New Moon or the Full Moon.",
      long: "The Moon circles the zodiac in about 29 and a half days, through the New, First Quarter, Full and Last Quarter phases. Each phase falls in a house of your chart and sets the timing of its matters.",
    },
    newMoon: {
      name: "New Moon",
      forms: ["New Moon", "New Moons"],
      short: "The start of the lunar cycle, good for setting intentions.",
      long: "At the New Moon, the Sun and the Moon are together. It opens a cycle of about a month and tends to favor beginnings in the matters of the house where it falls in your chart.",
    },
    fullMoon: {
      name: "Full Moon",
      forms: ["Full Moon", "Full Moons"],
      short: "The peak of the lunar cycle, when things become visible.",
      long: "At the Full Moon, the Sun and the Moon are opposite. It tends to bring clarity, stronger emotions and the harvest of what began at the previous New Moon.",
    },
    quarterMoon: {
      name: "First and Last Quarter",
      forms: ["First Quarter", "Last Quarter", "quarter Moon"],
      short: "The middle phases of the lunar cycle, which call for adjustment and review.",
      long: "The First Quarter, a week after the New Moon, tends to call for action and adjustments to what was started. The Last Quarter, a week after the Full Moon, favors taking stock and letting go of what has served its purpose.",
    },
    eclipse: {
      name: "Eclipse",
      forms: ["eclipse", "eclipses"],
      short: "A New or Full Moon near the lunar nodes, which marks turning points.",
      long: "Eclipses come in pairs, twice a year, near the axis of the lunar nodes. A solar eclipse is a New Moon and a lunar eclipse a Full Moon. Their effects tend to unfold over months, especially in the house of your chart where they fall.",
    },

    profection: {
      name: "Annual profection",
      forms: ["profection", "profections", "house year"],
      short: "An ancient technique that gives each year of life the theme of one house of the chart.",
      long: "With each birthday, the focus moves one house forward in the chart: the first year of life belongs to house 1, the second to house 2, and so on, starting over every 12 years. The house of the year shows which area of life asks for attention, and its ruler becomes the lord of the year.",
    },
    lordOfTheYear: {
      name: "Lord of the year",
      forms: ["lord of the year", "lords of the year"],
      short: "The planet that rules the house of the year in the profection, and so gains weight that year.",
      long: "The lord of the year is the planet that governs the sign of the house the profection activates. The transits it makes, and the ones that touch it in your chart, tend to be the most felt of the year.",
    },
    solarReturn: {
      name: "Solar return",
      forms: ["solar return", "solar returns"],
      short: "The chart of the moment the Sun returns to its exact birth degree, near your birthday.",
      long: "Every year, the Sun returns to the position it held when you were born. The chart of that instant is the solar return, and it sets the tone of the year from one birthday to the next. Planets near the angles of that chart tend to mark the year.",
    },
    progression: {
      name: "Secondary progression",
      forms: ["progression", "progressions", "progressed"],
      short: "A technique in which each day after birth stands for one year of life.",
      long: "In progressions, the sky of the 30th day of life describes the 30th year, and so on. They show inner growth, which changes slowly. The progressed Moon, which changes sign every two and a half years, is the one most used.",
    },
  },
};
