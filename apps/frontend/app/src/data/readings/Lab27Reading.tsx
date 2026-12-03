import { Heading, Link, OrderedList, UnorderedList } from "@chakra-ui/react";
import { FlatReadingPager } from "../../components/readingLayout";
import { Code, ListItem, RunSubmitKeys, Text } from "../../components/prose";

import { CodeBlock } from "../../components/CodeBlock";
import { PracticeCell } from "../../components/PracticeCell";
import { CodeHint } from "../../components/codeHints";
import { RunnableExample } from "../../components/RunnableExample";

const MINI_HINTS: CodeHint[] = [
  {
    code: "%%writefile mini.md",
    text:
      "The first line of the cell. It saves everything below it into a file called `mini.md` instead of " +
      "running it as Python. You get the message `Writing mini.md`.",
  },
  { code: "# Ama's evening", text: "One `#` and a space make the **title** of the file, the biggest heading." },
  { code: "## Hook", text: "Two `##` and a space make a **section heading**. The lines under it belong to this section." },
  { code: "## Problem", text: "The next section heading. The Hook section ends here and the Problem section starts." },
  { code: "Ama marks 120 tests every week.", text: "A plain line of text. It belongs to the section above it, the Hook." },
];

const SECTIONS_CHECK = `ORDER = ["Hook", "Problem", "Stakes", "Solution", "Proof", "Call to action"]


def read_sections(path):
    sections = {}
    name = None
    for line in open(path, encoding="utf-8").read().splitlines():
        if line.startswith("## "):
            name = line[3:].strip()
            sections[name] = ""
        elif name is not None and line.strip():
            sections[name] = (sections[name] + " " + line.strip()).strip()
    return sections


sections = read_sections("bakery.md")
names = list(sections)
assert names == ORDER, "the sections should be " + str(ORDER) + ", got " + str(names)
for name, text in sections.items():
    assert text, "the " + name + " section is empty"
    print(name, "->", len(text.split()), "words")
print("All checks passed.")`;

const CLEAR_CHECK = `JARGON = ["leverage", "synergy", "llm", "llms", "embedding", "embeddings", "api", "seamless"]

lines = [line.strip() for line in open("clear.md", encoding="utf-8").read().splitlines()]
text = " ".join(line for line in lines if line and not line.startswith("#"))
sentences = [s.strip() for s in text.replace("!", ".").replace("?", ".").split(".") if s.strip()]
assert sentences, "clear.md has no sentences under its heading"
words = [w.strip(".,!?:;").lower() for w in text.split()]
average = round(len(words) / len(sentences), 1)
jargon = [w for w in words if w in JARGON]
print("sentences:", len(sentences))
print("words per sentence:", average)
print("jargon:", jargon)
assert not jargon, "cut these jargon words or explain them in plain words: " + str(jargon)
assert average <= 15, "your sentences are long - aim for 15 words or fewer on average"
assert any(ch.isdigit() for ch in text), "add one real number, like 40 questions or 3 seconds"
print("All checks passed.")`;

