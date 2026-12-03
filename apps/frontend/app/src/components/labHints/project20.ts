import type { CodeHint } from "../codeHints";

export const project20Hints: { match: string; hints: CodeHint[] }[] = [
  {
    match: "def twin_model(messages):",
    hints: [
      {
        code: "my_profile = {",
        text:
          "**Step 1: write your profile**\n" +
          "Write the code that does these steps:\n\n" +
          "**1)** Make a dict `my_profile` with the keys `name`, `role` and `facts`.\n" +
          "**2)** `facts` is a dict with exactly the keys `\"work\"`, `\"food\"` and `\"hobby\"`. Each value is one sentence about you, in the first person, like `\"I teach maths in Kumasi.\"`.\n" +
          "**3)** Use your own real details, not placeholder text.\n\n" +
          "**Check:** `sorted(my_profile[\"facts\"])` is `[\"food\", \"hobby\", \"work\"]`.",
      },
      {
        code: "def lookup_fact(topic):",
        text:
          "**Step 2: write the tools**\n" +
          "A tool is a function you give one string to. `describe_tools` sends its docstring to the model as its description. Write the code that does these steps:\n\n" +
          "**1)** Give `lookup_fact` the docstring `\"\"\"Give back my fact about one topic: work, food or hobby.\"\"\"`.\n" +
          "**2)** It returns `my_profile[\"facts\"].get(topic.strip().lower(), \"No fact about that topic.\")`. `.strip().lower()` cleans the topic, so `\" Food\"` still works.\n" +
          "**3)** Give `word_count` the docstring `\"\"\"Count the words in a piece of text.\"\"\"`. It returns `len(text.split())`.\n" +
          "**4)** Set `tools` to `{\"lookup_fact\": lookup_fact, \"word_count\": word_count}`.\n\n" +
          "**Check:** `lookup_fact(\"food\")` gives your food sentence, `lookup_fact(\"music\")` gives `\"No fact about that topic.\"`, and `word_count(\"a b c\")` gives `3`.",
      },
      {
        code: "def twin_model(messages):",
        text:
          "**Step 3: write `twin_model(messages)`**\n" +
          "You get `messages`, the list `run_agent` builds. You give back the model's reply text. Write the code that does these steps:\n\n" +
          "**1)** Make `persona`, a system message. Its text says the model is you (use your name and role from `my_profile`) and speaks in the first person. It also says to use `lookup_fact` before answering and never invent facts, and to always add a short `\"thought\"` key saying why it chose this step.\n" +
          "**2)** Return `call_groq([persona] + messages, temperature=0, response_format={\"type\": \"json_object\"})`. `temperature=0` makes the choices steadier.\n\n" +
          "Do not add `persona` to `messages` itself. It is added fresh on each call.\n\n" +
          "**Check:** `callable(twin_model)` is `True`. Do not call it yet.",
      },
      {
        code: "def print_trace(result):",
        text:
          "**Step 4: write `print_trace(result)`**\n" +
          "You get `result` from `run_agent`: `{\"answer\": ..., \"steps\": ..., \"messages\": [...]}`. Write the code that does these steps:\n\n" +
          "**1)** Loop over `result[\"messages\"][2:]`. That skips the tool list and the question.\n" +
          "**2)** For an `assistant` message, set `action = parse_action(message[\"content\"])`. If it has a `\"thought\"` key, print `\"Thought:\"` and the thought.\n" +
          "**3)** Then, if it has an `\"answer\"` key, print `\"Answer:\"` and the answer. Else if it has a `\"tool\"` key, print `\"Action:\"`, the tool name, `\"<-\"` and `action.get(\"input\", \"\")`. Else print `\"Bad reply:\"` and the message text.\n" +
          "**4)** For any other message (an observation), print its `content` as it is.\n" +
          "**5)** After the loop, if `result[\"answer\"]` is `None`, print `\"Answer: (no answer after\"`, the steps and `\"steps)\"`. Then print `\"Steps:\"` and `result[\"steps\"]`.\n\n" +
          "**Check:** every model reply gives one `Action:` or `Answer:` line, and every observation gives one `Observation:` line.",
      },
      {
        code: "for question in [..., ...]:",
        text:
          "**Step 5: ask two questions**\n" +
          "Write the code that does these steps:\n\n" +
          "**1)** Loop over exactly these two strings, in this order: `\"What food do you love?\"` and `\"How many words are in your hobby fact?\"`.\n" +
          "**2)** Print `\"Question:\"` and the question.\n" +
          "**3)** Set `result` to `run_agent(question, twin_model, tools, max_steps=5)`. Pass `twin_model` with no brackets.\n" +
          "**4)** Call `print_trace(result)`, then print `\"=\" * 20`.\n\n" +
          "The model writes its own words, so your text will differ. The shape looks like this:\n" +
          "`Question: What food do you love?`\n" +
          "`Thought: I should look up my food fact.`\n" +
          "`Action: lookup_fact <- food`\n" +
          "`Observation: My favourite food is waakye with shito and boiled eggs.`\n" +
          "`Thought: I have the fact, so I can answer.`\n" +
          "`Answer: I love waakye with shito and boiled eggs!`\n" +
          "`Steps: 2`\n" +
          "`====================`\n" +
          "then a second block where the twin uses `lookup_fact` with `hobby`, then `word_count`, then answers, with `Steps: 3`.\n\n" +
          "**Check:** two blocks, each starting with `Question:`, ending with a `Steps:` line and a line of 20 `=` characters. The second question should use both tools. If the twin answers without using a tool, make the persona text in Step 3 clearer and run again.",
      },
    ],
  },
];
