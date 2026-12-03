import type { CodeHint } from "../codeHints";

export const project28Hints: { match: string; hints: CodeHint[] }[] = [
  {
    match: "%%writefile twin_demo.json",
    hints: [
      {
        code: "\"title\": \"...\",",
        text:
          "**Step 1: title and pre-flight checklist**\n" +
          "You get the starter object with `\"title\"`, `\"preflight\"` and `\"steps\"`. Write the JSON that does these steps:\n\n" +
          "**1)** Set `\"title\"` to a short name for your demo, like `\"Meet my digital twin\"`.\n" +
          "**2)** Make `\"preflight\"` a list of six objects, each `{\"item\": \"...\", \"done\": true}`.\n" +
          "**3)** Between them, the items must mention `wifi`, `API key`, `quota`, `font`, `notifications` and `tabs`, like `\"font zoomed to 150%\"` or `\"notifications off\"`.\n" +
          "**4)** Set every `\"done\"` to `true`: you ticked them all off before going on stage.\n\n" +
          "**Check:** the check prints `Pre-flight: 6 of 6 done`.",
      },
      {
        code: "\"steps\": [",
        text:
          "**Step 2: the five steps of the run sheet**\n" +
          "You get one example step and one placeholder. Write the JSON that does these steps:\n\n" +
          "**1)** Make `\"steps\"` a list of exactly five objects, each with `\"step\"`, `\"say\"`, `\"do\"`, `\"seconds\"`, `\"live\"` and `\"backup\"`.\n" +
          "**2)** Use these names, seconds and live values, in this order:\n" +
          "`\"Welcome\"`, `20`, `false`\n" +
          "`\"Ask about work\"`, `35`, `true`\n" +
          "`\"Ask a tricky question\"`, `40`, `true`\n" +
          "`\"Show how it works\"`, `45`, `false`\n" +
          "`\"Questions\"`, `30`, `false`\n" +
          "**3)** Write `\"say\"` and `\"do\"` in your own words, about your own twin. For the live steps, `\"do\"` is the exact prompt you will type.\n\n" +
          "**Check:** the check prints `Total: 170 s of 180 s`.",
      },
      {
        code: "\"backup\": \"\"",
        text:
          "**Step 3: a backup for every live step**\n" +
          "You get steps 2 and 3, which are live. Write the JSON that does these steps:\n\n" +
          "**1)** Give step 2 a `\"backup\"` that is not empty, like `\"screenshot of a good answer\"`.\n" +
          "**2)** Give step 3 a `\"backup\"` too, like `\"cached reply saved from the dry run\"`.\n" +
          "**3)** Leave `\"backup\": \"\"` on the safe steps, and keep step 1 not live, so the demo starts safe.\n\n" +
          "**Check:** the check prints `Risk count: 2 live steps, each with a backup`.",
      },
      {
        code: "%%writefile twin_demo.json",
        text:
          "**Step 4: run it and read the rehearsal report**\n" +
          "You get the check cell, which runs by itself after your cell and compares your planned seconds with `ACTUAL_SECONDS`. Write nothing new. Do these steps:\n\n" +
          "**1)** Run your cell. Fix any problem the check names, like a missing comma or a missing backup.\n" +
          "**2)** Read the rehearsal lines: they show which steps ran over in the dry run, so you know what to trim.\n\n" +
          "The output is exactly:\n" +
          "`Run sheet:`\n" +
          "`1. Welcome | 20 s | safe`\n" +
          "`2. Ask about work | 35 s | LIVE`\n" +
          "`3. Ask a tricky question | 40 s | LIVE`\n" +
          "`4. Show how it works | 45 s | safe`\n" +
          "`5. Questions | 30 s | safe`\n" +
          "`Total: 170 s of 180 s`\n" +
          "`Risk count: 2 live steps, each with a backup`\n" +
          "`Pre-flight: 6 of 6 done`\n" +
          "`Rehearsal, planned vs actual:`\n" +
          "`1. Welcome | 20 s -> 22 s | over by 2 s`\n" +
          "`2. Ask about work | 35 s -> 41 s | over by 6 s`\n" +
          "`3. Ask a tricky question | 40 s -> 36 s | ok`\n" +
          "`4. Show how it works | 45 s -> 49 s | over by 4 s`\n" +
          "`5. Questions | 30 s -> 30 s | ok`\n" +
          "`Rehearsal total: 178 s, 3 steps ran over`\n" +
          "`All checks passed.`\n\n" +
          "**Check:** the last line is `All checks passed.`.",
      },
    ],
  },
];
