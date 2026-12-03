import { Heading, Link, OrderedList, UnorderedList } from "@chakra-ui/react";
import { FlatReadingPager } from "../../components/readingLayout";
import { Code, ListItem, RunSubmitKeys, Text } from "../../components/prose";

import { CodeBlock } from "../../components/CodeBlock";
import { PracticeCell } from "../../components/PracticeCell";
import { CodeHint } from "../../components/codeHints";
import { RunnableExample } from "../../components/RunnableExample";

const ENV_HINTS: CodeHint[] = [
  { code: "import os", text: "`os` is Python's toolbox for talking to the computer it runs on. `os.environ` lives in it." },
  {
    code: "os.environ[\"TWIN_NAME\"] = \"Kofi\"",
    text: "Sets an **environment variable** (a named setting the computer gives to every program). On a host, the host does this for you.",
  },
  { code: "os.environ[\"TWIN_NAME\"])", text: "Reads it like a dict. If the name is not set, this way crashes with a `KeyError`." },
  { code: "os.getenv(\"TWIN_NAME\")", text: "The safe way to read one. You get the value, or `None` if nobody set it." },
  { code: "os.getenv(\"TWIN_MOOD\", \"calm\")", text: "The second value is the **default**: what you get when the name is not set." },
  {
    code: "int(os.getenv(\"TWIN_AGE\", \"30\"))",
    text: "Environment variables are always text. `int(...)` turns `\"30\"` into the number `30`, so `+ 1` works.",
  },
];

const DOCKERFILE_HINTS: CodeHint[] = [
  { code: "%%writefile Dockerfile", text: "Saves the rest of the cell as a file named `Dockerfile` (no extension). The cell only prints `Writing Dockerfile`." },
  { code: "FROM python:3.12-slim", text: "Start from a ready-made **image** that already has Python 3.12. `slim` means a small version with less inside." },
  { code: "WORKDIR /app", text: "Makes a folder `/app` inside the box and moves into it. The lines below work there." },
  { code: "COPY requirements.txt .", text: "Copies one file from your project into the box. The `.` means \"here\", the folder `/app`." },
  {
    code: "RUN pip install --no-cache-dir -r requirements.txt",
    text: "`RUN` runs a command while the image is being built. This one installs every package listed in `requirements.txt`. `--no-cache-dir` keeps the image smaller.",
  },
  { code: "COPY . .", text: "Copies everything in your project folder (the first `.`) into `/app` (the second `.`)." },
  { code: "EXPOSE 8000", text: "A note for people and tools: the app listens on port 8000. It does not open anything by itself." },
  { code: "CMD [\"python\", \"app.py\"]", text: "The command that runs when the box starts. Each word is its own string in the list." },
];

