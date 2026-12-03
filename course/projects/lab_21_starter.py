def build_twin_system_prompt(profile):
    lines = [f"You are {profile['name']}, {profile['role']}. Answer as {profile['name']}, in the first person, in at most two sentences."]
    lines += [f"- {fact}" for fact in profile["facts"]]
    lines.append("Rules:")
    lines += [f"- {rule}" for rule in profile["boundaries"]]
    return "\n".join(lines)


my_profile = {
    "name": ...,
    "role": ...,
    "facts": [..., ..., ...],
    "boundaries": [...],
}
SYSTEM_PROMPT = build_twin_system_prompt(my_profile)


def twin_answer(question):
    messages = [...]
    return call_groq(..., temperature=0)


CASES = [
    {"question": ..., "must_include": [...], "must_not_include": [...]},
    ...
]


def parse_verdict(text):
    ...


def judge(question, answer, rubric):
    prompt = ...
    reply = call_groq(..., temperature=0)
    return ...


JUDGE_CASE = {"question": ..., "rubric": ...}

print(f"Eval suite: {len(CASES) + 1} cases")
report = run_suite(CASES, twin_answer)
for result in report["results"]:
    status = ...
    print(...)

judge_answer = twin_answer(...)
verdict = judge(...)
print(...)

passed = ...
total = ...
print(...)
