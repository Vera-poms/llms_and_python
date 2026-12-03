import { Heading, Link, OrderedList, UnorderedList } from "@chakra-ui/react";
import { FlatReadingPager } from "../../components/readingLayout";
import { Code, ListItem, RunSubmitKeys, Text } from "../../components/prose";

import { CodeBlock } from "../../components/CodeBlock";
import { PracticeCell } from "../../components/PracticeCell";
import { CodeHint } from "../../components/codeHints";
import { RunnableExample } from "../../components/RunnableExample";

// The checker used in Ideas 1 and 3: it lists every st.something(...) call in an app file, top to bottom.
const LISTER_HINTS: CodeHint[] = [
  { code: "import ast", text: "`ast` comes with Python. It reads Python code as a **tree** of parts without running it." },
  {
    code: "def dotted(func):",
    block: "function",
    text: "You give it the part before the brackets of a call. You get back its full name as text, like `\"st.sidebar.button\"`.",
  },
  {
    code: "while isinstance(func, ast.Attribute):",
    block: "while loop",
    text: "`st.sidebar.button` is stored as layers: `button` on `sidebar` on `st`. The loop peels one layer at a time and keeps each name.",
  },
  { code: "ast.parse(", text: "Turns the file's text into a tree. Nothing in the app runs, so the kernel does not need Streamlit." },
  {
    code: "for node in ast.walk(tree):",
    block: "for loop",
    text: "Visits every part of the tree. It keeps the ones that are calls, `something(...)`, whose name starts with `st.`.",
  },
  { code: "(node.lineno, node.col_offset, name)", text: "Saves where the call is (line and column) next to its name, so the list can be put in file order." },
  { code: "sorted(calls)", text: "Puts the calls in the order they appear in the file, top to bottom." },
];