export function Lab26Reading() {
  return (
    <FlatReadingPager>
      <Heading as="h2" size="md">Deployment: three files that put your twin online</Heading>
      <Text>
        In lab 25 you built a Streamlit chat page for Ada's twin, <Code>app.py</Code>. Right now it
        runs only on your own computer. <b>Deploying</b> means copying it to a
        computer that is always on, a <b>server</b>, so anyone can reach it by a web address. The
        company that rents you that computer is the <b>host</b>. This course runs on a host called
        Render.
      </Text>
      <Text>
        The host's computer starts empty. It has no Python, no packages and no API key. You hand it
        three small text files, and this lab teaches one per idea:
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <b>Environment variables and secrets</b> - settings, like the port and your API key, live
          outside the code
        </ListItem>
        <ListItem>
          <b>A Dockerfile</b> - the recipe for a sealed box that holds Python, your packages and your
          app
        </ListItem>
        <ListItem>
          <b>A render.yaml and a health check</b> - tells the host how to run the box and how to see
          it is alive
        </ListItem>
      </UnorderedList>
      <Text>
        Most cells here are not Python. A cell that starts with <Code>%%writefile name</Code> saves
        the rest of the cell as a file with that name. A short Python check then reads the file back
        and tells you what it found.
      </Text>

      <Heading as="h3" size="sm">Idea 1: environment variables and secrets</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain Python</Heading>
      <Text>
        An <b>environment variable</b> is a named setting that the computer gives to every program
        it starts, like <Code>PORT=10000</Code>. In Python you read them from{" "}
        <Code>os.environ</Code>, which works like a dict. <Code>os.getenv("NAME", "default")</Code>{" "}
        reads one safely: you get the value, or the default if nobody set it. The values are always
        text.
      </Text>
      <RunnableExample labId={26} code={`import os

os.environ["TWIN_NAME"] = "Kofi"          # set one, the way a host would
print(os.environ["TWIN_NAME"])            # Kofi
print(os.getenv("TWIN_NAME"))             # Kofi
print(os.getenv("TWIN_MOOD"))             # None: nobody set it
print(os.getenv("TWIN_MOOD", "calm"))     # calm: the default you gave
print(int(os.getenv("TWIN_AGE", "30")) + 1)   # 31: text turned into a number`} hints={ENV_HINTS} />

      <CodeBlock code={`import os

os.environ["APP_COLOR"] = "green"
print(os.getenv("APP_COLOR", "blue"))   # expected output: green
print(os.getenv("APP_SIZE", "small"))   # expected output: small
port = int(os.getenv("APP_PORT", "8000"))
print(port + 1)                         # expected output: 8001`} />
      <PracticeCell labId={26} cellId="concept-1" code={`import os

os.environ["APP_COLOR"] = "green"
print(os.getenv("APP_COLOR", "blue"))   # expected output: green
print(os.getenv("APP_SIZE", "small"))   # expected output: small
port = int(os.getenv("APP_PORT", "8000"))
print(port + 1)                         # expected output: 8001`} expectedOutput={`green
small
8001`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          It sets <Code>APP_COLOR</Code> to <Code>"green"</Code>, so reading it gives{" "}
          <Code>green</Code>. The default <Code>"blue"</Code> is not used.
        </ListItem>
        <ListItem>
          Nobody set <Code>APP_SIZE</Code>, so you get the default, <Code>small</Code>.
        </ListItem>
        <ListItem>
          <Code>APP_PORT</Code> is not set either, so you get the text <Code>"8000"</Code>.{" "}
          <Code>int(...)</Code> makes it a number, and <Code>+ 1</Code> gives 8001.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> <Code>green</Code>, <Code>small</Code> and <Code>8001</Code>. Try
        adding <Code>os.environ["APP_SIZE"] = "large"</Code> near the top. The second line becomes{" "}
        <Code>large</Code>.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: secrets stay out of your code</Heading>
      <Text>
        A <b>secret</b> is a value that gives power, like your Groq API key: the password your code
        uses to call Groq. Anyone who has it can use your account.
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Never write a secret in your code. When the code goes to GitHub, the key goes with it.
          Robots search GitHub for keys all day. Git also remembers old versions, so deleting the line
          later does not help: you must make a new key.
        </ListItem>
        <ListItem>
          On your laptop, the real values live in a file named <Code>.env</Code>. You list{" "}
          <Code>.env</Code> in <Code>.gitignore</Code> (the list of files git must skip), so it never
          leaves your laptop.
        </ListItem>
        <ListItem>
          You do share <Code>.env.example</Code>: the same names, safe values, and the secret left
          empty, like <Code>GROQ_API_KEY=</Code>. It tells the next person, and you on the host, which
          settings the app needs.
        </ListItem>
        <ListItem>
          On the host, you type the real secret into its <b>dashboard</b> (its settings page). The
          host hands it to your app as an environment variable.
        </ListItem>
        <ListItem>
          Hosts also give you <Code>PORT</Code>: the number of the door your app must listen on.
          Render sets it to 10000 unless you change it. Read it with a default, like{" "}
          <Code>os.getenv("PORT", "8000")</Code>, so the app also runs on your laptop.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example. A <Code>.env</Code> file is just <Code>NAME=value</Code> lines.
        Lines that start with <Code>#</Code> are comments for people. A small function reads that
        text into a dict, and the last line checks that the secret was left empty.
      </Text>
      <RunnableExample labId={26} code={`def parse_env(text):
    settings = {}
    for line in text.splitlines():
        line = line.strip()
        if line == "" or line.startswith("#"):
            continue
        key, _, value = line.partition("=")
        settings[key.strip()] = value.strip()
    return settings


example = """# Copy this file to .env and fill in the real values there.
TWIN_NAME=Ada
PORT=8000
GROQ_API_KEY=
"""
settings = parse_env(example)
for key, value in settings.items():
    print(key, "->", repr(value))
print("secret left empty:", settings["GROQ_API_KEY"] == "")`} hints={[
        {
          code: "def parse_env(text):",
          block: "function",
          text: "You give it the text of a `.env` file. You get back a dict, like `{\"PORT\": \"8000\"}`.",
        },
        {
          code: "for line in text.splitlines():",
          block: "for loop",
          text: "Looks at one line at a time. Empty lines and comment lines are skipped.",
        },
        {
          code: "line.startswith(\"#\")",
          text: "`True` for a comment line, like `# Copy this file...`. Those are notes for people, not settings.",
        },
        {
          code: "continue",
          text: "Skips the rest of the loop for this line and goes on to the next one.",
        },
        {
          code: "line.partition(\"=\")",
          text: "Cuts the line at the first `=`. `\"PORT=8000\"` gives `(\"PORT\", \"=\", \"8000\")`. The `_` keeps the `=`, which you do not need.",
        },
        {
          code: "example = \"\"\"",
          text: "Three quotes start a string that can span many lines. This is what a `.env.example` file looks like inside.",
        },
        {
          code: "GROQ_API_KEY=",
          text: "The secret's name with nothing after `=`. The real key never goes in a file you share.",
        },
        {
          code: "repr(value)",
          text: "Shows the value with its quotes, so an empty value shows as `''` instead of nothing.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>parse_env</Code> skips the comment line and cuts every other line at its{" "}
          <Code>=</Code>.
        </ListItem>
        <ListItem>
          Every value is text, even <Code>'8000'</Code>.
        </ListItem>
        <ListItem>
          <Code>GROQ_API_KEY</Code> has an empty value, <Code>''</Code>. The file says the app needs
          the key without giving it away.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> Now write a real <Code>.env.example</Code> file. The box below starts empty.
        Write these lines, then press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          First line: <Code>%%writefile .env.example</Code>
        </ListItem>
        <ListItem>
          A comment line: <Code># Copy this file to .env and put the real values there.</Code>
        </ListItem>
        <ListItem>
          <Code>TWIN_NAME=Kofi</Code>
        </ListItem>
        <ListItem>
          <Code>PORT=8501</Code>
        </ListItem>
        <ListItem>
          <Code>MODEL=llama-3.1-8b-instant</Code>
        </ListItem>
        <ListItem>
          <Code>GROQ_API_KEY=</Code> with nothing after the <Code>=</Code>.
        </ListItem>
      </OrderedList>
      <Text>
        After your cell saves the file, this check runs by itself. It reads the file back the same
        way <Code>parse_env</Code> does:
      </Text>
      <CodeBlock code={`settings = {}
for line in open(".env.example").read().splitlines():
    line = line.strip()
    if line == "" or line.startswith("#"):
        continue
    key, sep, value = line.partition("=")
    assert sep == "=", "this line has no = sign: " + line
    settings[key.strip()] = value.strip()
for key in ["TWIN_NAME", "PORT", "MODEL", "GROQ_API_KEY"]:
    assert key in settings, "the file has no " + key + " line"
    print(key, "=", repr(settings[key]))
assert settings["PORT"].isdigit(), "PORT must be a number, like 8501"
assert settings["GROQ_API_KEY"] == "", "leave GROQ_API_KEY empty - the real key never goes in a file you share"
print("secret left empty:", True)
print("All checks passed.")`} />
      <PracticeCell labId={26} cellId="topic-1" withHint code={`%%writefile .env.example
# Copy this file to .env and put the real values there.
TWIN_NAME=Kofi
PORT=8501
MODEL=llama-3.1-8b-instant
GROQ_API_KEY=`} check={`settings = {}
for line in open(".env.example").read().splitlines():
    line = line.strip()
    if line == "" or line.startswith("#"):
        continue
    key, sep, value = line.partition("=")
    assert sep == "=", "this line has no = sign: " + line
    settings[key.strip()] = value.strip()
for key in ["TWIN_NAME", "PORT", "MODEL", "GROQ_API_KEY"]:
    assert key in settings, "the file has no " + key + " line"
    print(key, "=", repr(settings[key]))
assert settings["PORT"].isdigit(), "PORT must be a number, like 8501"
assert settings["GROQ_API_KEY"] == "", "leave GROQ_API_KEY empty - the real key never goes in a file you share"
print("secret left empty:", True)
print("All checks passed.")`} expectedOutput={`TWIN_NAME = 'Kofi'
PORT = '8501'
MODEL = 'llama-3.1-8b-instant'
GROQ_API_KEY = ''
secret left empty: True
All checks passed.`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`TWIN_NAME = 'Kofi'
PORT = '8501'
MODEL = 'llama-3.1-8b-instant'
GROQ_API_KEY = ''
secret left empty: True
All checks passed.`}</Text>
      <Text>
        If your output is different, read the check's message: it names the line that is missing or
        wrong. Spaces around <Code>=</Code> are fine, but the names must be spelled exactly.
      </Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The comment line is skipped. The four other lines become four settings.
        </ListItem>
        <ListItem>
          The check prints them in the order of its own list, each value in quotes.
        </ListItem>
        <ListItem>
          <Code>GROQ_API_KEY</Code> is <Code>''</Code>, so the file is safe to share.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        In the project, the setup cell writes your twin's Streamlit <Code>app.py</Code>. It reads{" "}
        <Code>MODEL</Code> with <Code>os.environ.get</Code> and a default. Inside{" "}
        <Code>ask_twin</Code> it reads <Code>os.environ.get("GROQ_API_KEY")</Code>. If a key is
        there, it asks Groq. If not, it gives the pretend reply from lab 25, so the app still works
        with no key. The key is in no file at all. In your <Code>render.yaml</Code> you give{" "}
        <Code>MODEL</Code> a value and mark <Code>GROQ_API_KEY</Code> as a secret that you type into
        Render's dashboard. The project's check reads <Code>app.py</Code> to prove the key comes from{" "}
        <Code>os.environ</Code>.
      </Text>

      <Heading as="h3" size="sm">Idea 2: a Dockerfile, the recipe for your app's box</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain Docker</Heading>
      <Text>
        Your laptop has Python and your packages. The host's computer does not. A <b>container</b>{" "}
        is a sealed box that holds your app plus everything it needs: Python, the packages and your
        files. The box runs the same on any computer. An <b>image</b> is the packed box, ready to
        start. A <b>Dockerfile</b> is the recipe for the image: one instruction per line, read from
        top to bottom. Each line starts with the instruction word in capitals, like{" "}
        <Code>FROM</Code> or <Code>COPY</Code>.
      </Text>
      <RunnableExample labId={26} code={`%%writefile Dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 8000
CMD ["python", "app.py"]`} hints={DOCKERFILE_HINTS} />
      <Text>
        That cell only saves the file and prints <Code>Writing Dockerfile</Code>. Run it first, then
        this Python cell. It splits each line into the instruction word and the rest:
      </Text>
      <RunnableExample labId={26} code={`for line in open("Dockerfile").read().splitlines():
    word, _, rest = line.partition(" ")
    print(word.ljust(8), "|", rest)`} hints={[
        { code: "open(\"Dockerfile\").read()", text: "Opens the file the cell above saved and reads all of it as one string." },
        { code: "line.partition(\" \")", text: "Cuts the line at the first space: the instruction word, then the rest." },
        { code: "word.ljust(8)", text: "Pads the word with spaces to 8 characters, so the `|` marks line up in a column." },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>FROM</Code> picks the starting image. <Code>WORKDIR</Code> picks the folder.
        </ListItem>
        <ListItem>
          <Code>COPY</Code> and <Code>RUN</Code> happen once, while the image is built.
        </ListItem>
        <ListItem>
          <Code>CMD</Code> happens every time the box starts. It is the command that runs your app.
        </ListItem>
      </UnorderedList>

      <Text>
        Your cell below writes a tiny Dockerfile. After it saves the file, this check runs by itself
        and lists the instruction words it found:
      </Text>
      <CodeBlock code={`words = []
for line in open("Dockerfile").read().splitlines():
    if line.strip() and not line.strip().startswith("#"):
        words.append(line.split()[0].upper())
print("instructions:", words)
assert words and words[0] == "FROM", "the first instruction must be FROM"
assert "CMD" in words, "there is no CMD line"
print("All checks passed.")`} />
      <CodeBlock code={`%%writefile Dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY hello.py .
CMD ["python", "hello.py"]`} />
      <PracticeCell labId={26} cellId="concept-2" code={`%%writefile Dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY hello.py .
CMD ["python", "hello.py"]`} check={`words = []
for line in open("Dockerfile").read().splitlines():
    if line.strip() and not line.strip().startswith("#"):
        words.append(line.split()[0].upper())
print("instructions:", words)
assert words and words[0] == "FROM", "the first instruction must be FROM"
assert "CMD" in words, "there is no CMD line"
print("All checks passed.")`} expectedOutput={`instructions: ['FROM', 'WORKDIR', 'COPY', 'CMD']
All checks passed.`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>%%writefile Dockerfile</Code> saves the four lines below it as the file{" "}
          <Code>Dockerfile</Code>.
        </ListItem>
        <ListItem>
          The recipe: start from Python 3.12, work in <Code>/app</Code>, copy in{" "}
          <Code>hello.py</Code>, and run it when the box starts.
        </ListItem>
        <ListItem>
          The check takes the first word of each line and makes sure the recipe starts with{" "}
          <Code>FROM</Code> and has a <Code>CMD</Code>.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> the list of four instruction words, then{" "}
        <Code>All checks passed.</Code> Try moving the <Code>CMD</Code> line to the top. The check
        stops with <Code>the first instruction must be FROM</Code>.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: line order saves time, and CMD needs the host's PORT</Heading>
      <Text>
        Docker builds the image one line at a time. Two real-world details decide how fast your
        builds are and whether the host can reach your app.
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Each line's result is saved as a <b>layer</b> (a saved snapshot). On the next build, Docker
          reuses the saved layers as long as nothing above them changed.
        </ListItem>
        <ListItem>
          When a line changes, or a file it copies changes, that line and every line after it run
          again.
        </ListItem>
        <ListItem>
          Your packages rarely change. Your code changes all the time. So copy{" "}
          <Code>requirements.txt</Code> first, run <Code>pip install</Code>, and only then copy the
          app. Editing <Code>app.py</Code> then reruns only the last copy, not the slow install.
        </ListItem>
        <ListItem>
          The host tells your app which port to use in <Code>$PORT</Code>. In the{" "}
          <Code>["...", "..."]</Code> form, Docker starts the program directly and does not fill in{" "}
          <Code>$PORT</Code>. Wrap it in <Code>"sh", "-c"</Code> so a shell fills it in.{" "}
          <Code>{"${PORT:-8000}"}</Code> means "the value of PORT, or 8000 if it is not set", the
          same idea as <Code>os.getenv("PORT", "8000")</Code>.
        </ListItem>
        <ListItem>
          This very course does it that way. The last line of its own Dockerfile is{" "}
          <Code>{`CMD ["sh", "-c", "exec fastapi run main.py --host 0.0.0.0 --port \${PORT:-8020}"]`}</Code>.
          The <Code>--host 0.0.0.0</Code> part lets visitors from outside the box in. Render needs
          that.
        </ListItem>
        <ListItem>
          A Streamlit app is started with <Code>streamlit run app.py</Code>. On its own it listens on
          port 8501, and only for the computer it runs on. Two settings fix that for a host:{" "}
          <Code>{"--server.port=${PORT:-8501}"}</Code> and <Code>--server.address=0.0.0.0</Code>.
          Written plainly after <Code>CMD</Code>, without the square brackets, Docker runs the line
          through a shell, so <Code>$PORT</Code> is filled in.
        </ListItem>
        <ListItem>
          <Code>COPY . .</Code> copies everything, your <Code>.env</Code> file too. A{" "}
          <Code>.dockerignore</Code> file, a list of files Docker must skip, with <Code>.env</Code>{" "}
          in it keeps your secrets out of the image.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example. Two Dockerfiles do the same job in a different order. A small
        function finds the line that copies the app, and everything from there on is what runs again
        after you edit <Code>app.py</Code>.
      </Text>
      <RunnableExample labId={26} code={`def instructions(text):
    found = []
    for line in text.splitlines():
        line = line.strip()
        if line == "" or line.startswith("#"):
            continue
        word, _, rest = line.partition(" ")
        found.append((word.upper(), rest))
    return found


def rerun_after_code_change(found):
    for i, (word, rest) in enumerate(found):
        if word == "COPY" and "requirements.txt" not in rest:
            return [w + " " + r for w, r in found[i:]]
    return []


slow = """FROM python:3.12-slim
WORKDIR /app
COPY . .
RUN pip install -r requirements.txt
CMD ["python", "app.py"]"""

fast = """FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .
CMD ["python", "app.py"]"""

for name, text in [("slow", slow), ("fast", fast)]:
    again = rerun_after_code_change(instructions(text))
    print(name, "- you edit app.py, these lines run again:")
    for line in again:
        print("   ", line)
    print("    pip install runs again:", any("pip install" in line for line in again))`} hints={[
        {
          code: "def instructions(text):",
          block: "function",
          text: "You give it the text of a Dockerfile. You get back a list of `(word, rest)` pairs, like `(\"COPY\", \"requirements.txt .\")`.",
        },
        {
          code: "def rerun_after_code_change(found):",
          block: "function",
          text: "Finds the first `COPY` that is not `requirements.txt`: the line that copies your code. That line and all lines after it run again when your code changes.",
        },
        {
          code: "for i, (word, rest) in enumerate(found):",
          block: "for loop",
          text: "`enumerate` gives each pair with its position `i`, starting at 0, so the function can slice from there.",
        },
        {
          code: "found[i:]",
          text: "A **slice** from position `i` to the end: the copy line and everything below it.",
        },
        {
          code: "slow = \"\"\"",
          text: "Copies the whole project first, then installs. Any code change also reruns `pip install`.",
        },
        {
          code: "fast = \"\"\"",
          text: "Copies only `requirements.txt`, installs, and copies the code last. A code change keeps the saved install.",
        },
        {
          code: "any(\"pip install\" in line for line in again)",
          text: "`True` if at least one of the lines that run again is the install.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          In <Code>slow</Code>, the code is copied on line 3, so the install on line 4 runs again
          every time you change one letter of <Code>app.py</Code>.
        </ListItem>
        <ListItem>
          In <Code>fast</Code>, only <Code>COPY . .</Code> and <Code>CMD</Code> run again. The
          install comes from the saved layer.
        </ListItem>
        <ListItem>
          With a few big packages the install takes minutes, so this order matters on every
          deploy.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> Ama has a quiz bot in <Code>bot.py</Code>. Write its Dockerfile. The box
        below starts empty. Write these lines, then press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          First line: <Code>%%writefile Dockerfile</Code>
        </ListItem>
        <ListItem>
          <Code>FROM python:3.12-slim</Code>
        </ListItem>
        <ListItem>
          <Code>WORKDIR /bot</Code>
        </ListItem>
        <ListItem>
          <Code>COPY requirements.txt .</Code>
        </ListItem>
        <ListItem>
          <Code>RUN pip install --no-cache-dir -r requirements.txt</Code>
        </ListItem>
        <ListItem>
          <Code>COPY bot.py .</Code>
        </ListItem>
        <ListItem>
          <Code>{`CMD ["sh", "-c", "python bot.py --port \${PORT:-8000}"]`}</Code>
        </ListItem>
      </OrderedList>
      <Text>After your cell saves the file, this check runs by itself:</Text>
      <CodeBlock code={`found = []
for line in open("Dockerfile").read().splitlines():
    line = line.strip()
    if line and not line.startswith("#"):
        word, _, rest = line.partition(" ")
        found.append((word.upper(), rest.strip()))
print("instructions:", [word for word, _ in found])
install = -1
code = -1
for i, (word, rest) in enumerate(found):
    if word == "RUN" and "pip install" in rest and install == -1:
        install = i
    if word == "COPY" and "bot.py" in rest and code == -1:
        code = i
assert install != -1, "no RUN line runs pip install"
assert code != -1, "bot.py is never copied in"
print("pip install before bot.py:", install < code)
assert install < code, "install requirements.txt before you copy bot.py"
assert found[-1][0] == "CMD", "the last instruction must be CMD"
assert "sh" in found[-1][1] and "PORT" in found[-1][1], 'CMD must start with "sh", "-c" and use \${PORT:-8000}'
print("CMD uses PORT:", True)
print("All checks passed.")`} />
      <PracticeCell labId={26} cellId="topic-2" withHint code={`%%writefile Dockerfile
FROM python:3.12-slim
WORKDIR /bot
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY bot.py .
CMD ["sh", "-c", "python bot.py --port \${PORT:-8000}"]`} check={`found = []
for line in open("Dockerfile").read().splitlines():
    line = line.strip()
    if line and not line.startswith("#"):
        word, _, rest = line.partition(" ")
        found.append((word.upper(), rest.strip()))
print("instructions:", [word for word, _ in found])
install = -1
code = -1
for i, (word, rest) in enumerate(found):
    if word == "RUN" and "pip install" in rest and install == -1:
        install = i
    if word == "COPY" and "bot.py" in rest and code == -1:
        code = i
assert install != -1, "no RUN line runs pip install"
assert code != -1, "bot.py is never copied in"
print("pip install before bot.py:", install < code)
assert install < code, "install requirements.txt before you copy bot.py"
assert found[-1][0] == "CMD", "the last instruction must be CMD"
assert "sh" in found[-1][1] and "PORT" in found[-1][1], 'CMD must start with "sh", "-c" and use \${PORT:-8000}'
print("CMD uses PORT:", True)
print("All checks passed.")`} expectedOutput={`instructions: ['FROM', 'WORKDIR', 'COPY', 'RUN', 'COPY', 'CMD']
pip install before bot.py: True
CMD uses PORT: True
All checks passed.`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`instructions: ['FROM', 'WORKDIR', 'COPY', 'RUN', 'COPY', 'CMD']
pip install before bot.py: True
CMD uses PORT: True
All checks passed.`}</Text>
      <Text>
        If your output is different, read the check's message: it says which line is missing or in
        the wrong place.
      </Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The file has six instructions, so the list has six words, in your order.
        </ListItem>
        <ListItem>
          <Code>pip install</Code> is line 4 and <Code>COPY bot.py .</Code> is line 5, so the install
          comes first: <Code>True</Code>.
        </ListItem>
        <ListItem>
          The last line is a <Code>CMD</Code> that goes through <Code>sh</Code> and uses{" "}
          <Code>PORT</Code>, so the host's port reaches the bot.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        The exercise is your twin's own Dockerfile. It has the same shape as Ama's, with three
        changes: it works in <Code>/app</Code>, it copies the whole project with{" "}
        <Code>COPY . .</Code>, and its <Code>CMD</Code> starts the Streamlit app:{" "}
        <Code>streamlit run app.py</Code> with <Code>--server.port</Code> set from{" "}
        <Code>$PORT</Code> and <Code>--server.address=0.0.0.0</Code>. It also has an{" "}
        <Code>EXPOSE 8501</Code> line, Streamlit's usual port. The check makes sure the install comes
        before the app, the <Code>CMD</Code> has both settings, and no secret is in the file. The
        project's setup cell then reuses that Dockerfile.
      </Text>

      <Heading as="h3" size="sm">Idea 3: render.yaml and a health check</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain YAML</Heading>
      <Text>
        <b>YAML</b> is a simple way to write settings as text. Each line is{" "}
        <Code>key: value</Code>, like <Code>port: 8000</Code>. Spaces at the start of a line show
        what belongs inside what: lines pushed in by two more spaces belong to the line above. A line
        that starts with <Code>- </Code> is one item of a list. Use spaces, never tabs.
      </Text>
      <RunnableExample labId={26} code={`%%writefile twin.yaml
name: kofi-twin
port: 8000
languages:
  - English
  - Twi
owner:
  name: Kofi
  city: Kumasi`} hints={[
        { code: "name: kofi-twin", text: "A plain `key: value` line at the left edge. The key is `name`, the value is `kofi-twin`." },
        { code: "languages:", text: "A key with no value on its line. Its value is the pushed-in lines below it: here a list." },
        { code: "  - English", text: "Two spaces in, then `- `: one item of the `languages` list." },
        { code: "owner:", text: "Another key whose value is below it. This time the pushed-in lines are `key: value` pairs, like a small dict." },
        { code: "  city: Kumasi", text: "Two spaces in, so `city` belongs to `owner`, not to the whole file." },
      ]} />
      <Text>Run it first, then this Python cell. It counts the spaces at the start of each line:</Text>
      <RunnableExample labId={26} code={`for line in open("twin.yaml").read().splitlines():
    spaces = len(line) - len(line.lstrip())
    print(spaces, "spaces |", line.strip())`} hints={[
        { code: "line.lstrip()", text: "The line with the spaces at its start removed." },
        { code: "len(line) - len(line.lstrip())", text: "How many spaces were removed: 0 for a top-level line, 2 for a line inside another." },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Lines with 0 spaces are the top level: <Code>name</Code>, <Code>port</Code>,{" "}
          <Code>languages</Code> and <Code>owner</Code>.
        </ListItem>
        <ListItem>
          Lines with 2 spaces belong to the line above them with fewer spaces.
        </ListItem>
        <ListItem>
          That is all a computer needs to read simple YAML, and it is why one wrong space breaks it.
        </ListItem>
      </UnorderedList>

      <Text>
        Your cell below writes a small YAML file. After it saves the file, this check runs by itself.
        It puts top-level lines in a dict and pushed-in list items in a list:
      </Text>
      <CodeBlock code={`top = {}
items = []
for line in open("settings.yaml").read().splitlines():
    if line.strip() == "":
        continue
    if line.startswith(" "):
        items.append(line.strip().removeprefix("- "))
    else:
        key, _, value = line.partition(":")
        top[key.strip()] = value.strip()
print("top level:", top)
print("list items:", items)
assert top.get("app") == "ama-twin", "the app: line should say ama-twin"
print("All checks passed.")`} />
      <CodeBlock code={`%%writefile settings.yaml
app: ama-twin
plan: free
regions:
  - frankfurt
  - oregon`} />
      <PracticeCell labId={26} cellId="concept-3" code={`%%writefile settings.yaml
app: ama-twin
plan: free
regions:
  - frankfurt
  - oregon`} check={`top = {}
items = []
for line in open("settings.yaml").read().splitlines():
    if line.strip() == "":
        continue
    if line.startswith(" "):
        items.append(line.strip().removeprefix("- "))
    else:
        key, _, value = line.partition(":")
        top[key.strip()] = value.strip()
print("top level:", top)
print("list items:", items)
assert top.get("app") == "ama-twin", "the app: line should say ama-twin"
print("All checks passed.")`} expectedOutput={`top level: {'app': 'ama-twin', 'plan': 'free', 'regions': ''}
list items: ['frankfurt', 'oregon']
All checks passed.`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          It saves five lines as <Code>settings.yaml</Code>: three top-level keys and two list items.
        </ListItem>
        <ListItem>
          The check cuts each top-level line at its <Code>:</Code>. <Code>regions</Code> has nothing
          after the colon, so its value is <Code>''</Code>.
        </ListItem>
        <ListItem>
          The two pushed-in lines lose their spaces and their <Code>- </Code>, and go into the list.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> the dict of three keys, the list of two regions, then{" "}
        <Code>All checks passed.</Code> Try adding a third item: two spaces, then{" "}
        <Code>- singapore</Code>. The list grows to three.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: render.yaml and health checks</Heading>
      <Text>
        Render reads a file named <Code>render.yaml</Code> at the top of your GitHub project. Render
        calls it a <b>Blueprint</b>: your whole setup written down, so nobody has to click it
        together by hand.
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          It starts with <Code>services:</Code>, a list. Each item is one thing Render runs. A{" "}
          <Code>type: web</Code> service gets a public web address.
        </ListItem>
        <ListItem>
          <Code>name</Code> is your pick. <Code>runtime</Code> says how to build it:{" "}
          <Code>docker</Code> builds your Dockerfile, while <Code>python</Code> needs a{" "}
          <Code>buildCommand</Code> (run once, like <Code>pip install -r requirements.txt</Code>) and
          a <Code>startCommand</Code> (runs the app). <Code>plan: free</Code> picks the free plan.
        </ListItem>
        <ListItem>
          <Code>envVars</Code> is a list of environment variables. Each has a <Code>key</Code>, then
          either a <Code>value</Code> written in the file, or <Code>sync: false</Code> for a secret.
          With <Code>sync: false</Code>, Render asks you for the value in its dashboard when you
          first create the Blueprint. The value never sits in the file.
        </ListItem>
        <ListItem>
          A <b>health check</b> is a tiny page that only says "I am fine", like{" "}
          <Code>/health</Code> answering <Code>{'{"status": "ok"}'}</Code>.{" "}
          <Code>healthCheckPath: /health</Code> tells Render where it is. Render visits it while
          deploying and every few seconds after.
        </ListItem>
        <ListItem>
          If a new version never answers its health check, Render cancels that deploy and keeps the
          old version running. If a running app stops answering, Render restarts it.
        </ListItem>
        <ListItem>
          Streamlit already has a health page built in, at <Code>/_stcore/health</Code>. It answers{" "}
          <Code>ok</Code>. So for a Streamlit app you write no health code at all, you just give
          Render that path.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example: the Blueprint for Ada's notes app, which uses the{" "}
        <Code>python</Code> runtime.
      </Text>
      <RunnableExample labId={26} code={`%%writefile render.yaml
services:
  - type: web
    name: ada-notes
    runtime: python
    plan: free
    buildCommand: pip install -r requirements.txt
    startCommand: python notes.py
    healthCheckPath: /health
    envVars:
      - key: NOTES_TITLE
        value: My notes
      - key: NOTES_API_KEY
        sync: false`} hints={[
        { code: "services:", text: "The list of everything Render runs from this file. Here there is one service." },
        { code: "  - type: web", text: "`- ` starts one service. `web` means it gets a public web address." },
        { code: "    name: ada-notes", text: "Four spaces in, so it belongs to the service. The name shows in the dashboard and in the web address." },
        { code: "runtime: python", text: "Render installs Python itself, then runs `buildCommand` once and `startCommand` to start the app." },
        { code: "plan: free", text: "The free plan: a small computer that sleeps when nobody visits for a while." },
        { code: "buildCommand: pip install -r requirements.txt", text: "Runs once per deploy, before the app starts. It installs the packages." },
        { code: "startCommand: python notes.py", text: "The command that starts the app. With `runtime: docker` you leave this out: the Dockerfile's `CMD` does the job." },
        { code: "healthCheckPath: /health", text: "The page Render visits to see if the app is alive. It must start with `/`." },
        { code: "envVars:", text: "The list of environment variables this service gets." },
        { code: "value: My notes", text: "A plain setting, written in the file. Fine for anything that is not a secret." },
        { code: "sync: false", text: "Marks a **secret**: no value in the file. Render asks you to type it into the dashboard." },
      ]} />
      <Text>
        Run it first, then this Python cell. It reads the file line by line. Every <Code>- </Code>{" "}
        starts a new item, and each <Code>key: value</Code> line joins the item with the same number
        of spaces:
      </Text>
      <RunnableExample labId={26} code={`def read_items(path):
    items = []
    for line in open(path).read().splitlines():
        text = line.strip()
        if text == "" or text.startswith("#"):
            continue
        indent = len(line) - len(line.lstrip())
        if text.startswith("- "):
            text = text[2:]
            indent = indent + 2
            items.append({"indent": indent})
        key, _, value = text.partition(":")
        for item in reversed(items):
            if item["indent"] == indent:
                item[key.strip()] = value.strip()
                break
    return items


items = read_items("render.yaml")
service = items[0]
print("service:", service["type"], service["name"], "runtime", service["runtime"])
print("health check path:", service["healthCheckPath"])
for item in items[1:]:
    if "value" in item:
        print(item["key"], "is in the file:", item["value"])
    elif item.get("sync") == "false":
        print(item["key"], "is a secret, typed into the dashboard")`} hints={[
        {
          code: "def read_items(path):",
          block: "function",
          text: "You give it a YAML file name. You get back a list of dicts: the service first, then one dict per `envVars` item.",
        },
        {
          code: "for line in open(path).read().splitlines():",
          block: "for loop",
          text: "Reads the file one line at a time and skips empty and comment lines.",
        },
        {
          code: "indent = len(line) - len(line.lstrip())",
          text: "How many spaces the line starts with.",
        },
        {
          code: "if text.startswith(\"- \"):",
          text: "A list item starts here. Drop the `- ` and count it as 2 more spaces, so its next lines, which line up with it, join it.",
        },
        {
          code: "for item in reversed(items):",
          block: "for loop",
          text: "Looks from the newest item back and adds `key: value` to the first one with the same number of spaces.",
        },
        {
          code: "items[1:]",
          text: "Every item after the service: the `envVars` entries.",
        },
        {
          code: "item.get(\"sync\") == \"false\"",
          text: "The file is read as text, so `false` is the string `\"false\"` here.",
        },
      ]} />
      <Text>
        Streamlit writes its health page for you, but it helps to see how small one is. Here is
        the route part of a plain web app as a function: you give it a path, and you get back a
        status code and a body. <Code>200</Code> means "OK" and{" "}
        <Code>404</Code> means "not found".
      </Text>
      <RunnableExample labId={26} code={`import json


def handle(path):
    if path == "/health":
        return 200, {"status": "ok"}
    if path == "/":
        return 200, {"message": "Hi, I am Ada's twin."}
    return 404, {"error": "not found"}


for path in ["/health", "/", "/admin"]:
    status, body = handle(path)
    print(path, "->", status, json.dumps(body))

status, body = handle("/health")
print("Render says healthy:", status == 200 and body["status"] == "ok")`} hints={[
        {
          code: "def handle(path):",
          block: "function",
          text: "You give it the path a visitor asked for, like `/health`. You give back a status code and a dict for the body.",
        },
        { code: "return 200, {\"status\": \"ok\"}", text: "The health check answer: status 200 (OK) and a tiny body. It does no real work, so it is fast." },
        { code: "return 404, {\"error\": \"not found\"}", text: "Any other path gets 404, the \"not found\" code." },
        { code: "json.dumps(body)", text: "Turns the dict into JSON text, the way a web app sends it." },
        { code: "status == 200 and body[\"status\"] == \"ok\"", text: "What the host checks: the page answered with 200, so the app is alive." },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The Python reader finds one service with three settings Render cares about most: its type,
          its name and its health check path.
        </ListItem>
        <ListItem>
          <Code>NOTES_TITLE</Code> has a value in the file. <Code>NOTES_API_KEY</Code> has none, only{" "}
          <Code>sync: false</Code>.
        </ListItem>
        <ListItem>
          <Code>/health</Code> answers 200 with <Code>{'{"status": "ok"}'}</Code>, so Render would
          send visitors to this version.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> Kwame has a Streamlit quiz app in <Code>quiz.py</Code>. Write its Blueprint. The box
        below starts empty. Write these lines, with exactly these spaces, then press{" "}
        <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          First line: <Code>%%writefile render.yaml</Code>
        </ListItem>
        <ListItem>
          <Code>services:</Code> at the left edge.
        </ListItem>
        <ListItem>
          Two spaces, then <Code>- type: web</Code>
        </ListItem>
        <ListItem>
          Four spaces in, one per line: <Code>name: kwame-quiz</Code>, <Code>runtime: python</Code>,{" "}
          <Code>plan: free</Code>, <Code>buildCommand: pip install -r requirements.txt</Code>,{" "}
          <Code>startCommand: streamlit run quiz.py --server.port=$PORT --server.address=0.0.0.0</Code>,{" "}
          <Code>healthCheckPath: /_stcore/health</Code> and{" "}
          <Code>envVars:</Code>
        </ListItem>
        <ListItem>
          Six spaces, then <Code>- key: QUIZ_LEVEL</Code>, and eight spaces, then{" "}
          <Code>value: easy</Code>
        </ListItem>
        <ListItem>
          Six spaces, then <Code>- key: QUIZ_API_KEY</Code>, and eight spaces, then{" "}
          <Code>sync: false</Code>
        </ListItem>
      </OrderedList>
      <Text>
        After your cell saves the file, this check runs by itself. It uses the same{" "}
        <Code>read_items</Code> as the worked example:
      </Text>
      <CodeBlock code={`def read_items(path):
    items = []
    for line in open(path).read().splitlines():
        text = line.strip()
        if text == "" or text.startswith("#"):
            continue
        indent = len(line) - len(line.lstrip())
        if text.startswith("- "):
            text = text[2:]
            indent = indent + 2
            items.append({"indent": indent})
        key, _, value = text.partition(":")
        for item in reversed(items):
            if item["indent"] == indent:
                item[key.strip()] = value.strip()
                break
    return items


items = read_items("render.yaml")
assert items, "there is no service - start one with   - type: web"
service = items[0]
assert service.get("type") == "web", "the service needs type: web"
for key in ["name", "runtime", "buildCommand", "startCommand", "healthCheckPath"]:
    assert service.get(key), "the service has no " + key + " line"
print("service:", service["type"], service["name"], "(runtime " + service["runtime"] + ")")
print("build:", service["buildCommand"])
print("start:", service["startCommand"])
assert service["healthCheckPath"].startswith("/"), "healthCheckPath must start with /"
print("health check path:", service["healthCheckPath"])
env = {item["key"]: item for item in items[1:] if "key" in item}
assert env.get("QUIZ_LEVEL", {}).get("value") == "easy", "envVars needs QUIZ_LEVEL with value: easy"
print("QUIZ_LEVEL = easy (in the file)")
assert "QUIZ_API_KEY" in env, "envVars has no QUIZ_API_KEY entry"
assert "value" not in env["QUIZ_API_KEY"] and env["QUIZ_API_KEY"].get("sync") == "false", "QUIZ_API_KEY needs sync: false and no value"
print("QUIZ_API_KEY = secret (typed into the dashboard)")
print("All checks passed.")`} />
      <PracticeCell labId={26} cellId="topic-3" withHint code={`%%writefile render.yaml
services:
  - type: web
    name: kwame-quiz
    runtime: python
    plan: free
    buildCommand: pip install -r requirements.txt
    startCommand: streamlit run quiz.py --server.port=$PORT --server.address=0.0.0.0
    healthCheckPath: /_stcore/health
    envVars:
      - key: QUIZ_LEVEL
        value: easy
      - key: QUIZ_API_KEY
        sync: false`} check={`def read_items(path):
    items = []
    for line in open(path).read().splitlines():
        text = line.strip()
        if text == "" or text.startswith("#"):
            continue
        indent = len(line) - len(line.lstrip())
        if text.startswith("- "):
            text = text[2:]
            indent = indent + 2
            items.append({"indent": indent})
        key, _, value = text.partition(":")
        for item in reversed(items):
            if item["indent"] == indent:
                item[key.strip()] = value.strip()
                break
    return items


items = read_items("render.yaml")
assert items, "there is no service - start one with   - type: web"
service = items[0]
assert service.get("type") == "web", "the service needs type: web"
for key in ["name", "runtime", "buildCommand", "startCommand", "healthCheckPath"]:
    assert service.get(key), "the service has no " + key + " line"
print("service:", service["type"], service["name"], "(runtime " + service["runtime"] + ")")
print("build:", service["buildCommand"])
print("start:", service["startCommand"])
assert service["healthCheckPath"].startswith("/"), "healthCheckPath must start with /"
print("health check path:", service["healthCheckPath"])
env = {item["key"]: item for item in items[1:] if "key" in item}
assert env.get("QUIZ_LEVEL", {}).get("value") == "easy", "envVars needs QUIZ_LEVEL with value: easy"
print("QUIZ_LEVEL = easy (in the file)")
assert "QUIZ_API_KEY" in env, "envVars has no QUIZ_API_KEY entry"
assert "value" not in env["QUIZ_API_KEY"] and env["QUIZ_API_KEY"].get("sync") == "false", "QUIZ_API_KEY needs sync: false and no value"
print("QUIZ_API_KEY = secret (typed into the dashboard)")
print("All checks passed.")`} expectedOutput={`service: web kwame-quiz (runtime python)
build: pip install -r requirements.txt
start: streamlit run quiz.py --server.port=$PORT --server.address=0.0.0.0
health check path: /_stcore/health
QUIZ_LEVEL = easy (in the file)
QUIZ_API_KEY = secret (typed into the dashboard)
All checks passed.`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`service: web kwame-quiz (runtime python)
build: pip install -r requirements.txt
start: streamlit run quiz.py --server.port=$PORT --server.address=0.0.0.0
health check path: /_stcore/health
QUIZ_LEVEL = easy (in the file)
QUIZ_API_KEY = secret (typed into the dashboard)
All checks passed.`}</Text>
      <Text>
        If your output is different, count the spaces at the start of each line first. Most YAML
        mistakes are one space too many or too few.
      </Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The <Code>- type: web</Code> line starts the service, and every four-space line joins it.
        </ListItem>
        <ListItem>
          Each <Code>- key:</Code> line starts an <Code>envVars</Code> item, and its eight-space line
          joins it.
        </ListItem>
        <ListItem>
          <Code>QUIZ_LEVEL</Code> has a value. <Code>QUIZ_API_KEY</Code> has only{" "}
          <Code>sync: false</Code>, so Render will ask Kwame for it.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        The project is your twin's <Code>render.yaml</Code>. It uses <Code>runtime: docker</Code>,
        so it needs no build or start command: Render builds the Dockerfile from the exercise and
        runs its <Code>CMD</Code>, which starts Streamlit. Because the app is Streamlit, the health
        check path is Streamlit's own page, <Code>/_stcore/health</Code>. The check makes sure the
        Dockerfile and <Code>render.yaml</Code> agree on that. The course server has no Streamlit, so
        the check does not start the app. It reads <Code>app.py</Code> as text with Python's{" "}
        <Code>ast</Code> module (which turns code into a tree you can search) and confirms the key
        comes from <Code>os.environ</Code>. Once the files are on GitHub,
        deploying is four steps in Render's dashboard:
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Push the project, with <Code>render.yaml</Code> at the top, to GitHub. Check that{" "}
          <Code>.env</Code> is not in it.
        </ListItem>
        <ListItem>
          In Render, create a new Blueprint and connect that GitHub project.
        </ListItem>
        <ListItem>
          Render reads <Code>render.yaml</Code> and asks for every <Code>sync: false</Code> value.
          Paste your Groq key there.
        </ListItem>
        <ListItem>
          Watch the logs while it builds and starts Streamlit. Then open your web address: you see
          the chat page. Your address plus <Code>/_stcore/health</Code> shows <Code>ok</Code>.
        </ListItem>
      </UnorderedList>
      <Text>
        The simplest other host is <b>Streamlit Community Cloud</b>. You connect your GitHub
        project, pick <Code>app.py</Code>, and paste <Code>GROQ_API_KEY</Code> into the app's
        secrets settings. It only runs Streamlit apps. Render with a Dockerfile runs any app, which
        is why this lab uses it.
      </Text>

      <Heading as="h3" size="sm">Further reading</Heading>
      <Text>
        Docker:{" "}
        <Link href="https://docs.docker.com/reference/dockerfile/" isExternal color="blue.500">
          Dockerfile reference
        </Link>
      </Text>
      <Text>
        Render:{" "}
        <Link href="https://render.com/docs/blueprint-spec" isExternal color="blue.500">
          Blueprint YAML reference
        </Link>
      </Text>
    </FlatReadingPager>
  );
}
