# Project: Rules for Your Twin, and a Plan to Review (Offline)

## Goal
The question: **how do you let an AI agent build your project without losing control of it?** The answer: you write the rules it must always follow, and you review its plan against your own checks before you say yes.

You will:

1. Write `.agents/rules/twin-project.md`, the rules file Google Antigravity reads in your twin project.
2. Run the check. It makes sure Antigravity would load your rules, then compares the agent's plan for the welcome message task (show a welcome from the twin when the chat is empty) with five acceptance criteria.
3. Read the coverage table and decide what comment to leave before you approve.

Nothing here runs Antigravity. You write the file in its real format, and Python checks it the way the agent would read it.

Takeaway: the agent types fast, but you decide what is right. Rules say how to work. Acceptance criteria say when it is done. Review is where you check.

## What you start with
Already in the notebook (the setup cell):
- The folder `.agents/rules/` (Antigravity looks for project rules there).
- `AGENT_PLAN`: the implementation plan an agent wrote for the welcome message task, as text. It changes your Streamlit `app.py` from labs 25 and 26.
- `ACCEPTANCE`: a dict of five acceptance criteria. Each name points to a list of key words that show the plan covers it.

Your cell starts with `%%writefile .agents/rules/twin-project.md`. That first line saves the rest of the cell into that file. A check runs by itself right after your cell.

A *rule* is a standing instruction the agent follows in every task of this project. *Frontmatter* is the block of `key: value` settings between two `---` lines at the top of the file. Antigravity needs a `trigger:` setting there, or it skips the file without a warning.

If you see `FileNotFoundError` for `.agents/rules/twin-project.md`, run the setup cell first.

## Steps

### Step 1: the frontmatter
Code shape:
```markdown
---
trigger: ...
---
```
You get the starter's frontmatter with `...` in place of the trigger. Write the code that does these steps:

1. Keep the first line as `---`.
2. Set the trigger line to `trigger: always_on`, so the rules apply to every task.
3. Keep the closing `---` line.

**Check:** the file starts with `---` and the setting `trigger` is `always_on`.

### Step 2: the title
Code shape:
```markdown
# ...
```
Write the code that does this step:

1. Replace `# ...` with the title `# Twin project rules`.

**Check:** the body has a line that starts with `# `.

### Step 3: the rules
Code shape:
```markdown
## Words
- ...
```
Write the code that does these steps. You may group the rules under `## ` headings, like `## Words`, `## Secrets` and `## Finishing`:

1. Write a rule about simple words, like `- Use simple words in all UI text, like "Send" instead of "Submit query".`
2. Write a rule about API keys, like `- Never commit API keys. Read GROQ_API_KEY from the environment.`
3. Write a rule about trying the app, like `- Run the app with streamlit run app.py and try it before you say a task is done.`
4. Add more rules if you like, each as a line starting with `- `.

**Check:** at least 3 bullet items. One says `simple words` (or `plain words`), one says `API key`, and one says `streamlit run`.

### Step 4: review the agent's plan
No new code here. Run your cell. The check prints your rules summary, then compares `AGENT_PLAN` with `ACCEPTANCE`. The output is exactly:

```
Rules file: .agents/rules/twin-project.md
Trigger: always_on
Rules about: simple words, API keys, trying the app

Agent plan vs acceptance criteria:
  covered | the welcome shows when the chat is empty
  covered | the twin says it, as an assistant message
  covered | the welcome is not saved in the history
  covered | it was tried in the running app
  MISSING | the welcome shows again after Clear chat
Covered 4 of 5. Comment on the plan before you approve it.
All checks passed.
```

The plan tries one question, but never says what happens after the sidebar's Clear chat button empties the history. In Antigravity you would not approve yet. You would comment on the plan, for example: "Please also press Clear chat and check that the welcome message shows again."

**Check:** the output matches the lines above, ending with `All checks passed.`
