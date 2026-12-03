# Project: A Production-Grade Twin (LIVE)

## Goal
The question: **what does your twin need before real people can rely on it?** A demo works once. A service has to keep working when Groq is busy, when the model sends back the wrong shape, and when the same question comes in again and again.

You will build a `ProductionTwin` that:

1. Calls Groq in JSON mode and turns network and HTTP errors into errors your retry code understands.
2. Checks every reply: it must be JSON with an `answer` (a string) and a `confidence` (a number from 0 to 1).
3. Retries failed calls with backoff, re-asks once if a reply is wrong, and falls back to a safe answer.
4. Keeps a cache and a `CallLog` with the time and the real token count of every call.

Then you ask three questions, one of them twice, and print the answers and the log summary.

Takeaway: reliability is plain code around the model call. Retry what can go away, check what comes back, and write everything down.

## What you start with
Run the **setup cell**, then **your own Lab 24 exercise cell**, before this project.

From the setup cell:
- `GROQ_API_KEY`, `GROQ_API_URL` and `DEFAULT_MODEL` (`"llama-3.1-8b-instant"`).
- `build_request_payload(messages, model=DEFAULT_MODEL, temperature=0.7, response_format=None) -> dict`: builds the request body.
- `requests` and `json` are already imported.
- `call_groq(...)` also exists, but it gives back only the reply text. You need the whole response, because the token count is in its `usage` part, so you write a small call function of your own.

From YOUR exercise cell (it must be defined and run first):
- `time` is imported.
- `ApiError(status_code)`: an error that keeps the HTTP status code in `.status_code`.
- `is_retryable(error)`: `True` for `TimeoutError`, `ConnectionError` and an `ApiError` with 429, 500, 502, 503 or 504.
- `call_with_retry(fn, max_attempts=3, base_delay=1.0, sleep=time.sleep)`: calls `fn()` and retries retryable errors after waits of 1, 2, 4 seconds.
- `CallLog()`: `log.record(question, seconds, tokens, ok, cached=False)` keeps one call, and `log.summary()` gives back `calls`, `errors`, `cache_hits`, `total_seconds` and `total_tokens`.

A Groq response is a dict like this (shortened):

```
{"choices": [{"message": {"role": "assistant", "content": "{\"answer\": \"I teach maths.\", \"confidence\": 0.9}"}}],
 "usage": {"prompt_tokens": 150, "completion_tokens": 20, "total_tokens": 170}}
```

The reply text is in `response["choices"][0]["message"]["content"]`, and the token count in `response["usage"]["total_tokens"]`.

If you see `NameError: name 'call_with_retry' is not defined`, run your exercise cell. If every answer is the fallback with `call failed: HTTP 401`, your API key is wrong. A 401 is not retried, on purpose.

## Steps

### Step 1: Write `MY_BIO`
Code shape:
```python
MY_BIO = (
    "..."
    "..."
)
```
Write the code that does these steps:

1. Set `MY_BIO` to two or three sentences about you: what you do, something you do in your free time, one more fact.
2. Use your own real details, no placeholder text.

**Check:** `len(MY_BIO) > 50`.

### Step 2: Define `call_groq_full(messages) -> dict`
Code shape:
```python
def call_groq_full(messages):
    headers = {...}
    payload = build_request_payload(messages, temperature=0.2, response_format=...)
    try:
        response = requests.post(...)
        response.raise_for_status()
    except requests.HTTPError as error:
        raise ...
    except requests.RequestException as error:
        raise ...
    return ...
```
You get a messages list. You give back Groq's whole response as a dict. Write the code that does these steps:

1. Set `headers` to `{"Authorization": f"Bearer {GROQ_API_KEY}", "Content-Type": "application/json"}`.
2. Set `payload` with `build_request_payload(messages, temperature=0.2, response_format={"type": "json_object"})`. JSON mode makes Groq send back valid JSON.
3. In a `try` block, call `requests.post(GROQ_API_URL, headers=headers, json=payload, timeout=30)`, then `response.raise_for_status()`, which raises `requests.HTTPError` for a 4xx or 5xx status.
4. `except requests.HTTPError as error:` raise `ApiError(error.response.status_code) from error`.
5. `except requests.RequestException as error:` (a timeout or a lost connection) raise `ConnectionError(f"network problem: {error}") from error`. Keep this one second, because `HTTPError` is also a `RequestException`.
6. Return `response.json()`.

**Check:** with a wrong key, `call_groq_full([...])` raises `ApiError` and `.status_code` is `401`.

### Step 3: Define `validate_reply(text) -> tuple`
Code shape:
```python
def validate_reply(text):
    try:
        data = json.loads(text)
    except json.JSONDecodeError:
        return None, "..."
    ...
    return data, None
```
You get the reply text. You give back `(data, None)` if it is good, or `(None, "what is wrong")`. Write the code that does these steps:

