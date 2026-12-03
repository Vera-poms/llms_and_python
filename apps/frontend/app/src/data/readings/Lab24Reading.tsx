import { Heading, Link, OrderedList, UnorderedList } from "@chakra-ui/react";
import { FlatReadingPager } from "../../components/readingLayout";
import { Code, ListItem, RunSubmitKeys, Text } from "../../components/prose";

import { CodeBlock } from "../../components/CodeBlock";
import { PracticeCell } from "../../components/PracticeCell";
import { CodeHint } from "../../components/codeHints";
import { RunnableExample } from "../../components/RunnableExample";

const TRY_HINTS: CodeHint[] = [
  {
    code: "def to_number(text):",
    block: "function",
    text: "You give it some text. You get back a whole number, or `None` if the text is not a number.",
  },
  {
    code: "try:",
    text: "Python runs the lines under `try:`. If one of them fails, it jumps to the matching `except` instead of stopping the program.",
  },
  {
    code: "except ValueError:",
    text: "Catches only a `ValueError`, the error `int(\"forty\")` raises. Any other kind of error would still stop the program.",
  },
  {
    code: "return None",
    text: "The plan B: give back `None` so the caller knows it did not work.",
  },
  {
    code: "for attempt in range(1, 5):",
    block: "for loop",
    text: "Runs for attempts 1, 2, 3 and 4 and prints how long you would wait after each one.",
  },
  {
    code: "2 ** (attempt - 1)",
    text: "`**` means \"to the power of\". It gives 1, 2, 4, 8: each wait is twice the one before.",
  },
];

