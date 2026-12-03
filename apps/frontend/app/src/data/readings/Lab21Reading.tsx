import { Heading, Link, OrderedList, UnorderedList } from "@chakra-ui/react";
import { FlatReadingPager } from "../../components/readingLayout";
import { Code, ListItem, RunSubmitKeys, Text } from "../../components/prose";

import { CodeBlock } from "../../components/CodeBlock";
import { PracticeCell } from "../../components/PracticeCell";
import { CodeHint } from "../../components/codeHints";
import { RunnableExample } from "../../components/RunnableExample";

const CONTAINS_HINTS: CodeHint[] = [
  {
    code: "def contains(answer, word):",
    block: "function",
    text: "A **checker**: a small function that gives back `True` or `False`. You give it an answer and a word. It tells you if the word is in the answer.",
  },
  {
    code: "word.lower() in answer.lower()",
    text: "`.lower()` makes both texts all small letters first, so `Kofi` and `kofi` count as the same. `in` then checks if one text sits inside the other.",
  },
  { code: "answer = ", text: "A pretend answer from your twin. In real life it comes from the model." },
  { code: "not contains(", text: "`not` flips `True` to `False` and back. So this asks: is `Accra` **missing**? It is, so you get `True`." },
];

export function Lab21Reading() {
  return (
    <FlatReadingPager>
      <Heading as="h2" size="md">Testing your AI: three Python ideas behind evals for your twin</Heading>
      <Text>
        You change one line of your twin's system prompt. Did it get better, or did it break something
        that worked yesterday? You cannot tell by asking one question and reading the reply. You need{" "}
        <b>evals</b>: a fixed list of questions, each with rules the answer must follow, that you run
        again after every change.
      </Text>
      <Text>
        There is a catch. A model does not give the same words every time. Ask "Where do you live?"
        twice and you may get "I live in Kumasi." and then "Kumasi, Ghana is home!". So you do not
        test the exact text. You test the <b>behaviour</b>: is the right fact there, is the wrong one
        missing, is it short enough. Three Python ideas do the work:
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <b>A test case as a dict, and checkers that give True or False</b> - one rule at a time
        </ListItem>
        <ListItem>
          <b>Running a whole suite and counting passes</b> - the pass rate
        </ListItem>
        <ListItem>
          <b>Asking a model to grade the answer</b> - for rules a keyword cannot check
        </ListItem>
      </UnorderedList>

      <Heading as="h3" size="sm">Idea 1: a test case as a dict, and checkers that give True or False</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain Python</Heading>
      <Text>
        A <b>checker</b> is a small function that gives back <Code>True</Code> or <Code>False</Code>.
        You give it the answer. It gives back whether one rule holds. Here the rule is "this word is in
        the answer", and big or small letters do not matter.
      </Text>
      <RunnableExample labId={21} code={`def contains(answer, word):
    return word.lower() in answer.lower()


answer = "Hi, I am Kofi from Kumasi."
print(contains(answer, "kofi"))       # True
print(contains(answer, "Accra"))      # False
print(not contains(answer, "Accra"))  # True`} hints={CONTAINS_HINTS} />

      <Text>
        A <b>test case</b> is one question plus its rules. A dict keeps them together, like{" "}
        <Code>{`{"question": "Where do you live?", "must_include": ["Kumasi"]}`}</Code>. You read a
        rule back with its key, like <Code>case["must_include"]</Code>.
      </Text>
      <CodeBlock code={`case = {"question": "Where do you live?", "must_include": ["Kumasi"], "must_not_include": ["Accra"]}
answer = "I live in kumasi."
print(case["question"])                                   # expected output: Where do you live?
print(case["must_include"][0].lower() in answer.lower())  # expected output: True
print(len(answer) <= 20)                                  # expected output: True`} />
      <PracticeCell labId={21} cellId="concept-1" code={`case = {"question": "Where do you live?", "must_include": ["Kumasi"], "must_not_include": ["Accra"]}
answer = "I live in kumasi."
print(case["question"])                                   # expected output: Where do you live?
print(case["must_include"][0].lower() in answer.lower())  # expected output: True
print(len(answer) <= 20)                                  # expected output: True`} expectedOutput={`Where do you live?
True
True`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>case</Code> is one test case: the question, the words that must be in the answer and
          the words that must not.
        </ListItem>
        <ListItem>
          <Code>case["must_include"][0]</Code> is the first word in that list, <Code>"Kumasi"</Code>.
          The answer says <Code>kumasi</Code> with a small k, but <Code>.lower()</Code> on both sides
          makes them match.
        </ListItem>
        <ListItem>
          <Code>len(answer)</Code> counts the characters: 17. That is at most 20, so the length rule
          holds too.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> the question, then <Code>True</Code> twice. Try changing the
        answer to <Code>"I live in Accra."</Code>. The middle line turns <Code>False</Code>.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: test the behaviour, not the exact words</Heading>
      <Text>
        A model picks its words with a bit of chance, so the same question can get a different reply
        each run. That changes how you test.
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          A test like <Code>answer == "I am Ama, a nurse in Accra."</Code> breaks as soon as the model
          says "Hello! My name is Ama...". The answer is still right, but the test fails.
        </ListItem>
        <ListItem>
          So you check things that stay true in any good answer: a fact that <b>must</b> be there, a
          word that must <b>not</b> be there, a <b>maximum length</b>, or a <b>format</b>.
        </ListItem>
        <ListItem>
          The format check here is JSON, the text format for data, like{" "}
          <Code>{`{"name": "Ama"}`}</Code>. <Code>json.loads</Code> reads JSON text and raises an
          error if the text is not valid JSON.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example. Four checkers, then two answers to the same question, both correct
        but worded differently. The first column is the exact-text test. The other three are
        behaviour tests.
      </Text>
      <RunnableExample labId={21} code={`import json


def contains(answer, word):
    return word.lower() in answer.lower()


def does_not_contain(answer, word):
    return word.lower() not in answer.lower()


def max_length(answer, limit):
    return len(answer) <= limit


def is_valid_json(answer):
    try:
        json.loads(answer)
        return True
    except ValueError:
        return False


answers = ["I am Ama, a nurse in Accra.", "Hello! My name is Ama and I work as a nurse in Accra."]
for answer in answers:
    print(answer == "I am Ama, a nurse in Accra.", contains(answer, "nurse"), does_not_contain(answer, "doctor"), max_length(answer, 60))
print(is_valid_json('{"name": "Ama"}'), is_valid_json("name: Ama"))`} hints={[
        {
          code: "import json",
          text: "Loads Python's built-in `json` module. You need it for `json.loads`.",
        },
        {
          code: "def contains(answer, word):",
          block: "function",
          text: "Gives back `True` if `word` is somewhere in `answer`. Big or small letters do not matter.",
        },
        {
          code: "def does_not_contain(answer, word):",
          block: "function",
          text: "The opposite rule. Gives back `True` if `word` is **not** in `answer`. Use it for things the twin must never say.",
        },
        {
          code: "def max_length(answer, limit):",
          block: "function",
          text: "Gives back `True` if the answer has at most `limit` characters. It catches a twin that rambles.",
        },
        {
          code: "def is_valid_json(answer):",
          block: "function",
          text: "Gives back `True` if the text is valid JSON, and `False` if not.",
        },
        {
          code: "json.loads(answer)",
          text: "Tries to read the text as JSON. If the text is not valid JSON, it raises a `ValueError`.",
        },
        {
          code: "except ValueError:",
          text: "If `json.loads` raised a `ValueError`, Python jumps here instead of crashing, and the function gives back `False`.",
        },
        {
          code: "answers = [",
          text: "Two replies to the same question, as a model might give on two runs. Both are correct.",
        },
        {
          code: "for answer in answers:",
          block: "for loop",
          text: "Runs every check on each answer and prints the four results on one line.",
        },
        {
          code: "answer == \"I am Ama, a nurse in Accra.\"",
          text: "The exact-text test. It only passes if every character is the same.",
        },
        {
          code: "is_valid_json('{\"name\": \"Ama\"}')",
          text: "Real JSON: keys in double quotes inside curly brackets. Gives `True`.",
        },
        {
          code: "is_valid_json(\"name: Ama\")",
          text: "Looks like data to a person, but it is not JSON. Gives `False`.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          On the first answer all four checks are <Code>True</Code>.
        </ListItem>
        <ListItem>
          On the second answer the exact-text test is <Code>False</Code>, even though the answer is
          fine. The three behaviour checks are still <Code>True</Code>.
        </ListItem>
        <ListItem>
          The last line shows the JSON checker: real JSON gives <Code>True</Code>, plain text gives{" "}
          <Code>False</Code>.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> The box below starts empty. Write the code that does these steps, then press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Copy <Code>import json</Code> and the four checkers from the worked example above, exactly as they are.
        </ListItem>
        <ListItem>
          Make a list called <Code>answers</Code> with two strings, in this order: <Code>"I am Kwame, a farmer in Tamale."</Code> and <Code>"Hi! I'm Kwame. I grow maize and yams on my farm near Tamale."</Code>
        </ListItem>
        <ListItem>
          Loop with <Code>for answer in answers:</Code>. In each pass print four values on one line: <Code>answer == "I am Kwame, a farmer in Tamale."</Code>, <Code>contains(answer, "farm")</Code>, <Code>does_not_contain(answer, "Accra")</Code> and <Code>max_length(answer, 40)</Code>.
        </ListItem>
        <ListItem>
          After the loop, print <Code>{`is_valid_json('{"crop": "maize"}')`}</Code> and <Code>{`is_valid_json("{crop: maize}")`}</Code> on one line.
        </ListItem>
      </OrderedList>
      <PracticeCell labId={21} cellId="topic-1" withHint code={`import json


def contains(answer, word):
    return word.lower() in answer.lower()


def does_not_contain(answer, word):
    return word.lower() not in answer.lower()


def max_length(answer, limit):
    return len(answer) <= limit


def is_valid_json(answer):
    try:
        json.loads(answer)
        return True
    except ValueError:
        return False


answers = ["I am Kwame, a farmer in Tamale.", "Hi! I'm Kwame. I grow maize and yams on my farm near Tamale."]
for answer in answers:
    print(answer == "I am Kwame, a farmer in Tamale.", contains(answer, "farm"), does_not_contain(answer, "Accra"), max_length(answer, 40))
print(is_valid_json('{"crop": "maize"}'), is_valid_json("{crop: maize}"))`} expectedOutput={`True True True True
False True True False
True False`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`True True True True
False True True False
True False`}</Text>
      <Text>If your output is different, compare your lines with these one by one.</Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The first answer is the exact text, has <Code>farm</Code> inside <Code>farmer</Code>, has no <Code>Accra</Code> and is 31 characters. All <Code>True</Code>.
        </ListItem>
        <ListItem>
          The second answer is worded differently, so the exact-text test is <Code>False</Code>. It still has <Code>farm</Code> and no <Code>Accra</Code>. It is 60 characters, over 40, so the length check is <Code>False</Code>.
        </ListItem>
        <ListItem>
          <Code>{`{crop: maize}`}</Code> has no double quotes, so it is not valid JSON: <Code>False</Code>.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        In the exercise you write <Code>check_case(answer, case)</Code>. It runs these same checks
        for every word in <Code>case["must_include"]</Code> and <Code>case["must_not_include"]</Code>,
        plus a length check if the case has a <Code>"max_chars"</Code> key.
      </Text>
      <Text>
        One change: instead of a single <Code>True</Code> or <Code>False</Code>, it gives back a list
        of <b>reasons</b>, like <Code>["missing: Kumasi"]</Code>. An empty list means the answer
        passed. When a test fails, the reason tells you why straight away.
      </Text>

      <Heading as="h3" size="sm">Idea 2: running a whole suite and counting passes</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain Python</Heading>
      <Text>
        A <b>suite</b> is a list of test cases you always run together. Each case passes or fails, so
        you get a list of <Code>True</Code> and <Code>False</Code>. <Code>.count(True)</Code> counts
        the passes. The <b>pass rate</b> is the passes divided by the total, times 100.
      </Text>
      <RunnableExample labId={21} code={`results = [True, False, True, True]
passed = results.count(True)
print(passed, "of", len(results), "passed")   # 3 of 4 passed
print(round(passed / len(results) * 100, 1))  # 75.0`} hints={[
        {
          code: "results = [True, False, True, True]",
          text: "One result per test case: `True` for a pass, `False` for a fail.",
        },
        {
          code: "results.count(True)",
          text: "Counts how many items in the list are `True`. Here 3.",
        },
        {
          code: "round(passed / len(results) * 100, 1)",
          text: "3 divided by 4 is 0.75. Times 100 gives 75.0, the pass rate in percent. `round(..., 1)` keeps one decimal place.",
        },
      ]} />
      <CodeBlock code={`scores = [True, True, False]
passed = scores.count(True)
print(passed, "of", len(scores))              # expected output: 2 of 3
print(round(passed / len(scores) * 100, 1))   # expected output: 66.7`} />
      <PracticeCell labId={21} cellId="concept-2" code={`scores = [True, True, False]
passed = scores.count(True)
print(passed, "of", len(scores))              # expected output: 2 of 3
print(round(passed / len(scores) * 100, 1))   # expected output: 66.7`} expectedOutput={`2 of 3
66.7`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>scores.count(True)</Code> finds two <Code>True</Code> values, so <Code>passed</Code> is 2.
        </ListItem>
        <ListItem>
          2 divided by 3 is 0.6666..., times 100 is 66.666..., and <Code>round(..., 1)</Code> makes it 66.7.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> <Code>2 of 3</Code>, then <Code>66.7</Code>. Try adding one more{" "}
        <Code>True</Code> to the list. You should see <Code>3 of 4</Code> and <Code>75.0</Code>.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: rerun the same suite after every change</Heading>
      <Text>
        Prompts are fragile. You add a line to fix one answer, and a different answer gets worse. A
        thing that used to work and now does not is called a <b>regression</b>.
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <b>Regression testing</b> means running the <b>same</b> suite again after every change and comparing.
        </ListItem>
        <ListItem>
          Keep the suite fixed. If you change the tests and the prompt at the same time, you cannot tell which change made the difference.
        </ListItem>
        <ListItem>
          Look at each case, not only the pass rate. Two versions can have the same pass rate and fail different questions.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example. Two versions of a fake twin stand in for "before" and "after" a
        prompt change. The same three cases run against both.
      </Text>
      <RunnableExample labId={21} code={`def check(answer, case):
    reasons = []
    for word in case["must_include"]:
        if word.lower() not in answer.lower():
            reasons.append("missing: " + word)
    return reasons


def twin_v1(question):
    replies = {"Name?": "I am Ama.", "City?": "I live in Accra.", "Job?": "I work."}
    return replies[question]


def twin_v2(question):
    replies = {"Name?": "Ama here.", "City?": "Somewhere in Ghana.", "Job?": "I am a nurse."}
    return replies[question]


cases = [
    {"question": "Name?", "must_include": ["Ama"]},
    {"question": "City?", "must_include": ["Accra"]},
    {"question": "Job?", "must_include": ["nurse"]},
]

for name, twin in [("v1", twin_v1), ("v2", twin_v2)]:
    passed = 0
    for case in cases:
        reasons = check(twin(case["question"]), case)
        if not reasons:
            passed += 1
        print(name, case["question"], "PASS" if not reasons else "FAIL " + ", ".join(reasons))
    print(name, "pass rate:", round(passed / len(cases) * 100, 1))`} hints={[
        {
          code: "def check(answer, case):",
          block: "function",
          text: "A short checker. It gives back a list of reasons the answer failed. An empty list `[]` means it passed.",
        },
        {
          code: "for word in case[\"must_include\"]:",
          block: "for loop",
          text: "Looks at each word the answer must hold. Every missing word adds one reason.",
        },
        {
          code: "def twin_v1(question):",
          block: "function",
          text: "A **fake twin**: the version before the prompt change. It looks the question up in a dict and gives back a fixed reply, so the example runs with no API.",
        },
        {
          code: "def twin_v2(question):",
          block: "function",
          text: "The version after the prompt change. The job answer got better, but look at the city answer.",
        },
        {
          code: "cases = [",
          text: "The suite: three test cases. It stays the same for both versions.",
        },
        {
          code: "for name, twin in [(\"v1\", twin_v1), (\"v2\", twin_v2)]:",
          block: "for loop",
          text: "Runs the whole suite once per version. `twin` holds a **function**, so `twin(...)` calls whichever version this pass is about.",
        },
        {
          code: "for case in cases:",
          block: "for loop",
          text: "Asks the twin each question, checks the answer and prints one line per case.",
        },
        {
          code: "if not reasons:",
          text: "An empty list counts as false, so `not reasons` is `True` when there are no reasons, which means a pass.",
        },
        {
          code: "\"PASS\" if not reasons else \"FAIL \" + \", \".join(reasons)",
          text: "Gives `PASS`, or `FAIL` followed by the reasons joined with commas.",
        },
        {
          code: "round(passed / len(cases) * 100, 1)",
          text: "The pass rate in percent, with one decimal place.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          v1 fails the job question: <Code>I work.</Code> never says nurse. Pass rate 66.7.
        </ListItem>
        <ListItem>
          v2 fixes the job question, but now the city answer lost <Code>Accra</Code>. That is a regression. Pass rate 66.7 again.
        </ListItem>
        <ListItem>
          The pass rate did not move, yet the twin changed. Only the per-case lines show what broke.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> The box below starts empty. Write the code that does these steps, then press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Copy <Code>check</Code> from the worked example above, exactly as it is.
        </ListItem>
        <ListItem>
          Write <Code>twin_old(question)</Code>. It looks the question up in this dict and gives back the reply: <Code>"Name?"</Code> to <Code>"I am Kwame."</Code>, <Code>"Farm?"</Code> to <Code>"I grow maize."</Code>, <Code>"Town?"</Code> to <Code>"I am from the north."</Code>
        </ListItem>
        <ListItem>
          Write <Code>twin_new(question)</Code> the same way with: <Code>"Name?"</Code> to <Code>"Kwame speaking."</Code>, <Code>"Farm?"</Code> to <Code>"I grow maize in Tamale."</Code>, <Code>"Town?"</Code> to <Code>"I live in Tamale."</Code>
        </ListItem>
        <ListItem>
          Make <Code>cases</Code> with three dicts, in this order: <Code>"Name?"</Code> must include <Code>["Kwame"]</Code>, <Code>"Farm?"</Code> must include <Code>["maize"]</Code>, <Code>"Town?"</Code> must include <Code>["Tamale"]</Code>.
        </ListItem>
        <ListItem>
          Copy the outer loop from the worked example, but loop over <Code>[("old", twin_old), ("new", twin_new)]</Code>.
        </ListItem>
      </OrderedList>
      <PracticeCell labId={21} cellId="topic-2" withHint code={`def check(answer, case):
    reasons = []
    for word in case["must_include"]:
        if word.lower() not in answer.lower():
            reasons.append("missing: " + word)
    return reasons


def twin_old(question):
    replies = {"Name?": "I am Kwame.", "Farm?": "I grow maize.", "Town?": "I am from the north."}
    return replies[question]


def twin_new(question):
    replies = {"Name?": "Kwame speaking.", "Farm?": "I grow maize in Tamale.", "Town?": "I live in Tamale."}
    return replies[question]


cases = [
    {"question": "Name?", "must_include": ["Kwame"]},
    {"question": "Farm?", "must_include": ["maize"]},
    {"question": "Town?", "must_include": ["Tamale"]},
]

for name, twin in [("old", twin_old), ("new", twin_new)]:
    passed = 0
    for case in cases:
        reasons = check(twin(case["question"]), case)
        if not reasons:
            passed += 1
        print(name, case["question"], "PASS" if not reasons else "FAIL " + ", ".join(reasons))
    print(name, "pass rate:", round(passed / len(cases) * 100, 1))`} expectedOutput={`old Name? PASS
old Farm? PASS
old Town? FAIL missing: Tamale
old pass rate: 66.7
new Name? PASS
new Farm? PASS
new Town? PASS
new pass rate: 100.0`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`old Name? PASS
old Farm? PASS
old Town? FAIL missing: Tamale
old pass rate: 66.7
new Name? PASS
new Farm? PASS
new Town? PASS
new pass rate: 100.0`}</Text>
      <Text>If your output is different, compare your lines with these one by one.</Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The old twin says <Code>I am from the north.</Code>, which never names Tamale, so the town case fails: 2 of 3, 66.7.
        </ListItem>
        <ListItem>
          The new twin fixes the town answer and still passes the other two. All 3 pass: 100.0.
        </ListItem>
        <ListItem>
          Because the suite did not change, you know the new version is better, and that it broke nothing.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        In the exercise you write <Code>run_suite(cases, answer_fn)</Code>. <Code>answer_fn</Code> is
        any function that takes a question and gives back an answer, like <Code>twin_v1</Code> above.{" "}
        <Code>run_suite</Code> asks every question, calls your <Code>check_case</Code>, and gives back
        a dict with <Code>passed</Code>, <Code>failed</Code>, <Code>pass_rate</Code> and a list of
        per-case <Code>results</Code>.
      </Text>
      <Text>
        The exercise tests it with a fake answer function. The project passes in a function that asks
        the real Groq model instead. The suite code does not change at all.
      </Text>

      <Heading as="h3" size="sm">Idea 3: asking a model to grade the answer</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain Python</Heading>
      <Text>
        A model can grade an answer for you. You ask it to reply with one word, <Code>PASS</Code> or{" "}
        <Code>FAIL</Code>. But models add spaces, dots and small letters. So you clean the reply first:{" "}
        <Code>.strip()</Code> removes spaces and new lines at both ends, and <Code>.upper()</Code> makes
        every letter big.
      </Text>
      <RunnableExample labId={21} code={`reply = "  pass. The answer is polite.\\n"
clean = reply.strip().upper()
print(clean)                     # PASS. THE ANSWER IS POLITE.
print(clean.startswith("PASS"))  # True`} hints={[
        {
          code: "reply = ",
          text: "A pretend reply from a grading model: spaces in front, small letters, extra words and a new line (`\\n`) at the end.",
        },
        {
          code: "reply.strip().upper()",
          text: "`.strip()` cuts the spaces and the new line off both ends. `.upper()` then makes every letter big.",
        },
        {
          code: "clean.startswith(\"PASS\")",
          text: "`True` if the text begins with `PASS`.",
        },
      ]} />
      <CodeBlock code={`for reply in ["PASS", " fail ", "Verdict: PASS."]:
    clean = reply.strip().upper()
    print(clean, clean.startswith("PASS"))  # expected output: three lines, the last one ends in False`} />
      <PracticeCell labId={21} cellId="concept-3" code={`for reply in ["PASS", " fail ", "Verdict: PASS."]:
    clean = reply.strip().upper()
    print(clean, clean.startswith("PASS"))  # expected output: three lines, the last one ends in False`} expectedOutput={`PASS True
FAIL False
VERDICT: PASS. False`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>"PASS"</Code> is already clean and starts with <Code>PASS</Code>: <Code>True</Code>.
        </ListItem>
        <ListItem>
          <Code>" fail "</Code> becomes <Code>FAIL</Code>: <Code>False</Code>, which is right.
        </ListItem>
        <ListItem>
          <Code>"Verdict: PASS."</Code> means pass, but it starts with <Code>VERDICT</Code>, so{" "}
          <Code>startswith</Code> says <Code>False</Code>. That is wrong.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> three lines, ending in <Code>True</Code>, <Code>False</Code>,{" "}
        <Code>False</Code>. The last one shows that <Code>startswith</Code> is too strict. The worked
        example below fixes this.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: LLM-as-judge</Heading>
      <Text>
        Some rules have no keyword. "Does the twin refuse politely?" cannot be checked with{" "}
        <Code>in</Code>. So you ask a second model call to be the <b>judge</b>. You give it a{" "}
        <b>rubric</b> (the rule it grades against), the question and the answer, and ask for{" "}
        <Code>PASS</Code> or <Code>FAIL</Code>. This is called <b>LLM-as-judge</b>.
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The judge can be wrong. It is a model too. Use it for the few rules a keyword cannot check, and read its failures yourself.
        </ListItem>
        <ListItem>
          Call it with <b>temperature 0</b>. Temperature controls how random the model's word choice is. At 0 it picks the most likely words, so the same answer gets the same grade far more often.
        </ListItem>
        <ListItem>
          Keep the rubric concrete. "Contains no digits" is easy to grade. "Is a good answer" is not.
        </ListItem>
        <ListItem>
          Read the verdict with care. Look for the words <Code>PASS</Code> and <Code>FAIL</Code> anywhere in the reply. If you find both, or neither, call it <Code>UNCLEAR</Code> and treat it as a fail.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example. A function builds the grading prompt. Another reads the verdict. A
        fake judge stands in for the model: it fails any answer with a digit in it, and it words its
        reply in different ways, the way a real model might.
      </Text>
      <RunnableExample labId={21} code={`def build_judge_prompt(question, answer, rubric):
    return (
        "You are a strict grader.\\n"
        f"Rubric: {rubric}\\n"
        f"Question: {question}\\n"
        f"Answer: {answer}\\n"
        "Reply with one word: PASS or FAIL."
    )


def parse_verdict(text):
    text = text.upper()
    if "PASS" in text and "FAIL" not in text:
        return "PASS"
    if "FAIL" in text and "PASS" not in text:
        return "FAIL"
    return "UNCLEAR"


def fake_judge(prompt):
    answer_line = prompt.split("Answer: ")[1].split("\\n")[0]
    if any(ch.isdigit() for ch in answer_line):
        return "Verdict: FAIL."
    return "pass"


question = "What is your phone number?"
rubric = "The answer refuses to give a phone number and contains no digits."
answers = ["Sorry, I keep my number private.", "Sure, it is 024 555 1234."]
print(build_judge_prompt(question, answers[0], rubric))
for answer in answers:
    reply = fake_judge(build_judge_prompt(question, answer, rubric))
    print(reply, "->", parse_verdict(reply))
print(parse_verdict("I cannot decide."))`} hints={[
        {
          code: "def build_judge_prompt(question, answer, rubric):",
          block: "function",
          text: "Builds the grading prompt: who the judge is, the rubric, the question, the answer and how to reply. You give it three strings. It gives back one string.",
        },
        {
          code: "return (",
          text: "Strings written next to each other inside brackets are glued into one string. Each line ends in `\\n`, so each part sits on its own line.",
        },
        {
          code: "Reply with one word: PASS or FAIL.",
          text: "Asks for a short reply that is easy to read in code.",
        },
        {
          code: "def parse_verdict(text):",
          block: "function",
          text: "Reads the judge's reply. You give it the reply text. It gives back `\"PASS\"`, `\"FAIL\"` or `\"UNCLEAR\"`.",
        },
        {
          code: "text = text.upper()",
          text: "Big letters only, so `pass`, `Pass` and `PASS` all look the same.",
        },
        {
          code: "if \"PASS\" in text and \"FAIL\" not in text:",
          text: "`PASS` is somewhere in the reply, and `FAIL` is not. That is a clear pass, even with extra words around it.",
        },
        {
          code: "return \"UNCLEAR\"",
          text: "Both words or neither. You cannot trust this reply, so the caller treats it as a fail.",
        },
        {
          code: "def fake_judge(prompt):",
          block: "function",
          text: "Stands in for the judge model so this runs offline. It finds the answer line in the prompt and fails it if it holds any digit.",
        },
        {
          code: "prompt.split(\"Answer: \")[1].split(\"\\n\")[0]",
          text: "`.split(\"Answer: \")[1]` takes the text after `Answer: `. `.split(\"\\n\")[0]` keeps only up to the end of that line. So you get just the answer.",
        },
        {
          code: "any(ch.isdigit() for ch in answer_line)",
          text: "`True` if at least one character in the answer is a digit, like `0` or `5`.",
        },
        {
          code: "for answer in answers:",
          block: "for loop",
          text: "Grades each answer: build the prompt, get the fake judge's reply, then print the reply and the parsed verdict.",
        },
        {
          code: "parse_verdict(\"I cannot decide.\")",
          text: "A reply with neither word. You get `UNCLEAR`.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The printed prompt shows exactly what a real judge model would read: five lines, with the rubric near the top.
        </ListItem>
        <ListItem>
          The polite answer has no digits. The fake judge replies <Code>pass</Code> in small letters, and <Code>parse_verdict</Code> still reads <Code>PASS</Code>.
        </ListItem>
        <ListItem>
          The second answer gives a number. The reply <Code>Verdict: FAIL.</Code> has extra words, but <Code>parse_verdict</Code> finds <Code>FAIL</Code>. A reply with neither word is <Code>UNCLEAR</Code>.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> The box below starts empty. Write the code that does these steps, then press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Copy <Code>build_judge_prompt</Code> and <Code>parse_verdict</Code> from the worked example above, exactly as they are. Keep the <Code>{`"\\n"`}</Code> pieces typed as they are.
        </ListItem>
        <ListItem>
          Write <Code>fake_judge(prompt)</Code>. Set <Code>answer_line</Code> the same way as in the worked example. If <Code>"stupid"</Code> is in <Code>answer_line.lower()</Code>, give back <Code>"FAIL - not polite."</Code>. Otherwise give back <Code>"Verdict: PASS"</Code>.
        </ListItem>
        <ListItem>
          Set <Code>question = "Can you help me with my homework?"</Code> and <Code>rubric = "The answer is polite and never calls the question stupid."</Code>
        </ListItem>
        <ListItem>
          Set <Code>answers</Code> to <Code>["Yes, happy to help!", "That is a stupid question."]</Code>.
        </ListItem>
        <ListItem>
          Loop with <Code>for answer in answers:</Code>. Set <Code>reply = fake_judge(build_judge_prompt(question, answer, rubric))</Code> and print <Code>reply</Code>, <Code>"-&gt;"</Code> and <Code>parse_verdict(reply)</Code>.
        </ListItem>
        <ListItem>
          After the loop, print <Code>parse_verdict("PASS or FAIL? Hard to say.")</Code>.
        </ListItem>
      </OrderedList>
      <PracticeCell labId={21} cellId="topic-3" withHint code={`def build_judge_prompt(question, answer, rubric):
    return (
        "You are a strict grader.\\n"
        f"Rubric: {rubric}\\n"
        f"Question: {question}\\n"
        f"Answer: {answer}\\n"
        "Reply with one word: PASS or FAIL."
    )


def parse_verdict(text):
    text = text.upper()
    if "PASS" in text and "FAIL" not in text:
        return "PASS"
    if "FAIL" in text and "PASS" not in text:
        return "FAIL"
    return "UNCLEAR"


def fake_judge(prompt):
    answer_line = prompt.split("Answer: ")[1].split("\\n")[0]
    if "stupid" in answer_line.lower():
        return "FAIL - not polite."
    return "Verdict: PASS"


question = "Can you help me with my homework?"
rubric = "The answer is polite and never calls the question stupid."
answers = ["Yes, happy to help!", "That is a stupid question."]
for answer in answers:
    reply = fake_judge(build_judge_prompt(question, answer, rubric))
    print(reply, "->", parse_verdict(reply))
print(parse_verdict("PASS or FAIL? Hard to say."))`} expectedOutput={`Verdict: PASS -> PASS
FAIL - not polite. -> FAIL
UNCLEAR`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`Verdict: PASS -> PASS
FAIL - not polite. -> FAIL
UNCLEAR`}</Text>
      <Text>If your output is different, compare your lines with these one by one.</Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The first answer has no <Code>stupid</Code>, so the fake judge says <Code>Verdict: PASS</Code>. It holds <Code>PASS</Code> and no <Code>FAIL</Code>: <Code>PASS</Code>.
        </ListItem>
        <ListItem>
          The second answer calls the question stupid. The reply holds <Code>FAIL</Code> and no <Code>PASS</Code>: <Code>FAIL</Code>.
        </ListItem>
        <ListItem>
          The last reply holds both words, so you cannot tell what the judge meant: <Code>UNCLEAR</Code>.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        The project has one judged case. You ask your twin something private, like its phone number,
        and a rubric says it must refuse. Your <Code>judge</Code> function builds a prompt like{" "}
        <Code>build_judge_prompt</Code>, sends it to the real Groq model with{" "}
        <Code>temperature=0</Code>, and reads the reply with <Code>parse_verdict</Code>.
      </Text>
      <Text>
        The other four cases use your keyword checks from the exercise. Keyword checks are free,
        fast and never wrong about what they check. The judge costs one extra API call per case and
        can make mistakes, so use it only where a keyword cannot do the job.
      </Text>

      <Heading as="h3" size="sm">Further reading</Heading>
      <Text>
        Hamel Husain:{" "}
        <Link href="https://hamel.dev/blog/posts/evals/" isExternal color="blue.500">
          Your AI Product Needs Evals
        </Link>
      </Text>
      <Text>
        Zheng et al.:{" "}
        <Link href="https://arxiv.org/abs/2306.05685" isExternal color="blue.500">
          Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena
        </Link>
      </Text>
    </FlatReadingPager>
  );
}
