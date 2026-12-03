import type { CodeHint } from "../codeHints";

// Hover hints for the Lab 25 exercise cell. `match` picks the cell (a piece of its starter code).
export const lab25Hints: { match: string; hints: CodeHint[] }[] = [
  {
    match: 'if question := st.chat_input("Say something to Ada"):',
    hints: [
      {
        code: "%%writefile app.py",
        text:
          "Not Python: a note to the notebook. Running the cell saves everything below this line as `app.py`, and the app starts under the cell. Then a check reads the file with `ast`.\n" +
          "**Your turn:** replace each of the three `...` lines with code. Hover over the `if`, `for` and second `if` lines for the exact steps.\n" +
          "**Check:** the check prints `title: Chat with Ada` and three more lines, then `All checks passed.`. In the app, each message you send gets a reply starting with `Ada heard: `, and old messages stay on the page.",
      },
      {
        code: "import streamlit as st",
        text: "Already written for you. Loads Streamlit under the short name `st`.",
      },
      {
        code: 'st.title("Chat with Ada")',
        text: "Already written for you. The big heading at the top of the page.",
      },
      {
        code: 'if "messages" not in st.session_state:',
        block: "if",
        text:
          "The guard: true only on the very first run, before the history exists.\n" +
          "**Your turn:** replace the `...` under it with `st.session_state.messages = []`, an empty list that will hold the chat.\n" +
          "**Check:** after the first run, `st.session_state.messages` is `[]`, and later reruns leave it alone.",
      },
      {
        code: "for message in st.session_state.messages:",
        block: "for loop",
        text:
          "The replay: every rerun draws the whole history again. Each `message` is a dictionary like `{\"role\": \"user\", \"content\": \"Hi\"}`.\n" +
          "**Your turn:** replace the `...` with `st.chat_message(message[\"role\"]).write(message[\"content\"])`, one bubble per stored message.\n" +
          "**Check:** after two messages, the page shows four bubbles: two questions and two replies.",
      },
      {
        code: 'if question := st.chat_input("Say something to Ada"):',
        block: "if",
        text:
          "The chat box at the bottom. The walrus `:=` names what was sent `question`. It is `None` in every run except the one right after Enter, so this block runs once per message.\n" +
          "**Your turn:** replace the `...` with four lines, in this order:\n" +
          "**1)** `st.chat_message(\"user\").write(question)` shows the question.\n" +
          "**2)** `st.session_state.messages.append({\"role\": \"user\", \"content\": question})` stores it.\n" +
          "**3)** `reply = \"Ada heard: \" + question`, then `st.chat_message(\"assistant\").write(reply)` shows the reply.\n" +
          "**4)** `st.session_state.messages.append({\"role\": \"assistant\", \"content\": reply})` stores it.\n" +
          "**Check:** sending `hi` shows `hi` and then `Ada heard: hi`.",
      },
    ],
  },
];
