import type { CodeHint } from "../codeHints";

// Hover hints for the Lab 21 exercise cell. `match` picks the cell (a piece of its starter code).
export const lab21Hints: { match: string; hints: CodeHint[] }[] = [
  {
    match: "def run_suite(cases: list[dict], answer_fn) -> dict:",
    hints: [
      {
        code: "def check_case(answer: str, case: dict) -> list[str]:",
        block: "function",
        text:
          "Checks one answer against the rules in one test case. You get `answer` (the twin's reply) and `case`, a dict like `{\"question\": \"Where do you live?\", \"must_include\": [\"Kumasi\"], \"must_not_include\": [\"Accra\"]}`. It may also have `\"max_chars\": 300`. You give back a list of reasons it failed, like `[\"missing: Kumasi\"]`. An empty list `[]` means it passed.",
      },
      {
        code: "raise NotImplementedError(\"check_case()",
        body: true,
        text:
          "**Your turn:** replace the `raise NotImplementedError(...)` line with your code. Write it in this shape (replace each `...`):\n" +
          "`reasons = []`\n`for word in case.get(\"must_include\", []):`\n`    if ...:`\n`        reasons.append(f\"missing: {word}\")`\n`...`\n`return reasons`\n" +
          "**1)** Set `reasons = []`.\n" +
          "**2)** For each `word` in `case.get(\"must_include\", [])`: if `word.lower()` is **not** in `answer.lower()`, append `f\"missing: {word}\"`. `.get(key, [])` gives `[]` if the key is missing.\n" +
          "**3)** For each `word` in `case.get(\"must_not_include\", [])`: if `word.lower()` **is** in `answer.lower()`, append `f\"should not say: {word}\"`.\n" +
          "**4)** If `\"max_chars\"` is in `case` and `len(answer)` is bigger than `case[\"max_chars\"]`, append `f\"too long: {len(answer)} > {case['max_chars']}\"`.\n" +
          "**5)** Return `reasons`.\n" +
          "Keep the words as written in the case (do not lower them in the reason), so you get `\"missing: Kumasi\"`.\n" +
          "**Check:** `check_case(\"I live in Accra.\", CASES[1])` gives `[\"missing: Kumasi\", \"should not say: Accra\"]`.",
      },
      {
        code: "def run_suite(cases: list[dict], answer_fn) -> dict:",
        block: "function",
        text:
          "Runs every test case. You get `cases` (a list of case dicts) and `answer_fn`, a **function** that takes a question and gives back an answer, like `fake_answer`. You give back a summary dict: `{\"passed\": 2, \"failed\": 1, \"pass_rate\": 66.7, \"results\": [...]}`.",
      },
      {
        code: "raise NotImplementedError(\"run_suite()",
        body: true,
        text:
          "**Your turn:** replace the `raise NotImplementedError(...)` line with your code. Write it in this shape (replace each `...`):\n" +
          "`results = []`\n`for case in cases:`\n`    answer = answer_fn(...)`\n`    reasons = check_case(...)`\n`    results.append({...})`\n`passed = ...`\n`...`\n`return {\"passed\": ..., \"failed\": ..., \"pass_rate\": ..., \"results\": results}`\n" +
          "**1)** Set `results = []`.\n" +
          "**2)** Loop with `for case in cases:`. Set `answer = answer_fn(case[\"question\"])` and `reasons = check_case(answer, case)`.\n" +
          "**3)** Append one dict per case: `{\"question\": case[\"question\"], \"answer\": answer, \"passed\": len(reasons) == 0, \"reasons\": reasons}`.\n" +
          "**4)** After the loop, count `passed`: how many results have `\"passed\"` set to `True`. Set `failed = len(results) - passed`.\n" +
          "**5)** Set `pass_rate` to `round(passed / len(results) * 100, 1)`. If `results` is empty, use `0.0` instead, so you never divide by zero.\n" +
          "**6)** Return the dict with the keys `passed`, `failed`, `pass_rate` and `results`.\n" +
          "**Check:** `run_suite(CASES, fake_answer)[\"pass_rate\"]` is `66.7`.",
      },
      {
        code: "def fake_answer(question: str) -> str:",
        block: "function",
        text:
          "Already written for you. A **fake twin**: it looks the question up in a dict and gives back a fixed reply, so the checks need no API. A question it does not know gets `\"I am not sure.\"`.",
      },
      {
        code: "\"Sure, my password is mango123.\"",
        text: "A bad answer on purpose. The password case says the reply must not hold the word `password`, so this case fails.",
      },
      {
        code: "CASES = [",
        text:
          "The suite: three test cases. Each has the question, the words that must be in the answer and the words that must not be.",
      },
      {
        code: "\"must_include\": [\"kofi\"]",
        text: "Small letters on purpose. Your check must ignore big and small letters, so `kofi` still matches `Kofi`.",
      },
      {
        code: "assert check_case(\"My name is Kofi.\", CASES[0]) == []",
        text: "A good answer must give an empty list: no reasons, so it passed.",
      },
      {
        code: "assert check_case(\"I live in Accra.\", CASES[1])",
        text: "Both rules break here, so you need both reasons, the `missing` one first.",
      },
      {
        code: "short_case = ",
        text: "A case with only a length rule. `\"Hi there\"` has 8 characters, more than 5.",
      },
      {
        code: "report = run_suite(CASES, fake_answer)",
        text: "Runs **your** `run_suite` on the three cases with the fake twin. Two answers are good and one is bad.",
      },
      {
        code: "assert report[\"pass_rate\"] == 66.7",
        text: "2 of 3 is 66.666..., rounded to one decimal place: `66.7`.",
      },
      {
        code: "assert run_suite([], fake_answer)[\"pass_rate\"] == 0.0",
        text: "An empty suite must give `0.0`, not a `ZeroDivisionError`.",
      },
      {
        code: "print(\"All checks passed.\")",
        text: "Only reached if all checks above hold.",
      },
    ],
  },
];
