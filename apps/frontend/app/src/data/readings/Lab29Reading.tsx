import { Heading, Link, OrderedList, UnorderedList } from "@chakra-ui/react";
import { FlatReadingPager } from "../../components/readingLayout";
import { Code, ListItem, RunSubmitKeys, Text } from "../../components/prose";

import { CodeBlock } from "../../components/CodeBlock";
import { PracticeCell } from "../../components/PracticeCell";
import { CodeHint } from "../../components/codeHints";
import { RunnableExample } from "../../components/RunnableExample";

const HELLO_JSON_HINTS: CodeHint[] = [
  {
    code: "%%writefile hello.json",
    text:
      "This first line is not JSON. It tells the notebook: save the rest of this cell as a file called `hello.json`. " +
      "When you run it, you see `Writing hello.json`.",
  },
  { code: "\"name\": \"Ama\"", text: "One **key** and its **value**. In JSON both use double quotes, never single quotes." },
  { code: "\"likes_tea\": true", text: "JSON writes `true`, `false` and `null` in small letters. Python reads them as `True`, `False` and `None`." },
];

const READ_JSON_HINTS: CodeHint[] = [
  { code: "import json", text: "Python's built-in tool for JSON. Nothing to install." },
  {
    code: "with open(\"hello.json\") as f:",
    text: "Opens the file the cell above saved. `with` closes it again when the block ends.",
  },
  { code: "json.load(f)", text: "Reads the JSON text from the file and gives you back a Python dict." },
  { code: "data[\"name\"]", text: "Now it is a normal dict, so you read a value with its key: `Ama`." },
];

