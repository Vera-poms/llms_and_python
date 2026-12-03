# Project: A Streamlit Chat App for Ada's Twin (Offline)

## Goal
The question: **how do other people talk to your twin without opening your notebook?** The answer: a web app. With Streamlit, that app is just a Python script: it draws a chat page, keeps the chat in memory between reruns, and asks your twin for each reply.

You will write one file, `app.py`, that:

1. Has the page title and heading `Chat with Ada's twin`.
2. Has a `PROFILE` dictionary with facts about Ada, and an `ask_twin(question)` function that gives a pretend reply from those facts.
3. Keeps the chat in `st.session_state.messages` and draws it again on every rerun.
4. Has a chat box at the bottom and a Clear chat button in the sidebar.

Takeaway: the frontend only shows messages and passes them on. All the "thinking" sits in `ask_twin`, so next lab can swap the pretend reply for a real Groq call without touching the page.

## What you start with
The cell is a `%%writefile app.py` cell: running it saves the rest of the cell as `app.py`, and the course runs the app under the cell (the first start takes about 30 seconds). The starter already has `import streamlit as st`, an unfinished `st.set_page_config`, a `PROFILE` with only `"name"`, an `ask_twin` stub and an unfinished `st.title`.

After your cell runs, a Python check runs by itself. The kernel has no Streamlit, so the check reads your file with `ast`. It runs only the plain Python parts (`PROFILE` and `ask_twin`) to try a few questions, and prints a short summary.

*A rerun* is Streamlit running your whole script again after each click or message. *`st.session_state`* is a dictionary kept between reruns. A *pretend reply* is a fixed answer chosen by simple rules, standing in for the model: the app runs inside your browser, where there is no API key.

## Steps

### Step 1: the page title
Code shape:
```python
st.set_page_config(page_title="...")
st.title("...")
```
Write the code that does this step:

1. In both lines, replace `...` with `Chat with Ada's twin`.

**Check:** the browser tab and the heading both say `Chat with Ada's twin`.

### Step 2: the profile
Code shape:
```python
PROFILE = {
    "name": "Ada",
    "work": "...",
    ...
}
```
Add three keys under `"name"`, exactly:

1. `"work"`: `"I write Python code and build web apps."`
2. `"food"`: `"I bake bread and cook spicy soup on weekends."`
3. `"hobby"`: `"I run five kilometers in the park on Saturdays."`

**Check:** `PROFILE` has the keys `name`, `work`, `food` and `hobby`.

### Step 3: the pretend reply
Code shape:
```python
def ask_twin(question: str) -> str:
    text = question.lower()
    for topic in [...]:
        if ...:
            return ...
    ...
    return "..."
```
You get `question`, a string. You give back a reply string. Replace the `raise NotImplementedError(...)` line with code that does these steps:

1. Set `text` to `question.lower()`, so `Food` and `food` match the same way.
2. Loop with `for topic in ["work", "food", "hobby"]:`. If `topic in text`, return `PROFILE[topic]`.
3. If `"name" in text or "who" in text`, return `"I am " + PROFILE["name"] + "'s twin."`.
4. Otherwise return `"Good question! Ask me about my work, my food or my hobby."`.

**Check:** `ask_twin("What food do you like?")` gives `"I bake bread and cook spicy soup on weekends."`, and `ask_twin("What is the weather like?")` gives the friendly default.

### Step 4: the chat
Code shape:
```python
if "messages" not in st.session_state:
    st.session_state.messages = []
if st.sidebar.button("Clear chat"):
    ...
for message in st.session_state.messages:
    ...
if question := st.chat_input("Ask Ada's twin anything"):
    ...
```
Replace the comment `# your chat history, sidebar button, replay loop and chat box go here` with code that does these steps, in this order:

1. Under `if "messages" not in st.session_state:`, set `st.session_state.messages = []`.
2. Under `if st.sidebar.button("Clear chat"):`, set `st.session_state.messages = []`.
3. Replay: `for message in st.session_state.messages:` with `st.chat_message(message["role"]).write(message["content"])`.
4. Under `if question := st.chat_input("Ask Ada's twin anything"):`, show the question with `st.chat_message("user").write(question)` and store `{"role": "user", "content": question}`. Then set `reply = ask_twin(question)`, show it with `st.chat_message("assistant").write(reply)` and store `{"role": "assistant", "content": reply}`.

The check prints exactly:

```
page title: Chat with Ada's twin
profile keys: name, work, food, hobby
ask_twin: food, work and hobby questions get their fact, others a friendly default
chat: history in st.session_state.messages, st.chat_input, st.chat_message
sidebar: Clear chat button
All checks passed.
```

Then try the app under your cell: ask `What food do you like?`, then `What is your name?`, then click Clear chat in the sidebar.

**Check:** the six lines above. If the check stops with a message, it names the part that is missing.
