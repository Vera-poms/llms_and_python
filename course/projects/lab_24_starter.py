MY_BIO = (
    "..."
    "..."
)

FALLBACK = {"answer": "Sorry, I could not answer that right now.", "confidence": 0.0}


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


def validate_reply(text):
    try:
        data = json.loads(text)
    except json.JSONDecodeError:
        return None, "..."
    ...
    return data, None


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
