import type { CodeHint } from "../codeHints";

// Hover hints for the Lab 29 exercise cell. `match` picks the cell (a piece of its starter code).
export const lab29Hints: { match: string; hints: CodeHint[] }[] = [
  {
    match: "def extract_text_messages(payload: dict)",
    hints: [
      {
        code: "import json",
        text: "Python's built-in JSON tool. The cell uses `json.loads` to turn the sample webhook text into dicts.",
      },
      {
        code: "def verify_webhook(params: dict, verify_token: str) -> str | None:",
        block: "function",
        text:
          "The handshake. WhatsApp calls your webhook once with three values: `hub.mode`, `hub.verify_token` and `hub.challenge`. You get them as the dict `params`, plus your own `verify_token`. You give back the challenge when the mode is `\"subscribe\"` and the tokens match, otherwise `None`. Like `verify_webhook({\"hub.mode\": \"subscribe\", \"hub.verify_token\": \"abc\", \"hub.challenge\": \"42\"}, \"abc\")` gives `\"42\"`.",
      },
      {
        code: "raise NotImplementedError(\"verify_webhook()",
        body: true,
        text:
          "**Your turn:** replace the `raise NotImplementedError(...)` line with your code. Write it in this shape (replace each `...`):\n" +
          "`if params.get(...) == \"subscribe\" and params.get(...) == verify_token:`\n`    return params.get(...)`\n`return None`\n" +
          "**1)** Check that `params.get(\"hub.mode\")` is `\"subscribe\"` **and** `params.get(\"hub.verify_token\")` equals `verify_token`. Use `.get`, so a missing key gives `None` instead of a crash.\n" +
          "**2)** If both are true, return `params.get(\"hub.challenge\")`.\n" +
          "**3)** Otherwise return `None`.\n" +
          "**Check:** the right token gives `\"1158201444\"`. A wrong token, `\"unsubscribe\"` or `{}` give `None`.",
      },
      {
        code: "def extract_text_messages(payload: dict) -> list[tuple[str, str]]:",
        block: "function",
        text:
          "You get one webhook body as a dict. The messages sit at `payload[\"entry\"]` then `[\"changes\"]` then `[\"value\"]` then `[\"messages\"]`, and `entry`, `changes` and `messages` are lists. You give back a list of `(from, body)` pairs, only for messages whose `\"type\"` is `\"text\"`, like `[(\"233200000001\", \"Hello twin!\")]`.",
      },
      {
        code: "raise NotImplementedError(\"extract_text_messages()",
        body: true,
        text:
          "**Your turn:** replace the `raise NotImplementedError(...)` line with your code. Write it in this shape (replace each `...`):\n" +
          "`found = []`\n`for entry in payload.get(\"entry\", []):`\n`    for change in entry.get(...):`\n`        value = change.get(\"value\", {})`\n`        for message in value.get(...):`\n`            if ...:`\n`                found.append((..., ...))`\n`return found`\n" +
          "**1)** Set `found` to an empty list.\n" +
          "**2)** Loop over `payload.get(\"entry\", [])`, then inside it over `entry.get(\"changes\", [])`.\n" +
          "**3)** Set `value` to `change.get(\"value\", {})`, then loop over `value.get(\"messages\", [])`. A status update has no `messages`, so this loops zero times.\n" +
          "**4)** If `message.get(\"type\") == \"text\"`, append `(message.get(\"from\"), message.get(\"text\", {}).get(\"body\", \"\"))`. Other types are skipped.\n" +
          "**5)** After the loops, return `found`.\n" +
          "**Check:** the text webhook gives `[(\"233200000001\", \"Hello twin!\")]`. The image, the status update and `{}` give `[]`.",
      },
      {
        code: "TEXT_WEBHOOK = json.loads(\"\"\"",
        text: "A real-shaped webhook for one text message from Ama. `json.loads` turns the JSON text into a dict, the way your web server would.",
      },
      {
        code: "\"type\": \"text\", \"text\": {\"body\": \"Hello twin!\"}",
        text: "The words of the message are here, under `text` then `body`. `from` on the line above is who sent it.",
      },
      {
        code: "IMAGE_WEBHOOK = json.loads(\"\"\"",
        text: "An image from Kwame. It has `\"type\": \"image\"` and no `text`, so your function must skip it.",
      },
      {
        code: "STATUS_WEBHOOK = json.loads(\"\"\"",
        text: "A status update: an earlier message was delivered. It has `statuses` instead of `messages`, so it holds no new message.",
      },
      {
        code: "good = {",
        text: "The values WhatsApp sends for the handshake, with the right token `kofi-twin-123`.",
      },
      {
        code: "{**good, \"hub.mode\": \"unsubscribe\"}",
        text: "A copy of `good` with one value changed: the mode is no longer `\"subscribe\"`.",
      },
      {
        code: "assert verify_webhook({}, \"kofi-twin-123\") is None",
        text: "An empty dict must not crash. With `.get`, every missing value is `None`, and `None` never matches.",
      },
      {
        code: "assert extract_text_messages({}) == []",
        text: "An empty body must give `[]`, not crash. The `.get(..., [])` defaults make the loops run zero times.",
      },
      {
        code: "print(\"All checks passed.\")",
        text: "Only reached if all checks above hold.",
      },
    ],
  },
];
