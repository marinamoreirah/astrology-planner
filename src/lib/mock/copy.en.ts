import type { SampleCopy } from "./sample-data";

// English sample copy. Follows docs/voice.md: full-sentence bullets, context next to every date.
export const sampleCopyEn: SampleCopy = {
  chartName: "Sample chart",
  goals: "Publish my first book and move to a team with more autonomy.",

  yearSummary: {
    title: "2027",
    theme: "Showing your own work",
    body:
      "Jupiter crosses your Sun from October 2026 to April 2027, and Saturn supports it with a trine from March to December. Together they favor projects with your name on them, as long as you plan them with time. The pressure comes from Pluto, which squares your Mars for the whole year and stirs up disputes in teams and groups. In August, a total solar eclipse near your Sun closes a cycle that began in 2026.",
    keyDates: [
      { date: "2027-03-08", label: "Pluto square your Mars, first exact pass", nature: "tense" },
      { date: "2027-04-14", label: "Jupiter's last pass over your Sun", nature: "favorable" },
      { date: "2027-08-02", label: "Total solar eclipse near your Sun", nature: "eclipse" },
      { date: "2027-10-18", label: "Saturn's last trine to your Sun", nature: "favorable" },
    ],
    focus: [
      "Start a course or a project with your name on it before April.",
      "Put agreements in writing while Saturn supports your Sun.",
    ],
    avoid: [
      "Signing contracts in the first days of August, around the eclipse.",
      "Settling group disputes in the heat of the moment, especially in March and July.",
    ],
  },

  transits: {
    "jup-sun": {
      title: "Jupiter crosses your Sun",
      summary:
        "Jupiter passes over your Sun three times between October 2026 and April 2027. During this stretch you tend to have more drive, and people usually notice your work more. Because it happens in your 9th house, study, travel and publishing get the biggest boost.",
      positives: [
        "You tend to have more energy and confidence to put yourself out there.",
        "Projects with your name on them usually get more recognition.",
        "It is a good time to start a course, travel or publish something.",
      ],
      negatives: [
        "It is tempting to say yes to everything, and your calendar can fill up fast.",
        "Deadlines and budgets tend to be planned too optimistically.",
      ],
      attention: [
        "Before taking on a new commitment, let the first-day excitement settle.",
        "Around February 11, with Jupiter retrograde, reread contracts and budgets before you sign.",
      ],
      opportunities: [
        "A project with your name on it that you keep postponing tends to find its moment now.",
        "On April 14, Jupiter touches your Sun for the last time, and what you started in October tends to take hold.",
      ],
      connections: ["First pass over your Sun", "Second pass, with Jupiter retrograde", "Last pass over your Sun", "Jupiter returns to your Sun"],
    },

    "pluto-mars": {
      title: "Pluto square your Mars",
      summary:
        "From December 2026 to November 2028, Pluto forms a square to your Mars. It is a long transit, and it usually shakes up the way you go after what you want. In your chart Mars sits in the 11th house, so the friction tends to show up in teams, groups and networks. These situations help you see where you spend energy without getting much back.",
      positives: ["It becomes easier to let go of what drains your energy.", "You tend to have more focus and physical stamina."],
      negatives: [
        "Power struggles can come up at work or in groups you belong to.",
        "Irritation and tiredness tend to show up more often.",
      ],
      attention: [
        "Avoid ultimatums and big decisions in the middle of an argument.",
        "Look after your sleep and training, because the body usually feels this transit.",
      ],
      opportunities: [
        "It is a good time to review partnerships and business arrangements.",
        "Decisions made with planning and without rushing tend to last.",
      ],
      connections: ["Pluto enters Aquarius", "First exact square", "Second, with Pluto retrograde", "Third and last"],
    },

    "eclipse-aug": {
      title: "Total solar eclipse near your Sun",
      summary:
        "On August 2 there is a total solar eclipse at 10° Leo, 4° from your Sun. Eclipses often coincide with changes that were already taking shape, and this one touches on identity and how you present yourself. It belongs to the same series as the eclipse of August 12, 2026, which fell at 20° Leo.",
      positives: ["It becomes clearer what matters most to you right now.", "Early August is a good starting point for personal projects."],
      negatives: [
        "Tiredness and a sense of losing control are common in these days.",
        "Some cycles may end sooner than you would like.",
      ],
      attention: [
        "Avoid closing big contracts between August 1 and 4.",
        "If something leaves your life in these days, watch for a while before trying to hold on.",
      ],
      opportunities: [
        "Write down what you want to start and reread it on January 26, 2028, at the next eclipse in the series.",
        "It is a good moment to update how you present yourself at work.",
      ],
      connections: ["Annular eclipse in Aquarius", "Total eclipse at 20° Leo", "Total eclipse at 10° Leo, near your Sun", "Annular eclipse in Aquarius"],
    },

    "sat-sun": {
      title: "Saturn trine your Sun",
      summary:
        "From March to December, Saturn makes a trine to your Sun, exact on April 30 and October 18. This aspect helps give shape to what began when Jupiter crossed your Sun earlier in the year. Things move more slowly, and what you organize now tends to last.",
      positives: ["People around you tend to take your decisions seriously.", "Long-term projects gain a firmer footing."],
      negatives: ["Things may move more slowly than you would like."],
      attention: ["Make sure caution does not become a reason to delay decisions that are already ripe."],
      opportunities: ["Put agreements in writing and settle the routines you want to keep.", "It is worth drafting a career plan for the next three years."],
      connections: ["First exact trine", "Second and last"],
    },

    "ura-mer": {
      title: "Uranus square your Mercury",
      summary:
        "Between May 2027 and February 2028, Uranus forms a square to your Mercury. Your mind tends to run faster, with new ideas and changes of plan. Interruptions and surprises also become more common, especially in day-to-day work, which is the theme of the 6th house.",
      positives: ["New ideas and unusual solutions come more easily.", "New tools and methods are easier to adopt."],
      negatives: ["Restlessness and distraction can get in the way of focus.", "Misread messages and tech glitches become more frequent."],
      attention: ["Back up important files and reread messages before sending them."],
      opportunities: ["It is a good time to learn a technical skill."],
      connections: ["First exact square", "Second and last"],
    },

    "mars-moon": {
      title: "Mars opposite your Moon",
      summary:
        "Between August 18 and 24, Mars opposes your Moon. These tend to be days of quick reactions, especially in conversations that mix home and work.",
      positives: ["You have plenty of energy to clear practical to-dos."],
      negatives: ["Arguments at home can start over small things.", "Patience tends to run short."],
      attention: ["If you can, leave difficult conversations for after August 22."],
      opportunities: ["Physical activity helps burn off the extra energy of these days."],
      connections: [],
    },
  },

  lunationTouches: {
    "2027-08-02": "conjunct your natal Sun",
    "2027-08-17": "conjunct your natal Saturn",
    "2027-08-31": "conjunct your natal Mercury",
  },

  dayNotes: {
    "2027-08-12": "The Moon crosses the point of the square between Pluto and your Mars. It can be a tense day in groups.",
  },

  monthSummary: {
    title: "August 2027",
    theme: "A month with two eclipses",
    body:
      "The first eclipse is on August 2, a total solar eclipse 4° from your Sun. It closes the series of eclipses in Leo that began in 2026, and themes of identity and personal projects tend to come forward. The second is on August 17, an eclipsed Full Moon on your natal Saturn. This Full Moon often brings up commitments that have become heavy and need adjusting.",
    keyDates: [
      { date: "2027-08-02", label: "Total solar eclipse near your Sun", nature: "eclipse" },
      { date: "2027-08-17", label: "Eclipsed Full Moon in Aquarius", nature: "eclipse" },
      { date: "2027-08-21", label: "Mars opposite your Moon", nature: "tense" },
      { date: "2027-08-31", label: "New Moon on your Mercury", nature: "favorable" },
    ],
    focus: ["Review your personal priorities.", "Pick study and writing projects back up."],
    avoid: ["Signing contracts between August 1 and 4.", "Discussing family matters between August 20 and 22."],
  },

  weekSummary: {
    title: "Week of August 15 to 21",
    theme: "Full Moon and Mars",
    body:
      "On Tuesday, August 17, the eclipsed Full Moon shows what is weighing too much on your schedule. Over the weekend, Mars opposes your Moon, and tempers at home can run high. If you can, leave sensitive topics for after Sunday.",
    keyDates: [
      { date: "2027-08-17", label: "Eclipsed Full Moon", nature: "eclipse" },
      { date: "2027-08-21", label: "Mars opposite your Moon", nature: "tense" },
    ],
    focus: ["Renegotiate deadlines that got too tight.", "Exercise to release tension."],
    avoid: ["Making impulsive decisions on Saturday."],
  },

  eclipseLabels: {
    "2027-02-06": "Annular solar eclipse in Aquarius",
    "2027-02-20": "Penumbral lunar eclipse in Virgo",
    "2027-07-18": "Penumbral lunar eclipse in Capricorn",
    "2027-08-02": "Total solar eclipse in Leo",
    "2027-08-17": "Penumbral lunar eclipse in Aquarius",
  },
};
