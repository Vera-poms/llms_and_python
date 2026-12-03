import type { CodeHint } from "../codeHints";

export const project24Hints: { match: string; hints: CodeHint[] }[] = [
  {
    match: "class ProductionTwin:",
    hints: [
      {
        code: "MY_BIO = (",
        text:
          "**Step 1: Write `MY_BIO`**\n" +
          "Write the code that does these steps:\n\n" +
          "**1)** Set `MY_BIO` to two or three sentences about you: what you do, something you do in your free time, one more fact.\n" +
          "**2)** Use your own real details, no placeholder text.\n\n" +
          "**Check:** `len(MY_BIO) > 50`.",
      },
      {
        code: "def call_groq_full(messages):",
        text:
          "**Step 2: Define `call_groq_full(messages) -> dict`**\n" +
          "You get a messages list. You give back Groq's whole response as a dict, because the token count is in its `usage` part. Write the code that does these steps:\n\n" +
          "**1)** Set `headers` to `{\"Authorization\": f\"Bearer {GROQ_API_KEY}\", \"Content-Type\": \"application/json\"}`.\n" +
          "**2)** Set `payload` with `build_request_payload(messages, temperature=0.2, response_format={\"type\": \"json_object\"})`. JSON mode makes Groq send back valid JSON.\n" +
          "**3)** In a `try` block, call `requests.post(GROQ_API_URL, headers=headers, json=payload, timeout=30)`, then `response.raise_for_status()`, which raises `requests.HTTPError` for a 4xx or 5xx status.\n" +
          "**4)** `except requests.HTTPError as error:` raise `ApiError(error.response.status_code) from error`.\n" +
          "**5)** `except requests.RequestException as error:` (a timeout or a lost connection) raise `ConnectionError(f\"network problem: {error}\") from error`. Keep this one second, because `HTTPError` is also a `RequestException`.\n" +
          "**6)** Return `response.json()`.\n\n" +
          "**Check:** with a wrong key, `call_groq_full([...])` raises `ApiError` and `.status_code` is `401`.",
      },
      {
        code: "def validate_reply(text):",
        text:
          "**Step 3: Define `validate_reply(text) -> tuple`**\n" +
          "You get the reply text. You give back `(data, None)` if it is good, or `(None, \"what is wrong\")`. Write the code that does these steps:\n\n" +
          "**1)** Parse `text` with `json.loads`. If it raises `json.JSONDecodeError`, return `None, \"the reply was not valid JSON\"`.\n" +
          "**2)** If `data` is not a dict, return `None, \"the reply must be a JSON object\"`.\n" +
          "**3)** For each key in `(\"answer\", \"confidence\")`, if it is missing return `None, f\"missing key: {key}\"`.\n" +
          "**4)** If `data[\"answer\"]` is not a `str`, return `None, \"answer must be a string\"`.\n" +
          "**5)** If `data[\"confidence\"]` is not an `int` or `float`, or not between 0 and 1, return `None, \"confidence must be a number from 0 to 1\"`.\n" +
          "**6)** Otherwise return `data, None`.\n\n" +
          "**Check:** `validate_reply('{\"answer\": \"hi\", \"confidence\": 0.5}')` gives `({'answer': 'hi', 'confidence': 0.5}, None)`, and `validate_reply('{\"answer\": \"hi\"}')` gives `(None, 'missing key: confidence')`.",
      },
      {
        code: "def send(self, question, messages):",
        text:
          "**Step 4: `ProductionTwin.__init__` and `send`**\n" +
          "Write the code that does these steps:\n\n" +
          "**1)** In `__init__`, set `self.system_prompt` to a string that says the model is the digital twin of the person in the bio, answers as them in one or two short sentences, includes `bio`, and says: reply only with a JSON object with the keys `\"answer\"` (a string) and `\"confidence\"` (a number from 0 to 1). Groq's JSON mode needs the word JSON in the prompt.\n" +
          "**2)** In `send`, the inner function `attempt()` returns `call_groq_full(messages)`. `call_with_retry` calls it with no arguments.\n" +
          "**3)** Set `start = time.perf_counter()`.\n" +
          "**4)** In a `try` block, set `response = call_with_retry(attempt)`. On any `Exception`, record `self.log.record(question, time.perf_counter() - start, 0, False)` and `raise` again.\n" +
          "**5)** If it worked, record `self.log.record(question, time.perf_counter() - start, response[\"usage\"][\"total_tokens\"], True)`.\n" +
          "**6)** Return `response[\"choices\"][0][\"message\"][\"content\"]`.\n\n" +
          "**Check:** `twin.send(\"Hi\", [...])` gives back a JSON string, and `len(twin.log.records)` grows by 1.",
      },
      {
        code: "def ask(self, question):",
        text:
          "**Step 5: `ProductionTwin.ask` with cache, re-ask and fallback**\n" +
          "You get a question. You give back a dict with `answer` and `confidence`, always. Write the code that does these steps:\n\n" +
          "**1)** Set `key = question.strip().lower()`. If `key` is in `self.cache`, record `self.log.record(question, 0.0, 0, True, cached=True)` and return `self.cache[key]`.\n" +
          "**2)** Set `messages` to a system message with `self.system_prompt` and a user message with `question`.\n" +
          "**3)** In a `try` block: `text = self.send(question, messages)`, then `data, error = validate_reply(text)`.\n" +
          "**4)** Still in the `try` block, if `error is not None`: print `\"reply rejected, asking again:\"` and `error`, append the bad reply as an `assistant` message, append a `user` message `f\"Your reply was rejected: {error}. Reply with the JSON object only.\"`, and set `data, error = validate_reply(self.send(question, messages))`.\n" +
          "**5)** `except Exception as problem:` print `\"call failed:\"` and `problem`, and return `FALLBACK`.\n" +
          "**6)** If `error` is still not `None`, return `FALLBACK`. Otherwise save `self.cache[key] = data` and return `data`.\n\n" +
          "**Check:** asking the same question twice adds a record with `cached` set to `True`, and the second answer is the same dict.",
      },
      {
        code: "twin = ProductionTwin(MY_BIO)",
        text:
          "**Step 6: Ask three questions and print the summary**\n" +
          "Write the code that does these steps:\n\n" +
          "**1)** Set `twin = ProductionTwin(MY_BIO)`.\n" +
          "**2)** Set `questions` to three questions about you. Make the third the same as the first, but with different capitals or a space at the end, like `\"What do you teach?\"` and `\"what do you teach? \"`.\n" +
          "**3)** Loop over `questions`. Set `reply = twin.ask(question)`. Print `f\"You: {question.strip()}\"`, then `f\"Twin: {reply['answer']} (confidence {reply['confidence']})\"`, then a blank line.\n" +
          "**4)** Print the exact line `--- Call log summary ---`.\n" +
          "**5)** Loop over `twin.log.summary().items()` and print `f\"{name}: {value}\"` for each.\n\n" +
          "The answers come from the live model, so your words will differ. The summary looks like:\n" +
          "`calls: 3`\n`errors: 0`\n`cache_hits: 1`\n`total_seconds: 0.62`\n`total_tokens: 431`\n\n" +
          "**Check:** the third answer is exactly the same as the first, `cache_hits` is `1` and `total_tokens` is more than 0. If a `reply rejected` line appears, `calls` is one higher: the re-ask is logged too.",
      },
    ],
  },
];
