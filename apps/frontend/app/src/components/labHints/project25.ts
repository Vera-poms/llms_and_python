import type { CodeHint } from "../codeHints";

export const project25Hints: { match: string; hints: CodeHint[] }[] = [
  {
    match: "# your chat history, sidebar button, replay loop and chat box go here",
    hints: [
      {
        code: "%%writefile app.py",
        text:
          "Not Python: a note to the notebook. Running the cell saves everything below as `app.py` and starts the app under the cell. A check then reads the file, tries `ask_twin` and prints a summary. Fill in Steps 1 to 4.",
      },
      {
        code: 'st.set_page_config(page_title="...")',
        text:
          "**Step 1: the page title**\n" +
          "Write the code that does this step:\n\n" +
          "**1)** Here and in `st.title(\"...\")` further down, replace `...` with `Chat with Ada's twin`.\n\n" +
          "**Check:** the browser tab and the heading both say `Chat with Ada's twin`.",
      },
      {
        code: "PROFILE = {",
        text:
          "**Step 2: the profile**\n" +
          "Add three keys under `\"name\"`, exactly:\n\n" +
          "**1)** `\"work\"`: `\"I write Python code and build web apps.\"`\n" +
          "**2)** `\"food\"`: `\"I bake bread and cook spicy soup on weekends.\"`\n" +
          "**3)** `\"hobby\"`: `\"I run five kilometers in the park on Saturdays.\"`\n\n" +
          "**Check:** `PROFILE` has the keys `name`, `work`, `food` and `hobby`.",
      },
      {
        code: "def ask_twin(question: str) -> str:",
        block: "function",
        text:
          "**Step 3: the pretend reply**\n" +
          "You get `question`, a string. You give back a reply string. It stands in for the model until next lab.",
      },
      {
        code: 'raise NotImplementedError("ask_twin()',
        body: true,
        text:
          "**Your turn:** replace the `raise NotImplementedError(...)` line with code that does these steps:\n" +
          "**1)** Set `text` to `question.lower()`, so `Food` and `food` match the same way.\n" +
          "**2)** Loop with `for topic in [\"work\", \"food\", \"hobby\"]:`. If `topic in text`, return `PROFILE[topic]`.\n" +
          "**3)** If `\"name\" in text or \"who\" in text`, return `\"I am \" + PROFILE[\"name\"] + \"'s twin.\"`.\n" +
          "**4)** Otherwise return `\"Good question! Ask me about my work, my food or my hobby.\"`.\n" +
          "**Check:** `ask_twin(\"What food do you like?\")` gives `\"I bake bread and cook spicy soup on weekends.\"`, and `ask_twin(\"What is the weather like?\")` gives the friendly default.",
      },
      {
        code: "# your chat history, sidebar button, replay loop and chat box go here",
        text:
          "**Step 4: the chat**\n" +
          "Replace this comment with code that does these steps, in this order:\n\n" +
          "**1)** Under `if \"messages\" not in st.session_state:`, set `st.session_state.messages = []`.\n" +
          "**2)** Under `if st.sidebar.button(\"Clear chat\"):`, set `st.session_state.messages = []`.\n" +
          "**3)** Replay: `for message in st.session_state.messages:` with `st.chat_message(message[\"role\"]).write(message[\"content\"])`.\n" +
          "**4)** Under `if question := st.chat_input(\"Ask Ada's twin anything\"):`, show the question with `st.chat_message(\"user\").write(question)` and store `{\"role\": \"user\", \"content\": question}`. Then set `reply = ask_twin(question)`, show it with `st.chat_message(\"assistant\").write(reply)` and store `{\"role\": \"assistant\", \"content\": reply}`.\n\n" +
          "The check prints exactly:\n" +
          "`page title: Chat with Ada's twin`\n" +
          "`profile keys: name, work, food, hobby`\n" +
          "`ask_twin: food, work and hobby questions get their fact, others a friendly default`\n" +
          "`chat: history in st.session_state.messages, st.chat_input, st.chat_message`\n" +
          "`sidebar: Clear chat button`\n" +
          "`All checks passed.`\n" +
          "Then try the app: ask `What food do you like?`, then `What is your name?`, then click Clear chat in the sidebar.\n\n" +
          "**Check:** the six lines above. If the check stops with a message, it names the part that is missing.",
      },
    ],
  },
];
