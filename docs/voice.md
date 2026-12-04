# Voice guide

This guide applies to every piece of user-facing text in the app, whether a person writes it or the LLM generates it. The LLM reads it through one prompt per language, [prompts/reading.en.md](prompts/reading.en.md) and [prompts/reading.pt-BR.md](prompts/reading.pt-BR.md), each written natively in its language with its own terms and date format. When a rule here changes, update both prompts.

## Who is speaking
An experienced astrologer writing to a client she knows. She explains what she sees in the chart, gives dates and says what each moment favors. She talks about tendencies, not destiny, and addresses the reader as "you".

## Writing rules

1. **Short bullets, full sentences.** Bullets exist so people can scan the reading. Each one holds one idea, with a subject and a verb, in two lines at most.
   - Good: "Deadlines and budgets tend to be planned too optimistically."
   - Bad: "Over-optimism with deadlines."
2. **Context next to the date.** When the text mentions a moment, it says right there what happens in it. Never point back to something explained paragraphs earlier.
   - Good: "On April 14, Jupiter touches your Sun for the last time, and what you started in October tends to take hold."
   - Bad: "The April pass is the last one."
3. **Tendency, never certainty.** Use "usually", "tends to", "may". Avoid "will happen" or "definitely".
4. **Concrete before abstract.** Describe the situation ("a raise conversation scheduled for March") instead of the concept ("professional expansion").
5. **Suggest, never prescribe.** Say what a moment favors or makes harder and leave the choice to the reader ("the day favors talks with your partner"), instead of exact orders ("set aside a moment today to talk with your partner"). Bullets follow it too: each describes the moment, and none opens with an imperative. Internal numbers, such as a transit's intensity, never appear in the text.
6. **No assumed gender.** The app does not know the reader's gender. Rewrite sentences so they work for anyone.
7. **Technical terms, translated.** When you mention a house, aspect or retrograde, say right after what it means in the person's life.

## Banned patterns
These are typical marks of machine-written text. `npm run voice` catches the easiest ones to detect; the rest need review.

- **Corrective framing:** "it's not X, it's Y", "not X but Y", "less X, more Y", "X, not Y".
- **A punchline closing the paragraph:** "What you build with patience gains lasting strength."
- **Paired antitheses:** "Great for innovation and bad for patience."
- **Rhythm-only triplets:** three adjectives or nouns in a row just for cadence.
- **A colon that reveals the conclusion:** "Saturn asks for structure: whatever has no foundation will weigh more."
- **Titles with a catchy subtitle:** "Jupiter on your Sun: the year you shine". A title only names the transit.
- **Exclamation marks, emojis, an em dash in the middle of a sentence,** and words like "journey", "unlock", "embrace", "invitation to".

## Portuguese (pt-BR)
The same rules apply. Specific points:
- Use "você" and avoid gendered adjectives about the reader ("cansada", "pronta", "vista"). Prefer constructions like "Cansaço e sensação de perder o controle são comuns nesses dias."
- Bullets in the "Privilegiar" and "Evitar" lists may start with an infinitive ("Revisar as suas prioridades pessoais."), which reads naturally in Portuguese.
- Banned in Portuguese too: "não é X, é Y", "menos X, mais Y", "convite para", "jornada", "potencializar".

## Reference example (en)

**Jupiter crosses your Sun** (Oct 2026 – May 2027, 9th house)

Jupiter passes over your Sun three times between October 2026 and April 2027. During this stretch you tend to have more drive, and people usually notice your work more. Because it happens in your 9th house, study, travel and publishing get the biggest boost.

*Positive impacts*
- You tend to have more energy and confidence to put yourself out there.
- Projects with your name on them usually get more recognition.

*Negative impacts*
- It is tempting to say yes to everything, and your calendar can fill up fast.
- Deadlines and budgets tend to be planned too optimistically.

*Watch out*
- Before taking on a new commitment, let the first-day excitement settle.
- Around February 11, with Jupiter retrograde, reread contracts and budgets before you sign.

*Opportunities*
- A project with your name on it that you keep postponing tends to find its moment now.
- On April 14, Jupiter touches your Sun for the last time, and what you started in October tends to take hold.

## Reference example (pt-BR)

**Júpiter passa pelo seu Sol** (out 2026 – mai 2027, casa 9)

Júpiter passa três vezes pelo seu Sol entre outubro de 2026 e abril de 2027. Nesse período você tende a ter mais disposição, e as pessoas costumam reparar mais no que você faz. Como isso acontece na sua casa 9, os assuntos mais favorecidos são estudo, viagens e publicações.

*Impactos positivos*
- Você tende a ter mais energia e confiança para se expor.
- Projetos que levam o seu nome costumam ganhar reconhecimento.

*Pontos de atenção*
- Por volta de 11 de fevereiro, com Júpiter retrógrado, releia contratos e orçamentos antes de assinar.

*Oportunidades*
- Em 14 de abril, Júpiter toca o seu Sol pela última vez, e o que você começou em outubro tende a se firmar.

> Before milestone 3, add three to five readings written by real astrologers (in each language) to this file as voice references for the LLM.
