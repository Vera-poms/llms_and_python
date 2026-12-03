import { Heading, Link, OrderedList, UnorderedList } from "@chakra-ui/react";
import { FlatReadingPager } from "../../components/readingLayout";
import { Code, ListItem, RunSubmitKeys, Text } from "../../components/prose";

import { CodeBlock } from "../../components/CodeBlock";
import { PracticeCell } from "../../components/PracticeCell";
import { CodeHint } from "../../components/codeHints";
import { RunnableExample } from "../../components/RunnableExample";

const TOOL_DICT_HINTS: CodeHint[] = [
  { code: "def greet(name):", block: "function", text: "A normal function. You give it a name, it gives back a hello line." },
  { code: "def shout(text):", block: "function", text: "Another normal function. It gives back the text in capital letters with a `!` on the end." },
  {
    code: "tools = {\"greet\": greet, \"shout\": shout}",
    text:
      "A **dict** (a lookup table of key and value pairs) where each key is a name and each value is " +
      "a function. No brackets after `greet`, so you store the function itself, not its result.",
  },
  {
    code: "tools[\"greet\"](\"Ama\")",
    text: "`tools[\"greet\"]` finds the function. The `(\"Ama\")` after it calls that function with `\"Ama\"`.",
  },
  { code: "name = \"shout\"", text: "The name of the function, kept as plain text in a variable." },
  { code: "tools[name](\"hi\")", text: "Calls the function whose name is in `name`. This is how an agent runs the tool the model picked." },
  { code: "list(tools)", text: "`list` on a dict gives you its keys: the tool names." },
];

