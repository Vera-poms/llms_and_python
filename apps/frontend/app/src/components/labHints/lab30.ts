import type { CodeHint } from "../codeHints";

// Hover hints for the Lab 30 exercise cell (a %%writefile Markdown file). `match` picks the cell (a piece of its starter code).
export const lab30Hints: { match: string; hints: CodeHint[] }[] = [
  {
    match: "# Task: show a welcome message when the chat is empty",
    hints: [
      {
        code: "%%writefile task.md",
        text:
          "This first line saves the rest of the cell into a file called `task.md` instead of running it as Python. " +
          "A check runs by itself after your cell and reads the file back.\n" +
          "**Your turn:** fill in the task in Markdown. Replace each `<!-- ... -->` note with your own lines.\n" +
          "**1)** Under `## Goal`, write one sentence, like `When the chat is empty, show one welcome message from Ada's twin.`\n" +
          "**2)** Under `## Context`, keep the two bullets and add one more if you like, like `- Read app.py before you change anything.`\n" +
          "**3)** Under `## Constraints`, write at least one bullet, like `- Do not add new packages.` and `- Run the app with streamlit run app.py and try it before you say you are done.`\n" +
          "**4)** Under `## Acceptance criteria`, write at least 3 bullets you can answer with yes or no. At least one uses the word `welcome`, like `- When the chat is empty, an assistant message says \"Hi, I'm Ada's twin. Ask me anything!\"`, `- The welcome message is not saved in st.session_state.messages.` and `- After Clear chat, the welcome message shows again.`\n" +
          "**5)** Keep `## Out of scope` as it is.\n" +
          "**Check:** the check prints `Acceptance criteria: 3` (or more), your bullets, and `All checks passed.`",
      },
      {
        code: "# Task: show a welcome message when the chat is empty",
        text:
          "The title of the task. Today a new visitor to your Streamlit twin app sees an empty chat. The agent should make the twin greet them first.",
      },
      {
        code: "## Goal",
        text: "What should exist when the agent is done, in one sentence. The check needs at least one line under it.",
      },
      {
        code: "<!-- one sentence: what should exist when the agent is done? -->",
        text:
          "A Markdown **comment**: notes between `<!--` and `-->` are hidden when the file is shown, and the check does not count them. Replace it with your sentence.",
      },
      {
        code: "## Context",
        text: "Where the agent should look. Naming the file, `app.py`, and the chat history saves it from searching the whole project.",
      },
      {
        code: "- The chat history is st.session_state.messages.",
        text:
          "The list of `{\"role\": ..., \"content\": ...}` messages that the app replays on every run. The chat is empty when this list is empty.",
      },
      {
        code: "## Constraints",
        text: "Rules for the work, like \"do not add new packages\". Write each as a line starting with `- `.",
      },
      {
        code: "<!-- rules the agent must follow while it works -->",
        text: "Replace this note with at least one bullet, like `- Never write an API key into the code.`",
      },
      {
        code: "## Acceptance criteria",
        text:
          "How you will judge the result. Each bullet must be a check with a yes-or-no answer. \"It looks nicer\" is not a check, and the check rejects vague words like `nice`, `nicer`, `better` and `properly`.",
      },
      {
        code: "<!-- at least 3 bullet items you can check with yes or no -->",
        text:
          "Replace this note with 3 or more bullets, each starting with `- `. At least one must use the word `welcome`, like `- After the first question, the welcome message is gone.`",
      },
      {
        code: "## Out of scope",
        text: "What the agent must NOT touch. Already written for you: `ask_twin` keeps making its replies as before.",
      },
    ],
  },
];
