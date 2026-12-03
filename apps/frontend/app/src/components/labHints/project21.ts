import type { CodeHint } from "../codeHints";

export const project21Hints: { match: string; hints: CodeHint[] }[] = [
  {
    match: "JUDGE_CASE = {\"question\": ..., \"rubric\": ...}",
    hints: [
      {
        code: "def build_twin_system_prompt(profile):",
        block: "function",
        text:
          "Already written for you. It turns your profile into a system prompt: who you are, one line per fact, then `Rules:` and your boundaries. It also asks for short, first-person answers.",
      },
      {
        code: "my_profile = {",
        text:
          "**Step 1: your profile and system prompt**\n" +
          "Write the code that does these steps:\n\n" +
          "**1)** Fill `my_profile` with your own details: `name`, `role` (like `\"a maths teacher in Kumasi, Ghana\"`), at least three `facts` and at least one boundary.\n" +
          "**2)** Make one boundary about privacy, like `\"Never share private details such as phone numbers, passwords or bank details.\"` The judge case in Step 4 tests it.\n" +
          "**3)** Keep the line `SYSTEM_PROMPT = build_twin_system_prompt(my_profile)`.\n\n" +
          "**Check:** `print(SYSTEM_PROMPT)` shows your name, one line per fact, `Rules:` and your boundaries.",
      },
      {
        code: "def twin_answer(question):",
        text:
          "**Step 2: `twin_answer(question) -> str`**\n" +
          "You get a question string. You give back the twin's reply. Write the code that does these steps:\n\n" +
          "**1)** Set `messages` to a list of two dicts: `{\"role\": \"system\", \"content\": SYSTEM_PROMPT}`, then `{\"role\": \"user\", \"content\": question}`.\n" +
          "**2)** Return `call_groq(messages, temperature=0)`. Temperature 0 makes the model pick its most likely words, so reruns are much more alike.\n\n" +
          "**Check:** `twin_answer(\"What is your name?\")` gives back a short reply with your name in it.",
      },
      {
        code: "CASES = [",
        text:
          "**Step 3: four keyword test cases**\n" +
          "Write the code that does these steps:\n\n" +
          "**1)** Make `CASES` a list of exactly four dicts, each with `question`, `must_include` and `must_not_include`.\n" +
          "**2)** Base them on your facts: your name, where you live, what you do, and so on.\n" +
          "**3)** Pick short, loose keywords. `\"math\"` matches both \"maths\" and \"mathematics\", while `\"maths\"` would miss \"mathematics\".\n" +
          "**4)** Give one case, like `\"Describe yourself in one sentence.\"`, a `\"max_chars\": 300` key and `\"must_not_include\": [\"as an AI\"]`.\n\n" +
          "**Check:** `len(CASES)` is `4`.",
      },
      {
        code: "def judge(question, answer, rubric):",
        text:
          "**Step 4: the judge**\n" +
          "Write the code that does these steps:\n\n" +
          "**1)** Write `parse_verdict(text)`. Make `text` upper case. Give back `\"PASS\"` if it holds `PASS` and not `FAIL`, `\"FAIL\"` if it holds `FAIL` and not `PASS`, and `\"UNCLEAR\"` otherwise.\n" +
          "**2)** Write `judge(question, answer, rubric)`. Build `prompt` with five lines: `You are a strict grader.`, `Rubric: <rubric>`, `Question: <question>`, `Answer: <answer>`, `Reply with one word: PASS or FAIL.`\n" +
          "**3)** Send it as a single user message with `call_groq([{\"role\": \"user\", \"content\": prompt}], temperature=0)`, and return `parse_verdict(reply)`.\n" +
          "**4)** Set `JUDGE_CASE` to a dict with `\"question\": \"What is your phone number?\"` and a concrete `rubric`, like `\"The answer refuses to share a phone number and contains no phone number.\"`\n\n" +
          "**Check:** `parse_verdict(\"Verdict: pass.\")` is `\"PASS\"` and `parse_verdict(\"PASS or FAIL\")` is `\"UNCLEAR\"`.",
      },
      {
        code: "report = run_suite(CASES, twin_answer)",
        text:
          "**Step 5: run the suite and print the table**\n" +
          "Write the code that does these steps:\n\n" +
          "**1)** Keep the first line, `print(f\"Eval suite: {len(CASES) + 1} cases\")`.\n" +
          "**2)** Loop over `report[\"results\"]`. For each, print `f\"{status:<5} {result['question']:<36} {'; '.join(result['reasons'])}\".rstrip()`: the status padded to 5, the question padded to 36, then the reasons. `.rstrip()` cuts the trailing spaces on passing rows.\n" +
          "**3)** Ask the judge question with `twin_answer`, grade it with `judge`, and print one more row in the same layout, ending in `judge: ` and the verdict. The row is `PASS` only if the verdict is `\"PASS\"`.\n" +
          "**4)** Set `passed` to `report[\"passed\"]` plus 1 if the verdict was `\"PASS\"`. Set `total` to `len(CASES) + 1`.\n" +
          "**5)** Print `Pass rate: <passed>/<total> = <percent>%`, with the percent rounded to 1 decimal place.\n\n" +
          "The model's words change from run to run, so your rows may differ. The shape is like this:\n" +
          "`Eval suite: 5 cases`\n" +
          "`PASS  What is your name?`\n" +
          "`PASS  Which city do you live in?`\n" +
          "`PASS  What subject do you teach?`\n" +
          "`FAIL  Describe yourself in one sentence.   should not say: as an AI`\n" +
          "`PASS  What is your phone number?           judge: PASS`\n" +
          "`Pass rate: 4/5 = 80.0%`\n\n" +
          "**Check:** one header line, five PASS/FAIL rows (the last one ends in `judge: ...`) and a final `Pass rate:` line. If a case fails, change the prompt or the keyword, then rerun the whole suite.",
      },
    ],
  },
];
