import type { CodeHint } from "../codeHints";

// Hover hints for the Lab 20 exercise cell. `match` picks the cell (a piece of its starter code).
export const lab20Hints: { match: string; hints: CodeHint[] }[] = [
  {
    match: "def run_agent(question: str, model, tools: dict, max_steps: int = 5) -> dict:",
    hints: [
      {
        code: "import json",
        text: "Python's built-in `json` module. `json.loads(text)` turns JSON text into a dict, and `json.dumps(data)` turns a dict into JSON text.",
      },
      {
        code: "def describe_tools(tools: dict) -> str:",
        block: "function",
        text:
          "Already written for you. You give it the toolbox. You get back the text the model reads: one line per tool with its name and docstring, then the JSON rules, like `- lookup_fact: Give back Kofi's fact about one topic: food or city.`",
      },
      {
        code: "def parse_action(text: str) -> dict:",
        block: "function",
        text:
          "Reads one model reply. You get `text`, like `'{\"tool\": \"lookup_fact\", \"input\": \"food\"}'`. You give back the dict if it has a `\"tool\"` or `\"answer\"` key, `{\"error\": \"bad JSON\"}` if the text is not JSON, or `{\"error\": \"no tool or answer\"}` if neither key is there.",
      },
      {
        code: "raise NotImplementedError(\"parse_action()",
        body: true,
        text:
          "**Your turn:** replace the `raise NotImplementedError(...)` line with your code. Write it in this shape (replace each `...`):\n" +
          "`try:`\n`    action = ...`\n`except json.JSONDecodeError:`\n`    return ...`\n`if ...:`\n`    return ...`\n`return action`\n" +
          "**1)** Inside `try:`, set `action` to `json.loads(text)`.\n" +
          "**2)** In `except json.JSONDecodeError:`, return `{\"error\": \"bad JSON\"}`.\n" +
          "**3)** If `\"tool\" not in action and \"answer\" not in action`, return `{\"error\": \"no tool or answer\"}`.\n" +
          "**4)** Otherwise return `action`.\n" +
          "**Check:** `parse_action('{\"answer\": \"hi\"}')` gives `{\"answer\": \"hi\"}` and `parse_action(\"Sure!\")` gives `{\"error\": \"bad JSON\"}`.",
      },
      {
        code: "def run_agent(question: str, model, tools: dict, max_steps: int = 5) -> dict:",
        block: "function",
        text:
          "The agent loop. You get a `question`, a `model` (a function: you give it the messages list, you get back reply text), the `tools` dict and `max_steps`. You give back a dict `{\"answer\": ..., \"steps\": ..., \"messages\": [...]}`, like `{\"answer\": \"Kofi likes jollof rice\", \"steps\": 2, \"messages\": [...]}`.",
      },
      {
        code: "raise NotImplementedError(\"run_agent()",
        body: true,
        text:
          "**Your turn:** replace the `raise NotImplementedError(...)` line with your code. Write it in this shape (replace each `...`):\n" +
          "`messages = [..., ...]`\n`for step in range(1, max_steps + 1):`\n`    reply = model(messages)`\n`    ...`\n`return {\"answer\": None, \"steps\": max_steps, \"messages\": messages}`\n" +
          "**1)** Set `messages` to a list of two dicts: `{\"role\": \"system\", \"content\": describe_tools(tools)}` and `{\"role\": \"user\", \"content\": question}`.\n" +
          "**2)** Loop with `for step in range(1, max_steps + 1):`. In each pass, set `reply = model(messages)` and append `{\"role\": \"assistant\", \"content\": reply}` to `messages`.\n" +
          "**3)** Set `action = parse_action(reply)`. If `\"answer\" in action`, return `{\"answer\": action[\"answer\"], \"steps\": step, \"messages\": messages}`.\n" +
          "**4)** Work out `observation`: if `\"error\" in action`, it is `\"Error: \" + action[\"error\"]`. Else if `action[\"tool\"] not in tools`, it is `\"Error: no tool named \" + str(action[\"tool\"])`. Else it is `str(tools[action[\"tool\"]](action.get(\"input\", \"\")))`.\n" +
          "**5)** Append `{\"role\": \"user\", \"content\": \"Observation: \" + observation}` to `messages`.\n" +
          "**6)** After the loop, return `{\"answer\": None, \"steps\": max_steps, \"messages\": messages}`.\n" +
          "**Check:** with `fake_model` you get the answer `\"Kofi likes jollof rice\"` after 2 steps, and `messages[3][\"content\"]` is `\"Observation: jollof rice\"`.",
      },
      {
        code: "FACTS = {\"food\": \"jollof rice\", \"city\": \"Kumasi\"}",
        text: "The test facts that `lookup_fact` reads from.",
      },
      {
        code: "def lookup_fact(topic):",
        block: "function",
        text: "A test tool. `lookup_fact(\"food\")` gives `\"jollof rice\"`, and an unknown topic gives `\"no fact found\"`.",
      },
      {
        code: "def word_count(text):",
        block: "function",
        text: "A test tool. `word_count(\"a b c\")` gives `3`.",
      },
      {
        code: "tools = {\"lookup_fact\": lookup_fact, \"word_count\": word_count}",
        text: "The toolbox: each name points to its function, so `tools[\"word_count\"](\"a b\")` gives `2`.",
      },
      {
        code: "def fake_model(messages):",
        block: "function",
        text:
          "A **fake model** with fixed replies. If the last message starts with `Observation: ` it answers `\"Kofi likes \"` plus what was observed. Otherwise it asks for `lookup_fact` with `\"food\"`.",
      },
      {
        code: "def chatty_model(messages):",
        block: "function",
        text: "A fake model that first replies with chatty text (not JSON), then answers. It tests that bad JSON becomes an error observation, not a crash.",
      },
      {
        code: "def stubborn_model(messages):",
        block: "function",
        text: "A fake model that always asks for a tool called `guess`, which does not exist, and never answers. Only `max_steps` can stop it.",
      },
      {
        code: "result = run_agent(\"What food does Kofi like?\", fake_model, tools)",
        text: "Runs **your** loop with `fake_model`. `max_steps` is left at its default of 5.",
      },
      {
        code: "roles = [message[\"role\"] for message in result[\"messages\"]]",
        text: "The role of each message in order. It should be system, user, assistant, user, assistant.",
      },
      {
        code: "result = run_agent(\"Will you ever stop?\", stubborn_model, tools, max_steps=3)",
        text: "Runs your loop with a model that never answers. After 3 steps it must stop and give `None` as the answer.",
      },
      {
        code: "assert len(result[\"messages\"]) == 8",
        text: "2 starting messages, plus one reply and one observation for each of the 3 steps: 2 + 6 = 8.",
      },
      {
        code: "print(\"All checks passed.\")",
        text: "Only reached if all checks above hold.",
      },
    ],
  },
];
