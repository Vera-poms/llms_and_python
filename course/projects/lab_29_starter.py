import json


def build_send_payload(to: str, body: str) -> dict:
    return {"messaging_product": ..., "to": ..., "type": ..., "text": {...}}


def handle_webhook(payload: dict) -> list[dict]:
    replies = []
    for sender, text in ...:
        replies.append(...)
    return replies


print("Handshake:", verify_webhook(..., ...))
total = 0
for number, payload in enumerate(SAMPLE_WEBHOOKS, start=1):
    replies = handle_webhook(payload)
    print(f"Webhook {number}: ... to send")
    for reply in replies:
        print(...)
    total = ...
print("Replies to send:", total)
