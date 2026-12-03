my_profile = {
    "name": ...,
    "role": ...,
    "facts": {
        "work": ...,
        "food": ...,
        "hobby": ...,
    },
}


def lookup_fact(topic):
    """..."""
    return ...


def word_count(text):
    """..."""
    return ...


tools = {...}


def twin_model(messages):
    persona = {"role": "system", "content": ...}
    return call_groq(..., temperature=0, response_format=...)


def print_trace(result):
    for message in result["messages"][2:]:
        if message["role"] == "assistant":
            ...
        else:
            print(message["content"])
    print("Steps:", result["steps"])


for question in [..., ...]:
    print("Question:", question)
    result = run_agent(...)
    print_trace(result)
    print("=" * 20)
