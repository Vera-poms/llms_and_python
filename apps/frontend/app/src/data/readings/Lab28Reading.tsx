import { Heading, Link, OrderedList, UnorderedList } from "@chakra-ui/react";
import { FlatReadingPager } from "../../components/readingLayout";
import { Code, ListItem, RunSubmitKeys, Text } from "../../components/prose";

import { CodeBlock } from "../../components/CodeBlock";
import { PracticeCell } from "../../components/PracticeCell";
import { CodeHint } from "../../components/codeHints";
import { RunnableExample } from "../../components/RunnableExample";

const HELLO_JSON_HINTS: CodeHint[] = [
  {
    code: "%%writefile hello.json",
    text:
      "The first line names the file. Running the cell **writes** everything below it into `hello.json`. " +
      "Nothing runs as Python. You only see `Writing hello.json`.",
  },
  { code: "{", text: "Curly brackets hold an **object**: names with a value each. Python reads it as a dict." },
  {
    code: "\"name\": \"Ama\",",
    text: "A name, a colon, then a value. Both the name and the text value use **double quotes**. A comma goes after each pair except the last.",
  },
  { code: "\"minutes\": 3,", text: "A number has no quotes." },
  {
    code: "\"live\": true,",
    text: "JSON writes yes/no as `true` or `false`, small letters, no quotes. Python turns them into `True` and `False`.",
  },
  {
    code: "\"tools\": [\"laptop\", \"projector\"]",
    text: "Square brackets hold a **list**. This is the last pair, so there is **no comma** after it.",
  },
];

const READ_HELLO_HINTS: CodeHint[] = [
  { code: "import json", text: "Python's built-in tool for reading and writing JSON." },
  {
    code: "with open(\"hello.json\", encoding=\"utf-8\") as f:",
    text: "Opens the file the cell above wrote. `with` closes it again when the indented block ends.",
  },
  {
    code: "data = json.load(f)",
    text: "Reads the whole file and turns it into Python: the `{ }` object becomes a dict, `true` becomes `True`.",
  },
  { code: "data[\"name\"]", text: "Looks up a value by its name, like in any dict. This gives `\"Ama\"`." },
  { code: "data[\"tools\"]", text: "The JSON list became a Python list: `['laptop', 'projector']`." },
];

