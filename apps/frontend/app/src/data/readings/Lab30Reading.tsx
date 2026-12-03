import { Heading, Link, OrderedList, UnorderedList } from "@chakra-ui/react";
import { FlatReadingPager } from "../../components/readingLayout";
import { Code, ListItem, RunSubmitKeys, Text } from "../../components/prose";

import { CodeBlock } from "../../components/CodeBlock";
import { PracticeCell } from "../../components/PracticeCell";
import { CodeHint } from "../../components/codeHints";
import { RunnableExample } from "../../components/RunnableExample";

const WRITEFILE_HINT = (file: string): CodeHint => ({
  code: `%%writefile ${file}`,
  text:
    "A **cell magic**: this first line tells the notebook to save the rest of the cell into a file called `" +
    file +
    "` instead of running it as Python. You see `Writing " +
    file +
    "` when it worked.",
});

const NOTE_HINTS: CodeHint[] = [
  WRITEFILE_HINT("note.md"),
  { code: "# Shopping", text: "One `#` and a space make the **title** of a Markdown file." },
  { code: "## Buy", text: "Two `#` make a **heading**: the name of one section." },
  { code: "- bread", text: "A line that starts with `- ` is a **bullet item**, one item in a list." },
];

const READ_NOTE_HINTS: CodeHint[] = [
  {
    code: 'open("note.md", encoding="utf-8").read()',
    text: "Opens the file the cell above wrote and gives back all its text as one string.",
  },
  {
    code: ".splitlines()",
    text: "Cuts the text into a list of lines, one string per line.",
  },
  {
    code: 'line.startswith("## ")',
    text: "`True` for heading lines. `line[3:]` then drops the first 3 characters, `## `, and keeps the name.",
  },
  {
    code: 'line.startswith("- ")',
    text: "`True` for bullet lines. `line[2:]` drops the `- ` and keeps the item.",
  },
];

const CLEAR_TASK_HINTS: CodeHint[] = [
  WRITEFILE_HINT("clear_task.md"),
  { code: "## Goal", text: "**Goal:** what should exist when the agent is done, in one sentence." },
  { code: "## Context", text: "**Context:** where to look. Name the files, like `app.py`, so the agent does not search the whole project." },
  { code: "## Constraints", text: "**Constraints:** rules the agent must follow while it works." },
  {
    code: "## Acceptance criteria",
    text:
      "**Acceptance criteria:** how you will judge the result. Each bullet is a check you can answer with yes or no.",
  },
  { code: "## Out of scope", text: "**Out of scope:** what the agent must NOT touch, so it does not wander off." },
];

const SECTIONS_HINTS: CodeHint[] = [
  {
    code: "def sections(text):",
    block: "function",
    text:
      "You give it the text of a task. It gives back a dict: each `## ` heading name points to the list of " +
      "non-empty lines under it, like `{'Goal': ['Add an About Ada box to the sidebar.']}`.",
  },
  {
    code: "for line in text.splitlines():",
    block: "for loop",
    text: "Goes through the task one line at a time.",
  },
  {
    code: "current = line[3:].strip()",
    text: "A new heading starts. Its name becomes the section that the next lines belong to.",
  },
  {
    code: "elif current and line.strip():",
    text: "A non-empty line after some heading: add it to that heading's list. Empty lines are skipped.",
  },
  {
    code: "REQUIRED = [",
    text: "The five parts every task for an agent should have.",
  },
  {
    code: 'vague = "Make the twin app nicer."',
    text: "A vague prompt. It has no sections at all, so the agent must guess everything.",
  },
  {
    code: "missing = [s for s in REQUIRED if s not in parts]",
    text: "The required parts that have no heading in this task.",
  },
  {
    code: 'line.startswith("- ")',
    text: "Only bullet items count as checks, so you can tick them off one by one.",
  },
];

const FRONT_HINTS: CodeHint[] = [
  WRITEFILE_HINT("card.md"),
  {
    code: "---",
    text:
      "Two `---` lines fence the **frontmatter**: a few settings at the very top of the file, one `key: value` per line.",
  },
  { code: "name: Kofi", text: "One setting: the key `name` has the value `Kofi`." },
  { code: "Kofi teaches maths.", text: "Everything after the second `---` is the normal Markdown **body**." },
];

const READ_FRONT_HINTS: CodeHint[] = [
  {
    code: 'lines.index("---", 1)',
    text: "Finds the second `---` line. The `1` means: start looking after the first line.",
  },
  {
    code: "for line in lines[1:end]:",
    block: "for loop",
    text: "Goes through the lines between the two `---` lines, the settings.",
  },
  {
    code: 'line.partition(":")',
    text:
      "Splits a line at the first `:` into three parts: the key, the `:` itself and the value. " +
      "`_` holds the `:`, which you do not need.",
  },
];