export function Lab20Reading() {
  return (
    <FlatReadingPager>
      <Heading as="h2" size="md">Building AI agents: three Python ideas that let your twin use tools</Heading>
      <Text>
        So far your twin can only talk. It cannot look anything up or work anything out. An{" "}
        <b>agent</b> is a model that can also use <b>tools</b>. A tool is a plain Python function
        your code runs for the model, like <Code>lookup_fact("food")</Code>. The model never runs
        code itself. It only writes text that says which tool it wants. Your code runs the tool and
        tells the model what came back. That repeats until the model gives an answer.
      </Text>
      <Text>Three ordinary Python ideas do the work:</Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <b>Functions kept in a dict by name</b> - the toolbox
        </ListItem>
        <ListItem>
          <b>Reading JSON text into a dict</b> - the model's choice
        </ListItem>
        <ListItem>
          <b>A loop with a step limit</b> - the agent loop
        </ListItem>
      </UnorderedList>

      <Heading as="h3" size="sm">Idea 1: functions kept in a dict by name</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain Python</Heading>
      <Text>
        In Python a function is a value, like a number or a string. You can put it in a dict. A{" "}
        <b>dict</b> is a lookup table of pairs, like <Code>{`{"a": 1}`}</Code>. Then you can find a
        function by its name and call it. Write the name in square brackets to find it, then round
        brackets to call it: <Code>tools["greet"]("Ama")</Code>.
      </Text>
      <RunnableExample labId={20} code={`def greet(name):
    return "Hello, " + name

def shout(text):
    return text.upper() + "!"

tools = {"greet": greet, "shout": shout}
print(tools["greet"]("Ama"))   # Hello, Ama
name = "shout"
print(tools[name]("hi"))       # HI!
print(list(tools))             # ['greet', 'shout']`} hints={TOOL_DICT_HINTS} />

      <CodeBlock code={`def double(n):
    return n * 2

def square(n):
    return n * n

maths = {"double": double, "square": square}
print(maths["double"](4))   # expected output: 8
choice = "square"
print(maths[choice](3))     # expected output: 9
print("cube" in maths)      # expected output: False`} />
      <PracticeCell labId={20} cellId="concept-1" code={`def double(n):
    return n * 2

def square(n):
    return n * n

maths = {"double": double, "square": square}
print(maths["double"](4))   # expected output: 8
choice = "square"
print(maths[choice](3))     # expected output: 9
print("cube" in maths)      # expected output: False`} expectedOutput={`8
9
False`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>maths</Code> is a dict with two names. Each name points to a function.
        </ListItem>
        <ListItem>
          <Code>maths["double"](4)</Code> finds <Code>double</Code> and calls it with 4, so 8.
        </ListItem>
        <ListItem>
          <Code>choice</Code> holds the text <Code>"square"</Code>. <Code>maths[choice](3)</Code>{" "}
          finds <Code>square</Code> and calls it with 3, so 9.
        </ListItem>
        <ListItem>
          <Code>"cube" in maths</Code> checks if that name is a key in the dict. It is not, so{" "}
          <Code>False</Code>.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> <Code>8</Code>, <Code>9</Code> and <Code>False</Code> on three
        lines. Try adding a <Code>half</Code> function to the dict and calling{" "}
        <Code>maths["half"](10)</Code>. You should see <Code>5.0</Code>.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: the model only sees a text list of your tools</Heading>
      <Text>
        A model cannot read your Python code. It only reads text. So before it can pick a tool, you
        must tell it in words which tools exist and what each one does.
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          A <b>docstring</b> is a string on the first line inside a function, like{" "}
          <Code>"""Make a piece of text loud."""</Code>. Python keeps it in{" "}
          <Code>function.__doc__</Code>, so your code can read it back.
        </ListItem>
        <ListItem>
          Real agent libraries do the same thing. They send the model each tool's name and a short
          description, often taken from the docstring.
        </ListItem>
        <ListItem>
          The model may ask for a tool that does not exist. Check the name with <Code>in</Code>{" "}
          first, and send back an error message instead of crashing.
        </ListItem>
        <ListItem>
          In this lab every tool takes one string as input. That keeps the model's choice simple.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example. Two tools have docstrings. <Code>describe_tools</Code> turns the
        toolbox into the text a model would read. <Code>run_tool</Code> runs a tool by its name,
        or gives back an error if the name is unknown.
      </Text>
      <RunnableExample labId={20} code={`def add(text):
    """Add two whole numbers written like 2+3."""
    left, right = text.split("+")
    return int(left) + int(right)


def shout(text):
    """Make a piece of text loud."""
    return text.upper() + "!"


def describe_tools(tools):
    lines = ["You can use these tools:"]
    for name, function in tools.items():
        lines.append(f"- {name}: {function.__doc__}")
    return "\\n".join(lines)


def run_tool(tools, name, tool_input):
    if name not in tools:
        return f"Error: no tool named {name}"
    return tools[name](tool_input)


tools = {"add": add, "shout": shout}
print(describe_tools(tools))
print(run_tool(tools, "add", "2+3"))
print(run_tool(tools, "fly", "now"))`} hints={[
        {
          code: "def add(text):",
          block: "function",
          text: "A tool. You give it text like `\"2+3\"`. It splits it at the `+` and gives back the sum, `5`.",
        },
        {
          code: "def shout(text):",
          block: "function",
          text: "A second tool. You give it text, it gives back the text in capital letters with `!`.",
        },
        {
          code: "\"\"\"Add two whole numbers written like 2+3.\"\"\"",
          text:
            "A **docstring**: a string on the first line inside a function. Python keeps it in " +
            "`add.__doc__`. Here it is the tool's description for the model.",
        },
        {
          code: "left, right = text.split(\"+\")",
          text: "`\"2+3\".split(\"+\")` gives `[\"2\", \"3\"]`. The two parts go into `left` and `right`, still as text.",
        },
        {
          code: "def describe_tools(tools):",
          block: "function",
          text: "Builds the text a model reads: a heading line, then one line per tool with its name and docstring.",
        },
        {
          code: "for name, function in tools.items():",
          block: "for loop",
          text: "`.items()` gives each key and value pair, here a tool name and its function.",
        },
        {
          code: "function.__doc__",
          text: "The docstring of this function, like `\"Make a piece of text loud.\"`.",
        },
        {
          code: "\"\\n\".join(lines)",
          text: "Glues the lines together with a **new line** between each.",
        },
        {
          code: "def run_tool(tools, name, tool_input):",
          block: "function",
          text:
            "Runs one tool by name. You give it the toolbox, a name and the input text. You get back " +
            "the tool's result, or an error message if no tool has that name.",
        },
        {
          code: "if name not in tools:",
          text: "Checks the name first. Without this, `tools[\"fly\"]` would crash with a `KeyError`.",
        },
        {
          code: "return tools[name](tool_input)",
          text: "Finds the function by name and calls it with the input text.",
        },
        {
          code: "tools = {\"add\": add, \"shout\": shout}",
          text: "The toolbox: names on the left, functions on the right.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>describe_tools</Code> prints a heading, then one line per tool. Each line is the
          name, a colon and the docstring.
        </ListItem>
        <ListItem>
          <Code>run_tool(tools, "add", "2+3")</Code> finds <Code>add</Code> and calls it, so 5.
        </ListItem>
        <ListItem>
          No tool is called <Code>fly</Code>, so <Code>run_tool</Code> gives back an error message
          instead of crashing. An agent sends that message back to the model so it can try again.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> The box below starts empty. Write the code that does these steps, then press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Copy <Code>describe_tools</Code> and <Code>run_tool</Code> from the worked example above, exactly as they are.
        </ListItem>
        <ListItem>
          Write <Code>lookup_fact(topic)</Code>. Its docstring is <Code>"""Give back Kofi's fact about one topic: food or city."""</Code>.
          Inside, set <Code>facts</Code> to <Code>{`{"food": "Kofi loves jollof rice.", "city": "Kofi lives in Kumasi."}`}</Code> and
          return <Code>facts.get(topic, "No fact about that topic.")</Code>. <Code>.get</Code> gives back the value for the key, or the second text if the key is missing.
        </ListItem>
        <ListItem>
          Write <Code>word_count(text)</Code>. Its docstring is <Code>"""Count the words in a piece of text."""</Code>. It returns <Code>len(text.split())</Code>.
        </ListItem>
        <ListItem>
          Set <Code>tools</Code> to <Code>{`{"lookup_fact": lookup_fact, "word_count": word_count}`}</Code>.
        </ListItem>
        <ListItem>
          Print <Code>describe_tools(tools)</Code>.
        </ListItem>
        <ListItem>
          Print <Code>run_tool(tools, "lookup_fact", "city")</Code>, then <Code>run_tool(tools, "word_count", "Kofi teaches maths at night")</Code>, then <Code>run_tool(tools, "dance", "now")</Code>.
        </ListItem>
      </OrderedList>
      <PracticeCell labId={20} cellId="topic-1" withHint code={`def describe_tools(tools):
    lines = ["You can use these tools:"]
    for name, function in tools.items():
        lines.append(f"- {name}: {function.__doc__}")
    return "\\n".join(lines)


def run_tool(tools, name, tool_input):
    if name not in tools:
        return f"Error: no tool named {name}"
    return tools[name](tool_input)


def lookup_fact(topic):
    """Give back Kofi's fact about one topic: food or city."""
    facts = {"food": "Kofi loves jollof rice.", "city": "Kofi lives in Kumasi."}
    return facts.get(topic, "No fact about that topic.")


def word_count(text):
    """Count the words in a piece of text."""
    return len(text.split())


tools = {"lookup_fact": lookup_fact, "word_count": word_count}
print(describe_tools(tools))
print(run_tool(tools, "lookup_fact", "city"))
print(run_tool(tools, "word_count", "Kofi teaches maths at night"))
print(run_tool(tools, "dance", "now"))`} expectedOutput={`You can use these tools:
- lookup_fact: Give back Kofi's fact about one topic: food or city.
- word_count: Count the words in a piece of text.
Kofi lives in Kumasi.
5
Error: no tool named dance`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`You can use these tools:
- lookup_fact: Give back Kofi's fact about one topic: food or city.
- word_count: Count the words in a piece of text.
Kofi lives in Kumasi.
5
Error: no tool named dance`}</Text>
      <Text>If your output is different, compare your lines with these one by one.</Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The first three lines are the tool list a model would read. Each docstring became the
          tool's description.
        </ListItem>
        <ListItem>
          <Code>lookup_fact("city")</Code> finds the <Code>city</Code> key, so you get the Kumasi
          sentence.
        </ListItem>
        <ListItem>
          <Code>"Kofi teaches maths at night".split()</Code> gives 5 words.
        </ListItem>
        <ListItem>
          No tool is called <Code>dance</Code>, so you get the error line.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        The exercise gives you <Code>describe_tools</Code>. Your <Code>run_agent</Code> puts its
        text in the first message, the <Code>system</Code> message, so the model knows its tools.
        Inside the loop you look up the tool the model picked with{" "}
        <Code>tools[action["tool"]]</Code>, after checking the name is in the dict.
      </Text>
      <Text>
        In the project you write two tools about yourself, <Code>lookup_fact</Code> and{" "}
        <Code>word_count</Code>, and put them in a <Code>tools</Code> dict. Their docstrings are
        what the real model reads, so write them clearly.
      </Text>

      <Heading as="h3" size="sm">Idea 2: reading JSON text into a dict</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain Python</Heading>
      <Text>
        A model can only give back text. To get a clear choice out of it, you ask it to answer in{" "}
        <b>JSON</b>. JSON is a text format for data that looks almost like a Python dict, like{" "}
        <Code>{`'{"tool": "shout", "input": "hi"}'`}</Code>. <Code>json.loads(text)</Code> turns
        JSON text into a real dict. <Code>json.dumps(data)</Code> does the opposite.
      </Text>
      <RunnableExample labId={20} code={`import json

text = '{"tool": "shout", "input": "hi"}'
action = json.loads(text)
print(type(text).__name__, "->", type(action).__name__)   # str -> dict
print(action["tool"], action["input"])                     # shout hi
print("answer" in action)                                  # False
print(json.dumps({"answer": "done"}))                      # {"answer": "done"}`} hints={[
        {
          code: "import json",
          text: "Loads Python's built-in `json` module. It reads and writes JSON text.",
        },
        {
          code: "text = '{\"tool\": \"shout\", \"input\": \"hi\"}'",
          text:
            "This is just a **string**. It is wrapped in single quotes, so the double quotes inside " +
            "are part of the text. It looks like a dict, but you cannot do `text[\"tool\"]` yet.",
        },
        {
          code: "json.loads(text)",
          text: "**load s**tring: turns the JSON text into a real Python dict.",
        },
        {
          code: "type(text).__name__",
          text: "The name of the type: `str` for the text, `dict` for what `json.loads` gave back.",
        },
        {
          code: "\"answer\" in action",
          text: "Checks if the dict has the key `\"answer\"`. It does not, so `False`.",
        },
        {
          code: "json.dumps(",
          text: "**dump s**tring: the opposite. It turns a Python dict into JSON text.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>text</Code> is a string. <Code>json.loads</Code> reads it and gives back a dict.
        </ListItem>
        <ListItem>
          Once it is a dict, <Code>action["tool"]</Code> works like with any dict.
        </ListItem>
        <ListItem>
          <Code>"answer" in action</Code> is how you check which kind of reply you got.
        </ListItem>
        <ListItem>
          <Code>json.dumps</Code> goes back to text. JSON always uses double quotes.
        </ListItem>
      </UnorderedList>

      <CodeBlock code={`import json

reply = '{"answer": "Kofi lives in Kumasi."}'
action = json.loads(reply)
print("answer" in action)   # expected output: True
print(action["answer"])     # expected output: Kofi lives in Kumasi.`} />
      <PracticeCell labId={20} cellId="concept-2" code={`import json

reply = '{"answer": "Kofi lives in Kumasi."}'
action = json.loads(reply)
print("answer" in action)   # expected output: True
print(action["answer"])     # expected output: Kofi lives in Kumasi.`} expectedOutput={`True
Kofi lives in Kumasi.`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>reply</Code> is the text a model might send back.
        </ListItem>
        <ListItem>
          <Code>json.loads(reply)</Code> turns it into a dict with one key, <Code>"answer"</Code>.
        </ListItem>
        <ListItem>
          The check finds the key, so <Code>True</Code>. Then the value is printed.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> <Code>True</Code>, then the Kumasi sentence. Try changing{" "}
        <Code>"answer"</Code> to <Code>"tool"</Code> inside <Code>reply</Code>. The first line
        becomes <Code>False</Code> and the second line crashes with a <Code>KeyError</Code>.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: never trust the model's reply blindly</Heading>
      <Text>
        You ask for JSON, but a model is not a program. Now and then it gets the format wrong. Your
        agent must not crash when that happens.
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          It may chat instead, like <Code>Sure! The answer is 5</Code>. That is not JSON, so{" "}
          <Code>json.loads</Code> raises a <Code>json.JSONDecodeError</Code>.
        </ListItem>
        <ListItem>
          It may give valid JSON with the wrong keys, like <Code>{`{"result": "5"}`}</Code>.
        </ListItem>
        <ListItem>
          <b>JSON mode</b> helps. Groq's <Code>{`response_format={"type": "json_object"}`}</Code>{" "}
          makes the reply valid JSON. It does not promise the right keys, so you still check them.
        </ListItem>
        <ListItem>
          <Code>try</Code> / <Code>except</Code> catches an error so your code can carry on. You
          turn the problem into a short error message. Later you send it back to the model so it
          can fix its reply.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example. <Code>parse_action</Code> reads one reply. It gives back the dict
        if the reply is good, or a dict with an <Code>"error"</Code> key if not. A loop tries four
        replies.
      </Text>
      <RunnableExample labId={20} code={`import json


def parse_action(text):
    try:
        action = json.loads(text)
    except json.JSONDecodeError:
        return {"error": "bad JSON"}
    if "tool" not in action and "answer" not in action:
        return {"error": "no tool or answer"}
    return action


replies = [
    '{"tool": "add", "input": "2+3"}',
    '{"answer": "5"}',
    'Sure! The answer is 5',
    '{"result": "5"}',
]
for reply in replies:
    print(parse_action(reply))`} hints={[
        {
          code: "def parse_action(text):",
          block: "function",
          text:
            "You give it the model's reply text. You get back a dict: the parsed action if it has a " +
            "`\"tool\"` or `\"answer\"` key, or `{\"error\": ...}` if something is wrong.",
        },
        {
          code: "try:",
          text: "Runs the line under it. If that line raises an error, Python jumps to the `except` part instead of crashing.",
        },
        {
          code: "except json.JSONDecodeError:",
          text: "The error `json.loads` raises when the text is not valid JSON. Here you give back an error dict.",
        },
        {
          code: "if \"tool\" not in action and \"answer\" not in action:",
          text: "Valid JSON, but neither key is there. The model did not say what to do.",
        },
        {
          code: "replies = [",
          text: "Four made-up model replies: a tool call, an answer, chatty text and JSON with the wrong key.",
        },
        {
          code: "for reply in replies:",
          block: "for loop",
          text: "Runs `parse_action` on each reply and prints what came back.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The first two replies are good, so you get them back as dicts.
        </ListItem>
        <ListItem>
          <Code>Sure! The answer is 5</Code> is not JSON. The <Code>except</Code> part catches the
          error, so you get <Code>{`{'error': 'bad JSON'}`}</Code>.
        </ListItem>
        <ListItem>
          <Code>{`{"result": "5"}`}</Code> is valid JSON with the wrong key, so you get{" "}
          <Code>{`{'error': 'no tool or answer'}`}</Code>.
        </ListItem>
        <ListItem>
          The function never crashes. Every reply gives back a dict.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> The box below starts empty. Write the code that does these steps, then press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Write <Code>import json</Code>, then copy <Code>parse_action</Code> from the worked example above, exactly as it is.
        </ListItem>
        <ListItem>
          Make a list called <Code>replies</Code> with four strings, in this order: <Code>{`'{"tool": "lookup_fact", "input": "food"}'`}</Code>, <Code>'I think Kofi likes rice.'</Code>, <Code>{`'{"answer": "Kofi loves jollof rice."}'`}</Code> and <Code>{`'{"tool_name": "lookup_fact"}'`}</Code>.
        </ListItem>
        <ListItem>
          Loop with <Code>for reply in replies:</Code> and set <Code>action = parse_action(reply)</Code>.
        </ListItem>
        <ListItem>
          If <Code>"error" in action</Code>, print <Code>"problem:"</Code> and <Code>action["error"]</Code>.
        </ListItem>
        <ListItem>
          Else if <Code>"tool" in action</Code>, print <Code>"run"</Code>, <Code>action["tool"]</Code>, <Code>"with"</Code> and <Code>action["input"]</Code>.
        </ListItem>
        <ListItem>
          Else print <Code>"final answer:"</Code> and <Code>action["answer"]</Code>.
        </ListItem>
      </OrderedList>
      <PracticeCell labId={20} cellId="topic-2" withHint code={`import json


def parse_action(text):
    try:
        action = json.loads(text)
    except json.JSONDecodeError:
        return {"error": "bad JSON"}
    if "tool" not in action and "answer" not in action:
        return {"error": "no tool or answer"}
    return action


replies = [
    '{"tool": "lookup_fact", "input": "food"}',
    'I think Kofi likes rice.',
    '{"answer": "Kofi loves jollof rice."}',
    '{"tool_name": "lookup_fact"}',
]
for reply in replies:
    action = parse_action(reply)
    if "error" in action:
        print("problem:", action["error"])
    elif "tool" in action:
        print("run", action["tool"], "with", action["input"])
    else:
        print("final answer:", action["answer"])`} expectedOutput={`run lookup_fact with food
problem: bad JSON
final answer: Kofi loves jollof rice.
problem: no tool or answer`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`run lookup_fact with food
problem: bad JSON
final answer: Kofi loves jollof rice.
problem: no tool or answer`}</Text>
      <Text>If your output is different, compare your lines with these one by one.</Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The first reply asks for a tool, so the <Code>"tool"</Code> branch prints it.
        </ListItem>
        <ListItem>
          <Code>I think Kofi likes rice.</Code> is not JSON, so you get <Code>bad JSON</Code>.
        </ListItem>
        <ListItem>
          The third reply has an <Code>"answer"</Code> key, so the last branch prints it.
        </ListItem>
        <ListItem>
          <Code>"tool_name"</Code> is not <Code>"tool"</Code>. A single wrong letter in a key is
          enough to make the reply useless, so you get <Code>no tool or answer</Code>.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        In the exercise you write this same <Code>parse_action</Code>. The asserts feed it a tool
        call, an answer, chatty text and JSON with the wrong key, and check the four dicts that
        come back. Your <Code>run_agent</Code> then uses the same three branches as this cell:
        error, tool or answer.
      </Text>
      <Text>
        In the project your model function calls Groq with{" "}
        <Code>{`response_format={"type": "json_object"}`}</Code>, so the reply is valid JSON. Your
        twin may also add a <Code>"thought"</Code> key. That is fine, because{" "}
        <Code>parse_action</Code> only checks for <Code>"tool"</Code> and <Code>"answer"</Code>.
      </Text>

      <Heading as="h3" size="sm">Idea 3: a loop with a step limit</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain Python</Heading>
      <Text>
        <Code>for step in range(1, max_steps + 1)</Code> counts 1, 2, 3 and so on up to{" "}
        <Code>max_steps</Code>. A <Code>return</Code> inside the loop stops the whole function at
        once. If the loop runs out of steps, the line after it runs instead. So the loop stops
        either when the job is done or when it hits the limit.
      </Text>
      <RunnableExample labId={20} code={`def find(guesses, secret, max_steps):
    for step in range(1, max_steps + 1):
        guess = guesses[step - 1]
        print("step", step, "guess", guess)
        if guess == secret:
            return step
    return None

print("found at step", find([3, 8, 5, 7], 5, 4))
print("found at step", find([3, 8, 5, 7], 5, 2))`} hints={[
        {
          code: "def find(guesses, secret, max_steps):",
          block: "function",
          text:
            "You give it a list of guesses, the secret number and a step limit. You get back the " +
            "step where the secret was found, or `None` if the limit came first.",
        },
        {
          code: "for step in range(1, max_steps + 1):",
          block: "for loop",
          text: "`range(1, 5)` counts 1, 2, 3, 4. The `+ 1` makes it stop **at** `max_steps`, not one before.",
        },
        {
          code: "guesses[step - 1]",
          text: "Steps start at 1, but list positions start at 0. So step 1 reads `guesses[0]`.",
        },
        {
          code: "return step",
          text: "Found it. `return` ends the function right here, so the loop stops early.",
        },
        {
          code: "return None",
          text: "Only reached if the loop used up all its steps without finding the secret. `None` means no result.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The first call may take 4 steps. The secret 5 is the third guess, so it stops at step 3.
        </ListItem>
        <ListItem>
          The second call may take only 2 steps. It never reaches the 5, so it gives back{" "}
          <Code>None</Code>.
        </ListItem>
      </UnorderedList>

      <CodeBlock code={`def countdown(start, max_steps):
    n = start
    for step in range(1, max_steps + 1):
        n = n - 1
        if n == 0:
            return step
    return None

print(countdown(3, 5))   # expected output: 3
print(countdown(9, 5))   # expected output: None`} />
      <PracticeCell labId={20} cellId="concept-3" code={`def countdown(start, max_steps):
    n = start
    for step in range(1, max_steps + 1):
        n = n - 1
        if n == 0:
            return step
    return None

print(countdown(3, 5))   # expected output: 3
print(countdown(9, 5))   # expected output: None`} expectedOutput={`3
None`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>countdown(3, 5)</Code> takes 1 away each step: 2, 1, 0. It reaches 0 at step 3
          and gives back 3.
        </ListItem>
        <ListItem>
          <Code>countdown(9, 5)</Code> would need 9 steps, but the limit is 5. The loop ends, so
          you get <Code>None</Code>.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> <Code>3</Code>, then <Code>None</Code>. Try{" "}
        <Code>countdown(9, 10)</Code>. You should see <Code>9</Code>.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: the agent loop</Heading>
      <Text>
        This is the heart of every agent. You ask the model what to do. If it picks a tool, you run
        the tool and add the result to <Code>messages</Code>. Then you ask again. The result you
        send back is called an <b>observation</b>, like <Code>Observation: 5</Code>.
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The model remembers nothing between calls, just like in lab 15. So each tool call and
          each observation goes into <Code>messages</Code>, and the whole list is sent every time.
        </ListItem>
        <ListItem>
          The loop stops when the model gives an <Code>"answer"</Code>.
        </ListItem>
        <ListItem>
          A model can also get stuck and call tools forever. Every call costs time and money, so
          a <b>step limit</b> (<Code>max_steps</Code>) is your safety net.
        </ListItem>
        <ListItem>
          To test the loop you do not need a real model. A <b>fake model</b> is a small function
          that gives back fixed replies, so you know exactly what should happen.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example. <Code>fake_model</Code> asks for the <Code>add</Code> tool, then
        answers once it sees an observation. <Code>stubborn_model</Code> never answers. The same{" "}
        <Code>run_agent</Code> runs both.
      </Text>
      <RunnableExample labId={20} code={`import json


def add(text):
    left, right = text.split("+")
    return int(left) + int(right)


def fake_model(messages):
    if messages[-1]["content"].startswith("Observation:"):
        return '{"answer": "2 plus 3 is 5"}'
    return '{"tool": "add", "input": "2+3"}'


def stubborn_model(messages):
    return '{"tool": "add", "input": "1+1"}'


def run_agent(question, model, tools, max_steps):
    messages = [{"role": "user", "content": question}]
    for step in range(1, max_steps + 1):
        reply = model(messages)
        messages.append({"role": "assistant", "content": reply})
        action = json.loads(reply)
        if "answer" in action:
            print("step", step, "answer:", action["answer"])
            return action["answer"]
        result = tools[action["tool"]](action["input"])
        print("step", step, "used", action["tool"], "->", result)
        messages.append({"role": "user", "content": f"Observation: {result}"})
    print("stopped after", max_steps, "steps")
    return None


tools = {"add": add}
run_agent("What is 2+3?", fake_model, tools, 5)
run_agent("Will you ever stop?", stubborn_model, tools, 3)`} hints={[
        {
          code: "def fake_model(messages):",
          block: "function",
          text:
            "A **fake model**: a plain function with fixed replies. You give it the messages list. " +
            "If the last message is an observation it answers, else it asks for the `add` tool.",
        },
        {
          code: "messages[-1][\"content\"]",
          text: "`messages[-1]` is the last message in the list. `[\"content\"]` is its text.",
        },
        {
          code: ".startswith(\"Observation:\")",
          text: "`True` if the text begins with `Observation:`, so a tool has just run.",
        },
        {
          code: "def stubborn_model(messages):",
          block: "function",
          text: "A fake model that always asks for a tool and never answers. Only the step limit stops it.",
        },
        {
          code: "def run_agent(question, model, tools, max_steps):",
          block: "function",
          text:
            "The agent loop. You give it a question, a model function, the toolbox and a step limit. " +
            "You get back the model's answer, or `None` if it never answered.",
        },
        {
          code: "for step in range(1, max_steps + 1):",
          block: "for loop",
          text: "One pass is one step: ask the model, then either stop with the answer or run a tool.",
        },
        {
          code: "reply = model(messages)",
          text: "Asks the model what to do next. It reads the whole list so far.",
        },
        {
          code: "messages.append({\"role\": \"assistant\", \"content\": reply})",
          text: "Keeps the model's own reply in the history, so next time it sees what it already asked for.",
        },
        {
          code: "return action[\"answer\"]",
          text: "The model is done. `return` ends the loop and the function.",
        },
        {
          code: "result = tools[action[\"tool\"]](action[\"input\"])",
          text: "Finds the tool by name and calls it with the input. Idea 1 in one line.",
        },
        {
          code: "messages.append({\"role\": \"user\", \"content\": f\"Observation: {result}\"})",
          text:
            "The **observation**: the tool's result, sent back to the model as a new message. " +
            "Without it, the model would never learn what the tool found.",
        },
        {
          code: "print(\"stopped after\", max_steps, \"steps\")",
          text: "Only reached when the loop used all its steps. The step limit saved you.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          With <Code>fake_model</Code>, step 1 runs <Code>add</Code> and adds{" "}
          <Code>Observation: 5</Code> to the list. At step 2 the model sees it and answers.
        </ListItem>
        <ListItem>
          With <Code>stubborn_model</Code>, every step runs a tool. After 3 steps the loop ends
          and you get <Code>None</Code> instead of a loop that never stops.
        </ListItem>
        <ListItem>
          This simple version crashes on bad JSON or an unknown tool. In the exercise you add the
          checks from Ideas 1 and 2.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> The box below starts empty. Write the code that does these steps, then press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Write <Code>import json</Code>, then copy <Code>run_agent</Code> from the worked example above, exactly as it is.
        </ListItem>
        <ListItem>
          Write <Code>lookup_fact(topic)</Code>. Inside, set <Code>facts</Code> to <Code>{`{"food": "Kofi loves jollof rice.", "city": "Kofi lives in Kumasi."}`}</Code> and return <Code>facts.get(topic, "No fact about that topic.")</Code>.
        </ListItem>
        <ListItem>
          Write <Code>fake_model(messages)</Code>. If <Code>messages[-1]["content"]</Code> starts with <Code>"Observation:"</Code>, return <Code>{`'{"answer": "Kofi lives in Kumasi."}'`}</Code>. Else return <Code>{`'{"tool": "lookup_fact", "input": "city"}'`}</Code>.
        </ListItem>
        <ListItem>
          Write <Code>stubborn_model(messages)</Code> that always returns <Code>{`'{"tool": "lookup_fact", "input": "food"}'`}</Code>.
        </ListItem>
        <ListItem>
          Set <Code>tools</Code> to <Code>{`{"lookup_fact": lookup_fact}`}</Code>.
        </ListItem>
        <ListItem>
          Print <Code>"result:"</Code> and <Code>run_agent("Where does Kofi live?", fake_model, tools, 4)</Code>.
        </ListItem>
        <ListItem>
          Print <Code>"result:"</Code> and <Code>run_agent("What does Kofi eat?", stubborn_model, tools, 2)</Code>.
        </ListItem>
      </OrderedList>
      <PracticeCell labId={20} cellId="topic-3" withHint code={`import json


def run_agent(question, model, tools, max_steps):
    messages = [{"role": "user", "content": question}]
    for step in range(1, max_steps + 1):
        reply = model(messages)
        messages.append({"role": "assistant", "content": reply})
        action = json.loads(reply)
        if "answer" in action:
            print("step", step, "answer:", action["answer"])
            return action["answer"]
        result = tools[action["tool"]](action["input"])
        print("step", step, "used", action["tool"], "->", result)
        messages.append({"role": "user", "content": f"Observation: {result}"})
    print("stopped after", max_steps, "steps")
    return None


def lookup_fact(topic):
    facts = {"food": "Kofi loves jollof rice.", "city": "Kofi lives in Kumasi."}
    return facts.get(topic, "No fact about that topic.")


def fake_model(messages):
    if messages[-1]["content"].startswith("Observation:"):
        return '{"answer": "Kofi lives in Kumasi."}'
    return '{"tool": "lookup_fact", "input": "city"}'


def stubborn_model(messages):
    return '{"tool": "lookup_fact", "input": "food"}'


tools = {"lookup_fact": lookup_fact}
print("result:", run_agent("Where does Kofi live?", fake_model, tools, 4))
print("result:", run_agent("What does Kofi eat?", stubborn_model, tools, 2))`} expectedOutput={`step 1 used lookup_fact -> Kofi lives in Kumasi.
step 2 answer: Kofi lives in Kumasi.
result: Kofi lives in Kumasi.
step 1 used lookup_fact -> Kofi loves jollof rice.
step 2 used lookup_fact -> Kofi loves jollof rice.
stopped after 2 steps
result: None`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`step 1 used lookup_fact -> Kofi lives in Kumasi.
step 2 answer: Kofi lives in Kumasi.
result: Kofi lives in Kumasi.
step 1 used lookup_fact -> Kofi loves jollof rice.
step 2 used lookup_fact -> Kofi loves jollof rice.
stopped after 2 steps
result: None`}</Text>
      <Text>If your output is different, compare your lines with these one by one.</Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>fake_model</Code> first asks for <Code>lookup_fact</Code> with{" "}
          <Code>"city"</Code>. After the observation it answers at step 2, and{" "}
          <Code>result:</Code> shows that answer.
        </ListItem>
        <ListItem>
          The <Code>step</Code> lines print inside <Code>run_agent</Code>, before the{" "}
          <Code>result:</Code> line. Python runs the function first, then prints what it gave back.
        </ListItem>
        <ListItem>
          <Code>stubborn_model</Code> asks for the food fact every time. The limit of 2 stops it,
          so the result is <Code>None</Code>.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        The exercise's <Code>run_agent</Code> is this loop with three upgrades:
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The first message is a <Code>system</Code> message with <Code>describe_tools(tools)</Code>,
          so the model knows its tools.
        </ListItem>
        <ListItem>
          It uses <Code>parse_action</Code>, so bad JSON or an unknown tool becomes an{" "}
          <Code>Observation: Error: ...</Code> message instead of a crash.
        </ListItem>
        <ListItem>
          It gives back a dict with the answer, the number of steps and the full{" "}
          <Code>messages</Code> list, so the asserts (and you) can see every step.
        </ListItem>
      </UnorderedList>
      <Text>
        In the project you swap the fake model for a real one. Your <Code>twin_model</Code> sends
        the messages to Groq and gives back its JSON reply. <Code>run_agent</Code> does not change
        at all. That is the same idea as the transport in lab 15: the loop does not care which model
        is behind it.
      </Text>

      <Heading as="h3" size="sm">Further reading</Heading>
      <Text>
        Yao et al.:{" "}
        <Link href="https://arxiv.org/abs/2210.03629" isExternal color="blue.500">
          ReAct: Synergizing Reasoning and Acting in Language Models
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
