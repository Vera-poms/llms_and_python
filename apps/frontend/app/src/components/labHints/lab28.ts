import type { CodeHint } from "../codeHints";

// Hover hints for the Lab 28 exercise cell (a %%writefile JSON cell). `match` picks the cell (a piece of its starter code).
export const lab28Hints: { match: string; hints: CodeHint[] }[] = [
  {
    match: "%%writefile demo_plan.json",
    hints: [
      {
        code: "%%writefile demo_plan.json",
        text:
          "**Your turn:** this cell is saved as the file `demo_plan.json`, a run sheet for a 3-minute demo. Steps 1 and 2 are done. Replace the three placeholder steps full of `\"...\"`:\n" +
          "**1)** Step 3: `\"step\": \"Ask about weekends\"`, `\"seconds\": 40`, `\"live\": true`, and a `\"backup\"` like `\"recorded answer\"`.\n" +
          "**2)** Step 4: `\"step\": \"Show the code\"`, `\"seconds\": 45`, `\"live\": false`, `\"backup\": \"\"`.\n" +
          "**3)** Step 5: `\"step\": \"Thank you\"`, `\"seconds\": 15`, `\"live\": false`, `\"backup\": \"\"`.\n" +
          "**4)** Write your own `\"say\"` (what you say out loud) and `\"do\"` (what you click or type) for each.\n" +
          "JSON rules: double quotes only, `true`/`false` in small letters, a comma between steps but none after the last one.\n" +
          "**Check:** the check cell prints five lines, `Total: 160 s of 180 s`, `Live steps: 2, each with a backup` and `All checks passed.`",
      },
      {
        code: "\"step\": \"Welcome\",",
        text: "Step 1 is done for you. It is a safe opener: a slide and a sentence, nothing that can break.",
      },
      {
        code: "\"seconds\": 20,",
        text: "How long the step should take. A number in JSON has no quotes. All the steps together must stay within 180.",
      },
      {
        code: "\"live\": false,",
        text: "`false` means the step does not need the model or the internet. JSON writes `true` and `false` in small letters, with no quotes.",
      },
      {
        code: "\"live\": true,",
        text: "This step calls the model, so it can fail or give an odd answer. Every live step needs a backup.",
      },
      {
        code: "\"backup\": \"screenshot of a good answer\"",
        text: "What you show if the live step fails. It is the last pair in its step, so there is no comma after it.",
      },
      {
        code: "\"step\": \"...\",",
        text: "A placeholder. The check fails while any `\"...\"` is left. Replace it with the step name from the Goal.",
      },
      {
        code: "\"seconds\": 0,",
        text: "A placeholder too. Each step needs a whole number of seconds above 0.",
      },
    ],
  },
];