export function Lab29Reading() {
  return (
    <FlatReadingPager>
      <Heading as="h2" size="md">WhatsApp Business API: your twin on WhatsApp</Heading>
      <Text>
        Your twin works in a notebook. Now you want people to chat with it on WhatsApp. Meta (the company behind
        WhatsApp) runs the <b>WhatsApp Cloud API</b>: a web address your code can talk to. Two things travel
        between WhatsApp and your code:
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <b>You send</b> - your code asks WhatsApp to deliver a message, by sending it a small piece of JSON
        </ListItem>
        <ListItem>
          <b>WhatsApp tells you</b> - when someone writes to your number, WhatsApp sends JSON to a web address
          you own, called a <b>webhook</b>
        </ListItem>
      </UnorderedList>
      <Text>
        There is no WhatsApp account in this notebook, so everything here runs offline on JSON shaped exactly
        like the real thing. Three ideas do the work:
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <b>The send request is a JSON body</b> - plus a web address and two headers
        </ListItem>
        <ListItem>
          <b>The webhook</b> - a handshake to prove the address is yours, then reading incoming JSON safely
        </ListItem>
        <ListItem>
          <b>The reply loop</b> - incoming text, twin reply, send it back, inside the 24-hour rule
        </ListItem>
      </UnorderedList>
      <Text>
        <b>Setting it up for real (on your own, later).</b> On developers.facebook.com you create an app, add the
        WhatsApp product, and get a free <b>test number</b>. The API Setup page shows your <b>phone number ID</b>{" "}
        (an ID for your business number, not the number itself) and an <b>access token</b> (a secret key, like a
        password). You add your own phone as a test recipient. Then, under Configuration, you give WhatsApp
        your <b>webhook URL</b> and a <b>verify token</b> (a word you make up) and subscribe to the{" "}
        <Code>messages</Code> field. This lesson teaches the code behind each of those steps.
      </Text>

      <Heading as="h3" size="sm">Idea 1: the send request is a JSON body</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain JSON</Heading>
      <Text>
        <b>JSON</b> is text that stores data as keys and values, like <Code>{`{"name": "Ama"}`}</Code>. It looks
        almost like a Python dict, with two differences: always double quotes, and <Code>true</Code>,{" "}
        <Code>false</Code>, <Code>null</Code> in small letters. A cell that starts with{" "}
        <Code>%%writefile hello.json</Code> saves the rest of the cell as a file with that name.
      </Text>
      <RunnableExample labId={29} code={`%%writefile hello.json
{
  "name": "Ama",
  "city": "Accra",
  "likes_tea": true
}`} hints={HELLO_JSON_HINTS} />
      <Text>Running that only prints <Code>Writing hello.json</Code>. Now read the file back with Python:</Text>
      <RunnableExample labId={29} code={`import json

with open("hello.json") as f:
    data = json.load(f)
print(data)
print(data["name"], "lives in", data["city"])`} hints={READ_JSON_HINTS} />
      <Text>
        A WhatsApp text message is JSON too. Here is the smallest body WhatsApp accepts. The cell below saves it
        as <Code>send_message.json</Code>:
      </Text>
      <CodeBlock code={`%%writefile send_message.json
{
  "messaging_product": "whatsapp",
  "to": "233200000001",
  "type": "text",
  "text": {
    "body": "Hi Ama, this is Kofi's twin."
  }
}`} />
      <Text>
        After your cell runs, this check runs by itself. It reads the file back and prints what it found:
      </Text>
      <CodeBlock code={`import json

with open("send_message.json") as f:
    payload = json.load(f)
assert payload.get("messaging_product") == "whatsapp", 'the file needs "messaging_product": "whatsapp"'
assert payload.get("type") == "text", 'the file needs "type": "text"'
assert payload.get("text", {}).get("body"), 'the file needs a "text" object with a "body" inside'
print("to:", payload["to"])
print("body:", payload["text"]["body"])
print("All checks passed.")`} />
      <PracticeCell labId={29} cellId="concept-1" code={`%%writefile send_message.json
{
  "messaging_product": "whatsapp",
  "to": "233200000001",
  "type": "text",
  "text": {
    "body": "Hi Ama, this is Kofi's twin."
  }
}`} check={`import json

with open("send_message.json") as f:
    payload = json.load(f)
assert payload.get("messaging_product") == "whatsapp", 'the file needs "messaging_product": "whatsapp"'
assert payload.get("type") == "text", 'the file needs "type": "text"'
assert payload.get("text", {}).get("body"), 'the file needs a "text" object with a "body" inside'
print("to:", payload["to"])
print("body:", payload["text"]["body"])
print("All checks passed.")`} expectedOutput={`to: 233200000001
body: Hi Ama, this is Kofi's twin.
All checks passed.`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>"messaging_product": "whatsapp"</Code> is always the same. WhatsApp wants it in every send.
        </ListItem>
        <ListItem>
          <Code>"to"</Code> is the phone number to send to: country code first, no <Code>+</Code>, no spaces.{" "}
          <Code>233</Code> is Ghana.
        </ListItem>
        <ListItem>
          <Code>"type": "text"</Code> says what kind of message it is. The words themselves go inside a{" "}
          <Code>"text"</Code> object, under <Code>"body"</Code>.
        </ListItem>
        <ListItem>The check reads the file with <Code>json.load</Code> and prints the number and the words.</ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> the number, the body, then <Code>All checks passed.</Code> Try deleting
        the <Code>"type"</Code> line. The check stops and tells you what is missing.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: the whole request - address, headers, body</Heading>
      <Text>
        The JSON body is only one part. To send it, your code makes a <b>POST request</b> (a request that
        carries data) to a web address, with two <b>headers</b> (short labels sent with the request):
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The address is <Code>{`https://graph.facebook.com/v27.0/<PHONE_NUMBER_ID>/messages`}</Code>.{" "}
          <Code>v27.0</Code> is the API version. Meta adds a new one now and then, so copy the current number from
          the API Setup page.
        </ListItem>
        <ListItem>
          <Code>{`Authorization: Bearer <ACCESS_TOKEN>`}</Code> proves the request is from you. Anyone with your
          token can send messages as your business, so it never goes in your code.
        </ListItem>
        <ListItem>
          <Code>Content-Type: application/json</Code> says the body is JSON.
        </ListItem>
        <ListItem>
          If it works, WhatsApp answers with JSON that holds a message ID starting with <Code>wamid.</Code>.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is the same request as a <Code>curl</Code> command, a tool that sends web requests from a terminal.
        Each <Code>-H</Code> adds a header and <Code>-d @send_message.json</Code> sends the file as the body.{" "}
        <Code>$WHATSAPP_TOKEN</Code> is read from your computer's settings (an <b>environment variable</b>), so the
        token itself is not written in the command. Do not run it here: the notebook has no token.
      </Text>
      <CodeBlock language="shell" code={`curl -X POST "https://graph.facebook.com/v27.0/$PHONE_NUMBER_ID/messages" \\
  -H "Authorization: Bearer $WHATSAPP_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d @send_message.json`} />
      <Text>
        Here is a worked example of the same request built in Python. A function makes the body as a dict, and{" "}
        <Code>json.dumps</Code> turns the dict into JSON text, ready to send.
      </Text>
      <RunnableExample labId={29} code={`import json
import os


def build_text_message(to, body):
    return {
        "messaging_product": "whatsapp",
        "to": to,
        "type": "text",
        "text": {"body": body},
    }


phone_number_id = "106540352242922"
url = f"https://graph.facebook.com/v27.0/{phone_number_id}/messages"
token = os.environ.get("WHATSAPP_TOKEN", "<your token>")
headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}

payload = build_text_message("233200000002", "Hello Kwame!")
print("POST", url)
print("Content-Type:", headers["Content-Type"])
print(json.dumps(payload))`} hints={[
        {
          code: "def build_text_message(to, body):",
          block: "function",
          text:
            "You give it a phone number and the words. You get back the body as a dict, in the shape WhatsApp " +
            "wants, like `build_text_message(\"233200000002\", \"Hi\")`.",
        },
        {
          code: "\"text\": {\"body\": body},",
          text: "The words go one level down: inside `\"text\"`, under `\"body\"`.",
        },
        {
          code: "url = f\"https://graph.facebook.com/v27.0/{phone_number_id}/messages\"",
          text:
            "The address to send to. The **f-string** puts the phone number ID in the middle. `v27.0` is the API version.",
        },
        {
          code: "os.environ.get(\"WHATSAPP_TOKEN\", \"<your token>\")",
          text:
            "Reads the token from an **environment variable** (a setting outside your code). If it is not set, " +
            "you get the stand-in `<your token>`. The real token never appears in the code.",
        },
        {
          code: "headers = {",
          text:
            "The two headers. `Authorization` carries the token after the word `Bearer`. `Content-Type` says the " +
            "body is JSON. The example does not print the token, on purpose.",
        },
        {
          code: "json.dumps(payload)",
          text: "Turns the dict into JSON text: double quotes, all on one line. This text is the request body.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>build_text_message</Code> makes the same shape you wrote by hand in <Code>send_message.json</Code>.
        </ListItem>
        <ListItem>
          The address has the phone number ID in it. The headers hold the token and the content type.
        </ListItem>
        <ListItem>
          <Code>json.dumps</Code> prints the body as JSON. A real program would now send <Code>url</Code>,{" "}
          <Code>headers</Code> and this body with <Code>requests.post</Code>.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> The box below starts empty. Write the code that does these steps, then press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Write <Code>import json</Code>, then copy <Code>build_text_message</Code> from the worked example above,
          exactly as it is.
        </ListItem>
        <ListItem>
          Set <Code>phone_number_id = "109876543210"</Code> and set <Code>url</Code> with the same f-string as above.
        </ListItem>
        <ListItem>
          Print <Code>"POST"</Code> and <Code>url</Code>.
        </ListItem>
        <ListItem>
          Make a list called <Code>outbox</Code> with two pairs, in this order:{" "}
          <Code>("233200000001", "Hi Ama!")</Code> and <Code>("233200000003", "Hi Ada!")</Code>.
        </ListItem>
        <ListItem>
          Loop with <Code>for to, body in outbox:</Code> and print{" "}
          <Code>json.dumps(build_text_message(to, body))</Code>.
        </ListItem>
      </OrderedList>
      <PracticeCell labId={29} cellId="topic-1" withHint code={`import json


def build_text_message(to, body):
    return {
        "messaging_product": "whatsapp",
        "to": to,
        "type": "text",
        "text": {"body": body},
    }


phone_number_id = "109876543210"
url = f"https://graph.facebook.com/v27.0/{phone_number_id}/messages"
print("POST", url)

outbox = [("233200000001", "Hi Ama!"), ("233200000003", "Hi Ada!")]
for to, body in outbox:
    print(json.dumps(build_text_message(to, body)))`} expectedOutput={`POST https://graph.facebook.com/v27.0/109876543210/messages
{"messaging_product": "whatsapp", "to": "233200000001", "type": "text", "text": {"body": "Hi Ama!"}}
{"messaging_product": "whatsapp", "to": "233200000003", "type": "text", "text": {"body": "Hi Ada!"}}`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`POST https://graph.facebook.com/v27.0/109876543210/messages
{"messaging_product": "whatsapp", "to": "233200000001", "type": "text", "text": {"body": "Hi Ama!"}}
{"messaging_product": "whatsapp", "to": "233200000003", "type": "text", "text": {"body": "Hi Ada!"}}`}</Text>
      <Text>If your output is different, compare your lines with these one by one.</Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The address is printed once, before the loop. Both messages go to the same address. Only the body changes.
        </ListItem>
        <ListItem>
          The loop runs twice, once for each pair, so you get two JSON lines.
        </ListItem>
        <ListItem>
          <Code>json.dumps</Code> keeps the keys in the order the dict was written, with double quotes.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        In the project you write <Code>build_send_payload(to, body)</Code>, which gives back exactly this dict. Every
        reply your twin sends is one of these bodies, and the project prints each one with{" "}
        <Code>json.dumps</Code>. The address is already in the setup cell as <Code>GRAPH_URL</Code>.
      </Text>

      <Heading as="h3" size="sm">Idea 2: the webhook - a handshake, then reading incoming JSON</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain Python</Heading>
      <Text>
        Incoming JSON is <b>nested</b>: dicts inside lists inside dicts. Some keys are only there sometimes.{" "}
        <Code>d["key"]</Code> crashes when the key is missing. <Code>d.get("key", default)</Code> gives you back the
        default instead. You can chain <Code>.get</Code> calls to walk down safely.
      </Text>
      <RunnableExample labId={29} code={`order = {"customer": {"name": "Ama"}, "items": [{"name": "kenkey"}]}
print(order["customer"]["name"])
print(order.get("note"))
print(order.get("note", "no note"))
print(order.get("delivery", {}).get("city", "unknown"))
print(order.get("items", [])[0]["name"])`} hints={[
        {
          code: "order[\"customer\"][\"name\"]",
          text: "Two steps down with square brackets. This works because both keys are there.",
        },
        {
          code: "order.get(\"note\")",
          text: "There is no `note` key. `.get` does not crash. With no default it gives back `None`.",
        },
        {
          code: "order.get(\"note\", \"no note\")",
          text: "The second value is the **default**: what you get back when the key is missing.",
        },
        {
          code: "order.get(\"delivery\", {}).get(\"city\", \"unknown\")",
          text:
            "A **chain**. `delivery` is missing, so the first `.get` gives an empty dict `{}`. The second `.get` " +
            "on that empty dict gives `unknown`. No crash.",
        },
        {
          code: "order.get(\"items\", [])[0]",
          text: "`items` is a list, so the default is an empty list. `[0]` takes its first item.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>Square brackets are fine when you know the key is there.</ListItem>
        <ListItem>
          <Code>.get</Code> with a default is safe when it might not be. Use <Code>{`{}`}</Code> as the default
          for a dict and <Code>[]</Code> for a list, so the next step still works.
        </ListItem>
      </UnorderedList>

      <CodeBlock code={`profile = {"name": "Kwame", "contact": {"city": "Kumasi"}}
print(profile.get("contact", {}).get("city", "unknown"))  # expected output: Kumasi
print(profile.get("work", {}).get("city", "unknown"))     # expected output: unknown
print(profile.get("age"))                                 # expected output: None`} />
      <PracticeCell labId={29} cellId="concept-2" code={`profile = {"name": "Kwame", "contact": {"city": "Kumasi"}}
print(profile.get("contact", {}).get("city", "unknown"))  # expected output: Kumasi
print(profile.get("work", {}).get("city", "unknown"))     # expected output: unknown
print(profile.get("age"))                                 # expected output: None`} expectedOutput={`Kumasi
unknown
None`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <Code>contact</Code> is there, and so is <Code>city</Code> inside it: <Code>Kumasi</Code>.
        </ListItem>
        <ListItem>
          <Code>work</Code> is missing, so you get <Code>{`{}`}</Code>, and <Code>city</Code> in that is missing
          too: <Code>unknown</Code>.
        </ListItem>
        <ListItem>
          <Code>age</Code> is missing and there is no default: <Code>None</Code>.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> <Code>Kumasi</Code>, <Code>unknown</Code>, <Code>None</Code>. Try{" "}
        <Code>profile["age"]</Code> instead. You get a <Code>KeyError</Code>, which is the crash <Code>.get</Code>{" "}
        saves you from.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: what WhatsApp sends to your webhook</Heading>
      <Text>
        A <b>webhook</b> is a web address in your app that WhatsApp calls when something happens. WhatsApp calls it
        in two ways:
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          <b>Once, to check it is yours</b> (a GET request). It sends <Code>hub.mode</Code> (always{" "}
          <Code>subscribe</Code>), <Code>hub.verify_token</Code> (the word you typed in the setup page) and{" "}
          <Code>hub.challenge</Code> (a random number). If the token matches yours, you send back the challenge, just
          the number. If not, you refuse.
        </ListItem>
        <ListItem>
          <b>For every event</b> (a POST request with a JSON body). A new message has a <Code>messages</Code> list.
          A <b>status update</b> (your message was sent, delivered or read) has a <Code>statuses</Code> list instead.
        </ListItem>
        <ListItem>
          Messages can be text, images, voice notes, stickers... Only <Code>"type": "text"</Code> has{" "}
          <Code>text.body</Code>. Your twin should skip the rest, not crash on them.
        </ListItem>
      </UnorderedList>
      <Text>Here is a real-shaped webhook for one text message from Ama:</Text>
      <CodeBlock language="json" code={`{
  "object": "whatsapp_business_account",
  "entry": [
    {
      "id": "102290129340398",
      "changes": [
        {
          "field": "messages",
          "value": {
            "messaging_product": "whatsapp",
            "metadata": {"display_phone_number": "15550783881", "phone_number_id": "106540352242922"},
            "contacts": [{"profile": {"name": "Ama"}, "wa_id": "233200000001"}],
            "messages": [
              {
                "from": "233200000001",
                "id": "wamid.HBgLMjMzMjAwMDAwMDAxFQIAEhgg",
                "timestamp": "1764756000",
                "type": "text",
                "text": {"body": "Hi twin!"}
              }
            ]
          }
        }
      ]
    }
  ]
}`} />
      <Text>
        The message sits at <Code>entry</Code> then <Code>changes</Code> then <Code>value</Code> then{" "}
        <Code>messages</Code>. Here is a worked example. One function does the handshake. Another walks down
        the lists with loops and <Code>.get</Code> and lists who wrote and what type. A small <Code>wrap</Code>{" "}
        function puts a <Code>value</Code> inside the outer layers, so the test webhooks stay short.
      </Text>
      <RunnableExample labId={29} code={`def verify(params, my_token):
    if params.get("hub.mode") == "subscribe" and params.get("hub.verify_token") == my_token:
        return params.get("hub.challenge")
    return None


def list_messages(payload):
    found = []
    for entry in payload.get("entry", []):
        for change in entry.get("changes", []):
            value = change.get("value", {})
            for message in value.get("messages", []):
                found.append((message.get("from"), message.get("type")))
    return found


def wrap(value):
    return {
        "object": "whatsapp_business_account",
        "entry": [{"id": "102290129340398", "changes": [{"field": "messages", "value": value}]}],
    }


checks = [
    {"hub.mode": "subscribe", "hub.verify_token": "tea-time", "hub.challenge": "1158201444"},
    {"hub.mode": "subscribe", "hub.verify_token": "guess", "hub.challenge": "1158201444"},
]
for params in checks:
    print("handshake ->", verify(params, "tea-time"))

text_in = wrap({"messages": [{"from": "233200000001", "id": "wamid.A1", "type": "text", "text": {"body": "Hi!"}}]})
photo_in = wrap({"messages": [{"from": "233200000002", "id": "wamid.A2", "type": "image", "image": {"id": "4490", "mime_type": "image/jpeg"}}]})
status_in = wrap({"statuses": [{"id": "wamid.B7", "status": "delivered", "recipient_id": "233200000001"}]})
for payload in [text_in, photo_in, status_in]:
    print(list_messages(payload))`} hints={[
        {
          code: "def verify(params, my_token):",
          block: "function",
          text:
            "The handshake. You get the request's values as a dict and your own verify token. You give back the " +
            "challenge if both checks pass, otherwise `None`.",
        },
        {
          code: "params.get(\"hub.mode\") == \"subscribe\" and params.get(\"hub.verify_token\") == my_token",
          text:
            "Both must be true: the mode is `subscribe` **and** the token is yours. `.get` means a missing key " +
            "gives `None` instead of a crash, and `None` never matches.",
        },
        {
          code: "return params.get(\"hub.challenge\")",
          text: "Hand the challenge back unchanged. That is how WhatsApp knows the address is really yours.",
        },
        {
          code: "def list_messages(payload):",
          block: "function",
          text: "Walks down the webhook and gives back a list of `(from, type)` pairs, one for each message.",
        },
        {
          code: "for entry in payload.get(\"entry\", []):",
          block: "for loop",
          text:
            "`entry` is a list, so loop over it. The default `[]` means a body with no `entry` just loops zero times.",
        },
        {
          code: "for message in value.get(\"messages\", []):",
          block: "for loop",
          text:
            "A status update has no `messages` key, so this gives `[]` and the loop does nothing. That is how status " +
            "updates get skipped.",
        },
        {
          code: "def wrap(value):",
          block: "function",
          text: "Puts a `value` inside the outer layers (`object`, `entry`, `changes`) so the tests are short.",
        },
        {
          code: "\"type\": \"image\"",
          text: "An image has no `text`. It has an `image` object with an ID you could download it with.",
        },
        {
          code: "\"statuses\": [",
          text: "A status update: your earlier message to this number was delivered. It is not a new message.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          The right token gets the challenge back. A wrong guess gets <Code>None</Code>: in a real app, that is a
          refusal (status 403).
        </ListItem>
        <ListItem>
          The text webhook and the image webhook each have one message, so each gives one pair. Only the type
          tells them apart.
        </ListItem>
        <ListItem>
          The status webhook has no <Code>messages</Code> at all, so you get an empty list.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> The box below starts empty. Write the code that does these steps, then press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Copy <Code>verify</Code>, <Code>list_messages</Code> and <Code>wrap</Code> from the worked example above,
          exactly as they are.
        </ListItem>
        <ListItem>
          Make a list called <Code>checks</Code> with three dicts, in this order:{" "}
          <Code>{`{"hub.mode": "subscribe", "hub.verify_token": "kofi-secret", "hub.challenge": "777"}`}</Code>, then{" "}
          <Code>{`{"hub.mode": "unsubscribe", "hub.verify_token": "kofi-secret", "hub.challenge": "777"}`}</Code>, then
          an empty dict <Code>{`{}`}</Code>.
        </ListItem>
        <ListItem>
          Loop with <Code>for params in checks:</Code> and print <Code>"handshake -&gt;"</Code> and{" "}
          <Code>verify(params, "kofi-secret")</Code>.
        </ListItem>
        <ListItem>
          Set <Code>text_in</Code> to <Code>wrap</Code> of a value with one text message:{" "}
          <Code>"from"</Code> <Code>"233200000002"</Code>, <Code>"id"</Code> <Code>"wamid.K1"</Code>,{" "}
          <Code>"type"</Code> <Code>"text"</Code> and <Code>"text"</Code>{" "}
          <Code>{`{"body": "Good morning"}`}</Code>.
        </ListItem>
        <ListItem>
          Set <Code>status_in</Code> to <Code>wrap</Code> of a value with one status:{" "}
          <Code>{`{"id": "wamid.K1", "status": "read", "recipient_id": "233200000002"}`}</Code> inside a{" "}
          <Code>"statuses"</Code> list.
        </ListItem>
        <ListItem>
          Set <Code>sticker_in</Code> to <Code>wrap</Code> of a value with one message: <Code>"from"</Code>{" "}
          <Code>"233200000003"</Code>, <Code>"id"</Code> <Code>"wamid.D4"</Code>, <Code>"type"</Code>{" "}
          <Code>"sticker"</Code> and <Code>"sticker"</Code> <Code>{`{"id": "5521"}`}</Code>.
        </ListItem>
        <ListItem>
          Loop with <Code>for payload in [text_in, status_in, sticker_in]:</Code> and print{" "}
          <Code>list_messages(payload)</Code>.
        </ListItem>
      </OrderedList>
      <PracticeCell labId={29} cellId="topic-2" withHint code={`def verify(params, my_token):
    if params.get("hub.mode") == "subscribe" and params.get("hub.verify_token") == my_token:
        return params.get("hub.challenge")
    return None


def list_messages(payload):
    found = []
    for entry in payload.get("entry", []):
        for change in entry.get("changes", []):
            value = change.get("value", {})
            for message in value.get("messages", []):
                found.append((message.get("from"), message.get("type")))
    return found


def wrap(value):
    return {
        "object": "whatsapp_business_account",
        "entry": [{"id": "102290129340398", "changes": [{"field": "messages", "value": value}]}],
    }


checks = [
    {"hub.mode": "subscribe", "hub.verify_token": "kofi-secret", "hub.challenge": "777"},
    {"hub.mode": "unsubscribe", "hub.verify_token": "kofi-secret", "hub.challenge": "777"},
    {},
]
for params in checks:
    print("handshake ->", verify(params, "kofi-secret"))

text_in = wrap({"messages": [{"from": "233200000002", "id": "wamid.K1", "type": "text", "text": {"body": "Good morning"}}]})
status_in = wrap({"statuses": [{"id": "wamid.K1", "status": "read", "recipient_id": "233200000002"}]})
sticker_in = wrap({"messages": [{"from": "233200000003", "id": "wamid.D4", "type": "sticker", "sticker": {"id": "5521"}}]})
for payload in [text_in, status_in, sticker_in]:
    print(list_messages(payload))`} expectedOutput={`handshake -> 777
handshake -> None
handshake -> None
[('233200000002', 'text')]
[]
[('233200000003', 'sticker')]`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`handshake -> 777
handshake -> None
handshake -> None
[('233200000002', 'text')]
[]
[('233200000003', 'sticker')]`}</Text>
      <Text>If your output is different, compare your lines with these one by one.</Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Only the first check has the right mode and the right token, so only it gets <Code>777</Code> back.
        </ListItem>
        <ListItem>
          The empty dict does not crash: every <Code>.get</Code> gives <Code>None</Code>, which does not match.
        </ListItem>
        <ListItem>
          The status update gives <Code>[]</Code>. The sticker is a message, so it is listed, with its type. A
          twin that only reads text must still skip it.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        The exercise is this idea. <Code>verify_webhook(params, verify_token)</Code> is the handshake.{" "}
        <Code>extract_text_messages(payload)</Code> is <Code>list_messages</Code> with one change: it keeps only
        messages whose type is <Code>"text"</Code>, and gives back <Code>(from, body)</Code> pairs instead of{" "}
        <Code>(from, type)</Code>. The asserts feed it a text message, an image and a status update.
      </Text>

      <Heading as="h3" size="sm">Idea 3: the reply loop</Heading>

      <Heading as="h4" size="xs" color="gray.600">In plain Python</Heading>
      <Text>
        A reply loop takes each incoming item, calls a function on it, and collects the results in a new list.
        Here the function is a tiny stand-in for your twin.
      </Text>
      <RunnableExample labId={29} code={`def shout(text):
    return text.upper() + "!"


inbox = [("Ama", "hello"), ("Kwame", "good morning")]
outbox = []
for name, text in inbox:
    outbox.append((name, shout(text)))
print(outbox)`} hints={[
        { code: "def shout(text):", block: "function", text: "You give it some words. You get them back in capitals with `!` on the end." },
        { code: "outbox = []", text: "An empty list. The loop fills it with one reply for each incoming item." },
        {
          code: "for name, text in inbox:",
          block: "for loop",
          text: "Runs once per incoming pair. `name, text` splits each pair into its two parts.",
        },
        {
          code: "outbox.append((name, shout(text)))",
          text: "The reply goes back to the same `name` that wrote. The words are what `shout` gave back.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>Each incoming pair gives exactly one reply pair.</ListItem>
        <ListItem>The reply keeps the sender, so you know who to answer.</ListItem>
      </UnorderedList>

      <CodeBlock code={`def echo(text):
    return "You said: " + text


inbox = [("233200000001", "hi"), ("233200000002", "bye")]
outbox = []
for sender, text in inbox:
    outbox.append({"to": sender, "body": echo(text)})
print(len(outbox))   # expected output: 2
print(outbox[0])     # expected output: {'to': '233200000001', 'body': 'You said: hi'}`} />
      <PracticeCell labId={29} cellId="concept-3" code={`def echo(text):
    return "You said: " + text


inbox = [("233200000001", "hi"), ("233200000002", "bye")]
outbox = []
for sender, text in inbox:
    outbox.append({"to": sender, "body": echo(text)})
print(len(outbox))   # expected output: 2
print(outbox[0])     # expected output: {'to': '233200000001', 'body': 'You said: hi'}`} expectedOutput={`2
{'to': '233200000001', 'body': 'You said: hi'}`} />
      <Text>
        <b>What this cell does, step by step:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>The loop runs twice, once for each incoming pair.</ListItem>
        <ListItem>
          Each pass appends a small dict: who to send to, and what <Code>echo</Code> gave back.
        </ListItem>
        <ListItem>
          <Code>outbox[0]</Code> is the reply to the first sender.
        </ListItem>
      </UnorderedList>
      <Text>
        <b>What you should see:</b> <Code>2</Code>, then the first reply dict. Try <Code>print(outbox[1])</Code>.
        You should see the reply to <Code>233200000002</Code>.
      </Text>

      <Heading as="h4" size="xs" color="gray.600">Up close: replying for real, and the 24-hour rule</Heading>
      <Text>
        In a deployed twin, each POST to your webhook goes through the same steps:
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Read the text messages out of the JSON (Idea 2). Answer WhatsApp quickly with status 200, or it sends the
          same webhook again.
        </ListItem>
        <ListItem>
          Give each text to the twin. Here it is a fake function. In production it is your <Code>GroqClient</Code>{" "}
          with your bio as the system prompt.
        </ListItem>
        <ListItem>
          Send the reply (Idea 1) to the sender's <Code>from</Code> number.
        </ListItem>
        <ListItem>
          <b>The 24-hour rule.</b> After a person writes to you, a <b>customer service window</b> is open for 24
          hours. Inside it you may send any text. After it closes, you may only send a <b>template message</b>: a
          message you wrote in advance and Meta approved. New test apps come with one called{" "}
          <Code>hello_world</Code>.
        </ListItem>
        <ListItem>
          <b>Keep the token secret.</b> Read it from an environment variable, never paste it in code or commit it.
          If it leaks, make a new one. The token on the API Setup page is only for testing and runs out quickly.
          For a deployed twin you make a long-lived token for a "system user" in Meta's Business settings.
        </ListItem>
      </UnorderedList>
      <Text>
        Here is a worked example. Times are counted in seconds, the way WhatsApp's <Code>timestamp</Code> is. For each
        chat you know when the person last wrote. If that was less than 24 hours ago, the twin's answer goes out as
        text. If not, a template goes out instead.
      </Text>
      <RunnableExample labId={29} code={`import json

WINDOW_SECONDS = 24 * 60 * 60


def fake_twin(text):
    if "name" in text.lower():
        return "I am Kofi's twin."
    return "Kofi will get back to you."


def in_window(last_user_time, now):
    return now - last_user_time < WINDOW_SECONDS


def make_reply(sender, body, last_user_time, now):
    if in_window(last_user_time, now):
        return {"messaging_product": "whatsapp", "to": sender, "type": "text", "text": {"body": body}}
    return {"messaging_product": "whatsapp", "to": sender, "type": "template",
            "template": {"name": "hello_world", "language": {"code": "en_US"}}}


now = 1764842400
chats = [
    ("233200000001", "What is your name?", now - 60),
    ("233200000002", "Are you free on Friday?", now - 90000),
]
for sender, text, last_time in chats:
    reply = make_reply(sender, fake_twin(text), last_time, now)
    print(json.dumps(reply))`} hints={[
        {
          code: "WINDOW_SECONDS = 24 * 60 * 60",
          text: "24 hours in seconds: 24 hours, times 60 minutes, times 60 seconds = `86400`.",
        },
        {
          code: "def fake_twin(text):",
          block: "function",
          text:
            "A stand-in for the real twin, so this runs offline. You give it the message. You get back a reply. " +
            "In production this is a call to your `GroqClient`.",
        },
        {
          code: "def in_window(last_user_time, now):",
          block: "function",
          text:
            "`True` if the person wrote less than 24 hours ago. `now - last_user_time` is how many seconds have passed.",
        },
        {
          code: "def make_reply(sender, body, last_user_time, now):",
          block: "function",
          text:
            "Inside the window you get a normal text body back. Outside it you get a **template** body instead, " +
            "because free text is not allowed then.",
        },
        {
          code: "\"template\": {\"name\": \"hello_world\", \"language\": {\"code\": \"en_US\"}}",
          text:
            "A template is named, not written out. WhatsApp fills in the approved words. `hello_world` comes with every test app.",
        },
        {
          code: "now = 1764842400",
          text: "A fixed \"now\" in seconds, so the output is the same every run. A real app uses `time.time()`.",
        },
        {
          code: "now - 90000",
          text: "90000 seconds is 25 hours. That is more than 24 hours, so this chat's window is closed.",
        },
        {
          code: "for sender, text, last_time in chats:",
          block: "for loop",
          text: "One reply per chat. Each chat is three things: who, what they said, and when.",
        },
      ]} />
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Ama wrote 60 seconds ago, so the window is open. Her question has <Code>name</Code> in it, so the twin's
          text answer goes out.
        </ListItem>
        <ListItem>
          The second person wrote 25 hours ago. The window is closed, so the twin's answer is not used and a{" "}
          <Code>hello_world</Code> template goes out instead.
        </ListItem>
        <ListItem>
          A twin that answers right away is always inside the window. The rule matters when you reply late, or
          when the twin wants to start a chat.
        </ListItem>
      </UnorderedList>

      <Text>
        <b>Your turn.</b> The box below starts empty. Write the code that does these steps, then press <RunSubmitKeys />:
      </Text>
      <OrderedList spacing={1} pl={4}>
        <ListItem>
          Copy everything above the line <Code>now = 1764842400</Code> from the worked example: the import,{" "}
          <Code>WINDOW_SECONDS</Code>, <Code>fake_twin</Code>, <Code>in_window</Code> and <Code>make_reply</Code>,
          exactly as they are.
        </ListItem>
        <ListItem>
          Set <Code>now = 1764842400</Code>.
        </ListItem>
        <ListItem>
          Make a list called <Code>chats</Code> with three entries, each <Code>(sender, text, last_time)</Code>, in
          this order: <Code>"233200000002"</Code> with <Code>"Where do you work?"</Code> and{" "}
          <Code>now - 300</Code>; <Code>"233200000003"</Code> with <Code>"What is your name?"</Code> and{" "}
          <Code>now - 86400</Code>; <Code>"233200000001"</Code> with <Code>"What is your name?"</Code> and{" "}
          <Code>now - 3600</Code>.
        </ListItem>
        <ListItem>
          Loop with <Code>for sender, text, last_time in chats:</Code>. Set{" "}
          <Code>reply = make_reply(sender, fake_twin(text), last_time, now)</Code>, then print{" "}
          <Code>reply["type"]</Code> and <Code>json.dumps(reply)</Code>.
        </ListItem>
      </OrderedList>
      <PracticeCell labId={29} cellId="topic-3" withHint code={`import json

WINDOW_SECONDS = 24 * 60 * 60


def fake_twin(text):
    if "name" in text.lower():
        return "I am Kofi's twin."
    return "Kofi will get back to you."


def in_window(last_user_time, now):
    return now - last_user_time < WINDOW_SECONDS


def make_reply(sender, body, last_user_time, now):
    if in_window(last_user_time, now):
        return {"messaging_product": "whatsapp", "to": sender, "type": "text", "text": {"body": body}}
    return {"messaging_product": "whatsapp", "to": sender, "type": "template",
            "template": {"name": "hello_world", "language": {"code": "en_US"}}}


now = 1764842400
chats = [
    ("233200000002", "Where do you work?", now - 300),
    ("233200000003", "What is your name?", now - 86400),
    ("233200000001", "What is your name?", now - 3600),
]
for sender, text, last_time in chats:
    reply = make_reply(sender, fake_twin(text), last_time, now)
    print(reply["type"], json.dumps(reply))`} expectedOutput={`text {"messaging_product": "whatsapp", "to": "233200000002", "type": "text", "text": {"body": "Kofi will get back to you."}}
template {"messaging_product": "whatsapp", "to": "233200000003", "type": "template", "template": {"name": "hello_world", "language": {"code": "en_US"}}}
text {"messaging_product": "whatsapp", "to": "233200000001", "type": "text", "text": {"body": "I am Kofi's twin."}}`} />
      <Text>
        <b>What you should see:</b>
      </Text>
      <Text as="pre" fontFamily="mono" fontSize="sm" whiteSpace="pre-wrap">{`text {"messaging_product": "whatsapp", "to": "233200000002", "type": "text", "text": {"body": "Kofi will get back to you."}}
template {"messaging_product": "whatsapp", "to": "233200000003", "type": "template", "template": {"name": "hello_world", "language": {"code": "en_US"}}}
text {"messaging_product": "whatsapp", "to": "233200000001", "type": "text", "text": {"body": "I am Kofi's twin."}}`}</Text>
      <Text>If your output is different, compare your lines with these one by one.</Text>
      <Text>
        <b>Why you see it:</b>
      </Text>
      <UnorderedList spacing={1} pl={4}>
        <ListItem>
          Kwame wrote 5 minutes ago. His question has no <Code>name</Code> in it, so the twin says it will get back
          to him, as text.
        </ListItem>
        <ListItem>
          Ada wrote exactly 86400 seconds ago. <Code>86400 &lt; 86400</Code> is <Code>False</Code>, so the window
          has just closed and she gets the template.
        </ListItem>
        <ListItem>
          Ama wrote an hour ago, so she gets the twin's text answer about its name.
        </ListItem>
      </UnorderedList>

      <Heading as="h4" size="xs" color="gray.600">Applied to this lab</Heading>
      <Text>
        The project puts all three ideas together in <Code>handle_webhook(payload)</Code>. It takes the text
        messages out with your <Code>extract_text_messages</Code>, gives each one to <Code>fake_twin</Code>, and
        builds a send body for the sender's number with <Code>build_send_payload</Code>. It runs over five sample
        webhooks: three texts, one image and one status update. The twin answers right away, so every reply is
        inside the window and goes out as text. Swap <Code>fake_twin</Code> for your <Code>GroqClient</Code> and
        send each body with <Code>requests.post</Code>, and your twin is on WhatsApp.
      </Text>

      <Heading as="h3" size="sm">Further reading</Heading>
      <Text>
        Meta for Developers:{" "}
        <Link href="https://developers.facebook.com/docs/whatsapp/cloud-api/get-started" isExternal color="blue.500">
          WhatsApp Cloud API - Get started
        </Link>
      </Text>
      <Text>
        Meta for Developers:{" "}
        <Link href="https://developers.facebook.com/docs/graph-api/webhooks/getting-started" isExternal color="blue.500">
          Webhooks - Getting started (the verification request)
        </Link>
      </Text>
    </FlatReadingPager>
  );
}