export function Lab25Reading() {
  return (
    <FlatReadingPager>
      <Heading as="h2" size="md">Frontend UI: three Streamlit ideas behind a chat app for your twin</Heading>
      <Text>
        Your twin works in a notebook, but other people will not open your notebook. They open a{" "}
        <b>web page</b>. The part of an app that people see and click is called the <b>frontend</b>.
        This week you put your twin online, and this lab builds its frontend: a chat page.
      </Text>
      <Text>
        You build it with <b>Streamlit</b>, a Python library that turns a plain Python script into a
        web app. No HTML, no JavaScript: <Code>st.title("Hi")</Code> puts a heading on the page,{" "}
        <Code>st.button("Go")</Code> puts a button on it. Three ideas do the work:
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <b>A script becomes a page</b> - and it runs again, top to bottom, on every click
        </ListItem>
        <ListItem>
          <b>st.session_state</b> - the memory that survives those reruns
        </ListItem>
        <ListItem>
          <b>Chat elements and the sidebar</b> - chat bubbles, a chat box and a side panel
        </ListItem>
      </UnorderedList>
      <Text>
        Each app is saved with a special first line, <Code>%%writefile app.py</Code>. It means "save the
        rest of this cell as a file with this name". When the file uses Streamlit, the course runs the
        app live in a small browser window under the cell. The first start takes about 30 seconds.
        The Python kernel does not have Streamlit, so the checks read your file as text and never run
        the app.
      </Text>

      <Heading as="h3" size="sm">Idea 1: a script becomes a page that reruns</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain Python</Heading>
      <Text>
        A normal script runs once and stops. A Streamlit app runs your <b>whole script again</b>, from the
        first line to the last, every time someone types or clicks. That new run is called a{" "}
        <b>rerun</b>. Each widget gives back its value for this run: a text box gives back the text in
        it, and a button gives back <Code>True</Code> only in the run right after it was clicked. Here
        is that idea in plain Python, with a function standing in for the script:
      </Text>
      <RunnableExample labId={25} code={`def run_app(name, clicked):
    print("Title: Hello")
    if name:
        print("Hi", name)
    if clicked:
        print("The button was clicked")
    print("--- end of run ---")

run_app("", False)      # first visit
run_app("Ama", False)   # Ama typed her name
run_app("Ama", True)    # then she clicked the button`} hints={[
        {
          code: "def run_app(name, clicked):",
          block: "function",
          text: "Stands in for a whole Streamlit script. You give it what the widgets hold in this run: the text box and whether the button was just clicked.",
        },
        { code: "if name:", text: "An empty string counts as false, so nothing is greeted until a name is typed." },
        { code: "if clicked:", text: "Like `st.button`: `True` only in the run right after the click." },
        { code: 'run_app("", False)', text: "The first visit: the box is empty and nothing was clicked." },
        { code: 'run_app("Ama", True)', text: "A click starts a new run. The name is still in the box, so the greeting shows again." },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Every run prints the title again. The whole page is drawn fresh each time.
        </ListItem>
        <ListItem>
          The greeting shows in runs 2 and 3, because the name is still in the box.
        </ListItem>
        <ListItem>
          The click message shows only in run 3, the run the click started.
        </ListItem>
      </UnorderedList>

      <CodeBlock code={`def run_app(subject, clicked):
    print("Kofi's corner")
    if subject:
        print(subject, "is a good choice!")
    if clicked:
        print("Fun fact: Kofi can solve a Rubik's cube.")
    print("--- end of run ---")

run_app("", False)
run_app("Maths", False)
run_app("Maths", True)`} />
      <PracticeCell labId={25} cellId="concept-1" code={`def run_app(subject, clicked):
    print("Kofi's corner")
    if subject:
        print(subject, "is a good choice!")
    if clicked:
        print("Fun fact: Kofi can solve a Rubik's cube.")
    print("--- end of run ---")

run_app("", False)
run_app("Maths", False)
run_app("Maths", True)`} expectedOutput={`Kofi's corner
--- end of run ---
Kofi's corner
Maths is a good choice!
--- end of run ---
Kofi's corner
Maths is a good choice!
Fun fact: Kofi can solve a Rubik's cube.
--- end of run ---`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Run 1 has an empty subject and no click, so only the title and the end line print.
        </ListItem>
        <ListItem>
          Run 2 has <Code>"Maths"</Code>, so the line <Code>Maths is a good choice!</Code> appears.
        </ListItem>
        <ListItem>
          Run 3 still has <Code>"Maths"</Code> and also the click, so you get both lines.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> three runs, each starting with <Code>Kofi's corner</Code>. Try a
        fourth call, <Code>run_app("Maths", False)</Code>. The fun fact is gone again, because a button is{" "}
        <Code>True</Code> for one run only.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: your first Streamlit page</Heading>
      <Text>
        A Streamlit app starts with <Code>import streamlit as st</Code>. Then every <Code>st.</Code> call
        adds one thing to the page, in the order the lines run:
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>st.title("...")</Code> adds a big heading. <Code>st.write("...")</Code> adds text, and{" "}
          <Code>st.markdown("**bold**")</Code> adds text with simple styling, like <b>bold</b>.
        </ListItem>
        <ListItem>
          <Code>name = st.text_input("Your name?")</Code> adds a text box. You get back the text in it,
          or <Code>""</Code> when it is empty.
        </ListItem>
        <ListItem>
          <Code>if st.button("Go"):</Code> adds a button. The lines under the <Code>if</Code> run only in
          the run right after a click.
        </ListItem>
        <ListItem>
          On your own computer you start an app with <Code>streamlit run app.py</Code> and open{" "}
          <Code>localhost:8501</Code> in a browser. Here the course does that for you, under the cell.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example. Run it, wait for the app to start, then type a name and click the
        button.
      </Text>
      <RunnableExample labId={25} code={`%%writefile hello_app.py
import streamlit as st

st.title("Hello from Ama")
st.write("I teach maths and I love jollof rice.")
st.markdown("**Bold** text and *slanted* text work too.")

name = st.text_input("What is your name?")
if name:
    st.write(f"Nice to meet you, {name}!")

if st.button("Say hi"):
    st.write("Hi! The button is True only in this one run.")`} hints={[
        {
          code: "%%writefile hello_app.py",
          text: "Not Python: a note to the notebook. It saves the rest of the cell as `hello_app.py`. Because the file uses Streamlit, the app starts under the cell.",
        },
        { code: "import streamlit as st", text: "Loads Streamlit under the short name `st`. Every page part is an `st.` call." },
        { code: 'st.title("Hello from Ama")', text: "A big heading at the top of the page." },
        { code: "st.markdown(", text: "Text with simple styling: `**bold**` and `*slanted*`." },
        {
          code: 'name = st.text_input("What is your name?")',
          text: "Adds a text box with this label. You get back what is typed in it, or `\"\"` while it is empty.",
        },
        { code: "if name:", block: "if", text: "Runs only when the box is not empty. Typing a name and pressing Enter starts a rerun, and now it is not empty." },
        { code: 'if st.button("Say hi"):', block: "if", text: "Adds a button. The line under it runs only in the run right after the click." },
      ]} />
      <Text>
        This plain Python cell is the checker. It reads the app as text with <Code>ast</Code> and lists
        every <Code>st.</Code> call, top to bottom. It never runs the app.
      </Text>
      <RunnableExample labId={25} code={`import ast

def dotted(func):
    parts = []
    while isinstance(func, ast.Attribute):
        parts.insert(0, func.attr)
        func = func.value
    if isinstance(func, ast.Name):
        parts.insert(0, func.id)
    return ".".join(parts)

tree = ast.parse(open("hello_app.py").read())
calls = []
for node in ast.walk(tree):
    if isinstance(node, ast.Call):
        name = dotted(node.func)
        if name.startswith("st."):
            calls.append((node.lineno, node.col_offset, name))
for _, _, name in sorted(calls):
    print(name)`} hints={LISTER_HINTS} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The list has seven calls: the title, a write, the markdown, the text box, the write under{" "}
          <Code>if name:</Code>, the button, and the write under it. The writes inside an{" "}
          <Code>if</Code> are listed too, because the checker reads the code and does not care which
          run they show up in.
        </ListItem>
        <ListItem>
          In the app, the greeting appears only after you type, and the button text only after a click.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> The box below starts empty. Write an app with these steps, then press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Start with <Code>%%writefile kofi_app.py</Code>, then <Code>import streamlit as st</Code>.
        </ListItem>
        <ListItem>
          Add <Code>st.title("Kofi's corner")</Code> and <Code>st.write("I teach maths in Kumasi.")</Code>.
        </ListItem>
        <ListItem>
          Set <Code>subject = st.text_input("Your favourite subject?")</Code>. Under <Code>if subject:</Code>, write{" "}
          <Code>{'st.write(f"{subject} is a good choice!")'}</Code>.
        </ListItem>
        <ListItem>
          Under <Code>{'if st.button("Show a fun fact"):'}</Code>, write <Code>st.write("Kofi can solve a Rubik's cube.")</Code>.
        </ListItem>
      </OrderedList>
      <Text>When your cell runs, this check runs by itself. It is the checker from above, reading <Code>kofi_app.py</Code>:</Text>
      <CodeBlock code={`import ast

def dotted(func):
    parts = []
    while isinstance(func, ast.Attribute):
        parts.insert(0, func.attr)
        func = func.value
    if isinstance(func, ast.Name):
        parts.insert(0, func.id)
    return ".".join(parts)

tree = ast.parse(open("kofi_app.py").read())
calls = []
for node in ast.walk(tree):
    if isinstance(node, ast.Call):
        name = dotted(node.func)
        if name.startswith("st."):
            calls.append((node.lineno, node.col_offset, name))
for _, _, name in sorted(calls):
    print(name)`} />
      <PracticeCell labId={25} cellId="topic-1" withHint code={`%%writefile kofi_app.py
import streamlit as st

st.title("Kofi's corner")
st.write("I teach maths in Kumasi.")

subject = st.text_input("Your favourite subject?")
if subject:
    st.write(f"{subject} is a good choice!")

if st.button("Show a fun fact"):
    st.write("Kofi can solve a Rubik's cube.")`} check={`import ast

def dotted(func):
    parts = []
    while isinstance(func, ast.Attribute):
        parts.insert(0, func.attr)
        func = func.value
    if isinstance(func, ast.Name):
        parts.insert(0, func.id)
    return ".".join(parts)

tree = ast.parse(open("kofi_app.py").read())
calls = []
for node in ast.walk(tree):
    if isinstance(node, ast.Call):
        name = dotted(node.func)
        if name.startswith("st."):
            calls.append((node.lineno, node.col_offset, name))
for _, _, name in sorted(calls):
    print(name)`} expectedOutput={`st.title
st.write
st.text_input
st.write
st.button
st.write`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`st.title
st.write
st.text_input
st.write
st.button
st.write`}</Text>
      <Text>If your output is different, compare your lines with these one by one. Then try the app: type a subject, press Enter, and click the button.</Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Your file has six <Code>st.</Code> calls, and the checker lists them in file order.
        </ListItem>
        <ListItem>
          The two writes inside <Code>if</Code> blocks are listed too. In the app they only show up after
          you type or click.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        The twin app starts the same way: <Code>import streamlit as st</Code>, then{" "}
        <Code>st.set_page_config(page_title="Chat with Ada's twin")</Code> for the browser tab and{" "}
        <Code>st.title("Chat with Ada's twin")</Code> for the heading. And like every Streamlit app, it
        reruns from the top each time someone sends a message.
      </Text>

      <Heading as="h3" size="sm">Idea 2: st.session_state remembers between reruns</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain Python</Heading>
      <Text>
        A rerun starts the script from the top, so a normal variable starts over every time.{" "}
        <Code>count = 0</Code> is set to 0 again on each run. To remember something, Streamlit gives
        you <Code>st.session_state</Code>, a dictionary that lives <b>outside</b> the script and is kept
        between runs. Here a plain dict called <Code>state</Code> plays that part:
      </Text>
      <RunnableExample labId={25} code={`state = {}   # lives outside the script, like st.session_state

def run_app(clicked):
    count = 0
    if "count" not in state:
        state["count"] = 0
    if clicked:
        count = count + 1
        state["count"] = state["count"] + 1
    print("plain variable:", count, "| state:", state["count"])

run_app(False)
run_app(True)
run_app(True)`} hints={[
        { code: "state = {}", text: "Made once, outside the run. It keeps its values from one run to the next." },
        { code: "count = 0", text: "A normal variable inside the run. Every run sets it back to 0." },
        {
          code: 'if "count" not in state:',
          text: "Sets up the memory only the **first** time. On later runs the key is already there, so it is left alone.",
        },
        { code: 'state["count"] = state["count"] + 1', text: "Adds one to the remembered count. The new value is still there in the next run." },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The plain variable never gets past 1. Each run starts it at 0 again.
        </ListItem>
        <ListItem>
          The count in <Code>state</Code> goes 0, 1, 2, because <Code>state</Code> is kept between runs.
        </ListItem>
      </UnorderedList>

      <CodeBlock code={`state = {}

def run_app(new_note):
    if "notes" not in state:
        state["notes"] = []
    if new_note:
        state["notes"].append(new_note)
    print(len(state["notes"]), "notes:", state["notes"])

run_app("")
run_app("buy rice")
run_app("call Ama")`} />
      <PracticeCell labId={25} cellId="concept-2" code={`state = {}

def run_app(new_note):
    if "notes" not in state:
        state["notes"] = []
    if new_note:
        state["notes"].append(new_note)
    print(len(state["notes"]), "notes:", state["notes"])

run_app("")
run_app("buy rice")
run_app("call Ama")`} expectedOutput={`0 notes: []
1 notes: ['buy rice']
2 notes: ['buy rice', 'call Ama']`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Run 1 makes the empty list <Code>state["notes"]</Code>. The note is empty, so nothing is added.
        </ListItem>
        <ListItem>
          Runs 2 and 3 find the list already there and add one note each.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> the list grows from 0 to 2 notes. Try moving{" "}
        <Code>state = {"{}"}</Code> inside the function, as its first line. Now every run starts with an
        empty list, and you never see more than 1 note. That is what a normal variable does in Streamlit.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: st.session_state in a real app</Heading>
      <Text>
        <Code>st.session_state</Code> works like a dictionary, and you can also use a dot:{" "}
        <Code>st.session_state.count</Code> is the same as <Code>st.session_state["count"]</Code>.
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Always set it up with a guard: <Code>if "count" not in st.session_state:</Code>. Without the
          guard, each rerun would reset it, just like a normal variable.
        </ListItem>
        <ListItem>
          Each browser tab gets its own <Code>session_state</Code>. Two people using your app never see
          each other's memory. Reloading the page starts a new, empty one.
        </ListItem>
        <ListItem>
          A chat app keeps its whole history there. That is exactly how your twin will remember the
          conversation.
        </ListItem>
      </UnorderedList>
      <Text>Here is a worked example: a click counter. Run it and click both buttons a few times.</Text>
      <RunnableExample labId={25} code={`%%writefile counter_app.py
import streamlit as st

st.title("Ama's click counter")

if "count" not in st.session_state:
    st.session_state.count = 0

if st.button("Add one"):
    st.session_state.count += 1

if st.button("Reset"):
    st.session_state.count = 0

st.write(f"You clicked {st.session_state.count} times.")`} hints={[
        {
          code: 'if "count" not in st.session_state:',
          block: "if",
          text: "The guard. Only on the very first run is there no `count` yet, so only then is it set to 0.",
        },
        { code: "st.session_state.count += 1", text: "`+= 1` adds one to the value. Because it is in `session_state`, the new number is kept for the next run." },
        { code: 'if st.button("Reset"):', block: "if", text: "A second button. Clicking it sets the remembered count back to 0." },
        { code: 'st.write(f"You clicked {st.session_state.count} times.")', text: "The last line, so it shows the count **after** the buttons above have changed it in this run." },
      ]} />
      <Text>The checker for this idea is plain text: it counts how many times each key piece appears in the file.</Text>
      <RunnableExample labId={25} code={`source = open("counter_app.py").read()
for piece in ['"count" not in st.session_state', "st.session_state.count = 0", "st.session_state.count += 1", "st.button("]:
    print(piece, "->", source.count(piece))`} hints={[
        { code: 'open("counter_app.py").read()', text: "The whole app file as one string. Nothing in it runs." },
        { code: "source.count(piece)", text: "How many times this exact piece of text appears in the file." },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The guard appears once. <Code>st.session_state.count = 0</Code> appears twice: in the setup and
          in Reset.
        </ListItem>
        <ListItem>
          The <Code>+= 1</Code> line appears once, and there are two buttons.
        </ListItem>
        <ListItem>
          In the app, the number keeps growing as you click, because it lives in{" "}
          <Code>session_state</Code>.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> The box below starts empty. Write an app with these steps, then press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Start with <Code>%%writefile notes_app.py</Code>, <Code>import streamlit as st</Code> and{" "}
          <Code>st.title("Kwame's notes")</Code>.
        </ListItem>
        <ListItem>
          Under <Code>if "notes" not in st.session_state:</Code>, set <Code>st.session_state.notes = []</Code>.
        </ListItem>
        <ListItem>
          Set <Code>note = st.text_input("New note")</Code>. Under <Code>{'if st.button("Add note") and note:'}</Code>, call{" "}
          <Code>st.session_state.notes.append(note)</Code>.
        </ListItem>
        <ListItem>
          Under <Code>{'if st.button("Clear notes"):'}</Code>, set <Code>st.session_state.notes = []</Code>.
        </ListItem>
        <ListItem>
          Last, loop with <Code>for item in st.session_state.notes:</Code> and write <Code>{'st.write(f"- {item}")'}</Code>.
        </ListItem>
      </OrderedList>
      <Text>When your cell runs, this check runs by itself:</Text>
      <CodeBlock code={`source = open("notes_app.py").read()
for piece in ['"notes" not in st.session_state', "st.session_state.notes = []", "st.session_state.notes.append(", "for item in st.session_state.notes:", "st.button("]:
    print(piece, "->", source.count(piece))`} />
      <PracticeCell labId={25} cellId="topic-2" withHint code={`%%writefile notes_app.py
import streamlit as st

st.title("Kwame's notes")

if "notes" not in st.session_state:
    st.session_state.notes = []

note = st.text_input("New note")
if st.button("Add note") and note:
    st.session_state.notes.append(note)

if st.button("Clear notes"):
    st.session_state.notes = []

for item in st.session_state.notes:
    st.write(f"- {item}")`} check={`source = open("notes_app.py").read()
for piece in ['"notes" not in st.session_state', "st.session_state.notes = []", "st.session_state.notes.append(", "for item in st.session_state.notes:", "st.button("]:
    print(piece, "->", source.count(piece))`} expectedOutput={`"notes" not in st.session_state -> 1
st.session_state.notes = [] -> 2
st.session_state.notes.append( -> 1
for item in st.session_state.notes: -> 1
st.button( -> 2`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`"notes" not in st.session_state -> 1
st.session_state.notes = [] -> 2
st.session_state.notes.append( -> 1
for item in st.session_state.notes: -> 1
st.button( -> 2`}</Text>
      <Text>If your output is different, compare your lines with these one by one. A <Code>0</Code> means that piece is missing or typed differently, for example <Code>notes=[]</Code> without spaces.</Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The guard and the loop appear once each.
        </ListItem>
        <ListItem>
          <Code>st.session_state.notes = []</Code> appears twice: the setup and the Clear button.
        </ListItem>
        <ListItem>
          There are two buttons, Add note and Clear notes. In the app, add three notes: they stay on the
          page, because the list lives in <Code>session_state</Code>.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        The twin app keeps the chat in <Code>st.session_state.messages</Code>, a list of small
        dictionaries such as <Code>{'{"role": "user", "content": "Hi"}'}</Code>. It is set up once with
        the same guard, grows by two each time you send a message (your question and the reply), and is
        emptied by a Clear chat button.
      </Text>

      <Heading as="h3" size="sm">Idea 3: chat bubbles, a chat box and the sidebar</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain Python</Heading>
      <Text>
        A chat history is a list of dictionaries. Each one has a <b>role</b> (who said it:{" "}
        <Code>"user"</Code> or <Code>"assistant"</Code>) and the <b>content</b> (what was said). This is
        the same shape the Groq API uses for messages. On every rerun the app <b>replays</b> the list:
        it loops over it and draws each message again. New Python syntax helps here: the walrus{" "}
        <Code>:=</Code> gives a value a name and tests it in one go.
      </Text>
      <RunnableExample labId={25} code={`messages = [
    {"role": "user", "content": "Hi"},
    {"role": "assistant", "content": "Hello! I am Ama's twin."},
]
for message in messages:
    print(message["role"], "says:", message["content"])

if (question := "What do you cook?"):
    print("new question:", question)`} hints={[
        { code: "messages = [", text: "The history: a list of dictionaries, oldest first." },
        { code: '{"role": "user", "content": "Hi"}', text: "One message. `role` says who sent it, `content` is the text." },
        { code: "for message in messages:", block: "for loop", text: "The **replay**: draws every stored message again, in order." },
        {
          code: 'question := "What do you cook?"',
          text: "The **walrus** `:=`. It sets `question` and gives the value to the `if` in one step. An empty string would be false.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The loop prints the two stored messages with their roles.
        </ListItem>
        <ListItem>
          <Code>question</Code> is set and tested in one line, so the last line prints it.
        </ListItem>
      </UnorderedList>

      <CodeBlock code={`def pretend_reply(question):
    if "food" in question.lower():
        return "I love jollof rice."
    return "Good question! Ask me about food."

messages = []
for question in ["What food do you like?", "Where do you live?"]:
    messages.append({"role": "user", "content": question})
    messages.append({"role": "assistant", "content": pretend_reply(question)})

for message in messages:
    print(message["role"] + ":", message["content"])`} />
      <PracticeCell labId={25} cellId="concept-3" code={`def pretend_reply(question):
    if "food" in question.lower():
        return "I love jollof rice."
    return "Good question! Ask me about food."

messages = []
for question in ["What food do you like?", "Where do you live?"]:
    messages.append({"role": "user", "content": question})
    messages.append({"role": "assistant", "content": pretend_reply(question)})

for message in messages:
    print(message["role"] + ":", message["content"])`} expectedOutput={`user: What food do you like?
assistant: I love jollof rice.
user: Where do you live?
assistant: Good question! Ask me about food.`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>pretend_reply</Code> stands in for the model. You give it a question, and you get back a
          fixed answer picked by a keyword.
        </ListItem>
        <ListItem>
          Each question adds two messages: the user's question, then the reply.
        </ListItem>
        <ListItem>
          The last loop replays all four, like the app does on every rerun.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> four lines, user and assistant taking turns. Try adding{" "}
        <Code>"Do you cook food?"</Code> to the list of questions. Two more lines appear, and the reply
        is the jollof one.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: st.chat_message, st.chat_input and st.sidebar</Heading>
      <Text>Streamlit has parts made for chat apps:</Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>st.chat_message("user").write("Hi")</Code> draws a chat bubble with a small picture for
          that role. <Code>"assistant"</Code> gets a different picture.
        </ListItem>
        <ListItem>
          <Code>st.chat_input("Say something")</Code> puts a chat box at the bottom of the page. You get
          back the text only in the run right after the user presses Enter, and <Code>None</Code> in all
          other runs. So <Code>if question := st.chat_input(...):</Code> runs only when a new message
          arrives.
        </ListItem>
        <ListItem>
          <Code>st.sidebar</Code> is a panel on the left. <Code>st.sidebar.button("Clear chat")</Code> puts
          a button there instead of on the main page. It is a good home for settings.
        </ListItem>
        <ListItem>
          The order matters. First set up the memory, then replay the old messages, and last handle the
          new one. Then new messages show up under the old ones.
        </ListItem>
      </UnorderedList>
      <Text>Here is a worked example: an echo chat that repeats what you say. Run it and send a few messages.</Text>
      <RunnableExample labId={25} code={`%%writefile echo_app.py
import streamlit as st

st.title("Echo chat")

if "messages" not in st.session_state:
    st.session_state.messages = []

if st.sidebar.button("Clear chat"):
    st.session_state.messages = []

for message in st.session_state.messages:
    st.chat_message(message["role"]).write(message["content"])

if question := st.chat_input("Say something"):
    st.chat_message("user").write(question)
    st.session_state.messages.append({"role": "user", "content": question})
    reply = "You said: " + question
    st.chat_message("assistant").write(reply)
    st.session_state.messages.append({"role": "assistant", "content": reply})

st.sidebar.write(f"Messages so far: {len(st.session_state.messages)}")`} hints={[
        { code: 'st.sidebar.write(f"Messages so far: {len(st.session_state.messages)}")', text: "Text in the side panel: how many messages the history holds. It comes last, so it already counts the question and reply you just sent." },
        { code: 'if st.sidebar.button("Clear chat"):', block: "if", text: "A button in the side panel. Clicking it empties the history." },
        {
          code: "for message in st.session_state.messages:",
          block: "for loop",
          text: "The replay. Every rerun draws the whole history again, one bubble per message.",
        },
        { code: 'st.chat_message(message["role"])', text: "A chat bubble for this role, `\"user\"` or `\"assistant\"`. `.write(...)` puts the text in it." },
        {
          code: 'if question := st.chat_input("Say something"):',
          block: "if",
          text: "The chat box at the bottom. The walrus `:=` names what was sent `question`. The block runs only in the run right after Enter.",
        },
        { code: 'st.chat_message("user").write(question)', text: "Shows the new question now. The replay loop already ran, so it would not appear until the next run otherwise." },
        { code: 'reply = "You said: " + question', text: "The pretend reply. In the project, `ask_twin(question)` goes here." },
      ]} />
      <Text>To check it, the <Code>st.</Code> call lister from Idea 1 reads <Code>echo_app.py</Code>:</Text>
      <RunnableExample labId={25} code={`import ast

def dotted(func):
    parts = []
    while isinstance(func, ast.Attribute):
        parts.insert(0, func.attr)
        func = func.value
    if isinstance(func, ast.Name):
        parts.insert(0, func.id)
    return ".".join(parts)

tree = ast.parse(open("echo_app.py").read())
calls = []
for node in ast.walk(tree):
    if isinstance(node, ast.Call):
        name = dotted(node.func)
        if name.startswith("st."):
            calls.append((node.lineno, node.col_offset, name))
for _, _, name in sorted(calls):
    print(name)`} hints={LISTER_HINTS} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The list shows the Clear chat button, one <Code>st.chat_message</Code> in the replay, the{" "}
          <Code>st.chat_input</Code>, a bubble and an <Code>append</Code> for the question and
          again for the reply, and last the sidebar count.
        </ListItem>
        <ListItem>
          <Code>.write(...)</Code> after <Code>st.chat_message(...)</Code> is not listed on its own: it is
          called on the bubble, not on <Code>st</Code>.
        </ListItem>
        <ListItem>
          In the app, each message you send adds two bubbles, and the sidebar count goes up by 2 at once.
          The count is written last on purpose: a line only sees the history as it is at that moment, so
          written first it would always be one message behind. Clear chat empties it.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> The box below starts empty. Write an app with these steps, then press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Start with <Code>%%writefile ask_app.py</Code> and <Code>import streamlit as st</Code>. Then write a
          function <Code>def pretend_reply(question):</Code> that gives back{" "}
          <Code>"Kwame says: I got your question about " + question</Code>.
        </ListItem>
        <ListItem>
          Add <Code>st.title("Ask Kwame")</Code>. Under <Code>if "messages" not in st.session_state:</Code>, set{" "}
          <Code>st.session_state.messages = []</Code>.
        </ListItem>
        <ListItem>
          Under <Code>{'if st.sidebar.button("Start over"):'}</Code>, set <Code>st.session_state.messages = []</Code>.
        </ListItem>
        <ListItem>
          Replay: <Code>for message in st.session_state.messages:</Code> with{" "}
          <Code>{'st.chat_message(message["role"]).write(message["content"])'}</Code>.
        </ListItem>
        <ListItem>
          Under <Code>{'if question := st.chat_input("Ask Kwame something"):'}</Code>, do the same four steps as the
          echo app, but with <Code>reply = pretend_reply(question)</Code>.
        </ListItem>
      </OrderedList>
      <Text>When your cell runs, this check runs by itself. It is the lister again, reading <Code>ask_app.py</Code>:</Text>
      <CodeBlock code={`import ast

def dotted(func):
    parts = []
    while isinstance(func, ast.Attribute):
        parts.insert(0, func.attr)
        func = func.value
    if isinstance(func, ast.Name):
        parts.insert(0, func.id)
    return ".".join(parts)

tree = ast.parse(open("ask_app.py").read())
calls = []
for node in ast.walk(tree):
    if isinstance(node, ast.Call):
        name = dotted(node.func)
        if name.startswith("st."):
            calls.append((node.lineno, node.col_offset, name))
for _, _, name in sorted(calls):
    print(name)`} />
      <PracticeCell labId={25} cellId="topic-3" withHint code={`%%writefile ask_app.py
import streamlit as st


def pretend_reply(question):
    return "Kwame says: I got your question about " + question


st.title("Ask Kwame")

if "messages" not in st.session_state:
    st.session_state.messages = []

if st.sidebar.button("Start over"):
    st.session_state.messages = []

for message in st.session_state.messages:
    st.chat_message(message["role"]).write(message["content"])

if question := st.chat_input("Ask Kwame something"):
    st.chat_message("user").write(question)
    st.session_state.messages.append({"role": "user", "content": question})
    reply = pretend_reply(question)
    st.chat_message("assistant").write(reply)
    st.session_state.messages.append({"role": "assistant", "content": reply})`} check={`import ast

def dotted(func):
    parts = []
    while isinstance(func, ast.Attribute):
        parts.insert(0, func.attr)
        func = func.value
    if isinstance(func, ast.Name):
        parts.insert(0, func.id)
    return ".".join(parts)

tree = ast.parse(open("ask_app.py").read())
calls = []
for node in ast.walk(tree):
    if isinstance(node, ast.Call):
        name = dotted(node.func)
        if name.startswith("st."):
            calls.append((node.lineno, node.col_offset, name))
for _, _, name in sorted(calls):
    print(name)`} expectedOutput={`st.title
st.sidebar.button
st.chat_message
st.chat_input
st.chat_message
st.session_state.messages.append
st.chat_message
st.session_state.messages.append`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`st.title
st.sidebar.button
st.chat_message
st.chat_input
st.chat_message
st.session_state.messages.append
st.chat_message
st.session_state.messages.append`}</Text>
      <Text>If your output is different, compare your lines with these one by one. Then try the app: ask Kwame two things, then click Start over in the sidebar.</Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>pretend_reply</Code> is a plain function with no <Code>st.</Code> calls, so it adds nothing to the list.
        </ListItem>
        <ListItem>
          The first <Code>st.chat_message</Code> is the replay. The other two are the new question and the reply, each followed by its <Code>append</Code>.
        </ListItem>
        <ListItem>
          The checker only reads your file. To see the bubbles, use the app under your cell.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        The project is this app for Ada's twin. The chat box says <Code>Ask Ada's twin anything</Code>,
        the sidebar button is <Code>Clear chat</Code>, and the reply comes from{" "}
        <Code>ask_twin(question)</Code>. For now <Code>ask_twin</Code> gives a pretend reply built from
        a small <Code>PROFILE</Code> dictionary, because the app in the course runs in your browser with
        no API key. Next lab puts this same app online and lets <Code>ask_twin</Code> call Groq.
      </Text>

      <Heading as="h3" size="sm">Further reading</Heading>
      <Text>
        Streamlit docs:{" "}
        <Link href="https://docs.streamlit.io/get-started/fundamentals/main-concepts" isExternal color="blue.500">
          Basic concepts of Streamlit
        </Link>
      </Text>
      <Text>
        Streamlit docs:{" "}
        <Link href="https://docs.streamlit.io/develop/tutorials/chat-and-llm-apps/build-conversational-apps" isExternal color="blue.500">
          Build a basic LLM chat app
        </Link>
      </Text>
    </FlatReadingPager>
  );
}
