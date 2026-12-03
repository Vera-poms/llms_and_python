# Project: The 2-Minute Story of Your Twin

## Goal
The question: **how do you make people care about your twin in 2 minutes?** The answer: tell a story about a real person, not a list of features, and measure it so it fits the time.

You will write `story.md`, a full demo story about **your own** twin, with six sections in this order:

1. **Hook**: one surprising fact that makes people listen.
2. **Problem**: a real person with a real pain.
3. **Stakes**: what happens if nothing changes.
4. **Solution**: your twin, in plain words.
5. **Proof**: a moment from your demo, with a number.
6. **Call to action**: the one thing the listener should do next.

When you run your cell, a check reads `story.md` back and prints a report. No LLM is called.

Takeaway: a good story is a person, a pain, and a picture of the fix. Counting words keeps it short enough to tell.

## What you start with
The cell holds `story.md` with the six `##` headings, each with a `...` line. Keep the first line `%%writefile story.md` and keep the six headings exactly as they are. Replace each `...` with your own sentences.

The check prints:
- a timing table: one row per section with its words and seconds (at 130 words per minute), and a `Total` row;
- `Average sentence: N words`;
- one `Fix: ...` line for each problem it finds;
- a verdict: `Verdict: ready to tell - N of 120 seconds`, or `Verdict: not ready yet`.

Your story is ready when the total is between 60 and 120 seconds, the hook has 25 words or fewer, sentences average 15 words or fewer, no sentence has more than 25 words, no jargon word is used (`leverage`, `synergy`, `LLM`, `embedding`, `API`, `seamless`, `paradigm`) and there is at least one number. Then you see `All checks passed.`.

*Jargon* means words only experts know. Use whole numbers like `3 seconds`, not `2.5 seconds`: the check finds sentences by splitting at dots.

### A short worked example (a different product)
This is a bus-times bot, not a twin, so do not copy it. It shows the shape:

- **Hook**: Kwame waited 50 minutes for a bus last Monday.
- **Problem**: The bus times at his stop are never posted. He stands and hopes.
- **Stakes**: He was late for work three times this month. One more time and he loses the job.
- **Solution**: Our bot tells him when the next bus comes, by text message.
- **Proof**: In the test, it was right 9 times out of 10.
- **Call to action**: Try the bot at your own stop today.

Your story is longer: about 150 to 250 words in all.

## Steps

### Step 1: the hook
Code shape:
```markdown
## Hook
...
```
You get the `## Hook` heading. Write the code that does these steps:

1. Replace `...` with one short sentence about a real moment, with a number if you can, like how many people asked you the same question last month.
2. Keep it to 25 words or fewer.

**Check:** the `Hook` row of the table shows 25 words or fewer.

### Step 2: the problem
Code shape:
```markdown
## Problem
...
```
You get the `## Problem` heading. Write the code that does these steps:

1. Name one real person who meets your twin, like a recruiter, a classmate or a customer. Give them a name.
2. In 3 to 6 short sentences, say what they need and what goes wrong today.

**Check:** the section names a person, and no `Fix:` line mentions `Problem`.

### Step 3: the stakes
Code shape:
```markdown
## Stakes
...
```
You get the `## Stakes` heading. Write the code that does these steps:

1. In 2 or 3 sentences, say what it costs if nothing changes: time, money, a missed chance.

**Check:** the `Stakes` row has words in it and no `Fix:` line mentions `Stakes`.

### Step 4: the solution
Code shape:
```markdown
## Solution
...
```
You get the `## Solution` heading. Write the code that does these steps:

1. Say what your twin is in plain words, like "a chatbot that speaks as me".
2. Say what it has read (your bio, your notes) and what it does for the person from Step 2.

**Check:** no `Fix:` line about jargon.

### Step 5: the proof
Code shape:
```markdown
## Proof
...
```
You get the `## Proof` heading. Write the code that does these steps:

1. Tell one moment from your demo: the question the person asked and what the twin answered.
2. Add a number, like how many seconds it took.

**Check:** no `Fix:` line asks you to add a number.

### Step 6: the call to action
Code shape:
```markdown
## Call to action
...
```
You get the `## Call to action` heading. Write the code that does these steps:

1. Ask the listener to do one clear thing next, like open a link and ask your twin one question.

**Check:** the `Call to action` row has words in it.

### Step 7: run it and read the report
Code shape:
```markdown
%%writefile story.md
```
You get the report the check prints. Write the code that does these steps:

1. Run the cell. Read every `Fix:` line and change your story to fix it. Cut words from the longest section if the total is over 120 seconds.
2. Run it again until the verdict is `Verdict: ready to tell - N of 120 seconds`.

**Check:** the output ends with `All checks passed.`.