export function Lab27Reading() {
  return (
    <FlatReadingPager>
      <Heading as="h2" size="md">Storytelling: three ideas for telling the story of your twin</Heading>
      <Text>
        You built a twin. Now you get two minutes, on a stage or in a video, to make people care
        about it. A list of features does not do that. A <b>story</b> does: a real person, a real
        problem, and how your twin helps.
      </Text>
      <Text>
        In this lab you write your story as a <b>Markdown</b> file. Markdown is plain text with a
        few small marks for layout. For example, a line <Code>## Hook</Code> becomes a heading.
        Then Python measures your story, like a coach with a stopwatch.
      </Text>
      <Text>
        Cells in this course run Python. A cell whose first line is{" "}
        <Code>%%writefile story.md</Code> is different: it saves the rest of the cell into a file
        called <Code>story.md</Code>, and you see the message <Code>Writing story.md</Code>. A
        Python cell can then read that file back and check it. Three ideas do the work:
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <b>Story structure</b> - six parts in a fixed order: hook, problem, stakes, solution,
          proof, call to action
        </ListItem>
        <ListItem>
          <b>Timing</b> - count the words, turn them into seconds, fit a 2-minute slot
        </ListItem>
        <ListItem>
          <b>Clarity</b> - short sentences, no jargon, one real number
        </ListItem>
      </UnorderedList>

      <Heading as="h3" size="sm">Idea 1: a story has six parts in a fixed order</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain Markdown</Heading>
      <Text>
        In Markdown, a line that starts with <Code>#</Code> and a space is the title. A line that
        starts with <Code>##</Code> and a space is a <b>section heading</b>. Every line under a
        heading belongs to that section, until the next heading. Run this cell to save a tiny
        story into <Code>mini.md</Code>:
      </Text>
      <RunnableExample labId={27} code={`%%writefile mini.md
# Ama's evening

## Hook
Ama marks 120 tests every week.

## Problem
Her students text her the same questions every night.`} hints={MINI_HINTS} />
      <Text>
        Now this Python cell reads the file back. <Code>splitlines()</Code> cuts the text into a
        list of lines, and <Code>line.startswith("## ")</Code> is <Code>True</Code> only for the
        section headings.
      </Text>
      <RunnableExample labId={27} code={`text = open("mini.md").read()
for line in text.splitlines():
    if line.startswith("## "):
        print("section:", line[3:])`} hints={[
        { code: 'open("mini.md").read()', text: "Opens the file the cell above wrote and gives back all its text as one string." },
        {
          code: "for line in text.splitlines():",
          block: "for loop",
          text: "`splitlines()` cuts the text at each new line, so the loop sees one line at a time.",
        },
        {
          code: 'line.startswith("## ")',
          text: "`True` if the line begins with `## `, so only the section headings pass.",
        },
        {
          code: "line[3:]",
          text: "A **slice** that skips the first 3 characters (`## `) and keeps the name, like `Hook`.",
        },
      ]} />
      <Text>
        You should see <Code>section: Hook</Code> and <Code>section: Problem</Code>. The title line
        has only one <Code>#</Code>, so it is skipped.
      </Text>

      <CodeBlock code={`%%writefile plan.md
# Kofi's pitch

## Hook
Kofi gets 50 messages a day.

## Problem
He answers the same five questions again and again.

## Stakes
He has no time left to build new things.`} />
      <Text>
        Type the cell above into the box below. When you run it, this Python check runs by itself
        right after your cell. It reads <Code>plan.md</Code> back and lists its sections:
      </Text>
      <CodeBlock code={`text = open("plan.md").read()
headings = []
for line in text.splitlines():
    if line.startswith("## "):
        headings.append(line[3:])
print(headings)
print(len(headings), "sections")`} />
      <PracticeCell labId={27} cellId="concept-1" code={`%%writefile plan.md
# Kofi's pitch

## Hook
Kofi gets 50 messages a day.

## Problem
He answers the same five questions again and again.

## Stakes
He has no time left to build new things.`} check={`text = open("plan.md").read()
headings = []
for line in text.splitlines():
    if line.startswith("## "):
        headings.append(line[3:])
print(headings)
print(len(headings), "sections")`} expectedOutput={`['Hook', 'Problem', 'Stakes']
3 sections`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The first line, <Code>%%writefile plan.md</Code>, saves the rest of the cell into a file
          called <Code>plan.md</Code>.
        </ListItem>
        <ListItem>
          The check then reads the file and keeps every line that starts with <Code>## </Code>,
          without those first 3 characters.
        </ListItem>
        <ListItem>
          It prints the list of section names, then how many there are: 3.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> <Code>['Hook', 'Problem', 'Stakes']</Code> and{" "}
        <Code>3 sections</Code>. Try adding a <Code>## Solution</Code> heading at the end with one
        line under it. You should see 4 sections.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: the six-part story behind a good demo</Heading>
      <Text>
        Many pitch and demo talks follow the same shape. Each part has one job, and the order
        matters:
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <b>Hook</b>: one surprising fact or question. People decide in the first few seconds if
          they will listen.
        </ListItem>
        <ListItem>
          <b>Problem</b>: a real person with a real pain. "Ama the teacher gets 40 messages every
          night" sticks. "Teachers are busy" does not.
        </ListItem>
        <ListItem>
          <b>Stakes</b>: what happens if nothing changes. This is why anyone should care now.
        </ListItem>
        <ListItem>
          <b>Solution</b>: your product, in plain words. It only comes now, once the listener feels
          the problem.
        </ListItem>
        <ListItem>
          <b>Proof</b>: something real, like a moment from the demo or a number.
        </ListItem>
        <ListItem>
          <b>Call to action</b>: the one thing you want the listener to do next.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example about a different product, a bus-times bot. First the story, saved
        with <Code>%%writefile</Code>:
      </Text>
      <RunnableExample labId={27} code={`%%writefile demo.md
# Bus bot

## Hook
Kwame waited 50 minutes for a bus last Monday.

## Problem
The bus times at his stop are never posted.

## Stakes
He was late for work three times this month.

## Solution
Our bot tells him when the next bus comes.

## Proof
In the test, it was right 9 times out of 10.

## Call to action
Try the bot at your own stop today.`} hints={[
        { code: "%%writefile demo.md", text: "Saves the rest of the cell into `demo.md`. You see `Writing demo.md`." },
        { code: "## Hook", text: "The hook: one surprising fact about a real person, Kwame, in one short line." },
        { code: "## Problem", text: "The pain, told about Kwame, not about \"people\" in general." },
        { code: "## Stakes", text: "What it costs him if nothing changes: being late for work." },
        { code: "## Solution", text: "Only now does the product appear, in plain words." },
        { code: "## Proof", text: "A number from a real test: 9 times out of 10." },
        { code: "## Call to action", text: "One clear next step for the listener." },
      ]} />
      <Text>
        Then a Python cell reads the file into a dict of sections and checks the order:
      </Text>
      <RunnableExample labId={27} code={`ORDER = ["Hook", "Problem", "Stakes", "Solution", "Proof", "Call to action"]


def read_sections(path):
    sections = {}
    name = None
    for line in open(path, encoding="utf-8").read().splitlines():
        if line.startswith("## "):
            name = line[3:].strip()
            sections[name] = ""
        elif name is not None and line.strip():
            sections[name] = (sections[name] + " " + line.strip()).strip()
    return sections


sections = read_sections("demo.md")
print("in order:", list(sections) == ORDER)
for name, text in sections.items():
    print(name, "->", len(text.split()), "words")`} hints={[
        {
          code: "ORDER = [",
          text: "The six section names, in the order a good story tells them.",
        },
        {
          code: "def read_sections(path):",
          block: "function",
          text:
            "You give it a file name. You get back a dict from each section name to its text, like " +
            "`{\"Hook\": \"Kwame waited ...\", ...}`. A dict keeps the order things were added.",
        },
        {
          code: "for line in open(path, encoding=\"utf-8\").read().splitlines():",
          block: "for loop",
          text:
            "Goes through the file one line at a time. A heading starts a new section. Any other line " +
            "with text is added to the current section.",
        },
        {
          code: "name = None",
          text: "`None` means \"no section yet\". Lines before the first `##` heading, like the title, are skipped.",
        },
        {
          code: "sections[name] = \"\"",
          text: "A new section starts with empty text.",
        },
        {
          code: "line.strip()",
          text: "`strip()` cuts spaces from both ends. An empty line becomes `\"\"`, which counts as `False`, so it is skipped.",
        },
        {
          code: "list(sections) == ORDER",
          text: "`list(sections)` gives the section names in file order. `True` only if they match `ORDER` exactly.",
        },
        {
          code: "len(text.split())",
          text: "`split()` cuts the text at spaces into a list of words. `len` counts them.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>read_sections</Code> turns the file into a dict. The keys are the section names, in
          file order. The values are the lines of each section joined into one string.
        </ListItem>
        <ListItem>
          <Code>list(sections) == ORDER</Code> is <Code>True</Code>, so all six parts are there and in
          the right order.
        </ListItem>
        <ListItem>
          The loop prints how many words each section has. Every section is short: 8 to 11 words.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> The box below starts empty. Write the cell that does these steps, then press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Write <Code>%%writefile bakery.md</Code> as the first line.
        </ListItem>
        <ListItem>
          Write the title line <Code># Bread app</Code>, then an empty line.
        </ListItem>
        <ListItem>
          Write six sections. Each is a heading line, the one line of text below it, then an empty line:{" "}
          <Code>## Hook</Code> with <Code>Ada bakes 300 loaves before sunrise.</Code>
        </ListItem>
        <ListItem>
          <Code>## Problem</Code> with <Code>She never knows how many loaves will sell.</Code>
        </ListItem>
        <ListItem>
          <Code>## Stakes</Code> with <Code>Each week she throws away 40 loaves.</Code>
        </ListItem>
        <ListItem>
          <Code>## Solution</Code> with <Code>Our app guesses tomorrow's sales from past weeks.</Code>
        </ListItem>
        <ListItem>
          <Code>## Proof</Code> with <Code>Last month her waste fell to 10 loaves a week.</Code>
        </ListItem>
        <ListItem>
          <Code>## Call to action</Code> with <Code>Ask your local baker to try it.</Code>
        </ListItem>
      </OrderedList>
      <Text>
        When you run your cell, this check runs by itself right after it. It uses the same{" "}
        <Code>read_sections</Code> as the worked example:
      </Text>
      <CodeBlock code={SECTIONS_CHECK} />
      <PracticeCell labId={27} cellId="topic-1" withHint code={`%%writefile bakery.md
# Bread app

## Hook
Ada bakes 300 loaves before sunrise.

## Problem
She never knows how many loaves will sell.

## Stakes
Each week she throws away 40 loaves.

## Solution
Our app guesses tomorrow's sales from past weeks.

## Proof
Last month her waste fell to 10 loaves a week.

## Call to action
Ask your local baker to try it.`} check={`ORDER = ["Hook", "Problem", "Stakes", "Solution", "Proof", "Call to action"]


def read_sections(path):
    sections = {}
    name = None
    for line in open(path, encoding="utf-8").read().splitlines():
        if line.startswith("## "):
            name = line[3:].strip()
            sections[name] = ""
        elif name is not None and line.strip():
            sections[name] = (sections[name] + " " + line.strip()).strip()
    return sections


sections = read_sections("bakery.md")
names = list(sections)
assert names == ORDER, "the sections should be " + str(ORDER) + ", got " + str(names)
for name, text in sections.items():
    assert text, "the " + name + " section is empty"
    print(name, "->", len(text.split()), "words")
print("All checks passed.")`} expectedOutput={`Hook -> 6 words
Problem -> 8 words
Stakes -> 7 words
Solution -> 8 words
Proof -> 10 words
Call to action -> 7 words
All checks passed.`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`Hook -> 6 words
Problem -> 8 words
Stakes -> 7 words
Solution -> 8 words
Proof -> 10 words
Call to action -> 7 words
All checks passed.`}</Text>
      <Text>
        If your output is different, compare your lines with these one by one. An error that says{" "}
        <Code>the sections should be ...</Code> means a heading is missing, misspelled or in the
        wrong place. Check the capital letters and the space after <Code>##</Code>.
      </Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The six headings match <Code>ORDER</Code> exactly, so the first check passes.
        </ListItem>
        <ListItem>
          Each section has one line, so none is empty. The loop prints its word count.
        </ListItem>
        <ListItem>
          The title <Code># Bread app</Code> comes before the first <Code>##</Code>, so it is not in
          any section.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        The exercise gives you <Code>pitch.md</Code> with the same six headings, each with a{" "}
        <Code>TODO</Code> line. You replace each <Code>TODO</Code> with a few sentences about Ama, a
        busy teacher, and her twin. Its check reads the sections the same way. It stops with a clear
        message if a heading is missing, out of order, empty, or still says <Code>TODO</Code>.
      </Text>
      <Text>
        In the project you write all six sections about <b>your own</b> twin, in{" "}
        <Code>story.md</Code>.
      </Text>

      <Heading as="h3" size="sm">Idea 2: timing: words become seconds</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain Python</Heading>
      <Text>
        When people speak calmly on stage, they say about <b>130 words per minute</b>. So a text of
        260 words takes 2 minutes. To get seconds, divide the words by 130 and multiply by 60.{" "}
        <Code>round</Code> then gives a whole number, like <Code>round(2.8)</Code> gives{" "}
        <Code>3</Code>.
      </Text>
      <RunnableExample labId={27} code={`words = 260
minutes = words / 130
seconds = round(words / 130 * 60)
print(minutes, "minutes")
print(seconds, "seconds")`} hints={[
        { code: "words / 130", text: "Words divided by words per minute gives minutes: 260 / 130 is `2.0`." },
        { code: "* 60", text: "There are 60 seconds in a minute, so this turns minutes into seconds." },
        { code: "round(", text: "`round` gives back the nearest whole number, like `round(4.2)` gives `4`." },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          260 words at 130 words per minute is <Code>2.0</Code> minutes.
        </ListItem>
        <ListItem>
          2 minutes times 60 is <Code>120</Code> seconds. That is a whole 2-minute slot.
        </ListItem>
      </UnorderedList>

      <CodeBlock code={`hook = "Ama marks 120 tests every week."
words = len(hook.split())
seconds = round(words / 130 * 60)
print(words, "words")      # expected output: 6 words
print(seconds, "seconds")  # expected output: 3 seconds`} />
      <PracticeCell labId={27} cellId="concept-2" code={`hook = "Ama marks 120 tests every week."
words = len(hook.split())
seconds = round(words / 130 * 60)
print(words, "words")      # expected output: 6 words
print(seconds, "seconds")  # expected output: 3 seconds`} expectedOutput={`6 words
3 seconds`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>hook.split()</Code> cuts the sentence at the spaces into 6 words.{" "}
          <Code>120</Code> counts as a word too.
        </ListItem>
        <ListItem>
          6 / 130 * 60 is about 2.77, and <Code>round</Code> makes it <Code>3</Code>.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> <Code>6 words</Code> and <Code>3 seconds</Code>. Try a longer
        hook, like <Code>"Every single week, Ama sits at her kitchen table and marks 120 tests."</Code>.
        You should see 13 words and 6 seconds.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: a 2-minute slot and a short hook</Heading>
      <Text>
        Demo days, meetups and video intros often give you about 2 minutes. That is about 260
        spoken words, for the whole story.
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          We read faster than we speak, so a script that looks short often runs over. Counting is
          more honest than guessing.
        </ListItem>
        <ListItem>
          The hook has the hardest job, so keep it short. 25 words take about 12 seconds. Longer
          than that and people stop listening before you get to the point.
        </ListItem>
        <ListItem>
          Spend most of your time on the problem, the solution and the proof. A rough plan: hook
          10 seconds, problem 25, stakes 15, solution 30, proof 25, call to action 10. That is 115
          seconds, with a little room to breathe.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example. Two small functions count words and seconds. A loop prints a
        timing table for part of the bus-bot story, then the total and a check on the hook.
      </Text>
      <RunnableExample labId={27} code={`def count_words(text):
    return len(text.split())


def seconds_for(text):
    return round(count_words(text) / 130 * 60)


talk = {
    "Hook": "Kwame waited 50 minutes for a bus last Monday.",
    "Problem": "The bus times at his stop are never posted, so he just stands and hopes.",
    "Solution": "Our bot tells him when the next bus comes.",
}
total = 0
for name, text in talk.items():
    seconds = seconds_for(text)
    total = total + seconds
    print(f"{name:<10}{count_words(text):>3} words{seconds:>4} s")
print("total:", total, "s of 120 -> fits:", total <= 120)
print("hook is short:", count_words(talk["Hook"]) <= 25)`} hints={[
        {
          code: "def count_words(text):",
          block: "function",
          text: "You give it a text. You get back how many words it has, like `count_words(\"a b c\")` gives `3`.",
        },
        {
          code: "def seconds_for(text):",
          block: "function",
          text: "You give it a text. You get back how many seconds it takes to say, at 130 words per minute.",
        },
        {
          code: "talk = {",
          text: "A dict from each section name to its text. Here only three sections, to keep it short.",
        },
        {
          code: "for name, text in talk.items():",
          block: "for loop",
          text: "`.items()` gives each name and its text as a pair. The loop adds up the seconds and prints one row per section.",
        },
        {
          code: "{name:<10}",
          text: "In an f-string, `:<10` pads the name with spaces to 10 characters, lined up on the left. This makes the columns line up.",
        },
        {
          code: "{count_words(text):>3}",
          text: "`:>3` pads the number to 3 characters, lined up on the right, so the numbers line up under each other.",
        },
        {
          code: "total <= 120",
          text: "`True` if the whole talk fits in 2 minutes (120 seconds).",
        },
        {
          code: "count_words(talk[\"Hook\"]) <= 25",
          text: "`True` if the hook has 25 words or fewer, so it takes about 12 seconds or less.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Each row shows a section, its words and its seconds. The f-string padding lines the
          columns up, like a table.
        </ListItem>
        <ListItem>
          The problem has the most words, 15, so it takes the most time, 7 seconds.
        </ListItem>
        <ListItem>
          The total is 15 seconds, far below 120, and the hook has only 9 words.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> The box below starts empty. Write the code that does these steps, then press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Copy <Code>count_words</Code> and <Code>seconds_for</Code> from the worked example above, exactly as they are.
        </ListItem>
        <ListItem>
          Make a dict called <Code>pitch</Code> with four items, in this order:{" "}
          <Code>"Hook"</Code>: <Code>"Ada bakes 300 loaves before sunrise."</Code>,{" "}
          <Code>"Problem"</Code>: <Code>"She never knows how many loaves will sell, so she guesses every night."</Code>,{" "}
          <Code>"Stakes"</Code>: <Code>"Each week she throws away 40 loaves."</Code>,{" "}
          <Code>"Proof"</Code>: <Code>"Last month her waste fell to 10 loaves a week."</Code>
        </ListItem>
        <ListItem>
          Set <Code>total = 0</Code>. Loop with <Code>for name, text in pitch.items():</Code>. In each pass, set{" "}
          <Code>seconds = seconds_for(text)</Code>, add it to <Code>total</Code>, and print{" "}
          <Code>{`f"{name:<10}{count_words(text):>3} words{seconds:>4} s"`}</Code>.
        </ListItem>
        <ListItem>
          After the loop, print <Code>"total:"</Code>, <Code>total</Code>, <Code>"s of 120 -&gt; fits:"</Code> and{" "}
          <Code>total &lt;= 120</Code>.
        </ListItem>
        <ListItem>
          Last, print <Code>"hook is short:"</Code> and <Code>count_words(pitch["Hook"]) &lt;= 25</Code>.
        </ListItem>
      </OrderedList>
      <PracticeCell labId={27} cellId="topic-2" withHint code={`def count_words(text):
    return len(text.split())


def seconds_for(text):
    return round(count_words(text) / 130 * 60)


pitch = {
    "Hook": "Ada bakes 300 loaves before sunrise.",
    "Problem": "She never knows how many loaves will sell, so she guesses every night.",
    "Stakes": "Each week she throws away 40 loaves.",
    "Proof": "Last month her waste fell to 10 loaves a week.",
}
total = 0
for name, text in pitch.items():
    seconds = seconds_for(text)
    total = total + seconds
    print(f"{name:<10}{count_words(text):>3} words{seconds:>4} s")
print("total:", total, "s of 120 -> fits:", total <= 120)
print("hook is short:", count_words(pitch["Hook"]) <= 25)`} expectedOutput={`Hook        6 words   3 s
Problem    13 words   6 s
Stakes      7 words   3 s
Proof      10 words   5 s
total: 17 s of 120 -> fits: True
hook is short: True`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`Hook        6 words   3 s
Problem    13 words   6 s
Stakes      7 words   3 s
Proof      10 words   5 s
total: 17 s of 120 -> fits: True
hook is short: True`}</Text>
      <Text>If your output is different, compare your lines with these one by one. Count the spaces too: they come from the f-string padding.</Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The problem has 13 words, the most, so it takes the most time: 13 / 130 * 60 is 6 seconds.
        </ListItem>
        <ListItem>
          The four sections add up to 3 + 6 + 3 + 5 = 17 seconds, far below 120.
        </ListItem>
        <ListItem>
          The hook has 6 words, well under 25, so it is short.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        The exercise check prints this same kind of timing table for <Code>pitch.md</Code>, with a{" "}
        <Code>Total</Code> row at the bottom. It fails if the total is over 120 seconds, or if the
        hook has more than 25 words. The project check prints the table for your own{" "}
        <Code>story.md</Code>, so you can see which section to cut if you run over.
      </Text>

      <Heading as="h3" size="sm">Idea 3: clarity: short sentences, plain words, one real number</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain Python</Heading>
      <Text>
        A rough way to find sentences: turn every <Code>!</Code> and <Code>?</Code> into a{" "}
        <Code>.</Code>, then split at the dots. Pieces that are empty after{" "}
        <Code>strip()</Code> are dropped. <Code>any(...)</Code> gives back <Code>True</Code> if at
        least one item is true, so <Code>any(ch.isdigit() for ch in text)</Code> asks "is there a
        digit anywhere?".
      </Text>
      <RunnableExample labId={27} code={`text = "Ama is busy. She marks 40 tests every night!"
sentences = [s.strip() for s in text.replace("!", ".").replace("?", ".").split(".") if s.strip()]
print(sentences)
print(len(sentences), "sentences")
print("has a number:", any(ch.isdigit() for ch in text))`} hints={[
        {
          code: 'text.replace("!", ".").replace("?", ".")',
          text: "Turns every `!` and `?` into a `.`, so one split at the dots finds the ends of all sentences.",
        },
        {
          code: '.split(".")',
          text: "Cuts the text at each dot. The last piece, after the final dot, is an empty string.",
        },
        {
          code: "if s.strip()",
          text: "Keeps only pieces that still have text after `strip()`, so the empty piece is dropped.",
        },
        {
          code: "any(ch.isdigit() for ch in text)",
          text: "Looks at each character. `isdigit()` is `True` for `0` to `9`. `any` is `True` if at least one is a digit.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The text has two sentences, so you get a list of 2 strings, without the dots.
        </ListItem>
        <ListItem>
          The <Code>40</Code> holds digits, so <Code>has a number</Code> is <Code>True</Code>.
        </ListItem>
      </UnorderedList>

      <CodeBlock code={`text = "Kofi codes. He fixes 12 bugs a day. Then he sleeps."
sentences = [s.strip() for s in text.replace("!", ".").replace("?", ".").split(".") if s.strip()]
words = len(text.split())
print(len(sentences), "sentences")                   # expected output: 3 sentences
print(round(words / len(sentences), 1), "words per sentence")  # expected output: 3.7 words per sentence`} />
      <PracticeCell labId={27} cellId="concept-3" code={`text = "Kofi codes. He fixes 12 bugs a day. Then he sleeps."
sentences = [s.strip() for s in text.replace("!", ".").replace("?", ".").split(".") if s.strip()]
words = len(text.split())
print(len(sentences), "sentences")                   # expected output: 3 sentences
print(round(words / len(sentences), 1), "words per sentence")  # expected output: 3.7 words per sentence`} expectedOutput={`3 sentences
3.7 words per sentence`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Splitting at the dots gives 3 sentences with text in them.
        </ListItem>
        <ListItem>
          The whole text has 11 words. 11 / 3 is 3.666..., and <Code>round(..., 1)</Code> keeps one
          decimal place: <Code>3.7</Code>.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> <Code>3 sentences</Code> and{" "}
        <Code>3.7 words per sentence</Code>. Try joining the last two sentences with "and" instead
        of a dot. You should see 2 sentences and 6.0 words per sentence.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: plain words win</Heading>
      <Text>
        A listener cannot scroll back. If they miss a word, it is gone. Three habits keep them with
        you:
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <b>Short sentences.</b> Aim for 15 words or fewer on average when you speak. Break any
          sentence over 25 words into two.
        </ListItem>
        <ListItem>
          <b>No jargon.</b> Jargon is words only experts know, like "LLM", "embedding", or empty
          business words like "leverage" and "synergy". Cut them, or explain them: say "a chatbot
          that speaks as me", not "an LLM agent".
        </ListItem>
        <ListItem>
          <b>Show, don't tell.</b> "It saves time" tells. "It answered 40 questions while Ama slept"
          shows. One real number gives the listener a picture.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example. A function prints a small clarity report for a text. It runs on
        a "before" text full of jargon, then on an "after" text that says the same thing plainly.
      </Text>
      <RunnableExample labId={27} code={`JARGON = ["leverage", "synergy", "llm", "llms", "embedding", "embeddings", "api", "seamless"]


def split_sentences(text):
    text = text.replace("!", ".").replace("?", ".")
    return [s.strip() for s in text.split(".") if s.strip()]


def clarity_report(text):
    sentences = split_sentences(text)
    words = [w.strip(".,!?:;").lower() for w in text.split()]
    average = round(len(words) / len(sentences), 1)
    jargon = [w for w in words if w in JARGON]
    print("words per sentence:", average)
    print("jargon:", jargon)
    print("has a number:", any(ch.isdigit() for ch in text))


before = "We leverage an LLM with embeddings to deliver seamless answers that save teachers a lot of time every single week of the term."
after = "Ama's twin answers her students at night. Last week it answered 40 questions while she slept."
for text in (before, after):
    clarity_report(text)
    print("-" * 10)`} hints={[
        {
          code: "JARGON = [",
          text: "A small list of words to avoid, all in small letters. Real style guides have longer lists.",
        },
        {
          code: "def split_sentences(text):",
          block: "function",
          text: "You give it a text. You get back a list of its sentences, like `[\"Ama is busy\", \"She marks tests\"]`.",
        },
        {
          code: "def clarity_report(text):",
          block: "function",
          text: "Prints three facts about a text: the average sentence length, any jargon words, and whether it holds a number.",
        },
        {
          code: 'w.strip(".,!?:;").lower()',
          text: "Cuts punctuation from both ends of the word and makes it small letters, so `LLM` matches `llm` in the list.",
        },
        {
          code: "len(words) / len(sentences)",
          text: "Words divided by sentences: the average number of words per sentence.",
        },
        {
          code: "[w for w in words if w in JARGON]",
          text: "Keeps every word that is in the jargon list.",
        },
        {
          code: "for text in (before, after):",
          block: "for loop",
          text: "Runs the report twice: once for the jargon text, once for the plain text.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The "before" text is one long sentence of 23 words, with 4 jargon words and no number. A
          listener hears noise.
        </ListItem>
        <ListItem>
          The "after" text has two short sentences, no jargon and a real number, 40. A listener can
          picture it.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> The box below starts empty. Write the cell that does these steps, then press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Write <Code>%%writefile clear.md</Code> as the first line.
        </ListItem>
        <ListItem>
          Write the heading line <Code>## Solution</Code>.
        </ListItem>
        <ListItem>
          On the next line, write this plain version of Ada's solution, as one line:{" "}
          <Code>Ada's app looks at her sales from past weeks. Each night it tells her how many loaves to bake. Last week she baked 260 and sold 255.</Code>
        </ListItem>
      </OrderedList>
      <Text>
        When you run your cell, this check runs by itself right after it. It joins every line that
        is not a heading and runs the same tests as <Code>clarity_report</Code>:
      </Text>
      <CodeBlock code={CLEAR_CHECK} />
      <PracticeCell labId={27} cellId="topic-3" withHint code={`%%writefile clear.md
## Solution
Ada's app looks at her sales from past weeks. Each night it tells her how many loaves to bake. Last week she baked 260 and sold 255.`} check={`JARGON = ["leverage", "synergy", "llm", "llms", "embedding", "embeddings", "api", "seamless"]

lines = [line.strip() for line in open("clear.md", encoding="utf-8").read().splitlines()]
text = " ".join(line for line in lines if line and not line.startswith("#"))
sentences = [s.strip() for s in text.replace("!", ".").replace("?", ".").split(".") if s.strip()]
assert sentences, "clear.md has no sentences under its heading"
words = [w.strip(".,!?:;").lower() for w in text.split()]
average = round(len(words) / len(sentences), 1)
jargon = [w for w in words if w in JARGON]
print("sentences:", len(sentences))
print("words per sentence:", average)
print("jargon:", jargon)
assert not jargon, "cut these jargon words or explain them in plain words: " + str(jargon)
assert average <= 15, "your sentences are long - aim for 15 words or fewer on average"
assert any(ch.isdigit() for ch in text), "add one real number, like 40 questions or 3 seconds"
print("All checks passed.")`} expectedOutput={`sentences: 3
words per sentence: 9.0
jargon: []
All checks passed.`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`sentences: 3
words per sentence: 9.0
jargon: []
All checks passed.`}</Text>
      <Text>
        If your output is different, compare your lines with these one by one. Make sure the three
        sentences are on one line, under the heading.
      </Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The heading starts with <Code>#</Code>, so it is left out. The three sentences have 9, 10
          and 8 words: 27 words, so 9.0 on average.
        </ListItem>
        <ListItem>
          None of the words is in <Code>JARGON</Code>, so the list is empty.
        </ListItem>
        <ListItem>
          The text holds the numbers 260 and 255, so the number check passes too.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        The exercise check fails if <Code>pitch.md</Code> uses a word from the jargon list, or has
        no number at all. The project check goes further. It prints the average sentence length of
        your whole story and flags any sentence over 25 words. Then it gives a verdict: ready to
        tell, or the list of things to fix first.
      </Text>
      <Text>
        Your twin is built from code you understand well. Your listeners do not. Tell them what it
        does for a real person, in words they already use.
      </Text>

      <Heading as="h3" size="sm">Further reading</Heading>
      <Text>
        Nancy Duarte (TED):{" "}
        <Link href="https://www.ted.com/talks/nancy_duarte_the_secret_structure_of_great_talks" isExternal color="blue.500">
          The secret structure of great talks
        </Link>
      </Text>
      <Text>
        GOV.UK:{" "}
        <Link href="https://www.gov.uk/guidance/content-design/writing-for-gov-uk" isExternal color="blue.500">
          Writing for GOV.UK (plain English and words to avoid)
        </Link>
      </Text>
    </FlatReadingPager>
  );
}