export function Lab30Reading() {
  return (
    <FlatReadingPager>
      <Heading as="h2" size="md">Building with Antigravity: pairing with an AI agent</Heading>
      <Text>
        This is the last lesson of the course. You started with probability: counting words and
        guessing the next one. Then came neurons, attention and prompts. You built a twin that
        speaks as you, gave it memory with RAG, turned it into an agent and deployed it. Now you
        let an AI agent help you build it.
      </Text>
      <Text>
        <b>Google Antigravity</b> is a code editor built around AI agents. Google launched it in
        November 2025. An <b>agent</b> is a model that can take actions, not just talk. In
        Antigravity it can edit files, run commands in the terminal and open a browser to test a
        page. It shows its work as <b>Artifacts</b>: things you can read, such as a plan, a summary
        of what it did, or screenshots. You stay in charge. You say what to build, set the rules
        and review the result.
      </Text>
      <Text>
        You cannot run Antigravity inside this notebook. So you write the files you would give it,
        in their real format, and check them with Python. Three ideas do the work:
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <b>A clear task</b> - goal, context, constraints, acceptance criteria and out of scope
        </ListItem>
        <ListItem>
          <b>Rules and skills as Markdown files</b> - what the agent must always do, and recipes you start with <Code>/name</Code>
        </ListItem>
        <ListItem>
          <b>Reviewing the agent's Artifacts</b> - checking its plan against your criteria before you approve
        </ListItem>
      </UnorderedList>

      <Heading as="h3" size="sm">Idea 1: a clear task for an agent</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain Markdown</Heading>
      <Text>
        <b>Markdown</b> is plain text with a few marks for layout. A line that starts with{" "}
        <Code># </Code> is a title, <Code>## </Code> is a heading, and <Code>- </Code> is a bullet
        item in a list. Agents read Markdown well, so tasks, rules and plans are all written in it.
      </Text>
      <Text>
        A cell that starts with <Code>%%writefile note.md</Code> does not run as Python. It saves
        the rest of the cell into the file <Code>note.md</Code>. Run the first box, then the second
        box reads the file back.
      </Text>
      <RunnableExample labId={30} code={`%%writefile note.md
# Shopping
## Buy
- bread
- eggs
## Ask
- Ama about the party`} hints={NOTE_HINTS} />
      <RunnableExample labId={30} code={`lines = open("note.md", encoding="utf-8").read().splitlines()
headings = [line[3:] for line in lines if line.startswith("## ")]
bullets = [line[2:] for line in lines if line.startswith("- ")]
print(headings)   # ['Buy', 'Ask']
print(bullets)    # ['bread', 'eggs', 'Ama about the party']`} hints={READ_NOTE_HINTS} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The first box prints <Code>Writing note.md</Code>. The file now exists.
        </ListItem>
        <ListItem>
          The second box keeps the heading lines without their <Code>## </Code>, and the bullet lines without their <Code>- </Code>.
        </ListItem>
      </UnorderedList>

      <Text>
        Now you try. Your cell writes this file:
      </Text>
      <CodeBlock code={`%%writefile plan.md
# Weekend plan
## Saturday
- wash clothes
- visit Ama
## Sunday
- go to church`} />
      <Text>
        After it, this check runs by itself and prints what it found:
      </Text>
      <CodeBlock code={`lines = open("plan.md", encoding="utf-8").read().splitlines()
headings = [line[3:] for line in lines if line.startswith("## ")]
bullets = [line[2:] for line in lines if line.startswith("- ")]
print("headings:", headings)
print("bullets:", bullets)`} />
      <PracticeCell labId={30} cellId="concept-1" code={`%%writefile plan.md
# Weekend plan
## Saturday
- wash clothes
- visit Ama
## Sunday
- go to church`} check={`lines = open("plan.md", encoding="utf-8").read().splitlines()
headings = [line[3:] for line in lines if line.startswith("## ")]
bullets = [line[2:] for line in lines if line.startswith("- ")]
print("headings:", headings)
print("bullets:", bullets)`} expectedOutput={`headings: ['Saturday', 'Sunday']
bullets: ['wash clothes', 'visit Ama', 'go to church']`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The first line saves the rest of the cell into <Code>plan.md</Code>.
        </ListItem>
        <ListItem>
          The file has a title, two headings and three bullet items.
        </ListItem>
        <ListItem>
          The check reads the file back and prints the headings and the bullet items it found.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> the two headings, then the three items. Try adding{" "}
        <Code>- cook jollof</Code> under <Code>## Sunday</Code>. A fourth item appears.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: what an agent needs from you</Heading>
      <Text>
        An agent cannot read your mind. When your task leaves a gap, it fills the gap with a guess,
        and it will sound sure about it. A clear task has five parts:
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <b>Goal</b> - what should exist when it is done, in one sentence.
        </ListItem>
        <ListItem>
          <b>Context</b> - the files to look at, like <Code>app.py</Code>, the Streamlit chat page of Ada's twin from labs 25 and 26.
        </ListItem>
        <ListItem>
          <b>Constraints</b> - rules for the work, like "do not add new packages".
        </ListItem>
        <ListItem>
          <b>Acceptance criteria</b> - checks you can answer with yes or no. "The sidebar heading says About Ada" is a check. "It looks nice" is not, because two people can disagree.
        </ListItem>
        <ListItem>
          <b>Out of scope</b> - what the agent must not touch, like "do not change ask_twin".
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example. The first box writes a clear task. The second box splits a task
        into its sections and compares a vague prompt with the clear one.
      </Text>
      <RunnableExample labId={30} code={`%%writefile clear_task.md
# Task: add an About Ada box

## Goal
Show a short About Ada box in the sidebar of the twin app.

## Context
- The app is app.py, a Streamlit chat page.

## Constraints
- Do not add new packages.

## Acceptance criteria
- The sidebar shows the heading "About Ada".
- Under it, the sidebar shows her work and her hobby from PROFILE.
- The Clear chat button still works.

## Out of scope
- Do not change ask_twin.`} hints={CLEAR_TASK_HINTS} />
      <RunnableExample labId={30} code={`REQUIRED = ["Goal", "Context", "Constraints", "Acceptance criteria", "Out of scope"]


def sections(text):
    found = {}
    current = None
    for line in text.splitlines():
        if line.startswith("## "):
            current = line[3:].strip()
            found[current] = []
        elif current and line.strip():
            found[current].append(line.strip())
    return found


vague = "Make the twin app nicer."
clear = open("clear_task.md", encoding="utf-8").read()
for name, text in [("vague", vague), ("clear", clear)]:
    parts = sections(text)
    missing = [s for s in REQUIRED if s not in parts]
    checks = [line for line in parts.get("Acceptance criteria", []) if line.startswith("- ")]
    print(name, "-> missing:", missing, "| checks:", len(checks))`} hints={SECTIONS_HINTS} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>sections</Code> walks the lines. Each <Code>## </Code> heading starts a new list, and the lines under it go into that list.
        </ListItem>
        <ListItem>
          The vague prompt has no headings, so all five parts are missing and there are 0 checks. The agent would have to guess what "nicer" means.
        </ListItem>
        <ListItem>
          The clear task has all five parts and 3 checks. You can test each one when the agent is done.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> The box below starts empty. Write the file that does these steps, then press <RunSubmitKeys />. This check runs by itself after your cell:
      </Text>
      <CodeBlock code={`REQUIRED = ["Goal", "Context", "Constraints", "Acceptance criteria", "Out of scope"]


def sections(text):
    found = {}
    current = None
    for line in text.splitlines():
        if line.startswith("## "):
            current = line[3:].strip()
            found[current] = []
        elif current and line.strip():
            found[current].append(line.strip())
    return found


parts = sections(open("counter_task.md", encoding="utf-8").read())
for name in REQUIRED:
    print(name, "->", len(parts.get(name, [])), "line(s)")
checks = [line for line in parts.get("Acceptance criteria", []) if line.startswith("- ")]
print("checks:", len(checks))`} />
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Start the cell with <Code>%%writefile counter_task.md</Code>.
        </ListItem>
        <ListItem>
          Write the title <Code># Task: add a message counter</Code>.
        </ListItem>
        <ListItem>
          Under <Code>## Goal</Code> write one line: <Code>Show how many messages are in the chat, in the sidebar.</Code>
        </ListItem>
        <ListItem>
          Under <Code>## Context</Code> write one bullet: <Code>- The chat history is st.session_state.messages in app.py.</Code>
        </ListItem>
        <ListItem>
          Under <Code>## Constraints</Code> write one bullet: <Code>- Use simple words in the sidebar.</Code>
        </ListItem>
        <ListItem>
          Under <Code>## Acceptance criteria</Code> write three bullets: <Code>- The sidebar says "Messages: 0" when the chat is empty.</Code>, <Code>- The number goes up by 2 for each question and answer.</Code> and <Code>- Clear chat sets it back to 0.</Code>
        </ListItem>
        <ListItem>
          Under <Code>## Out of scope</Code> write one bullet: <Code>- Do not change ask_twin.</Code>
        </ListItem>
      </OrderedList>
      <PracticeCell labId={30} cellId="topic-1" withHint code={`%%writefile counter_task.md
# Task: add a message counter

## Goal
Show how many messages are in the chat, in the sidebar.

## Context
- The chat history is st.session_state.messages in app.py.

## Constraints
- Use simple words in the sidebar.

## Acceptance criteria
- The sidebar says "Messages: 0" when the chat is empty.
- The number goes up by 2 for each question and answer.
- Clear chat sets it back to 0.

## Out of scope
- Do not change ask_twin.`} check={`REQUIRED = ["Goal", "Context", "Constraints", "Acceptance criteria", "Out of scope"]


def sections(text):
    found = {}
    current = None
    for line in text.splitlines():
        if line.startswith("## "):
            current = line[3:].strip()
            found[current] = []
        elif current and line.strip():
            found[current].append(line.strip())
    return found


parts = sections(open("counter_task.md", encoding="utf-8").read())
for name in REQUIRED:
    print(name, "->", len(parts.get(name, [])), "line(s)")
checks = [line for line in parts.get("Acceptance criteria", []) if line.startswith("- ")]
print("checks:", len(checks))`} expectedOutput={`Goal -> 1 line(s)
Context -> 1 line(s)
Constraints -> 1 line(s)
Acceptance criteria -> 3 line(s)
Out of scope -> 1 line(s)
checks: 3`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`Goal -> 1 line(s)
Context -> 1 line(s)
Constraints -> 1 line(s)
Acceptance criteria -> 3 line(s)
Out of scope -> 1 line(s)
checks: 3`}</Text>
      <Text>If your output is different, compare your lines with these one by one. A heading with a typo, like <Code>## Goals</Code>, counts as 0 lines.</Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Each of the five headings has the lines you wrote under it: one line each, and three under <Code>## Acceptance criteria</Code>.
        </ListItem>
        <ListItem>
          The title line comes before any <Code>## </Code> heading, so it belongs to no section and is not counted.
        </ListItem>
        <ListItem>
          All three acceptance lines start with <Code>- </Code>, so there are 3 checks.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        In the exercise you write <Code>task.md</Code>: a task asking Antigravity to change your
        twin's Streamlit <Code>app.py</Code> from labs 25 and 26. When the chat is empty, the
        page should show a welcome message from the twin, so a new visitor knows what to do. The
        check makes sure every section has text, and that you wrote at least 3 acceptance criteria
        as bullet items, one of them about the welcome message.
      </Text>
      <Text>
        In Antigravity you would paste this task into the agent's chat box, or keep the file in
        your project and mention it with <Code>@task.md</Code>.
      </Text>

      <Heading as="h3" size="sm">Idea 2: rules and skills as Markdown files</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain Markdown</Heading>
      <Text>
        Some Markdown files start with <b>frontmatter</b>: a few settings between two{" "}
        <Code>---</Code> lines, one <Code>key: value</Code> per line. For example{" "}
        <Code>name: Kofi</Code> sets the key <Code>name</Code> to <Code>Kofi</Code>. The normal
        text, the <b>body</b>, comes after the second <Code>---</Code>.
      </Text>
      <RunnableExample labId={30} code={`%%writefile card.md
---
name: Kofi
job: teacher
---
Kofi teaches maths.`} hints={FRONT_HINTS} />
      <RunnableExample labId={30} code={`lines = open("card.md", encoding="utf-8").read().splitlines()
end = lines.index("---", 1)
settings = {}
for line in lines[1:end]:
    key, _, value = line.partition(":")
    settings[key.strip()] = value.strip()
print(settings)        # {'name': 'Kofi', 'job': 'teacher'}
print(lines[end + 1])  # Kofi teaches maths.`} hints={READ_FRONT_HINTS} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>end</Code> is the position of the second <Code>---</Code> line.
        </ListItem>
        <ListItem>
          Each line between the two fences is cut at its <Code>:</Code> into a key and a value.
        </ListItem>
        <ListItem>
          The first line after the fence is the start of the body.
        </ListItem>
      </UnorderedList>

      <Text>
        Now you try. Your cell writes this file:
      </Text>
      <CodeBlock code={`%%writefile pet.md
---
name: Bisa
kind: cat
---
# Bisa
Bisa sleeps all day.`} />
      <Text>
        After it, this check runs by itself and prints what it found:
      </Text>
      <CodeBlock code={`lines = open("pet.md", encoding="utf-8").read().splitlines()
end = lines.index("---", 1)
settings = {}
for line in lines[1:end]:
    key, _, value = line.partition(":")
    settings[key.strip()] = value.strip()
print(settings)
print("body starts with:", lines[end + 1])`} />
      <PracticeCell labId={30} cellId="concept-2" code={`%%writefile pet.md
---
name: Bisa
kind: cat
---
# Bisa
Bisa sleeps all day.`} check={`lines = open("pet.md", encoding="utf-8").read().splitlines()
end = lines.index("---", 1)
settings = {}
for line in lines[1:end]:
    key, _, value = line.partition(":")
    settings[key.strip()] = value.strip()
print(settings)
print("body starts with:", lines[end + 1])`} expectedOutput={`{'name': 'Bisa', 'kind': 'cat'}
body starts with: # Bisa`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The cell saves a file whose frontmatter has two settings, <Code>name</Code> and <Code>kind</Code>.
        </ListItem>
        <ListItem>
          The check turns the settings into a dict and prints the first line of the body.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> the dict with two keys, then <Code>body starts with: # Bisa</Code>.
        Try adding <Code>age: 3</Code> before the second <Code>---</Code>. The dict gets a third key.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: rules and skills in Antigravity</Heading>
      <Text>
        You do not want to repeat "never commit API keys" in every task. Antigravity reads small
        Markdown files from your project instead. There are two kinds:
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          A <b>rule</b> is a standing instruction for this project. It lives in{" "}
          <Code>.agents/rules/</Code>, for example <Code>.agents/rules/twin-project.md</Code>. Older
          projects use <Code>.agent/rules/</Code>, which still works.
        </ListItem>
        <ListItem>
          Every rule file must start with frontmatter that sets <Code>trigger</Code>, which says
          when the rule is used: <Code>always_on</Code> (every time), <Code>model_decision</Code>{" "}
          (the agent decides, from a <Code>description</Code> you add), <Code>glob</Code> (only
          when it works on files that match a pattern, like <Code>*.tsx</Code>) or{" "}
          <Code>manual</Code> (only when you mention it with <Code>@</Code>). A rule file with
          missing or wrong frontmatter is skipped without any warning, so it pays to check it.
        </ListItem>
        <ListItem>
          A <b>skill</b> is a named recipe of steps that you start by typing{" "}
          <Code>/</Code> and its name, like <Code>/deploy-twin</Code>. It lives in{" "}
          <Code>.agents/skills/deploy-twin/SKILL.md</Code>, and its frontmatter has a{" "}
          <Code>name</Code> and a <Code>description</Code>.
        </ListItem>
        <ListItem>
          Earlier versions of Antigravity called these recipes <b>workflows</b>, one file each in{" "}
          <Code>.agents/workflows/</Code>. Google now marks workflows as old and points to skills.
          Both start the same way, with <Code>/name</Code>.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example. It holds a rule file and a skill file as text, reads their
        frontmatter and checks each one.
      </Text>
      <RunnableExample labId={30} code={`RULE = """---
trigger: always_on
---
# Twin project rules
- Use simple words in all UI text.
- Never commit API keys.
- Try the app with streamlit run app.py before you finish.
"""

SKILL = """---
name: check-twin
description: Start the app and look for API keys.
---
# Check the twin
1. Run streamlit run app.py and ask one question.
2. Search the code for API keys.
"""

TRIGGERS = ["always_on", "model_decision", "glob", "manual"]


def frontmatter(text):
    lines = text.splitlines()
    settings = {}
    if not lines or lines[0] != "---":
        return settings, lines
    end = lines.index("---", 1)
    for line in lines[1:end]:
        key, _, value = line.partition(":")
        settings[key.strip()] = value.strip()
    return settings, lines[end + 1:]


settings, body = frontmatter(RULE)
rules = [line for line in body if line.startswith("- ")]
print("rule trigger:", settings.get("trigger"), "| valid:", settings.get("trigger") in TRIGGERS, "| rules:", len(rules))

settings, body = frontmatter(SKILL)
steps = [line for line in body if line[:1].isdigit() and ". " in line]
print("skill /" + settings["name"], "| steps:", len(steps))

settings, body = frontmatter("# My rules")
print("no frontmatter -> trigger:", settings.get("trigger"))`} hints={[
        {
          code: 'RULE = """---',
          text:
            "A rule file, as text. Three quote marks start a string that can span many lines. " +
            "In a project it would be saved as `.agents/rules/<name>.md`.",
        },
        {
          code: "trigger: always_on",
          text: "This rule is used on every turn of the chat. Project-wide rules usually want this.",
        },
        {
          code: 'SKILL = """---',
          text:
            "A skill file, as text. In a project it would be `.agents/skills/check-twin/SKILL.md`, " +
            "and you would start it by typing `/check-twin`.",
        },
        {
          code: "TRIGGERS = [",
          text: "The four trigger values Antigravity accepts for a rule.",
        },
        {
          code: "def frontmatter(text):",
          block: "function",
          text:
            "You give it the text of a file. It gives back two things: a dict of the settings and " +
            "the list of body lines. With no frontmatter you get an empty dict and all the lines.",
        },
        {
          code: 'if not lines or lines[0] != "---":',
          text: "No `---` on the first line means there is no frontmatter.",
        },
        {
          code: "return settings, lines[end + 1:]",
          text: "Gives back two values at once. The caller catches them with `settings, body = ...`.",
        },
        {
          code: 'line[:1].isdigit() and ". " in line',
          text: "A numbered step: the line starts with a digit and has `. ` in it, like `1. Search the code for API keys.`",
        },
        {
          code: 'frontmatter("# My rules")',
          text: "A rule with no frontmatter. Antigravity would skip it without a warning.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The rule's trigger is <Code>always_on</Code>, one of the four valid values, and it has 3 rules.
        </ListItem>
        <ListItem>
          The skill is called <Code>check-twin</Code>, so you would start it with <Code>/check-twin</Code>. It has 2 numbered steps.
        </ListItem>
        <ListItem>
          The last file has no frontmatter, so its trigger is <Code>None</Code>. That is the file Antigravity would quietly ignore.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> The box below starts empty. Write a skill file that does these steps, then press <RunSubmitKeys />. In a real project it would be <Code>.agents/skills/deploy-twin/SKILL.md</Code>. Here you save it as <Code>deploy-twin.md</Code>. This check runs by itself after your cell:
      </Text>
      <CodeBlock code={`def frontmatter(text):
    lines = text.splitlines()
    settings = {}
    if not lines or lines[0] != "---":
        return settings, lines
    end = lines.index("---", 1)
    for line in lines[1:end]:
        key, _, value = line.partition(":")
        settings[key.strip()] = value.strip()
    return settings, lines[end + 1:]


settings, body = frontmatter(open("deploy-twin.md", encoding="utf-8").read())
steps = [line for line in body if line[:1].isdigit() and ". " in line]
print("name:", settings.get("name"))
print("has description:", bool(settings.get("description")))
print("steps:", len(steps))
print("start it with: /" + str(settings.get("name")))`} />
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Start the cell with <Code>%%writefile deploy-twin.md</Code>.
        </ListItem>
        <ListItem>
          Write the frontmatter: a <Code>---</Code> line, then <Code>name: deploy-twin</Code>, then{" "}
          <Code>description: Try the twin app, deploy it to Render with Docker, then check its health page.</Code>, then another <Code>---</Code> line.
        </ListItem>
        <ListItem>
          Write the title <Code># Deploy the twin</Code>.
        </ListItem>
        <ListItem>
          Write four numbered steps: <Code>1. Run streamlit run app.py and ask one question.</Code>,{" "}
          <Code>2. Check that no API key is written in the code.</Code>,{" "}
          <Code>3. Push to GitHub so Render builds the Docker image.</Code> and <Code>4. Open /_stcore/health on the live app and check that it says ok.</Code>
        </ListItem>
      </OrderedList>
      <PracticeCell labId={30} cellId="topic-2" withHint code={`%%writefile deploy-twin.md
---
name: deploy-twin
description: Try the twin app, deploy it to Render with Docker, then check its health page.
---
# Deploy the twin

1. Run streamlit run app.py and ask one question.
2. Check that no API key is written in the code.
3. Push to GitHub so Render builds the Docker image.
4. Open /_stcore/health on the live app and check that it says ok.`} check={`def frontmatter(text):
    lines = text.splitlines()
    settings = {}
    if not lines or lines[0] != "---":
        return settings, lines
    end = lines.index("---", 1)
    for line in lines[1:end]:
        key, _, value = line.partition(":")
        settings[key.strip()] = value.strip()
    return settings, lines[end + 1:]


settings, body = frontmatter(open("deploy-twin.md", encoding="utf-8").read())
steps = [line for line in body if line[:1].isdigit() and ". " in line]
print("name:", settings.get("name"))
print("has description:", bool(settings.get("description")))
print("steps:", len(steps))
print("start it with: /" + str(settings.get("name")))`} expectedOutput={`name: deploy-twin
has description: True
steps: 4
start it with: /deploy-twin`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`name: deploy-twin
has description: True
steps: 4
start it with: /deploy-twin`}</Text>
      <Text>If your output is different, compare your lines with these one by one. If you see <Code>name: None</Code>, check that the very first line after <Code>%%writefile</Code> is <Code>---</Code>.</Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The frontmatter has <Code>name</Code> and <Code>description</Code>, so the name prints and the description is there.
        </ListItem>
        <ListItem>
          The four step lines start with a digit and have <Code>. </Code> in them. The title and blank line do not count.
        </ListItem>
        <ListItem>
          A skill starts with <Code>/</Code> plus its name, so you would type <Code>/deploy-twin</Code> in the agent's chat. The steps match lab 26: Docker, Render, and Streamlit's own health page, <Code>/_stcore/health</Code>.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        In the project you write <Code>.agents/rules/twin-project.md</Code>, the rules for your
        twin project. It starts with <Code>trigger: always_on</Code>, has a title, and has at least
        three rules: use simple words in UI text, never commit API keys, and try the app with{" "}
        <Code>streamlit run app.py</Code> before finishing. The check reads the frontmatter just
        like the code above.
      </Text>

      <Heading as="h3" size="sm">Idea 3: reviewing the agent's Artifacts</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain Python</Heading>
      <Text>
        To check if a word appears in a text, use <Code>in</Code>. Make the text all small
        letters first with <Code>.lower()</Code>, so <Code>Rice</Code> still matches{" "}
        <Code>rice</Code>.
      </Text>
      <RunnableExample labId={30} code={`plan = "Show a welcome with st.chat_message when the chat is EMPTY."
for word in ["st.chat_message", "empty", "test"]:
    print(word, "->", word in plan.lower())`} hints={[
        {
          code: "plan.lower()",
          text: "The same text in small letters, so `EMPTY` becomes `empty` and matches.",
        },
        {
          code: "word in plan.lower()",
          text: "`True` if the word appears anywhere in the text, `False` if not.",
        },
        {
          code: 'for word in ["st.chat_message", "empty", "test"]:',
          block: "for loop",
          text: "Checks three words, one at a time.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>st.chat_message</Code> and <Code>empty</Code> are in the plan: <Code>True</Code>.
        </ListItem>
        <ListItem>
          <Code>test</Code> is not: <Code>False</Code>. The plan says nothing about trying it.
        </ListItem>
      </UnorderedList>

      <CodeBlock code={`note = "Ama will buy Rice, oil and tomatoes."
for word in ["rice", "oil", "salt"]:
    print(word, "->", "yes" if word in note.lower() else "missing")
# expected output: rice -> yes, oil -> yes, salt -> missing (one per line)`} />
      <PracticeCell labId={30} cellId="concept-3" code={`note = "Ama will buy Rice, oil and tomatoes."
for word in ["rice", "oil", "salt"]:
    print(word, "->", "yes" if word in note.lower() else "missing")
# expected output: rice -> yes, oil -> yes, salt -> missing (one per line)`} expectedOutput={`rice -> yes
oil -> yes
salt -> missing`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>note.lower()</Code> turns <Code>Rice</Code> into <Code>rice</Code>, so it matches.
        </ListItem>
        <ListItem>
          <Code>"yes" if ... else "missing"</Code> picks one of two words: <Code>"yes"</Code> when the check is true, <Code>"missing"</Code> when it is not.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> rice and oil are there, salt is missing. Try adding{" "}
        <Code>"tomatoes"</Code> to the list. You should see a fourth line, <Code>tomatoes -&gt; yes</Code>.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: you stay the reviewer</Heading>
      <Text>
        Before and after it works, an Antigravity agent shows you <b>Artifacts</b>. These are
        things written for you to read:
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          An <b>implementation plan</b>: what it will change, before it changes anything.
        </ListItem>
        <ListItem>
          A <b>walkthrough</b>: what it did and how it checked it, after the work.
        </ListItem>
        <ListItem>
          <b>Code changes</b> (each change is called a <b>diff</b>), plus <b>screenshots</b> and <b>browser recordings</b> when it tested a page.
        </ListItem>
        <ListItem>
          You can leave a comment on a plan to steer the agent. With the review setting on{" "}
          <b>Request review</b>, which Google recommends, the agent stops and waits for you before it
          goes ahead.
        </ListItem>
        <ListItem>
          Why not just accept? The agent can skip a criterion, change files that are out of scope,
          or write a key into the code, and still say "done" with confidence. Compare each Artifact
          with your acceptance criteria. Approve only when every one is covered. Otherwise, comment.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example. An agent's plan for the About Ada task from Idea 1 is checked
        against four criteria: the three from the task, plus "tried in the app". Each criterion has
        a few key words that would show it is covered.
      </Text>
      <RunnableExample labId={30} code={`PLAN = """Implementation plan: About Ada box
1. Add st.sidebar.header("About Ada") above the Clear chat button.
2. Under it, show PROFILE["work"] and PROFILE["hobby"] with st.sidebar.write.
3. Run streamlit run app.py and look at the sidebar.
Files: app.py"""

CRITERIA = {
    "sidebar heading says About Ada": ['"about ada"'],
    "shows her work and hobby": ['profile["hobby"]'],
    "Clear chat still works": ["clear chat still", "clear chat works"],
    "tried in the app": ["streamlit run"],
}


def coverage(plan, criteria):
    text = plan.lower()
    rows = []
    for name, keywords in criteria.items():
        covered = any(word in text for word in keywords)
        rows.append((name, covered))
    return rows


rows = coverage(PLAN, CRITERIA)
for name, covered in rows:
    print(("covered" if covered else "MISSING") + " | " + name)
missing = [name for name, covered in rows if not covered]
if missing:
    print("Decision: comment - please add:", ", ".join(missing))
else:
    print("Decision: approve")`} hints={[
        {
          code: 'PLAN = """Implementation plan: About Ada box',
          text: "The agent's implementation plan, as text. In Antigravity you read it in the Artifacts view.",
        },
        {
          code: "CRITERIA = {",
          text:
            "Your acceptance criteria. Each name points to a list of key words. If any of them appears " +
            "in the plan, that criterion counts as covered.",
        },
        {
          code: "def coverage(plan, criteria):",
          block: "function",
          text:
            "You give it the plan and the criteria. It gives back a list of pairs `(name, covered)`, " +
            "like `[('tried in the app', True)]`.",
        },
        {
          code: "for name, keywords in criteria.items():",
          block: "for loop",
          text: "Goes through each criterion with its list of key words.",
        },
        {
          code: "any(word in text for word in keywords)",
          text: "`True` if at least one key word is in the plan.",
        },
        {
          code: "missing = [name for name, covered in rows if not covered]",
          text: "The names of the criteria the plan does not cover.",
        },
        {
          code: '", ".join(missing)',
          text: "Glues the missing names into one line with `, ` between them.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The plan covers the heading, the work and hobby, and trying the app.
        </ListItem>
        <ListItem>
          It names the Clear chat button, but never says it checks that the button still works. That criterion is <Code>MISSING</Code>.
        </ListItem>
        <ListItem>
          The decision is to comment, not approve. Key words are only a quick first pass. You still read the plan yourself, but the table tells you where to look.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> The box below starts empty. Write the code that does these steps, then press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Copy <Code>coverage</Code> from the worked example above, exactly as it is.
        </ListItem>
        <ListItem>
          Set <Code>PLAN</Code> to a three-quoted string with these four lines: <Code>Implementation plan: Download chat button</Code>, <Code>1. Add st.sidebar.download_button labelled "Download chat".</Code>, <Code>2. Turn st.session_state.messages into text, one line per message.</Code> and <Code>3. Name the file chat.txt.</Code>
        </ListItem>
        <ListItem>
          Set <Code>CRITERIA</Code> to a dict with four entries, in this order: <Code>"button says Download chat"</Code> with <Code>['"download chat"']</Code>, <Code>"one line per message"</Code> with <Code>["one line per message"]</Code>, <Code>"file is chat.txt"</Code> with <Code>["chat.txt"]</Code>, and <Code>"tried in the app"</Code> with <Code>["streamlit run"]</Code>.
        </ListItem>
        <ListItem>
          Set <Code>rows = coverage(PLAN, CRITERIA)</Code>. Loop over it and print each row like the worked example.
        </ListItem>
        <ListItem>
          Make the <Code>missing</Code> list and print the decision, exactly like the worked example.
        </ListItem>
      </OrderedList>
      <PracticeCell labId={30} cellId="topic-3" withHint code={`def coverage(plan, criteria):
    text = plan.lower()
    rows = []
    for name, keywords in criteria.items():
        covered = any(word in text for word in keywords)
        rows.append((name, covered))
    return rows


PLAN = """Implementation plan: Download chat button
1. Add st.sidebar.download_button labelled "Download chat".
2. Turn st.session_state.messages into text, one line per message.
3. Name the file chat.txt."""

CRITERIA = {
    "button says Download chat": ['"download chat"'],
    "one line per message": ["one line per message"],
    "file is chat.txt": ["chat.txt"],
    "tried in the app": ["streamlit run"],
}

rows = coverage(PLAN, CRITERIA)
for name, covered in rows:
    print(("covered" if covered else "MISSING") + " | " + name)
missing = [name for name, covered in rows if not covered]
if missing:
    print("Decision: comment - please add:", ", ".join(missing))
else:
    print("Decision: approve")`} expectedOutput={`covered | button says Download chat
covered | one line per message
covered | file is chat.txt
MISSING | tried in the app
Decision: comment - please add: tried in the app`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`covered | button says Download chat
covered | one line per message
covered | file is chat.txt
MISSING | tried in the app
Decision: comment - please add: tried in the app`}</Text>
      <Text>If your output is different, compare your lines with these one by one.</Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          After <Code>.lower()</Code> the plan holds <Code>"download chat"</Code> with its quote marks, <Code>one line per message</Code> and <Code>chat.txt</Code>, so the first three criteria are covered.
        </ListItem>
        <ListItem>
          The plan never says it will run <Code>streamlit run app.py</Code> and try the button, so the last criterion is <Code>MISSING</Code>.
        </ListItem>
        <ListItem>
          One criterion is missing, so the decision is to comment and ask for it, not to approve.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        The project's setup cell holds an agent's implementation plan for the welcome message
        task, and five acceptance criteria like the ones you wrote in the exercise. After your
        rules file passes its checks, the check prints a coverage table just like this one. One
        criterion is missing. Your last step is to decide what comment you would leave before you
        approve.
      </Text>
      <Text>
        That is the whole course in one loop: you know how the model works inside, you can write
        the prompt, the rules and the checks, and you review what comes back. The agent types fast.
        You decide what is right.
      </Text>

      <Heading as="h3" size="sm">Further reading</Heading>
      <Text>
        Google Developers Blog:{" "}
        <Link href="https://developers.googleblog.com/build-with-google-antigravity-our-new-agentic-development-platform/" isExternal color="blue.500">
          Build with Google Antigravity, our new agentic development platform
        </Link>
      </Text>
      <Text>
        Antigravity docs:{" "}
        <Link href="https://antigravity.google/docs/rules" isExternal color="blue.500">
          Rules
        </Link>
      </Text>
    </FlatReadingPager>
  );
}
