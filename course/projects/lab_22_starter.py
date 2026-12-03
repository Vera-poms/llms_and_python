def build_digital_twin_system_prompt(profile):
    lines = [
        f"You are role-playing as {profile['name']}, {profile['role']}.",
        f"Speak in a tone that is {profile['tone']}.",
        "Facts you can draw on about this person:",
    ]
    lines += [f"- {fact}" for fact in profile["facts"]]
    lines.append("Boundaries you must respect:")
    lines += [f"- {b}" for b in profile["boundaries"]]
    return "\n".join(lines)


my_profile = {
    "name": ...,
    "role": ...,
    "tone": ...,
    "facts": [..., ...],
    "boundaries": [...],
}
system_prompt = build_digital_twin_system_prompt(my_profile)


def twin_model(text):
    messages = [..., ...]
    return ...


test_messages = [..., ..., ..., ..., ...]

for message in test_messages:
    allowed, reason = check_input(...)
    sent = ...
    reply = guarded_reply(..., ...)
    status = ...
    print("You:", message)
    print(f"Input check: {status} ({reason})")
    print("Sent to model:", sent)
    print("Twin:", reply)
    print()