export function Lab28Reading() {
  return (
    <FlatReadingPager>
      <Heading as="h2" size="md">Demo day: plan, back up and rehearse a live AI demo</Heading>
      <Text>
        A <b>demo</b> is when you show your app working, live, in front of people. Your twin will
        meet an audience soon. A live AI demo can go wrong in many ways: the wifi drops, the API key
        is missing, or the model gives a strange answer that it never gave before. Good presenters
        do not hope for luck. They write a plan, keep a backup for every risky moment, and practise.
      </Text>
      <Text>
        In this lab your plan is a <b>run sheet</b>: a list of the steps of your demo, written as a
        JSON file. A little Python then checks the plan for you. Three ideas do the work:
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <b>The run sheet in JSON</b> - every step with what you say, what you do and how long it takes
        </ListItem>
        <ListItem>
          <b>Plan for failure</b> - every live AI step gets a backup, and your prompts are tested ahead of time
        </ListItem>
        <ListItem>
          <b>Pre-flight and rehearsal</b> - a checklist before you start, and a timer that compares your practice run with the plan
        </ListItem>
      </UnorderedList>

      <Heading as="h3" size="sm">Idea 1: the run sheet in JSON</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain JSON</Heading>
      <Text>
        <b>JSON</b> is a plain-text way to write data that almost every program can read. It looks a
        lot like a Python dict and list, with a few strict rules:
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Text always uses <b>double quotes</b>: <Code>"Ama"</Code>, never <Code>'Ama'</Code>.
        </ListItem>
        <ListItem>
          Yes and no are <Code>true</Code> and <Code>false</Code>, in small letters and without quotes.
        </ListItem>
        <ListItem>
          A comma goes <b>between</b> items, never after the last one. That last comma is called a
          trailing comma, and JSON does not allow it.
        </ListItem>
        <ListItem>
          No comments. JSON has no <Code>#</Code> lines.
        </ListItem>
      </UnorderedList>
      <Text>
        The first cell below starts with <Code>%%writefile hello.json</Code>. That line tells the
        notebook to save the rest of the cell into a file called <Code>hello.json</Code>, instead of
        running it as Python. The second cell reads the file back with Python.
      </Text>
      <RunnableExample labId={28} code={`%%writefile hello.json
{
  "name": "Ama",
  "minutes": 3,
  "live": true,
  "tools": ["laptop", "projector"]
}`} hints={HELLO_JSON_HINTS} />
      <RunnableExample labId={28} code={`import json

with open("hello.json", encoding="utf-8") as f:
    data = json.load(f)
print(data["name"], data["minutes"], data["live"])
print(data["tools"])`} hints={READ_HELLO_HINTS} />
      <Text>
        The first cell prints <Code>Writing hello.json</Code>. The second prints{" "}
        <Code>Ama 3 True</Code> and then <Code>['laptop', 'projector']</Code>. See how JSON's{" "}
        <Code>true</Code> came back as Python's <Code>True</Code>.
      </Text>

      <CodeBlock code={`import json

good = '{"name": "Kofi", "seconds": 20, "live": false}'
row = json.loads(good)
print(row["name"], row["seconds"], row["live"])  # expected output: Kofi 20 False

bad = '{"name": "Kofi", "seconds": 20,}'
try:
    json.loads(bad)
except json.JSONDecodeError as error:
    print("Not valid JSON:", error.msg)  # expected output: Not valid JSON: Illegal trailing comma before end of object`} />
      <PracticeCell labId={28} cellId="concept-1" code={`import json

good = '{"name": "Kofi", "seconds": 20, "live": false}'
row = json.loads(good)
print(row["name"], row["seconds"], row["live"])  # expected output: Kofi 20 False

bad = '{"name": "Kofi", "seconds": 20,}'
try:
    json.loads(bad)
except json.JSONDecodeError as error:
    print("Not valid JSON:", error.msg)  # expected output: Not valid JSON: Illegal trailing comma before end of object`} expectedOutput={`Kofi 20 False
Not valid JSON: Illegal trailing comma before end of object`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>json.loads</Code> (with an <b>s</b> for string) reads JSON from a string instead of a file.
          The good string turns into a dict, and <Code>false</Code> becomes <Code>False</Code>.
        </ListItem>
        <ListItem>
          The bad string has a comma after the last item. <Code>json.loads</Code> refuses it and raises
          an error called <Code>JSONDecodeError</Code>.
        </ListItem>
        <ListItem>
          <Code>try</Code> / <Code>except</Code> catches that error, so the cell does not stop. You
          print the error's short message, <Code>error.msg</Code>, instead.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> <Code>Kofi 20 False</Code>, then the trailing comma message. Try
        changing <Code>false</Code> to <Code>False</Code> inside <Code>good</Code>. Now the first
        part fails too, because JSON only knows <Code>false</Code> in small letters.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: a run sheet is your script for the demo</Heading>
      <Text>
        Stage shows, radio hosts and conference speakers all use a <b>run sheet</b>: a list of steps
        in order, with a time for each one. For an AI demo each step answers the same few questions:
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>"step"</Code> - a short name, like <Code>"Ask the twin"</Code>.
        </ListItem>
        <ListItem>
          <Code>"say"</Code> - what you say out loud, and <Code>"do"</Code> - what you click or type.
        </ListItem>
        <ListItem>
          <Code>"seconds"</Code> - how long the step should take. Demo slots are short, often 3 to 5
          minutes, so the seconds add up fast.
        </ListItem>
        <ListItem>
          <Code>"live"</Code> - <Code>true</Code> if the step needs the model, the internet or
          anything else that can fail. <Code>"backup"</Code> - what you show if it does. Idea 2 is all
          about this.
        </ListItem>
      </UnorderedList>
      <Text>
        Writing it as JSON, not as notes on paper, means Python can check it: add up the time, count
        the risky steps and spot what is missing. Here is a worked example. The first cell writes
        Ama's run sheet. The second reads it, prints one line per step and adds up the seconds
        against her 120-second slot.
      </Text>
      <RunnableExample labId={28} code={`%%writefile ama_run.json
[
  {
    "step": "Hi",
    "say": "Hi, I am Ama. This is my digital twin.",
    "do": "Show the title slide",
    "seconds": 20,
    "live": false,
    "backup": ""
  },
  {
    "step": "Ask about food",
    "say": "Let me ask my twin what I cook.",
    "do": "Type: What do you cook on Sundays?",
    "seconds": 45,
    "live": true,
    "backup": "screenshot of a good answer"
  },
  {
    "step": "Wrap up",
    "say": "Thank you. Questions?",
    "do": "Show the last slide",
    "seconds": 15,
    "live": false,
    "backup": ""
  }
]`} hints={[
        {
          code: "%%writefile ama_run.json",
          text: "Saves the cell into `ama_run.json`. The cell below reads it back.",
        },
        {
          code: "[",
          text: "The whole file is a **list** of steps, so it starts with `[` and ends with `]`.",
        },
        {
          code: "\"step\": \"Hi\",",
          text: "Each step is an object in `{ }` with the same six names. This one is the opening.",
        },
        {
          code: "\"live\": false,",
          text: "A safe step: just a slide, nothing that can break.",
        },
        {
          code: "\"live\": true,",
          text: "This step calls the model, so it can fail or give a strange answer.",
        },
        {
          code: "\"backup\": \"screenshot of a good answer\"",
          text: "What Ama shows if the live step fails. It is the last pair in the step, so no comma after it.",
        },
      ]} />
      <RunnableExample labId={28} code={`import json

with open("ama_run.json", encoding="utf-8") as f:
    steps = json.load(f)

total = 0
for number, step in enumerate(steps, start=1):
    kind = "LIVE" if step["live"] else "safe"
    print(f"{number}. {step['step']} | {step['seconds']} s | {kind}")
    total = total + step["seconds"]
print("Total:", total, "s of 120 s")
print("Fits:", total <= 120)`} hints={[
        {
          code: "steps = json.load(f)",
          text: "The JSON list becomes a Python list of dicts, one dict per step.",
        },
        {
          code: "for number, step in enumerate(steps, start=1):",
          block: "for loop",
          text:
            "`enumerate` gives you a counter next to each item. `start=1` makes it count 1, 2, 3 " +
            "instead of 0, 1, 2. So `number` is the step number and `step` is its dict.",
        },
        {
          code: "kind = \"LIVE\" if step[\"live\"] else \"safe\"",
          text: "A one-line if: `\"LIVE\"` when the step is live, `\"safe\"` when it is not.",
        },
        {
          code: "step['step']",
          text:
            "Inside an f-string that already uses double quotes, the key is written with single quotes. " +
            "That is fine in Python. Only JSON insists on double quotes.",
        },
        {
          code: "total = total + step[\"seconds\"]",
          text: "Adds this step's seconds to the running total.",
        },
        {
          code: "total <= 120",
          text: "`True` if the demo fits Ama's 120-second slot.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The JSON file is a list of three objects. Python reads it as a list of three dicts.
        </ListItem>
        <ListItem>
          The loop prints each step with its number, its seconds and <Code>LIVE</Code> or <Code>safe</Code>.
        </ListItem>
        <ListItem>
          The seconds add up to 20 + 45 + 15 = 80, well inside 120. The rest of the time is room for
          a slow answer or a question.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> The box below starts empty. Write the cell that does these steps, then press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Make the first line <Code>%%writefile kofi_run.json</Code>.
        </ListItem>
        <ListItem>
          Below it, write a JSON list in <Code>[ ]</Code> with three steps in <Code>{"{ }"}</Code>, each with the six names{" "}
          <Code>"step"</Code>, <Code>"say"</Code>, <Code>"do"</Code>, <Code>"seconds"</Code>, <Code>"live"</Code> and <Code>"backup"</Code>.
        </ListItem>
        <ListItem>
          Step 1: <Code>"step"</Code> is <Code>"Hello"</Code>, 15 seconds, not live, backup <Code>""</Code>. Say <Code>"Hi, I am Kofi."</Code> and do <Code>"Show the title slide"</Code>.
        </ListItem>
        <ListItem>
          Step 2: <Code>"Ask the twin"</Code>, 40 seconds, live, backup <Code>"screenshot of a good answer"</Code>. Say <Code>"Watch my twin answer."</Code> and do <Code>"Type: What do you teach?"</Code>.
        </ListItem>
        <ListItem>
          Step 3: <Code>"Thank you"</Code>, 10 seconds, not live, backup <Code>""</Code>. Say <Code>"Thank you for watching."</Code> and do <Code>"Show the last slide"</Code>.
        </ListItem>
        <ListItem>
          Mind the rules: double quotes, <Code>true</Code>/<Code>false</Code> in small letters, and no comma after the last item.
        </ListItem>
      </OrderedList>
      <Text>
        This check runs by itself right after your cell. It reads your file back and prints the run sheet:
      </Text>
      <CodeBlock code={`import json

with open("kofi_run.json", encoding="utf-8") as f:
    steps = json.load(f)
assert isinstance(steps, list), "kofi_run.json should be a list of steps inside [ ]"
assert len(steps) == 3, f"the run sheet should have 3 steps, it has {len(steps)}"
total = 0
for number, step in enumerate(steps, start=1):
    kind = "LIVE" if step["live"] else "safe"
    print(f"{number}. {step['step']} | {step['seconds']} s | {kind}")
    total = total + step["seconds"]
print("Total:", total, "s")
print("All checks passed.")`} />
      <PracticeCell labId={28} cellId="topic-1" withHint code={`%%writefile kofi_run.json
[
  {
    "step": "Hello",
    "say": "Hi, I am Kofi.",
    "do": "Show the title slide",
    "seconds": 15,
    "live": false,
    "backup": ""
  },
  {
    "step": "Ask the twin",
    "say": "Watch my twin answer.",
    "do": "Type: What do you teach?",
    "seconds": 40,
    "live": true,
    "backup": "screenshot of a good answer"
  },
  {
    "step": "Thank you",
    "say": "Thank you for watching.",
    "do": "Show the last slide",
    "seconds": 10,
    "live": false,
    "backup": ""
  }
]`} check={`import json

with open("kofi_run.json", encoding="utf-8") as f:
    steps = json.load(f)
assert isinstance(steps, list), "kofi_run.json should be a list of steps inside [ ]"
assert len(steps) == 3, f"the run sheet should have 3 steps, it has {len(steps)}"
total = 0
for number, step in enumerate(steps, start=1):
    kind = "LIVE" if step["live"] else "safe"
    print(f"{number}. {step['step']} | {step['seconds']} s | {kind}")
    total = total + step["seconds"]
print("Total:", total, "s")
print("All checks passed.")`} expectedOutput={`1. Hello | 15 s | safe
2. Ask the twin | 40 s | LIVE
3. Thank you | 10 s | safe
Total: 65 s
All checks passed.`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`1. Hello | 15 s | safe
2. Ask the twin | 40 s | LIVE
3. Thank you | 10 s | safe
Total: 65 s
All checks passed.`}</Text>
      <Text>
        If your output is different, compare your lines with these one by one. If you see a{" "}
        <Code>JSONDecodeError</Code>, its message names the line: look there for a missing comma, a
        comma after the last item, single quotes or <Code>True</Code> with a capital T.
      </Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Your file holds a list of three steps, so the check prints three lines, numbered from 1.
        </ListItem>
        <ListItem>
          Only step 2 has <Code>"live": true</Code>, so only it shows <Code>LIVE</Code>.
        </ListItem>
        <ListItem>
          15 + 40 + 10 = 65 seconds in total.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        The exercise is the same idea with five steps. You fill in <Code>demo_plan.json</Code>, and
        the check cell reads it back, prints the run sheet and makes sure the whole demo fits in{" "}
        <b>180 seconds</b> (3 minutes). In the project the run sheet sits inside a bigger JSON object,
        next to a pre-flight checklist and a title.
      </Text>

      <Heading as="h3" size="sm">Idea 2: plan for failure</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain Python</Heading>
      <Text>
        Once the run sheet is a list of dicts, Python can find the risky steps in one line. A{" "}
        <b>list comprehension with an if</b> keeps only the items that pass a test:{" "}
        <Code>[s["step"] for s in steps if s["live"]]</Code> means "the name of every step that is live".
        In Python itself, yes and no are written <Code>True</Code> and <Code>False</Code> with a capital letter.
      </Text>
      <RunnableExample labId={28} code={`steps = [
    {"step": "Hello", "live": False, "backup": ""},
    {"step": "Ask the twin", "live": True, "backup": "screenshot"},
    {"step": "Ask a hard one", "live": True, "backup": ""},
]
live = [s["step"] for s in steps if s["live"]]
missing = [s["step"] for s in steps if s["live"] and not s["backup"]]
print("live steps:", live)
print("live steps with no backup:", missing)`} hints={[
        {
          code: "steps = [",
          text: "A short run sheet written straight in Python, as a list of dicts. Note `True`/`False` with capitals here.",
        },
        {
          code: "[s[\"step\"] for s in steps if s[\"live\"]]",
          text: "Goes through every step `s` and keeps its name **only if** `s[\"live\"]` is `True`.",
        },
        {
          code: "not s[\"backup\"]",
          text: "An empty string `\"\"` counts as false, so `not \"\"` is `True`. This means \"the backup is empty\".",
        },
        {
          code: "s[\"live\"] and not s[\"backup\"]",
          text: "Both must hold: the step is live **and** it has no backup. Those are the dangerous ones.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>live</Code> holds the two live steps: <Code>['Ask the twin', 'Ask a hard one']</Code>.
        </ListItem>
        <ListItem>
          <Code>missing</Code> keeps only the live steps whose backup is empty:{" "}
          <Code>['Ask a hard one']</Code>. That is the step to fix before demo day.
        </ListItem>
      </UnorderedList>

      <CodeBlock code={`steps = [
    {"step": "Welcome", "live": False, "backup": ""},
    {"step": "Ask about food", "live": True, "backup": ""},
    {"step": "Ask about running", "live": True, "backup": "recorded answer"},
    {"step": "Wrap up", "live": False, "backup": ""},
]
missing = [s["step"] for s in steps if s["live"] and not s["backup"]]
print(len(missing), "live step(s) need a backup:", missing)  # expected output: 1 live step(s) need a backup: ['Ask about food']`} />
      <PracticeCell labId={28} cellId="concept-2" code={`steps = [
    {"step": "Welcome", "live": False, "backup": ""},
    {"step": "Ask about food", "live": True, "backup": ""},
    {"step": "Ask about running", "live": True, "backup": "recorded answer"},
    {"step": "Wrap up", "live": False, "backup": ""},
]
missing = [s["step"] for s in steps if s["live"] and not s["backup"]]
print(len(missing), "live step(s) need a backup:", missing)  # expected output: 1 live step(s) need a backup: ['Ask about food']`} expectedOutput={`1 live step(s) need a backup: ['Ask about food']`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Two steps are live: <Code>Ask about food</Code> and <Code>Ask about running</Code>.
        </ListItem>
        <ListItem>
          <Code>Ask about running</Code> has a recorded answer as its backup, so it is covered.
        </ListItem>
        <ListItem>
          <Code>Ask about food</Code> has an empty backup, so it is the only name left in <Code>missing</Code>.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> <Code>1 live step(s) need a backup: ['Ask about food']</Code>. Try
        giving <Code>Ask about food</Code> the backup <Code>"screenshot"</Code>. You should see{" "}
        <Code>0</Code> and an empty list <Code>[]</Code>.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: model answers change, so test your prompts and keep backups</Heading>
      <Text>
        In lab 1 you saw that a model picks each next word with some randomness. The setting called{" "}
        <b>temperature</b> controls how much: at 0 it nearly always picks the top word, and higher
        values let it wander. So the same question can get a great answer in practice and an odd one
        on stage. What good presenters do about it:
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <b>Use pre-tested prompts.</b> Do not make up a question on stage. Pick the exact words ahead
          of time, run them many times and keep only the ones that work every time. Specific
          questions ("What do you teach, and where?") wander less than vague ones ("What do you do?").
        </ListItem>
        <ListItem>
          <b>Keep a backup for every live step.</b> A screenshot of a good answer, a short screen
          recording, or a <b>cached reply</b>: an answer you saved from an earlier run that your app
          can show if the call fails.
        </ListItem>
        <ListItem>
          <b>Start safe.</b> Open with a slide or a sentence, not a live call. If the first thing you
          do breaks, the whole room is nervous for the rest of the demo.
        </ListItem>
        <ListItem>
          A lower temperature helps, but it does not save you from a dropped network or a used-up
          quota. Only a backup does.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example. <Code>fake_twin</Code> stands in for the real model: for each prompt
        it picks one of a few possible answers at random. <Code>rehearse</Code> asks the same prompt 5
        times and counts how many answers mention the keyword. A prompt is safe only if it works 5 times
        out of 5. <Code>random.Random(3)</Code> makes the dice give the same rolls every time you run
        the cell, so this page always shows the same result.
      </Text>
      <RunnableExample labId={28} code={`import random

ANSWERS = {
    "What do you do?": ["I teach maths in Kumasi.", "I am a maths teacher.", "I like football!"],
    "What do you teach, and where?": ["I teach maths in Kumasi.", "I teach maths at a school in Kumasi."],
}


def fake_twin(prompt, temperature, rng):
    choices = ANSWERS[prompt]
    if temperature == 0:
        return choices[0]
    return rng.choice(choices)


def rehearse(prompt, keyword, runs, rng):
    good = 0
    for _ in range(runs):
        answer = fake_twin(prompt, 0.8, rng)
        if keyword in answer.lower():
            good = good + 1
    return good


rng = random.Random(3)
for prompt in ANSWERS:
    good = rehearse(prompt, "maths", 5, rng)
    verdict = "safe for the demo" if good == 5 else "risky - keep a backup"
    print(prompt, "->", good, "of 5 good:", verdict)`} hints={[
        {
          code: "ANSWERS = {",
          text:
            "A pretend model's possible answers. Each prompt maps to a list of answers it might give. " +
            "The vague prompt has one bad answer in its list.",
        },
        {
          code: "def fake_twin(prompt, temperature, rng):",
          block: "function",
          text:
            "Stands in for the real model so this runs offline. You give it a prompt, a temperature and a " +
            "random generator. You get back one answer.",
        },
        {
          code: "if temperature == 0:",
          text: "At temperature 0 the pretend model always gives its top answer, like a real model nearly does.",
        },
        {
          code: "rng.choice(choices)",
          text: "Above 0 it picks any of the answers at random. That is the wandering you must plan for.",
        },
        {
          code: "def rehearse(prompt, keyword, runs, rng):",
          block: "function",
          text:
            "Asks the same prompt `runs` times. You get back how many answers contained the keyword.",
        },
        {
          code: "for _ in range(runs):",
          block: "for loop",
          text: "Repeats `runs` times. `_` is a name for a counter you do not need.",
        },
        {
          code: "keyword in answer.lower()",
          text: "A good answer must mention the keyword, here `maths`. `.lower()` makes `Maths` count too.",
        },
        {
          code: "rng = random.Random(3)",
          text:
            "A random generator with a fixed starting point, 3. It rolls the same dice every run, so the " +
            "output is the same each time.",
        },
        {
          code: "for prompt in ANSWERS:",
          block: "for loop",
          text: "Rehearses each prompt in turn and prints a verdict.",
        },
        {
          code: "\"safe for the demo\" if good == 5 else \"risky - keep a backup\"",
          text: "Only a perfect 5 out of 5 is safe. Anything less is risky.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The vague prompt <Code>What do you do?</Code> gave a good answer only 3 times out of 5. Twice
          the twin talked about football. On stage that could be the one time that counts.
        </ListItem>
        <ListItem>
          The specific prompt <Code>What do you teach, and where?</Code> was good 5 out of 5, because
          every answer it can give mentions maths. That is the one to use.
        </ListItem>
        <ListItem>
          Even the safe prompt is still a live call. It still needs a backup in the run sheet.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> The box below starts empty. Write the code that does these steps, then press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Write <Code>import random</Code>, then copy <Code>fake_twin</Code> and <Code>rehearse</Code> from the worked example above, exactly as they are.
        </ListItem>
        <ListItem>
          Set <Code>ANSWERS</Code> to a dict with two prompts, in this order. <Code>"What do you like?"</Code> maps to{" "}
          <Code>["I like football.", "I like jollof rice.", "I like long walks."]</Code>.{" "}
          <Code>"Which sport do you play on Saturdays?"</Code> maps to{" "}
          <Code>["I play football on Saturdays.", "Football, with my friends."]</Code>.
        </ListItem>
        <ListItem>
          Set <Code>rng = random.Random(4)</Code>.
        </ListItem>
        <ListItem>
          Loop with <Code>for prompt in ANSWERS:</Code>. Set <Code>good = rehearse(prompt, "football", 5, rng)</Code>,
          set <Code>verdict</Code> exactly as in the worked example, and print <Code>prompt</Code>,{" "}
          <Code>"-&gt;"</Code>, <Code>good</Code>, <Code>"of 5 good:"</Code> and <Code>verdict</Code>.
        </ListItem>
      </OrderedList>
      <PracticeCell labId={28} cellId="topic-2" withHint code={`import random

ANSWERS = {
    "What do you like?": ["I like football.", "I like jollof rice.", "I like long walks."],
    "Which sport do you play on Saturdays?": ["I play football on Saturdays.", "Football, with my friends."],
}


def fake_twin(prompt, temperature, rng):
    choices = ANSWERS[prompt]
    if temperature == 0:
        return choices[0]
    return rng.choice(choices)


def rehearse(prompt, keyword, runs, rng):
    good = 0
    for _ in range(runs):
        answer = fake_twin(prompt, 0.8, rng)
        if keyword in answer.lower():
            good = good + 1
    return good


rng = random.Random(4)
for prompt in ANSWERS:
    good = rehearse(prompt, "football", 5, rng)
    verdict = "safe for the demo" if good == 5 else "risky - keep a backup"
    print(prompt, "->", good, "of 5 good:", verdict)`} expectedOutput={`What do you like? -> 2 of 5 good: risky - keep a backup
Which sport do you play on Saturdays? -> 5 of 5 good: safe for the demo`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`What do you like? -> 2 of 5 good: risky - keep a backup
Which sport do you play on Saturdays? -> 5 of 5 good: safe for the demo`}</Text>
      <Text>If your output is different, compare your lines with these one by one. Check that you used <Code>random.Random(4)</Code> and kept the prompts in this order, because both change the rolls.</Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>What do you like?</Code> has three possible answers and only one mentions football. In
          5 rolls it got that one twice.
        </ListItem>
        <ListItem>
          Both answers to the Saturday question mention football (<Code>.lower()</Code> turns{" "}
          <Code>Football</Code> into <Code>football</Code>), so it is good every time.
        </ListItem>
        <ListItem>
          The lesson is the same as in the worked example: a specific question is a safer demo prompt.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        The exercise check uses the same test as the plain Python cell: every step with{" "}
        <Code>"live": true</Code> must have a backup that is not empty. It also checks that the first
        step is <b>not</b> live, so your demo starts safe. In the project the check counts the live
        steps and prints them as your <b>risk count</b>: the number of moments where you may need your
        backup.
      </Text>

      <Heading as="h3" size="sm">Idea 3: pre-flight and rehearsal</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain Python</Heading>
      <Text>
        Pilots go through a <b>pre-flight checklist</b> before every take-off, even after a thousand
        flights. Do the same before a demo. Written as data, a checklist is a dict: each item maps to{" "}
        <Code>True</Code> (done) or <Code>False</Code> (not yet). <Code>.items()</Code> gives you each
        item together with its value.
      </Text>
      <RunnableExample labId={28} code={`preflight = {
    "wifi works": True,
    "API key set": True,
    "notifications off": False,
}
not_ready = [item for item, done in preflight.items() if not done]
print("not ready:", not_ready)
print("ready to start:", len(not_ready) == 0)`} hints={[
        {
          code: "preflight = {",
          text: "The checklist as a dict. Each key is a thing to check, each value says if it is done.",
        },
        {
          code: "preflight.items()",
          text: "Gives back each pair `(item, done)`, like `(\"wifi works\", True)`.",
        },
        {
          code: "if not done",
          text: "Keeps only the items that are still `False`.",
        },
        {
          code: "len(not_ready) == 0",
          text: "`True` only when nothing is left to do.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Only <Code>notifications off</Code> is <Code>False</Code>, so it is the one item in <Code>not_ready</Code>.
        </ListItem>
        <ListItem>
          The list is not empty, so <Code>ready to start</Code> is <Code>False</Code>. Turn off those
          pop-ups first, or a chat message may appear on the big screen in the middle of your demo.
        </ListItem>
      </UnorderedList>

      <CodeBlock code={`preflight = {
    "wifi works": True,
    "API key set": True,
    "quota left for today": True,
    "font zoomed to 150%": False,
    "tabs open in order": False,
}
not_ready = [item for item, done in preflight.items() if not done]
print("not ready:", not_ready)        # expected output: not ready: ['font zoomed to 150%', 'tabs open in order']
print("ready:", len(not_ready) == 0)  # expected output: ready: False`} />
      <PracticeCell labId={28} cellId="concept-3" code={`preflight = {
    "wifi works": True,
    "API key set": True,
    "quota left for today": True,
    "font zoomed to 150%": False,
    "tabs open in order": False,
}
not_ready = [item for item, done in preflight.items() if not done]
print("not ready:", not_ready)        # expected output: not ready: ['font zoomed to 150%', 'tabs open in order']
print("ready:", len(not_ready) == 0)  # expected output: ready: False`} expectedOutput={`not ready: ['font zoomed to 150%', 'tabs open in order']
ready: False`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The checklist has five items. Three are done and two are not.
        </ListItem>
        <ListItem>
          The list comprehension keeps the two that are <Code>False</Code>, in the order they were written.
        </ListItem>
        <ListItem>
          Two items are left, so <Code>ready</Code> is <Code>False</Code>.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> the two unfinished items, then <Code>ready: False</Code>. Try
        setting both to <Code>True</Code>. You should see <Code>not ready: []</Code> and{" "}
        <Code>ready: True</Code>.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: the dry run and the rehearsal timer</Heading>
      <Text>
        A <b>dry run</b> is a full practice of the demo, start to end, out loud, with a timer, on the
        same laptop you will use on the day. The rule: never show a demo you have not done as a dry
        run at least once. A dry run finds what reading the plan cannot:
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Steps take longer out loud than in your head. Live model calls take a few seconds each, and
          you will wait for them.
        </ListItem>
        <ListItem>
          The pre-flight items you forgot: the font is too small for the back row, the API key is not
          set on this laptop, the free quota is used up from testing.
        </ListItem>
        <ListItem>
          Where to cut. If you run over, shorten the step that ran over the most, or drop a step. Do
          not just talk faster.
        </ListItem>
      </UnorderedList>
      <Text>
        A <b>rehearsal timer</b> puts the numbers side by side: for each step, the planned seconds and
        the seconds it really took. Here is a worked example. The first cell writes Ama's dry-run
        times. The second compares them step by step and counts the overruns.
      </Text>
      <RunnableExample labId={28} code={`%%writefile ama_rehearsal.json
[
  {"step": "Hi", "planned": 20, "actual": 26},
  {"step": "Ask about food", "planned": 45, "actual": 41},
  {"step": "Wrap up", "planned": 15, "actual": 15}
]`} hints={[
        {
          code: "%%writefile ama_rehearsal.json",
          text: "Saves Ama's dry-run times into a file the cell below reads.",
        },
        {
          code: "{\"step\": \"Hi\", \"planned\": 20, \"actual\": 26},",
          text: "One step on one line: the seconds in the plan, and the seconds the dry run really took.",
        },
        {
          code: "{\"step\": \"Wrap up\", \"planned\": 15, \"actual\": 15}",
          text: "The last step, so no comma after its `}`.",
        },
      ]} />
      <RunnableExample labId={28} code={`import json

with open("ama_rehearsal.json", encoding="utf-8") as f:
    rows = json.load(f)

over = 0
for row in rows:
    gap = row["actual"] - row["planned"]
    if gap > 0:
        print(row["step"], "| planned", row["planned"], "| actual", row["actual"], "| over by", gap, "s")
        over = over + 1
    else:
        print(row["step"], "| planned", row["planned"], "| actual", row["actual"], "| ok")
planned = sum(row["planned"] for row in rows)
actual = sum(row["actual"] for row in rows)
print("Planned:", planned, "s, actual:", actual, "s")
print(over, "step(s) ran over")`} hints={[
        {
          code: "for row in rows:",
          block: "for loop",
          text: "One pass per step: work out the gap, print the line and count the overruns.",
        },
        {
          code: "gap = row[\"actual\"] - row[\"planned\"]",
          text: "How many seconds the step ran over. A negative gap means it was quicker than planned.",
        },
        {
          code: "if gap > 0:",
          text: "Only a positive gap is an overrun.",
        },
        {
          code: "over = over + 1",
          text: "Counts the steps that ran over.",
        },
        {
          code: "sum(row[\"planned\"] for row in rows)",
          text: "Adds up one number from every row: here all the planned seconds.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>Hi</Code> took 26 seconds instead of 20, so it ran over by 6. Openings often run long
          because people add a joke or wait for the room to settle.
        </ListItem>
        <ListItem>
          <Code>Ask about food</Code> was 4 seconds quicker, and <Code>Wrap up</Code> was exactly on time.
        </ListItem>
        <ListItem>
          The total went from 80 to 82 seconds. Still fine for a 120-second slot, but now Ama knows
          which step to trim.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> The box below starts empty. Write the cell that does these steps, then press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Make the first line <Code>%%writefile kofi_rehearsal.json</Code>.
        </ListItem>
        <ListItem>
          Below it, write a JSON list with three steps, one per line, each with <Code>"step"</Code>, <Code>"planned"</Code> and <Code>"actual"</Code>.
        </ListItem>
        <ListItem>
          The steps are <Code>"Hello"</Code> planned 15, actual 18; <Code>"Ask the twin"</Code> planned 40, actual 37; and <Code>"Thank you"</Code> planned 10, actual 14.
        </ListItem>
        <ListItem>
          Remember: a comma after the first two steps, none after the last.
        </ListItem>
      </OrderedList>
      <Text>
        This check runs by itself right after your cell. It is the rehearsal timer from the worked example:
      </Text>
      <CodeBlock code={`import json

with open("kofi_rehearsal.json", encoding="utf-8") as f:
    rows = json.load(f)
assert len(rows) == 3, f"the file should have 3 steps, it has {len(rows)}"
over = 0
for row in rows:
    gap = row["actual"] - row["planned"]
    if gap > 0:
        print(row["step"], "| planned", row["planned"], "| actual", row["actual"], "| over by", gap, "s")
        over = over + 1
    else:
        print(row["step"], "| planned", row["planned"], "| actual", row["actual"], "| ok")
planned = sum(row["planned"] for row in rows)
actual = sum(row["actual"] for row in rows)
print("Planned:", planned, "s, actual:", actual, "s")
print(over, "step(s) ran over")
print("All checks passed.")`} />
      <PracticeCell labId={28} cellId="topic-3" withHint code={`%%writefile kofi_rehearsal.json
[
  {"step": "Hello", "planned": 15, "actual": 18},
  {"step": "Ask the twin", "planned": 40, "actual": 37},
  {"step": "Thank you", "planned": 10, "actual": 14}
]`} check={`import json

with open("kofi_rehearsal.json", encoding="utf-8") as f:
    rows = json.load(f)
assert len(rows) == 3, f"the file should have 3 steps, it has {len(rows)}"
over = 0
for row in rows:
    gap = row["actual"] - row["planned"]
    if gap > 0:
        print(row["step"], "| planned", row["planned"], "| actual", row["actual"], "| over by", gap, "s")
        over = over + 1
    else:
        print(row["step"], "| planned", row["planned"], "| actual", row["actual"], "| ok")
planned = sum(row["planned"] for row in rows)
actual = sum(row["actual"] for row in rows)
print("Planned:", planned, "s, actual:", actual, "s")
print(over, "step(s) ran over")
print("All checks passed.")`} expectedOutput={`Hello | planned 15 | actual 18 | over by 3 s
Ask the twin | planned 40 | actual 37 | ok
Thank you | planned 10 | actual 14 | over by 4 s
Planned: 65 s, actual: 69 s
2 step(s) ran over
All checks passed.`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`Hello | planned 15 | actual 18 | over by 3 s
Ask the twin | planned 40 | actual 37 | ok
Thank you | planned 10 | actual 14 | over by 4 s
Planned: 65 s, actual: 69 s
2 step(s) ran over
All checks passed.`}</Text>
      <Text>If your output is different, compare your lines with these one by one.</Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>Hello</Code> took 3 seconds more than planned and <Code>Thank you</Code> 4 more, so both are flagged.
        </ListItem>
        <ListItem>
          <Code>Ask the twin</Code> was 3 seconds quicker, so its gap is negative and it shows <Code>ok</Code>.
        </ListItem>
        <ListItem>
          15 + 40 + 10 = 65 planned, and 18 + 37 + 14 = 69 actual.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        In the project your demo file holds a <Code>"preflight"</Code> list next to the steps, and the
        check makes sure it covers the six classics: wifi, API key, quota, font size, notifications
        and open tabs. The setup cell gives you the times from a dry run, one number per step, in{" "}
        <Code>ACTUAL_SECONDS</Code>. The check pairs each step with its time using{" "}
        <Code>zip</Code>, which walks two lists side by side, and prints the same planned-versus-actual
        report you just built.
      </Text>

      <Heading as="h3" size="sm">Further reading</Heading>
      <Text>
        JSON.org:{" "}
        <Link href="https://www.json.org/json-en.html" isExternal color="blue.500">
          Introducing JSON
        </Link>
      </Text>
      <Text>
        Python docs:{" "}
        <Link href="https://docs.python.org/3/library/json.html" isExternal color="blue.500">
          json - JSON encoder and decoder
        </Link>
      </Text>
    </FlatReadingPager>
  );
}
