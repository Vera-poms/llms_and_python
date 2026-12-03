# Project: Your Twin Becomes an Agent

## Goal
The question: **how does a model *do* things, not just talk?** The answer: you give it tools. The model picks a tool in JSON, your code runs it, and the result goes back to the model as an observation. That repeats until the model answers.

You will use the `run_agent` and `parse_action` you wrote in the exercise to:

1. Write your profile, with three facts kept by topic.
2. Write two tools about you: `lookup_fact` and `word_count`.
3. Write `twin_model`, a model function that calls the real Groq API in JSON mode.
4. Write `print_trace`, which prints every step the agent took.
5. Ask your twin two questions and print each trace.

Takeaway: an agent is a model in a loop that can choose tools. The loop is plain Python, and it works the same with a fake model or a real one.

## What you start with
Run the **setup cell**, then **your own Lab 20 exercise cell**, before this project. After both, these exist in the notebook.

From the setup cell:
- `GROQ_API_KEY`: your key as a string.
- `call_groq(messages, api_key=None, model=DEFAULT_MODEL, temperature=0.7, response_format=None) -> str`: sends a messages list to Groq and gives back the reply text.

From YOUR exercise cell (it must be defined and run first):
- `describe_tools(tools) -> str`: the text that tells the model which tools exist. It reads each tool's docstring.
- `parse_action(text) -> dict`: gives back `{"tool": ..., "input": ...}`, `{"answer": ...}` or `{"error": ...}`. Extra keys, like `"thought"`, are kept.
- `run_agent(question, model, tools, max_steps=5) -> dict`: runs the loop. You get back `{"answer": ..., "steps": ..., "messages": [...]}`. `messages[0]` is the tool list, `messages[1]` is the question, and after that come the model's replies (role `assistant`) and the observations (role `user`, text starting with `Observation: `). `answer` is `None` if the model never answered.

A *tool* is a function you give one string to, and get a result back from. A *docstring* is the string on the first line inside a function. `describe_tools` sends it to the model as the tool's description, so write it clearly. *JSON mode* (`response_format={"type": "json_object"}`) makes Groq reply with valid JSON.

If you see `NameError: name 'run_agent' is not defined`, run your exercise or solution cell. If you see a `400` error from Groq, the model failed to write JSON. Run the cell again.

## Steps

### Step 1: write your profile
Code shape:
```python
my_profile = {
    "name": ...,
    "role": ...,
    "facts": {"work": ..., "food": ..., "hobby": ...},
}
```
Write the code that does these steps:

1. Make a dict `my_profile` with the keys `name`, `role` and `facts`.
2. `facts` is a dict with exactly the keys `"work"`, `"food"` and `"hobby"`. Each value is one sentence about you, in the first person, like `"I teach maths in Kumasi."`.
3. Use your own real details, not placeholder text.

**Check:** `sorted(my_profile["facts"])` is `["food", "hobby", "work"]`.

### Step 2: write the tools
Code shape:
```python
def lookup_fact(topic):
    """..."""
    return ...

def word_count(text):
    """..."""
    return ...

tools = {...}
```
Write the code that does these steps:

1. Give `lookup_fact` the docstring `"""Give back my fact about one topic: work, food or hobby."""`.
2. It returns `my_profile["facts"].get(topic.strip().lower(), "No fact about that topic.")`. `.strip().lower()` cleans the topic, so `" Food"` still works.
3. Give `word_count` the docstring `"""Count the words in a piece of text."""`. It returns `len(text.split())`.
4. Set `tools` to `{"lookup_fact": lookup_fact, "word_count": word_count}`.

**Check:** `lookup_fact("food")` gives your food sentence, `lookup_fact("music")` gives `"No fact about that topic."`, and `word_count("a b c")` gives `3`.

### Step 3: write `twin_model(messages)`
Code shape:
```python
def twin_model(messages):
    persona = {"role": "system", "content": ...}
    return call_groq(..., temperature=0, response_format=...)
```
Write the code that does these steps:

1. Make `persona`, a system message. Its text says the model is you (use your name and role from `my_profile`) and speaks in the first person. It also says to use `lookup_fact` before answering and never invent facts, and to always add a short `"thought"` key saying why it chose this step.
2. Return `call_groq([persona] + messages, temperature=0, response_format={"type": "json_object"})`. `temperature=0` makes the choices steadier.

Do not add `persona` to `messages` itself. It is added fresh on each call, so `run_agent`'s list stays as it was.

**Check:** `callable(twin_model)` is `True`. Do not call it yet.

### Step 4: write `print_trace(result)`
Code shape:
```python
def print_trace(result):
    for message in result["messages"][2:]:
        if message["role"] == "assistant":
            ...
        else:
            print(message["content"])
    print("Steps:", result["steps"])
```
You get `result` from `run_agent`. Write the code that does these steps:

1. Loop over `result["messages"][2:]`. That skips the tool list and the question.
2. For an `assistant` message, set `action = parse_action(message["content"])`. If it has a `"thought"` key, print `"Thought:"` and the thought.
3. Then, if it has an `"answer"` key, print `"Answer:"` and the answer. Else if it has a `"tool"` key, print `"Action:"`, the tool name, `"<-"` and `action.get("input", "")`. Else print `"Bad reply:"` and the message text.
4. For any other message (an observation), print its `content` as it is.
5. After the loop, if `result["answer"]` is `None`, print `"Answer: (no answer after"`, the steps and `"steps)"`. Then print `"Steps:"` and `result["steps"]`.

**Check:** every model reply gives one `Action:` or `Answer:` line, and every observation gives one `Observation:` line.

### Step 5: ask two questions
Code shape:
```python
for question in [..., ...]:
    print("Question:", question)
    result = run_agent(...)
    print_trace(result)
    print("=" * 20)
```
Write the code that does these steps:

1. Loop over exactly these two strings, in this order: `"What food do you love?"` and `"How many words are in your hobby fact?"`.
2. Print `"Question:"` and the question.
3. Set `result` to `run_agent(question, twin_model, tools, max_steps=5)`. Pass `twin_model` with no brackets.
4. Call `print_trace(result)`, then print `"=" * 20`.

The model writes its own words, so your text will differ. The shape looks like this:

```
Question: What food do you love?
Thought: I should look up my food fact.
Action: lookup_fact <- food
Observation: My favourite food is waakye with shito and boiled eggs.
Thought: I have the fact, so I can answer.
Answer: I love waakye with shito and boiled eggs!
Steps: 2
====================
Question: How many words are in your hobby fact?
Thought: First I need my hobby fact.
Action: lookup_fact <- hobby
Observation: I build small Python games with my students on Friday evenings.
Thought: Now I count its words.
Action: word_count <- I build small Python games with my students on Friday evenings.
Observation: 11
Thought: I have the count.
Answer: My hobby fact has 11 words.
Steps: 3
====================
```

**Check:** two blocks, each starting with `Question:`, ending with a `Steps:` line and a line of 20 `=` characters. The second question should use both tools. If the twin answers without using a tool, make the persona text in Step 3 clearer and run again.
