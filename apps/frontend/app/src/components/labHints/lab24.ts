import type { CodeHint } from "../codeHints";

// Hover hints for the Lab 24 exercise cell. `match` picks the cell (a piece of its starter code).
export const lab24Hints: { match: string; hints: CodeHint[] }[] = [
  {
    match: "def call_with_retry(fn, max_attempts: int = 3",
    hints: [
      {
        code: "RETRYABLE_STATUS = {429, 500, 502, 503, 504}",
        text: "The HTTP status codes worth a second try: 429 (too many requests) and the 5xx server errors. A 400 (bad request) or 401 (wrong key) is not here, because it fails every time.",
      },
      {
        code: "class ApiError(Exception):",
        block: "class",
        text: "Already written for you. An error that keeps the HTTP status code, like `ApiError(503).status_code` is `503`.",
      },
      {
        code: "def is_retryable(error: Exception) -> bool:",
        block: "function",
        text: "Already written for you. You give it an error. You get back `True` for `TimeoutError`, `ConnectionError` and an `ApiError` with a code in `RETRYABLE_STATUS`, like `is_retryable(ApiError(429))` is `True` and `is_retryable(ApiError(401))` is `False`.",
      },
      {
        code: "def call_with_retry(fn, max_attempts: int = 3, base_delay: float = 1.0, sleep=time.sleep):",
        block: "function",
        text:
          "Calls `fn()` and tries again when it fails with a retryable error. You get `fn` (a function with no arguments), `max_attempts` (how many tries in total), `base_delay` (the first wait in seconds) and `sleep` (the function that waits, `time.sleep` unless a test passes another one). You give back what `fn()` gives back. If every try fails, or the error is not retryable, the error is raised to the caller.",
      },
      {
        code: "raise NotImplementedError(\"call_with_retry()",
        body: true,
        text:
          "**Your turn:** replace the `raise NotImplementedError(...)` line with your code. Write it in this shape (replace each `...`):\n" +
          "`for attempt in range(1, max_attempts + 1):`\n`    try:`\n`        return ...`\n`    except Exception as error:`\n`        if ...:`\n`            raise`\n`        sleep(...)`\n" +
          "**1)** Loop with `for attempt in range(1, max_attempts + 1):`, so `attempt` counts 1, 2, 3.\n" +
          "**2)** In a `try` block, `return fn()`. If it works, you are done.\n" +
          "**3)** In `except Exception as error:`, if `not is_retryable(error)` or `attempt == max_attempts`, write a bare `raise` to throw the same error again.\n" +
          "**4)** Otherwise call `sleep(base_delay * 2 ** (attempt - 1))`, then the loop tries again.\n" +
          "**Check:** a transport that fails with `TimeoutError`, then `ApiError(503)`, then works gives back the reply, and with `sleep=waits.append` the list `waits` ends as `[1.0, 2.0]`.",
      },
      {
        code: "class CallLog:",
        text: "Writes down every call your service makes, one dict per call, and adds them up in `summary()`.",
      },
      {
        code: "def __init__(self):",
        block: "function",
        text: "Already written for you. It starts an empty list, `self.records`.",
      },
      {
        code: "def record(self, question: str, seconds: float, tokens: int, ok: bool, cached: bool = False) -> None:",
        block: "function",
        text:
          "Keeps one call. You get the `question`, how many `seconds` it took, how many `tokens` it used, `ok` (`True` if it worked) and `cached` (`True` if the answer came from the cache). You give back nothing.",
      },
      {
        code: "raise NotImplementedError(\"CallLog.record()",
        body: true,
        text:
          "**Your turn:** replace the `raise NotImplementedError(...)` line with your code. Write it in this shape (replace each `...`):\n" +
          "`self.records.append({\"question\": ..., \"seconds\": ..., \"tokens\": ..., \"ok\": ..., \"cached\": ...})`\n" +
          "**1)** Make a dict with exactly the keys `question`, `seconds`, `tokens`, `ok` and `cached`, each set to the parameter of the same name.\n" +
          "**2)** Append it to `self.records`.\n" +
          "**Check:** after `log.record(\"What do you teach?\", 0.5, 120, True)`, `log.records[0]` is `{\"question\": \"What do you teach?\", \"seconds\": 0.5, \"tokens\": 120, \"ok\": True, \"cached\": False}`.",
      },
      {
        code: "def summary(self) -> dict:",
        block: "function",
        text: "Adds up all the records. You give back a dict with five totals: `calls`, `errors`, `cache_hits`, `total_seconds` and `total_tokens`.",
      },
      {
        code: "raise NotImplementedError(\"CallLog.summary()",
        body: true,
        text:
          "**Your turn:** replace the `raise NotImplementedError(...)` line with your code. Write it in this shape (replace each `...`):\n" +
          "`return {`\n`    \"calls\": ...,`\n`    \"errors\": sum(1 for r in self.records if ...),`\n`    \"cache_hits\": ...,`\n`    \"total_seconds\": round(..., 3),`\n`    \"total_tokens\": ...,`\n`}`\n" +
          "**1)** `calls` is `len(self.records)`.\n" +
          "**2)** `errors` counts the records where `r[\"ok\"]` is `False`: `sum(1 for r in self.records if not r[\"ok\"])`.\n" +
          "**3)** `cache_hits` counts the records where `r[\"cached\"]` is `True`.\n" +
          "**4)** `total_seconds` is the sum of `r[\"seconds\"]`, rounded to 3 decimal places.\n" +
          "**5)** `total_tokens` is the sum of `r[\"tokens\"]`.\n" +
          "**Check:** with records of 0.5 s / 120 tokens / ok, 0.0 s / 0 tokens / cached, and 1.25 s / 0 tokens / failed, you get `{\"calls\": 3, \"errors\": 1, \"cache_hits\": 1, \"total_seconds\": 1.75, \"total_tokens\": 120}`.",
      },
      {
        code: "class FakeTransport:",
        block: "class",
        text: "Already written for you. A pretend Groq that fails on purpose. You give it a list of errors and a reply. Each `call()` raises the next error, and once they run out it gives back the reply. `calls` counts how often it was called.",
      },
      {
        code: "sleep=waits.append",
        text: "Instead of really waiting, `call_with_retry` adds each wait to the list `waits`. The test runs at once and can check the waits.",
      },
      {
        code: "flaky.call",
        text: "The method itself, without brackets. `call_with_retry` calls it for you, as `fn()`.",
      },
      {
        code: "assert waits == [1.0, 2.0]",
        text: "Two failures, so two waits: `1.0 * 2 ** 0` and `1.0 * 2 ** 1`.",
      },
      {
        code: "bad_key = FakeTransport([ApiError(401)], \"never sent\")",
        text: "A wrong API key. 401 is not retryable, so `call_with_retry` must raise it at once: 1 call, no waits.",
      },
      {
        code: "down = FakeTransport([ApiError(500)] * 5, \"never sent\")",
        text: "A server that is always down. With `max_attempts=3` you try 3 times, wait `[0.5, 1.0]` in between, then raise the 500.",
      },
      {
        code: "log = CallLog()",
        text: "Makes an empty log, then records three calls: a normal one, a cache hit and a failure.",
      },
      {
        code: "print(\"All checks passed.\")",
        text: "Only reached if all checks above hold.",
      },
    ],
  },
];
