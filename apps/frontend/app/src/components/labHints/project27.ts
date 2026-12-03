import type { CodeHint } from "../codeHints";

export const project27Hints: { match: string; hints: CodeHint[] }[] = [
  {
    match: "# My twin's 2-minute story",
    hints: [
      {
        code: "## Hook",
        text:
          "**Step 1: the hook**\n" +
          "You get the `## Hook` heading. Write the code that does these steps:\n\n" +
          "**1)** Replace `...` with one short sentence about a real moment, with a number if you can, like how many people asked you the same question last month.\n" +
          "**2)** Keep it to 25 words or fewer.\n\n" +
          "**Check:** the `Hook` row of the table shows 25 words or fewer.",
      },
      {
        code: "## Problem",
        text:
          "**Step 2: the problem**\n" +
          "You get the `## Problem` heading. Write the code that does these steps:\n\n" +
          "**1)** Name one real person who meets your twin, like a recruiter, a classmate or a customer. Give them a name.\n" +
          "**2)** In 3 to 6 short sentences, say what they need and what goes wrong today.\n\n" +
          "**Check:** the section names a person, and no `Fix:` line mentions `Problem`.",
      },
      {
        code: "## Stakes",
        text:
          "**Step 3: the stakes**\n" +
          "You get the `## Stakes` heading. Write the code that does these steps:\n\n" +
          "**1)** In 2 or 3 sentences, say what it costs if nothing changes: time, money, a missed chance.\n\n" +
          "**Check:** the `Stakes` row has words in it and no `Fix:` line mentions `Stakes`.",
      },
      {
        code: "## Solution",
        text:
          "**Step 4: the solution**\n" +
          "You get the `## Solution` heading. Write the code that does these steps:\n\n" +
          "**1)** Say what your twin is in plain words, like \"a chatbot that speaks as me\".\n" +
          "**2)** Say what it has read (your bio, your notes) and what it does for the person from Step 2.\n\n" +
          "**Check:** no `Fix:` line about jargon.",
      },
      {
        code: "## Proof",
        text:
          "**Step 5: the proof**\n" +
          "You get the `## Proof` heading. Write the code that does these steps:\n\n" +
          "**1)** Tell one moment from your demo: the question the person asked and what the twin answered.\n" +
          "**2)** Add a number, like how many seconds it took.\n\n" +
          "**Check:** no `Fix:` line asks you to add a number.",
      },
      {
        code: "## Call to action",
        text:
          "**Step 6: the call to action**\n" +
          "You get the `## Call to action` heading. Write the code that does these steps:\n\n" +
          "**1)** Ask the listener to do one clear thing next, like open a link and ask your twin one question.\n\n" +
          "**Check:** the `Call to action` row has words in it.",
      },
      {
        code: "%%writefile story.md",
        text:
          "**Step 7: run it and read the report**\n" +
          "You get the report the check prints: a timing table, the average sentence length, `Fix:` lines and a verdict. Write the code that does these steps:\n\n" +
          "**1)** Run the cell. Read every `Fix:` line and change your story to fix it. Cut words from the longest section if the total is over 120 seconds.\n" +
          "**2)** Run it again until the verdict is `Verdict: ready to tell - N of 120 seconds`.\n\n" +
          "**Check:** the output ends with `All checks passed.`.",
      },
    ],
  },
];
