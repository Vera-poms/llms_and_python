import type { CodeHint } from "../codeHints";

export const project30Hints: { match: string; hints: CodeHint[] }[] = [
  {
    match: "%%writefile .agents/rules/twin-project.md",
    hints: [
      {
        code: "trigger: ...",
        text:
          "**Step 1: the frontmatter**\n" +
          "The lines between the two `---` lines are the **frontmatter**, settings for Antigravity. Without a valid `trigger:` it skips the rule file without a warning. Write the code that does these steps:\n\n" +
          "**1)** Keep the first line as `---`.\n" +
          "**2)** Set the trigger line to `trigger: always_on`, so the rules apply to every task.\n" +
          "**3)** Keep the closing `---` line.\n\n" +
          "**Check:** the file starts with `---` and the setting `trigger` is `always_on`.",
      },
      {
        code: "# ...",
        text:
          "**Step 2: the title**\n" +
          "Write the code that does this step:\n\n" +
          "**1)** Replace `# ...` with the title `# Twin project rules`.\n\n" +
          "**Check:** the body has a line that starts with `# `.",
      },
      {
        code: "- ...",
        text:
          "**Step 3: the rules**\n" +
          "Write the code that does these steps. You may group the rules under `## ` headings, like `## Words`, `## Secrets` and `## Finishing`:\n\n" +
          "**1)** Write a rule about simple words, like `- Use simple words in all UI text, like \"Send\" instead of \"Submit query\".`\n" +
          "**2)** Write a rule about API keys, like `- Never commit API keys. Read GROQ_API_KEY from the environment.`\n" +
          "**3)** Write a rule about trying the app, like `- Run the app with streamlit run app.py and try it before you say a task is done.`\n" +
          "**4)** Add more rules if you like, each as a line starting with `- `.\n\n" +
          "**Check:** at least 3 bullet items. One says `simple words` (or `plain words`), one says `API key`, and one says `streamlit run`.",
      },
      {
        code: "%%writefile .agents/rules/twin-project.md",
        text:
          "**Step 4: review the agent's plan**\n" +
          "This first line saves the cell into `.agents/rules/twin-project.md`, where Antigravity looks for project rules. No new code here: run your cell. The check prints your rules summary, then compares `AGENT_PLAN` with `ACCEPTANCE`. The output is exactly:\n" +
          "`Rules file: .agents/rules/twin-project.md`\n" +
          "`Trigger: always_on`\n" +
          "`Rules about: simple words, API keys, trying the app`\n" +
          "(blank line)\n" +
          "`Agent plan vs acceptance criteria:`\n" +
          "`  covered | the welcome shows when the chat is empty`\n" +
          "`  covered | the twin says it, as an assistant message`\n" +
          "`  covered | the welcome is not saved in the history`\n" +
          "`  covered | it was tried in the running app`\n" +
          "`  MISSING | the welcome shows again after Clear chat`\n" +
          "`Covered 4 of 5. Comment on the plan before you approve it.`\n" +
          "`All checks passed.`\n\n" +
          "The plan tries one question, but never says what happens after Clear chat empties the history, so you would comment instead of approving, like \"Please also press Clear chat and check that the welcome message shows again.\"\n\n" +
          "**Check:** the output matches the lines above, ending with `All checks passed.`",
      },
    ],
  },
];
