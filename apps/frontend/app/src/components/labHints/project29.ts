import type { CodeHint } from "../codeHints";

export const project29Hints: { match: string; hints: CodeHint[] }[] = [
  {
    match: "def handle_webhook(payload: dict) -> list[dict]:",
    hints: [
      {
        code: "def build_send_payload(to: str, body: str) -> dict:",
        block: "function",
        text:
          "**Step 1: the send body**\n" +
          "You get `to` (a phone number like `\"233200000001\"`) and `body` (the words). Write the code that does this step:\n\n" +
          "**1)** Give back a dict with these four keys, in this order: `\"messaging_product\"` set to `\"whatsapp\"`, `\"to\"` set to `to`, `\"type\"` set to `\"text\"`, and `\"text\"` set to `{\"body\": body}`.\n\n" +
          "**Check:** `json.dumps(build_send_payload(\"233200000001\", \"Hi\"))` is `{\"messaging_product\": \"whatsapp\", \"to\": \"233200000001\", \"type\": \"text\", \"text\": {\"body\": \"Hi\"}}`.",
      },
      {
        code: "def handle_webhook(payload: dict) -> list[dict]:",
        block: "function",
        text:
          "**Step 2: handle one webhook**\n" +
          "You get `payload`, one webhook body. You give back a list of send bodies. Write the code that does these steps:\n\n" +
          "**1)** Set `replies` to an empty list.\n" +
          "**2)** Loop with `for sender, text in extract_text_messages(payload):`.\n" +
          "**3)** Append `build_send_payload(sender, fake_twin(text))` to `replies`. The reply goes back to the number that wrote.\n" +
          "**4)** Return `replies`.\n\n" +
          "**Check:** `len(handle_webhook(SAMPLE_WEBHOOKS[0]))` is `1`, and `handle_webhook(SAMPLE_WEBHOOKS[1])` is `[]` (a status update).",
      },
      {
        code: "print(\"Handshake:\", verify_webhook(..., ...))",
        text:
          "**Step 3: the handshake**\n" +
          "You get `HANDSHAKE_PARAMS` and `VERIFY_TOKEN`. Write the code that does this step:\n\n" +
          "**1)** Print `\"Handshake:\"` and `verify_webhook(HANDSHAKE_PARAMS, VERIFY_TOKEN)`.\n\n" +
          "**Check:** the line is `Handshake: 1158201444`.",
      },
      {
        code: "for number, payload in enumerate(SAMPLE_WEBHOOKS, start=1):",
        block: "for loop",
        text:
          "**Step 4: run all the webhooks**\n" +
          "You get `SAMPLE_WEBHOOKS` and `handle_webhook`. Write the code that does these steps:\n\n" +
          "**1)** Set `total` to `0`.\n" +
          "**2)** Loop with `for number, payload in enumerate(SAMPLE_WEBHOOKS, start=1):`. `enumerate` counts for you, starting at 1.\n" +
          "**3)** Set `replies` to `handle_webhook(payload)` and print `f\"Webhook {number}: {len(replies)} to send\"`.\n" +
          "**4)** Loop over `replies` and print `json.dumps(reply)` for each one.\n" +
          "**5)** Add `len(replies)` to `total`.\n" +
          "**6)** After the loop, print `\"Replies to send:\"` and `total`.\n\n" +
          "The output is exactly:\n" +
          "`Handshake: 1158201444`\n" +
          "`Webhook 1: 1 to send`\n" +
          "`{\"messaging_product\": \"whatsapp\", \"to\": \"233200000001\", \"type\": \"text\", \"text\": {\"body\": \"I am Kofi's digital twin.\"}}`\n" +
          "`Webhook 2: 0 to send`\n" +
          "`Webhook 3: 0 to send`\n" +
          "`Webhook 4: 1 to send`\n" +
          "`{\"messaging_product\": \"whatsapp\", \"to\": \"233200000002\", \"type\": \"text\", \"text\": {\"body\": \"Kofi teaches maths at a school in Kumasi.\"}}`\n" +
          "`Webhook 5: 1 to send`\n" +
          "`{\"messaging_product\": \"whatsapp\", \"to\": \"233200000003\", \"type\": \"text\", \"text\": {\"body\": \"Thanks for your message. Kofi will reply soon.\"}}`\n" +
          "`Replies to send: 3`\n\n" +
          "**Check:** webhooks 2 (status update) and 3 (image) send nothing, and the total is `3`.",
      },
    ],
  },
];