export function Lab24Reading() {
  return (
    <FlatReadingPager>
      <Heading as="h2" size="md">Production-grade agents: making your twin reliable</Heading>
      <Text>
        A demo only has to work once, on your laptop, while you watch. A real service runs all day
        for many people. The network is slow sometimes. The model sometimes sends back the wrong
        shape. Every call costs money. <b>Production-grade</b> means your code expects these
        problems and handles them by itself. This lab adds three plain Python ideas to your twin:
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <b>Retries with backoff</b> - try again after a short wait, but only for errors that can go away
        </ListItem>
        <ListItem>
          <b>Checking structured output</b> - make sure the reply is JSON with the keys you need, and ask once more if not
        </ListItem>
        <ListItem>
          <b>Logging, cost and a cache</b> - write down every call, add up time and tokens, and never pay twice for the same question
        </ListItem>
      </UnorderedList>
      <Text>
        Everything in this reading runs offline. A small fake server or fake model stands in for
        Groq, so you can make it fail on purpose and see what your code does.
      </Text>

      <Heading as="h3" size="sm">Idea 1: retries with exponential backoff</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain Python</Heading>
      <Text>
        An <b>exception</b> is an error that stops your program, like <Code>ValueError</Code> when
        you write <Code>int("forty")</Code>. A <Code>try</Code>/<Code>except</Code> block lets you
        catch it and do something else. <b>Exponential backoff</b> means each wait is twice the one
        before: 1 second, then 2, then 4.
      </Text>
      <RunnableExample labId={24} code={`def to_number(text):
    try:
        return int(text)
    except ValueError:
        return None

print(to_number("42"))      # 42
print(to_number("forty"))   # None
for attempt in range(1, 5):
    print("attempt", attempt, "-> wait", 2 ** (attempt - 1), "seconds")`} hints={TRY_HINTS} />

      <CodeBlock code={`def safe_divide(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return "cannot divide by zero"

print(safe_divide(10, 4))  # expected output: 2.5
print(safe_divide(3, 0))   # expected output: cannot divide by zero
waits = [1.0 * 2 ** (n - 1) for n in range(1, 4)]
print(waits)               # expected output: [1.0, 2.0, 4.0]`} />
      <PracticeCell labId={24} cellId="concept-1" code={`def safe_divide(a, b):
    try:
        return a / b
    except ZeroDivisionError:
        return "cannot divide by zero"

print(safe_divide(10, 4))  # expected output: 2.5
print(safe_divide(3, 0))   # expected output: cannot divide by zero
waits = [1.0 * 2 ** (n - 1) for n in range(1, 4)]
print(waits)               # expected output: [1.0, 2.0, 4.0]`} expectedOutput={`2.5
cannot divide by zero
[1.0, 2.0, 4.0]`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>safe_divide(10, 4)</Code> works, so the <Code>try</Code> part gives back 2.5.
        </ListItem>
        <ListItem>
          <Code>safe_divide(3, 0)</Code> raises a <Code>ZeroDivisionError</Code>. The{" "}
          <Code>except</Code> part catches it and gives back a message instead of crashing.
        </ListItem>
        <ListItem>
          The last list works out three waits: <Code>1.0 * 2 ** 0</Code>, <Code>1.0 * 2 ** 1</Code>{" "}
          and <Code>1.0 * 2 ** 2</Code>, so 1.0, 2.0 and 4.0.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> 2.5, the message, then <Code>[1.0, 2.0, 4.0]</Code>. Try{" "}
        <Code>range(1, 6)</Code>. You should see two more waits, 8.0 and 16.0.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: which errors are worth a second try</Heading>
      <Text>
        A web API answers with a <b>status code</b>, a number that says how the request went. 200
        means OK. Some failures go away if you wait a little. Others will fail every single time.
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <b>Worth retrying:</b> a timeout (the server took too long), a lost connection, 429 (too
          many requests, you hit the rate limit) and 500, 502, 503, 504 (trouble on the server's
          side).
        </ListItem>
        <ListItem>
          <b>Not worth retrying:</b> 400 (your request is badly formed) and 401 (wrong API key).
          Asking again sends the same broken request. Fail fast and show the error.
        </ListItem>
        <ListItem>
          <b>Why the waits grow:</b> if the server is overloaded, hammering it every second makes it
          worse. Waiting 1, then 2, then 4 seconds gives it room to recover.
        </ListItem>
        <ListItem>
          <b>Always stop:</b> a <b>max attempts</b> number, like 3, means you give up in the end and
          raise the last error, instead of looping forever.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example. A fake server hands out answers from a list: an error or a reply.
        The <Code>retry</Code> function takes a <Code>sleep</Code> function as a parameter. Passing{" "}
        <Code>waits.append</Code> means "instead of really waiting, write the wait down", so the
        example runs at once and you can see every wait.
      </Text>
      <RunnableExample labId={24} code={`RETRYABLE = {429, 500, 502, 503, 504}


class ApiError(Exception):
    def __init__(self, status):
        super().__init__(f"HTTP {status}")
        self.status = status


def retry(fn, max_attempts, base_delay, sleep):
    for attempt in range(1, max_attempts + 1):
        try:
            return fn()
        except ApiError as error:
            if error.status not in RETRYABLE or attempt == max_attempts:
                raise
            wait = base_delay * 2 ** (attempt - 1)
            print("attempt", attempt, "failed with", error.status, "-> wait", wait)
            sleep(wait)


def server():
    item = answers.pop(0)
    if isinstance(item, ApiError):
        raise item
    return item


answers = [ApiError(503), ApiError(429), "Hello from Ama's twin"]
waits = []
print(retry(server, 3, 1.0, waits.append))
print("waits:", waits)

answers = [ApiError(401), "never sent"]
waits = []
try:
    retry(server, 3, 1.0, waits.append)
except ApiError as error:
    print("gave up on", error.status, "after waits", waits)`} hints={[
        {
          code: "RETRYABLE = {429, 500, 502, 503, 504}",
          text: "A **set** of status codes that can go away on their own: 429 (too many requests) and the 5xx server errors.",
        },
        {
          code: "class ApiError(Exception):",
          block: "class",
          text: "Our own kind of error. It is an `Exception`, so you can `raise` and catch it, and it remembers the status code.",
        },
        {
          code: "def __init__(self, status):",
          block: "function",
          text: "Runs when you write `ApiError(503)`. It sets the error message to `HTTP 503` and saves `503` in `self.status`.",
        },
        {
          code: "super().__init__(f\"HTTP {status}\")",
          text: "Lets the normal `Exception` set up the message, so printing the error shows `HTTP 503`.",
        },
        {
          code: "def retry(fn, max_attempts, base_delay, sleep):",
          block: "function",
          text: "You give it a function to call, how many tries, the first wait and a sleep function. You get back what `fn()` gives back, or the last error is raised.",
        },
        {
          code: "for attempt in range(1, max_attempts + 1):",
          block: "for loop",
          text: "Counts the tries 1, 2, 3. Each pass calls `fn()` once.",
        },
        {
          code: "return fn()",
          text: "If the call works, `return` hands back the reply and the loop stops at once.",
        },
        {
          code: "if error.status not in RETRYABLE or attempt == max_attempts:",
          text:
            "Two reasons to stop: the error will not go away (like 401), or this was the last try. " +
            "The bare `raise` on the next line throws the same error again, so the caller sees what went wrong.",
        },
        {
          code: "wait = base_delay * 2 ** (attempt - 1)",
          text: "The backoff: with `base_delay` 1.0 the waits are 1.0, 2.0, 4.0 and so on.",
        },
        {
          code: "sleep(wait)",
          text: "In real code this is `time.sleep`, which pauses. Here it is `waits.append`, which only writes the number down.",
        },
        {
          code: "def server():",
          block: "function",
          text: "A fake server. It takes the next item from `answers`. If it is an error it raises it, otherwise it gives it back as the reply.",
        },
        {
          code: "answers.pop(0)",
          text: "`.pop(0)` removes the first item from the list and gives it back, so each call gets the next answer.",
        },
        {
          code: "isinstance(item, ApiError)",
          text: "`True` if `item` is an `ApiError`, `False` if it is a normal string.",
        },
        {
          code: "waits.append",
          text: "The list's `append` method, passed without brackets. `retry` calls it as `sleep(wait)`, which adds the wait to the list.",
        },
        {
          code: "except ApiError as error:",
          text: "Catches the error that `retry` raised again, so the program can print a message and carry on.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Case 1: the server fails with 503, then 429, then answers. Both errors are in{" "}
          <Code>RETRYABLE</Code>, so <Code>retry</Code> waits 1.0, then 2.0, and the third try works.
        </ListItem>
        <ListItem>
          Case 2: 401 is not in <Code>RETRYABLE</Code>. <Code>retry</Code> raises it at once. No
          waits, and the second answer is never used.
        </ListItem>
        <ListItem>
          Your code using <Code>retry</Code> does not change. Only the sleep function changes: the fake
          one for tests, <Code>time.sleep</Code> for real.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> The box below starts empty. Write the code that does these steps, then press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Copy <Code>RETRYABLE</Code>, <Code>ApiError</Code>, <Code>retry</Code> and <Code>server</Code> from the worked example above, exactly as they are.
        </ListItem>
        <ListItem>
          Set <Code>answers</Code> to a list of three items, in this order: <Code>ApiError(500)</Code>, <Code>ApiError(502)</Code> and <Code>"Kofi's twin is back"</Code>. Set <Code>waits = []</Code>.
        </ListItem>
        <ListItem>
          Print <Code>retry(server, 4, 0.5, waits.append)</Code>. Then print <Code>"waits:"</Code> and <Code>waits</Code>.
        </ListItem>
        <ListItem>
          Set <Code>answers</Code> to <Code>[ApiError(400), "never sent"]</Code> and <Code>waits = []</Code> again.
        </ListItem>
        <ListItem>
          In a <Code>try</Code> block, call <Code>retry(server, 4, 0.5, waits.append)</Code>. In <Code>except ApiError as error:</Code> print <Code>"gave up on"</Code>, <Code>error.status</Code>, <Code>"after waits"</Code> and <Code>waits</Code>.
        </ListItem>
      </OrderedList>
      <PracticeCell labId={24} cellId="topic-1" withHint code={`RETRYABLE = {429, 500, 502, 503, 504}


class ApiError(Exception):
    def __init__(self, status):
        super().__init__(f"HTTP {status}")
        self.status = status


def retry(fn, max_attempts, base_delay, sleep):
    for attempt in range(1, max_attempts + 1):
        try:
            return fn()
        except ApiError as error:
            if error.status not in RETRYABLE or attempt == max_attempts:
                raise
            wait = base_delay * 2 ** (attempt - 1)
            print("attempt", attempt, "failed with", error.status, "-> wait", wait)
            sleep(wait)


def server():
    item = answers.pop(0)
    if isinstance(item, ApiError):
        raise item
    return item


answers = [ApiError(500), ApiError(502), "Kofi's twin is back"]
waits = []
print(retry(server, 4, 0.5, waits.append))
print("waits:", waits)

answers = [ApiError(400), "never sent"]
waits = []
try:
    retry(server, 4, 0.5, waits.append)
except ApiError as error:
    print("gave up on", error.status, "after waits", waits)`} expectedOutput={`attempt 1 failed with 500 -> wait 0.5
attempt 2 failed with 502 -> wait 1.0
Kofi's twin is back
waits: [0.5, 1.0]
gave up on 400 after waits []`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`attempt 1 failed with 500 -> wait 0.5
attempt 2 failed with 502 -> wait 1.0
Kofi's twin is back
waits: [0.5, 1.0]
gave up on 400 after waits []`}</Text>
      <Text>If your output is different, compare your lines with these one by one.</Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          With <Code>base_delay</Code> 0.5 the waits are 0.5, then 1.0. The third call works, so the
          loop stops after two waits even though 4 tries were allowed.
        </ListItem>
        <ListItem>
          400 means "your request is wrong". It is not in <Code>RETRYABLE</Code>, so{" "}
          <Code>retry</Code> gives up on the first try and <Code>waits</Code> stays empty.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        In the exercise you write <Code>call_with_retry(fn, max_attempts=3, base_delay=1.0, sleep=time.sleep)</Code>.
        It is the same loop, with one change: instead of checking a status by hand, it asks{" "}
        <Code>is_retryable(error)</Code>. That helper says yes to <Code>TimeoutError</Code>,{" "}
        <Code>ConnectionError</Code> and an <Code>ApiError</Code> with a 429 or 5xx code. The tests
        use a fake transport that fails twice and then works, and check that the waits were{" "}
        <Code>[1.0, 2.0]</Code>.
      </Text>
      <Text>
        In the project, the real Groq call goes inside <Code>call_with_retry</Code>, with the real{" "}
        <Code>time.sleep</Code>. If Groq is busy for a moment, your twin waits and tries again
        instead of crashing.
      </Text>

      <Heading as="h3" size="sm">Idea 2: checking structured output</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain Python</Heading>
      <Text>
        <b>JSON</b> is text that looks like a Python dict, such as{" "}
        <Code>{`{"answer": "Accra", "confidence": 0.9}`}</Code>. <Code>json.loads(text)</Code> turns
        that text into a real dict. If the text is not JSON, it raises a{" "}
        <Code>json.JSONDecodeError</Code>. <Code>key in data</Code> checks that a key is there.
      </Text>
      <RunnableExample labId={24} code={`import json

text = '{"name": "Ama", "age": 30}'
data = json.loads(text)
print(data["name"], data["age"])   # Ama 30
print("city" in data)              # False
try:
    json.loads("Hello, I am Ama")
except json.JSONDecodeError as error:
    print("not JSON:", error)`} hints={[
        {
          code: "import json",
          text: "Loads Python's built-in `json` module, which reads and writes JSON text.",
        },
        {
          code: "text = '{\"name\": \"Ama\", \"age\": 30}'",
          text: "A string that holds JSON. The outer single quotes make it a string. The double quotes inside are part of the JSON.",
        },
        {
          code: "json.loads(text)",
          text: "**loads** means \"load from a string\". You give it JSON text and get back a dict: `{'name': 'Ama', 'age': 30}`.",
        },
        {
          code: "\"city\" in data",
          text: "`True` if the dict has the key `city`. It does not, so you get `False`.",
        },
        {
          code: "except json.JSONDecodeError as error:",
          text: "The error `json.loads` raises when the text is not JSON. `as error` keeps it so you can print what went wrong.",
        },
      ]} />

      <CodeBlock code={`import json

data = json.loads('{"answer": "Accra", "confidence": 0.9}')
print(data["answer"])          # expected output: Accra
print("confidence" in data)    # expected output: True
try:
    json.loads("Sure! Here it is")
except json.JSONDecodeError:
    print("not JSON")          # expected output: not JSON`} />
      <PracticeCell labId={24} cellId="concept-2" code={`import json

data = json.loads('{"answer": "Accra", "confidence": 0.9}')
print(data["answer"])          # expected output: Accra
print("confidence" in data)    # expected output: True
try:
    json.loads("Sure! Here it is")
except json.JSONDecodeError:
    print("not JSON")          # expected output: not JSON`} expectedOutput={`Accra
True
not JSON`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>json.loads</Code> turns the JSON text into a dict, so <Code>data["answer"]</Code> is{" "}
          <Code>Accra</Code>.
        </ListItem>
        <ListItem>
          <Code>"confidence" in data</Code> is <Code>True</Code>, because the key is there.
        </ListItem>
        <ListItem>
          <Code>"Sure! Here it is"</Code> is normal text, not JSON. <Code>json.loads</Code> raises
          an error, and the <Code>except</Code> part prints <Code>not JSON</Code>.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> <Code>Accra</Code>, <Code>True</Code>, then <Code>not JSON</Code>.
        Try <Code>print("city" in data)</Code>. You should see <Code>False</Code>.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: never trust the shape of a reply</Heading>
      <Text>
        Your code reads the model's reply with <Code>data["answer"]</Code>. If the reply is not the
        shape you expect, that line crashes. Models get the shape wrong more often than you would
        think.
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          They add chat around the JSON, like <Code>Sure! Here it is: ...</Code>, so it does not parse.
        </ListItem>
        <ListItem>
          They forget a key, or give the wrong type, like <Code>"confidence": "high"</Code> instead of a number.
        </ListItem>
        <ListItem>
          Groq's <Code>response_format</Code> set to <Code>{`{"type": "json_object"}`}</Code> makes the
          reply valid JSON. It does not promise your keys. You still check them.
        </ListItem>
        <ListItem>
          The fix has three parts: <b>validate</b> (check the reply), <b>re-ask once</b> with the
          error message so the model can fix it, and a <b>fallback</b>, a safe answer you give back
          if it is still wrong.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example. <Code>validate</Code> gives back a pair: the dict and{" "}
        <Code>None</Code> if all is well, or <Code>None</Code> and an error message. A fake model
        hands out scripted replies from a list.
      </Text>
      <RunnableExample labId={24} code={`import json


def validate(text):
    try:
        data = json.loads(text)
    except json.JSONDecodeError:
        return None, "reply was not valid JSON"
    for key in ("answer", "confidence"):
        if key not in data:
            return None, f"missing key: {key}"
    if not isinstance(data["confidence"], (int, float)):
        return None, "confidence must be a number"
    return data, None


FALLBACK = {"answer": "Sorry, I could not answer that.", "confidence": 0.0}


def ask_json(model, question):
    data, error = validate(model(question))
    if error is None:
        return data
    print("first reply rejected:", error)
    data, error = validate(model(question + "\\nYour last reply was wrong: " + error + ". Reply with JSON only."))
    if error is None:
        return data
    print("second reply rejected:", error)
    return FALLBACK


def fake_model(prompt):
    return replies.pop(0)


replies = ['Sure! {"answer": "Accra"}', '{"answer": "Accra", "confidence": 0.8}']
print(ask_json(fake_model, "Where does Ama live?"))
replies = ['{"answer": "Accra"}', 'I think Accra']
print(ask_json(fake_model, "Where does Ama live?"))`} hints={[
        {
          code: "def validate(text):",
          block: "function",
          text: "You give it the reply text. You get back `(data, None)` if it is good, or `(None, \"what is wrong\")` if not.",
        },
        {
          code: "return None, \"reply was not valid JSON\"",
          text: "Gives back two things at once, a **pair**. The caller writes `data, error = validate(...)` to split them.",
        },
        {
          code: "for key in (\"answer\", \"confidence\"):",
          block: "for loop",
          text: "Checks each required key. The first missing one stops the function with a message that names it.",
        },
        {
          code: "isinstance(data[\"confidence\"], (int, float))",
          text: "`True` if the confidence is a whole number or a decimal number. `\"high\"` is a string, so it fails.",
        },
        {
          code: "FALLBACK = {",
          text: "The safe answer. If the model gets it wrong twice, the user sees this instead of a crash.",
        },
        {
          code: "def ask_json(model, question):",
          block: "function",
          text: "Asks the model, checks the reply, re-asks once with the error message, and falls back if the second reply is also wrong.",
        },
        {
          code: "if error is None:",
          text: "`None` means no problem was found, so the dict is good to use.",
        },
        {
          code: "\"\\nYour last reply was wrong: \" + error",
          text: "The re-ask. It adds what went wrong to the question, so the model knows what to fix.",
        },
        {
          code: "def fake_model(prompt):",
          block: "function",
          text: "A stand-in for the real model. It ignores the prompt and gives back the next scripted reply.",
        },
        {
          code: "replies = ['Sure! {\"answer\": \"Accra\"}', '{\"answer\": \"Accra\", \"confidence\": 0.8}']",
          text: "Two scripted replies: the first has chat around it, so it is not JSON. The second is good.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Case 1: the first reply has <Code>Sure!</Code> in front, so it is not valid JSON. The re-ask
          gets a good reply, and you get the dict.
        </ListItem>
        <ListItem>
          Case 2: the first reply has no <Code>confidence</Code> key. The second is not JSON at all.
          After two bad replies, <Code>ask_json</Code> gives back <Code>FALLBACK</Code>.
        </ListItem>
        <ListItem>
          Either way, the caller always gets a dict with both keys. Nothing after this has to worry
          about a broken reply.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> The box below starts empty. Write the code that does these steps, then press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Copy <Code>import json</Code>, <Code>validate</Code>, <Code>FALLBACK</Code>, <Code>ask_json</Code> and <Code>fake_model</Code> from the worked example above, exactly as they are. Keep the <Code>{`"\\n"`}</Code> piece typed as it is.
        </ListItem>
        <ListItem>
          Make a list called <Code>cases</Code> with three lists of replies. The first holds one reply: <Code>{`'{"answer": "maths", "confidence": 0.9}'`}</Code>. The second holds <Code>{`'{"answer": "maths", "confidence": "high"}'`}</Code> then <Code>{`'{"answer": "maths", "confidence": 0.7}'`}</Code>. The third holds <Code>'Kofi teaches maths.'</Code> then <Code>{`'{"answer": "maths"}'`}</Code>.
        </ListItem>
        <ListItem>
          Loop with <Code>for replies in cases:</Code>. In each pass, print <Code>ask_json(fake_model, "What does Kofi teach?")</Code>, then print <Code>{`"-" * 10`}</Code>.
        </ListItem>
      </OrderedList>
      <PracticeCell labId={24} cellId="topic-2" withHint code={`import json


def validate(text):
    try:
        data = json.loads(text)
    except json.JSONDecodeError:
        return None, "reply was not valid JSON"
    for key in ("answer", "confidence"):
        if key not in data:
            return None, f"missing key: {key}"
    if not isinstance(data["confidence"], (int, float)):
        return None, "confidence must be a number"
    return data, None


FALLBACK = {"answer": "Sorry, I could not answer that.", "confidence": 0.0}


def ask_json(model, question):
    data, error = validate(model(question))
    if error is None:
        return data
    print("first reply rejected:", error)
    data, error = validate(model(question + "\\nYour last reply was wrong: " + error + ". Reply with JSON only."))
    if error is None:
        return data
    print("second reply rejected:", error)
    return FALLBACK


def fake_model(prompt):
    return replies.pop(0)


cases = [
    ['{"answer": "maths", "confidence": 0.9}'],
    ['{"answer": "maths", "confidence": "high"}', '{"answer": "maths", "confidence": 0.7}'],
    ['Kofi teaches maths.', '{"answer": "maths"}'],
]
for replies in cases:
    print(ask_json(fake_model, "What does Kofi teach?"))
    print("-" * 10)`} expectedOutput={`{'answer': 'maths', 'confidence': 0.9}
----------
first reply rejected: confidence must be a number
{'answer': 'maths', 'confidence': 0.7}
----------
first reply rejected: reply was not valid JSON
second reply rejected: missing key: confidence
{'answer': 'Sorry, I could not answer that.', 'confidence': 0.0}
----------`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`{'answer': 'maths', 'confidence': 0.9}
----------
first reply rejected: confidence must be a number
{'answer': 'maths', 'confidence': 0.7}
----------
first reply rejected: reply was not valid JSON
second reply rejected: missing key: confidence
{'answer': 'Sorry, I could not answer that.', 'confidence': 0.0}
----------`}</Text>
      <Text>If your output is different, compare your lines with these one by one.</Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Case 1 is good the first time, so there is no re-ask and nothing is rejected.
        </ListItem>
        <ListItem>
          Case 2 has <Code>"high"</Code>, a string, as the confidence. The re-ask gets 0.7, a number.
        </ListItem>
        <ListItem>
          Case 3 is plain text, then JSON without a confidence. Two bad replies give the fallback.
        </ListItem>
        <ListItem>
          Python prints dicts with single quotes. That is just how a dict is shown, not JSON.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        In the project the twin must reply with <Code>{`{"answer": ..., "confidence": ...}`}</Code>.
        You send <Code>{`response_format={"type": "json_object"}`}</Code> to Groq and say in the
        system prompt that the reply must be JSON with those two keys. Your{" "}
        <Code>validate_reply</Code> also checks that the confidence is between 0 and 1. If a reply
        fails, the twin re-asks once with the error, then falls back.
      </Text>

      <Heading as="h3" size="sm">Idea 3: logging, cost and a cache</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain Python</Heading>
      <Text>
        <Code>time.perf_counter()</Code> gives back a clock reading in seconds. Read it before and
        after some work, subtract, and you know how long the work took. A <b>cache</b> is a dict
        that keeps answers you already have, so you can look them up instead of working them out
        again.
      </Text>
      <RunnableExample labId={24} code={`import time

start = time.perf_counter()
total = sum(range(1_000_000))
seconds = time.perf_counter() - start
print("total:", total)
print("took about", round(seconds, 3), "seconds")   # a small number, it changes each run

cache = {}
cache["2 + 2"] = 4
print("2 + 2" in cache, cache["2 + 2"])   # True 4`} hints={[
        {
          code: "time.perf_counter()",
          text: "A very precise clock in seconds. One reading means nothing on its own. The **difference** between two readings is the time that passed.",
        },
        {
          code: "sum(range(1_000_000))",
          text: "Some work to time: adds up the numbers 0 to 999,999. The `_` in `1_000_000` only makes the number easier to read.",
        },
        {
          code: "round(seconds, 3)",
          text: "Rounds to 3 decimal places. The time is a little different every run, so your number will not match anyone else's.",
        },
        {
          code: "cache = {}",
          text: "An empty dict used as a cache: the question is the key, the answer is the value.",
        },
        {
          code: "\"2 + 2\" in cache",
          text: "Checks if this question already has a stored answer. `True` here, so no new work is needed.",
        },
      ]} />

      <CodeBlock code={`log = [
    {"question": "hi", "seconds": 0.5, "tokens": 20},
    {"question": "age?", "seconds": 1.25, "tokens": 35},
]
print(len(log))                        # expected output: 2
print(sum(r["seconds"] for r in log))  # expected output: 1.75
print(sum(r["tokens"] for r in log))   # expected output: 55
cache = {"hi": "Hello!"}
print("hi" in cache, "bye" in cache)   # expected output: True False`} />
      <PracticeCell labId={24} cellId="concept-3" code={`log = [
    {"question": "hi", "seconds": 0.5, "tokens": 20},
    {"question": "age?", "seconds": 1.25, "tokens": 35},
]
print(len(log))                        # expected output: 2
print(sum(r["seconds"] for r in log))  # expected output: 1.75
print(sum(r["tokens"] for r in log))   # expected output: 55
cache = {"hi": "Hello!"}
print("hi" in cache, "bye" in cache)   # expected output: True False`} expectedOutput={`2
1.75
55
True False`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>log</Code> is a list of dicts, one dict per call. <Code>len(log)</Code> counts the calls: 2.
        </ListItem>
        <ListItem>
          <Code>sum(r["seconds"] for r in log)</Code> takes the <Code>seconds</Code> from each dict
          and adds them: 0.5 + 1.25 = 1.75. The tokens add up the same way: 20 + 35 = 55.
        </ListItem>
        <ListItem>
          The cache has the key <Code>"hi"</Code> but not <Code>"bye"</Code>, so you get{" "}
          <Code>True False</Code>.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> 2, 1.75, 55, then <Code>True False</Code>. Try adding a third
        dict with <Code>"tokens": 45</Code>. The token total should become 100.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: you cannot fix what you cannot see</Heading>
      <Text>
        <b>Observability</b> means your service writes down enough about each call that you can
        answer questions later: is it slow? Is it failing? How much is it costing?
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <b>Time:</b> read <Code>time.perf_counter()</Code> before and after each call.
        </ListItem>
        <ListItem>
          <b>Tokens:</b> you pay per token, so tokens are cost. Groq's reply has a{" "}
          <Code>usage</Code> part, like <Code>{`{"prompt_tokens": 80, "completion_tokens": 20, "total_tokens": 100}`}</Code>.
          Read the real number from there instead of guessing.
        </ListItem>
        <ListItem>
          <b>OK or error:</b> count failures. A sudden jump in errors tells you something broke.
        </ListItem>
        <ListItem>
          <b>Cache:</b> if the same question comes again, give back the saved answer. It costs 0
          tokens and takes no time. Make the key forgiving with <Code>.strip().lower()</Code>, so{" "}
          <Code>"Hi "</Code> and <Code>"hi"</Code> count as the same question. Only cache answers that
          do not change, not things like today's weather.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example. A tiny service wraps a fake model, keeps a cache and logs every
        call. A <b>fake clock</b> moves forward 0.5 seconds each time it is read, so the times come
        out the same on every run. In real code you pass <Code>time.perf_counter</Code> instead.
      </Text>
      <RunnableExample labId={24} code={`class FakeClock:
    def __init__(self, step):
        self.time = 0.0
        self.step = step

    def now(self):
        self.time = self.time + self.step
        return self.time


def fake_model(question):
    return {"text": "Answer to: " + question, "usage": {"total_tokens": len(question) // 4 + 1}}


class TinyService:
    def __init__(self, model, clock):
        self.model = model
        self.clock = clock
        self.cache = {}
        self.log = []

    def ask(self, question):
        key = question.strip().lower()
        if key in self.cache:
            self.log.append({"seconds": 0.0, "tokens": 0, "cached": True})
            return self.cache[key]
        start = self.clock()
        response = self.model(question)
        seconds = self.clock() - start
        self.log.append({"seconds": seconds, "tokens": response["usage"]["total_tokens"], "cached": False})
        self.cache[key] = response["text"]
        return response["text"]


service = TinyService(fake_model, FakeClock(0.5).now)
for question in ["Where does Ama live?", "What does Ama cook?", "where does Ama live? "]:
    print(service.ask(question))
print("calls:", len(service.log))
print("cache hits:", sum(1 for r in service.log if r["cached"]))
print("seconds:", sum(r["seconds"] for r in service.log))
print("tokens:", sum(r["tokens"] for r in service.log))`} hints={[
        {
          code: "class FakeClock:",
          block: "class",
          text: "A pretend clock. Each reading is `step` seconds later than the last, so every call seems to take exactly `step` seconds.",
        },
        {
          code: "def now(self):",
          block: "function",
          text: "Moves the clock forward by `step` and gives back the new time: 0.5, 1.0, 1.5 and so on.",
        },
        {
          code: "def fake_model(question):",
          block: "function",
          text: "A stand-in model. It gives back a dict with the reply text and a `usage` part, like a real API does. The token count uses the rule of thumb from lab 19: characters divided by 4, plus 1.",
        },
        {
          code: "class TinyService:",
          block: "class",
          text: "Wraps the model with a cache and a log. Callers only ever use `ask`.",
        },
        {
          code: "def ask(self, question):",
          block: "function",
          text: "You give it a question. It looks in the cache first. If the answer is not there, it calls the model, times the call, logs it, saves the answer and gives it back.",
        },
        {
          code: "key = question.strip().lower()",
          text: "`.strip()` removes spaces at the ends and `.lower()` makes it all small letters. So `\"where does Ama live? \"` gives the same key as `\"Where does Ama live?\"`.",
        },
        {
          code: "if key in self.cache:",
          text: "A **cache hit**: this question was asked before. Log it with 0 seconds and 0 tokens and give back the saved answer.",
        },
        {
          code: "start = self.clock()",
          text: "Reads the clock just before the call.",
        },
        {
          code: "seconds = self.clock() - start",
          text: "Reads the clock again after the call. The difference is how long the call took: 0.5 here.",
        },
        {
          code: "response[\"usage\"][\"total_tokens\"]",
          text: "Two lookups in a row: first the `usage` dict, then its `total_tokens` number.",
        },
        {
          code: "self.cache[key] = response[\"text\"]",
          text: "Saves the answer under the key, so the next time it is free.",
        },
        {
          code: "FakeClock(0.5).now",
          text: "Makes a clock and passes its `now` method, without brackets, as the clock function. Real code would pass `time.perf_counter`.",
        },
        {
          code: "sum(1 for r in service.log if r[\"cached\"])",
          text: "Adds 1 for each log entry that was a cache hit, so it counts the hits.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The first two questions are new. Each one calls the model, takes 0.5 seconds and is logged
          with its tokens: 6 and 5.
        </ListItem>
        <ListItem>
          The third question has a small letter and a space at the end, but its key is the same as
          the first one. It is a cache hit, so the saved answer comes back with 0 tokens.
        </ListItem>
        <ListItem>
          The summary: 3 calls, 1 cache hit, 1.0 seconds and 11 tokens in total. Without the cache it
          would have been 17 tokens.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> The box below starts empty. Write the code that does these steps, then press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Copy <Code>FakeClock</Code>, <Code>fake_model</Code> and <Code>TinyService</Code> from the worked example above, exactly as they are.
        </ListItem>
        <ListItem>
          Set <Code>service = TinyService(fake_model, FakeClock(0.75).now)</Code>.
        </ListItem>
        <ListItem>
          Loop with <Code>for question in [...]:</Code> over these four questions, in this order: <Code>"What does Kofi teach?"</Code>, <Code>"When does Kofi code?"</Code>, <Code>"WHAT does Kofi teach?"</Code> and <Code>"Where is Kofi's school?"</Code>. In each pass, print <Code>service.ask(question)</Code>.
        </ListItem>
        <ListItem>
          After the loop, print the same four summary lines as the worked example: <Code>"calls:"</Code>, <Code>"cache hits:"</Code>, <Code>"seconds:"</Code> and <Code>"tokens:"</Code>, each followed by its number.
        </ListItem>
      </OrderedList>
      <PracticeCell labId={24} cellId="topic-3" withHint code={`class FakeClock:
    def __init__(self, step):
        self.time = 0.0
        self.step = step

    def now(self):
        self.time = self.time + self.step
        return self.time


def fake_model(question):
    return {"text": "Answer to: " + question, "usage": {"total_tokens": len(question) // 4 + 1}}


class TinyService:
    def __init__(self, model, clock):
        self.model = model
        self.clock = clock
        self.cache = {}
        self.log = []

    def ask(self, question):
        key = question.strip().lower()
        if key in self.cache:
            self.log.append({"seconds": 0.0, "tokens": 0, "cached": True})
            return self.cache[key]
        start = self.clock()
        response = self.model(question)
        seconds = self.clock() - start
        self.log.append({"seconds": seconds, "tokens": response["usage"]["total_tokens"], "cached": False})
        self.cache[key] = response["text"]
        return response["text"]


service = TinyService(fake_model, FakeClock(0.75).now)
for question in ["What does Kofi teach?", "When does Kofi code?", "WHAT does Kofi teach?", "Where is Kofi's school?"]:
    print(service.ask(question))
print("calls:", len(service.log))
print("cache hits:", sum(1 for r in service.log if r["cached"]))
print("seconds:", sum(r["seconds"] for r in service.log))
print("tokens:", sum(r["tokens"] for r in service.log))`} expectedOutput={`Answer to: What does Kofi teach?
Answer to: When does Kofi code?
Answer to: What does Kofi teach?
Answer to: Where is Kofi's school?
calls: 4
cache hits: 1
seconds: 2.25
tokens: 18`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`Answer to: What does Kofi teach?
Answer to: When does Kofi code?
Answer to: What does Kofi teach?
Answer to: Where is Kofi's school?
calls: 4
cache hits: 1
seconds: 2.25
tokens: 18`}</Text>
      <Text>If your output is different, compare your lines with these one by one.</Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>"WHAT does Kofi teach?"</Code> becomes the same key as the first question, so it is a
          cache hit. Its answer still says <Code>What</Code>, because that is the saved one.
        </ListItem>
        <ListItem>
          Three real calls at 0.75 seconds each make 2.25 seconds. The cache hit adds 0.
        </ListItem>
        <ListItem>
          The three real calls cost 6 tokens each, so 18. The cache hit cost nothing.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        In the exercise you write a <Code>CallLog</Code> class. Its <Code>record</Code> method
        keeps one dict per call, and its <Code>summary</Code> method adds them up: calls, errors,
        cache hits, total seconds and total tokens. In the project, <Code>ProductionTwin</Code>{" "}
        times each real Groq call with <Code>time.perf_counter()</Code> and reads{" "}
        <Code>usage["total_tokens"]</Code> from the reply. You ask one question twice, so the
        summary shows a cache hit.
      </Text>
      <Text>
        This lab also closes the week. Together with the earlier labs, it makes one checklist for
        an agent you can trust with real users:
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <b>Tools:</b> the agent can do things, and each tool call is checked before it runs.
        </ListItem>
        <ListItem>
          <b>Evals:</b> a fixed set of test questions tells you if a change made it better or worse.
        </ListItem>
        <ListItem>
          <b>Guardrails and red-teaming:</b> it refuses what it must refuse, even when someone tries
          to trick it.
        </ListItem>
        <ListItem>
          <b>This lab:</b> it survives a bad network, never crashes on a badly shaped reply, and you
          can see its speed and cost.
        </ListItem>
      </UnorderedList>

      <Heading as="h3" size="sm">Further reading</Heading>
      <Text>
        AWS Architecture Blog:{" "}
        <Link href="https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/" isExternal color="blue.500">
          Exponential Backoff And Jitter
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
