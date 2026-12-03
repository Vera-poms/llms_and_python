# Project: Your Twin's WhatsApp Webhook (Offline)

## Goal
The question: **what does your code do when someone sends your twin a WhatsApp message?** The answer: WhatsApp sends your webhook a JSON body. Your code takes out the text messages, asks the twin for a reply, and builds one JSON send body for each, addressed to the sender's number.

You will use the two functions you wrote in the exercise to:

1. Write `build_send_payload(to, body)`, the JSON body of one text message.
2. Write `handle_webhook(payload)`, which turns one webhook into a list of reply bodies.
3. Run the handshake, then all five sample webhooks, and print every reply body as JSON.

Nothing is sent. In a deployed twin, each body you print would go to `GRAPH_URL` with `requests.post`, with your access token read from an environment variable.

Takeaway: a WhatsApp bot is a small loop. JSON comes in, you pick out the text, the twin answers, JSON goes out to the `from` number.

## What you start with
Already in the notebook:
- `VERIFY_TOKEN`: the word you made up for the handshake, `"kofi-twin-123"`.
- `GRAPH_URL`: the address replies are sent to, `https://graph.facebook.com/v27.0/106540352242922/messages`.
- `HANDSHAKE_PARAMS`: the dict WhatsApp sends once to check the webhook is yours.
- `SAMPLE_WEBHOOKS`: a list of 5 webhook bodies, in this order: a text from Ama, a "delivered" status update, an image from Kwame, a text from Kwame, a text from Ada.
- `fake_twin(text) -> str`: you give it the message. You get back the twin's reply. It stands in for your `GroqClient`, so the project runs offline.

Your own exercise cell **must be defined and run first**. Run the exercise cell, or the solution cell if you are stuck.

- `verify_webhook(params, verify_token)`: gives back the challenge if the token matches, otherwise `None`.
- `extract_text_messages(payload)`: gives back a list of `(from, body)` pairs, one for each text message. Images and status updates give nothing.

A *payload* is the JSON body of a request. A *send body* is the JSON you would send to WhatsApp to deliver one message.

If you see `NameError: name 'extract_text_messages' is not defined`, run your exercise or solution cell first.

## Steps

### Step 1: the send body
Code shape:
```python
def build_send_payload(to: str, body: str) -> dict:
    return {"messaging_product": ..., "to": ..., "type": ..., "text": {...}}
```
You get `to` (a phone number like `"233200000001"`) and `body` (the words). Write the code that does these steps:

1. Give back a dict with these four keys, in this order: `"messaging_product"` set to `"whatsapp"`, `"to"` set to `to`, `"type"` set to `"text"`, and `"text"` set to `{"body": body}`.

**Check:** `json.dumps(build_send_payload("233200000001", "Hi"))` is `{"messaging_product": "whatsapp", "to": "233200000001", "type": "text", "text": {"body": "Hi"}}`.

### Step 2: handle one webhook
Code shape:
```python
def handle_webhook(payload: dict) -> list[dict]:
    replies = []
    for sender, text in ...:
        replies.append(...)
    return replies
```
You get `payload`, one webhook body. You give back a list of send bodies. Write the code that does these steps:

1. Set `replies` to an empty list.
2. Loop with `for sender, text in extract_text_messages(payload):`.
3. Append `build_send_payload(sender, fake_twin(text))` to `replies`. The reply goes back to the number that wrote.
4. Return `replies`.

**Check:** `len(handle_webhook(SAMPLE_WEBHOOKS[0]))` is `1`, and `handle_webhook(SAMPLE_WEBHOOKS[1])` is `[]` (a status update).

### Step 3: the handshake
Code shape:
```python
print("Handshake:", verify_webhook(..., ...))
```
You get `HANDSHAKE_PARAMS` and `VERIFY_TOKEN`. Write the code that does this step:

1. Print `"Handshake:"` and `verify_webhook(HANDSHAKE_PARAMS, VERIFY_TOKEN)`.

**Check:** the line is `Handshake: 1158201444`.

### Step 4: run all the webhooks
Code shape:
```python
total = 0
for number, payload in enumerate(SAMPLE_WEBHOOKS, start=1):
    replies = handle_webhook(payload)
    print(f"Webhook {number}: ... to send")
    for reply in replies:
        print(...)
    total = ...
print("Replies to send:", total)
```
You get `SAMPLE_WEBHOOKS` and `handle_webhook`. Write the code that does these steps:

1. Set `total` to `0`.
2. Loop with `for number, payload in enumerate(SAMPLE_WEBHOOKS, start=1):`. `enumerate` counts for you, starting at 1.
3. Set `replies` to `handle_webhook(payload)` and print `f"Webhook {number}: {len(replies)} to send"`.
4. Loop over `replies` and print `json.dumps(reply)` for each one.
5. Add `len(replies)` to `total`.
6. After the loop, print `"Replies to send:"` and `total`.

The output is exactly:

```
Handshake: 1158201444
Webhook 1: 1 to send
{"messaging_product": "whatsapp", "to": "233200000001", "type": "text", "text": {"body": "I am Kofi's digital twin."}}
Webhook 2: 0 to send
Webhook 3: 0 to send
Webhook 4: 1 to send
{"messaging_product": "whatsapp", "to": "233200000002", "type": "text", "text": {"body": "Kofi teaches maths at a school in Kumasi."}}
Webhook 5: 1 to send
{"messaging_product": "whatsapp", "to": "233200000003", "type": "text", "text": {"body": "Thanks for your message. Kofi will reply soon."}}
Replies to send: 3
```

**Check:** webhooks 2 (status update) and 3 (image) send nothing, and the total is `3`.
