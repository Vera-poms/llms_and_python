import type { CodeHint } from "../codeHints";

// Hover hints for the Lab 27 exercise cell (a Markdown file written with %%writefile). `match` picks the cell.
export const lab27Hints: { match: string; hints: CodeHint[] }[] = [
  {
    match: "TODO: one short line that makes people want to listen.",
    hints: [
      {
        code: "%%writefile pitch.md",
        text:
          "**Your turn:** this line saves the rest of the cell into `pitch.md`. Keep it as the first line. Then:\n" +
          "**1)** Replace each `TODO: ...` line with one to three short sentences about Ama and her twin. Ama teaches maths in Kumasi, and every night her students text her the same questions.\n" +
          "**2)** Keep the six `##` headings exactly as they are, in the same order.\n" +
          "**3)** Keep the hook to 25 words or fewer, and the whole pitch to about 260 words or fewer (120 seconds at 130 words per minute).\n" +
          "**4)** Use plain words: no `leverage`, `synergy`, `LLM`, `embedding`, `API`, `seamless` or `paradigm`. Put at least one number somewhere, like `40 messages`.\n" +
          "**Check:** the check prints a timing table with a `Total` row of 120 seconds or less, then `All checks passed.`",
      },
      {
        code: "# Pitch: Ama's twin",
        text: "The title. One `#` makes the biggest heading. The check skips it, because it only reads `##` sections.",
      },
      {
        code: "## Hook",
        text: "A section heading: two `#` and a space. Every line under it, until the next `##`, belongs to the Hook.",
      },
      {
        code: "TODO: one short line that makes people want to listen.",
        text: "One surprising fact, with a number if you can. Like `Every night at 9, Ama's phone buzzes 40 times.` 25 words at most.",
      },
      {
        code: "TODO: who is Ama, and what hurts?",
        text: "Who Ama is and what goes wrong for her today. Short sentences, like `Ama teaches maths to 120 students. They text her the same questions every night.`",
      },
      {
        code: "TODO: what happens if nothing changes?",
        text: "What it costs her if nothing changes, like the hours she loses or who waits for her.",
      },
      {
        code: "TODO: what the twin does for her, in plain words.",
        text: "Only now does the twin appear. Say what it is in plain words, like `a chatbot that speaks like Ama`, and what it does for her students.",
      },
      {
        code: "TODO: one moment from the demo, with a number.",
        text: "Show, don't tell: one question a student asked and how the twin answered, with a number, like `in 3 seconds`.",
      },
      {
        code: "TODO: the one thing you want the listener to do next.",
        text: "One clear next step, like `Give this link to a teacher you know.`",
      },
    ],
  },
];