1. Parse `text` with `json.loads`. If it raises `json.JSONDecodeError`, return `None, "the reply was not valid JSON"`.
2. If `data` is not a dict, return `None, "the reply must be a JSON object"`.
3. For each key in `("answer", "confidence")`, if it is missing return `None, f"missing key: {key}"`.
4. If `data["answer"]` is not a `str`, return `None, "answer must be a string"`.
5. If `data["confidence"]` is not an `int` or `float`, or not between 0 and 1, return `None, "confidence must be a number from 0 to 1"`.
6. Otherwise return `data, None`.

**Check:** `validate_reply('{"answer": "hi", "confidence": 0.5}')` gives `({'answer': 'hi', 'confidence': 0.5}, None)`, and `validate_reply('{"answer": "hi"}')` gives `(None, 'missing key: confidence')`.

### Step 4: `ProductionTwin.__init__` and `send`
Code shape:
```python
class ProductionTwin:
    def __init__(self, bio):
        self.system_prompt = ...
        self.cache = {}
        self.log = CallLog()

    def send(self, question, messages):
        def attempt():
            return call_groq_full(messages)

        start = time.perf_counter()
        ...
```
Write the code that does these steps:

1. In `__init__`, set `self.system_prompt` to a string that says the model is the digital twin of the person in the bio, answers as them in one or two short sentences, includes `bio`, and says: reply only with a JSON object with the keys `"answer"` (a string) and `"confidence"` (a number from 0 to 1). Groq's JSON mode needs the word JSON in the prompt.
2. In `send`, define a small inner function `attempt()` that returns `call_groq_full(messages)`. `call_with_retry` calls it with no arguments.
3. Set `start = time.perf_counter()`.
4. In a `try` block, set `response = call_with_retry(attempt)`. On any `Exception`, record `self.log.record(question, time.perf_counter() - start, 0, False)` and `raise` again.
5. If it worked, record `self.log.record(question, time.perf_counter() - start, response["usage"]["total_tokens"], True)`.
6. Return `response["choices"][0]["message"]["content"]`.

**Check:** `twin.send("Hi", [...])` gives back a JSON string, and `len(twin.log.records)` grows by 1.

### Step 5: `ProductionTwin.ask` with cache, re-ask and fallback
Code shape:
```python
    def ask(self, question):
        key = question.strip().lower()
        if key in self.cache:
            ...
        messages = [..., ...]
        try:
            text = self.send(question, messages)
            data, error = validate_reply(text)
            if error is not None:
                ...
        except Exception as problem:
            ...
        ...
```
You get a question. You give back a dict with `answer` and `confidence`, always. Write the code that does these steps:

1. Set `key = question.strip().lower()`. If `key` is in `self.cache`, record `self.log.record(question, 0.0, 0, True, cached=True)` and return `self.cache[key]`.
2. Set `messages` to a system message with `self.system_prompt` and a user message with `question`.
3. In a `try` block: `text = self.send(question, messages)`, then `data, error = validate_reply(text)`.
4. Still in the `try` block, if `error is not None`: print `"reply rejected, asking again:"` and `error`, append the bad reply as an `assistant` message, append a `user` message `f"Your reply was rejected: {error}. Reply with the JSON object only."`, and set `data, error = validate_reply(self.send(question, messages))`.
5. `except Exception as problem:` print `"call failed:"` and `problem`, and return `FALLBACK`.
6. If `error` is still not `None`, return `FALLBACK`. Otherwise save `self.cache[key] = data` and return `data`.

**Check:** asking the same question twice adds a record with `cached` set to `True`, and the second answer is the same dict.

### Step 6: Ask three questions and print the summary
Code shape:
```python
twin = ProductionTwin(MY_BIO)
questions = [..., ..., ...]
for question in questions:
    reply = twin.ask(...)
    print(...)
    print(...)
    print()

print("--- Call log summary ---")
for name, value in twin.log.summary().items():
    print(...)
```
Write the code that does these steps:

1. Set `twin = ProductionTwin(MY_BIO)`.
2. Set `questions` to three questions about you. Make the third the same as the first, but with different capitals or a space at the end, like `"What do you teach?"` and `"what do you teach? "`.
3. Loop over `questions`. Set `reply = twin.ask(question)`. Print `f"You: {question.strip()}"`, then `f"Twin: {reply['answer']} (confidence {reply['confidence']})"`, then a blank line.
4. Print the exact line `--- Call log summary ---`.
5. Loop over `twin.log.summary().items()` and print `f"{name}: {value}"` for each.

The answers come from the live model, so your words will differ. The output has this shape:

```
You: What do you teach?
Twin: I teach maths at a secondary school in Kumasi. (confidence 0.95)

You: What do you do at night?
Twin: I write Python code at night. (confidence 0.9)

You: what do you teach?
Twin: I teach maths at a secondary school in Kumasi. (confidence 0.95)

--- Call log summary ---
calls: 3
errors: 0
cache_hits: 1
total_seconds: 0.62
total_tokens: 431
```

**Check:** the third answer is exactly the same as the first, `cache_hits` is `1` and `total_tokens` is more than 0. If a `reply rejected` line appears, `calls` is one higher: the re-ask is logged too.
