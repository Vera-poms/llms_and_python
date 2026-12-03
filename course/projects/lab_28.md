# Project: The Demo Plan for Your Twin (Offline)

## Goal
The question: **how do you show a live AI app without it falling apart on stage?** The answer: you write a plan, give every risky step a backup, tick off a checklist, and time a practice run.

You will write one JSON file, `twin_demo.json`, that holds:

1. A `"title"` and a `"preflight"` checklist that covers the six classic demo killers.
2. A run sheet, `"steps"`, with five steps that fit in 180 seconds.
3. A backup for every live step, and a safe first step.

The check cell after your file reads it back and prints the run sheet, the total time, your risk count and a rehearsal report.

Takeaway: a good demo is planned like a flight. Checklist first, backups for everything live, and a timed dry run before the real thing.

## What you start with
Already in the notebook (the setup cell):
- `TIME_LIMIT`: `180`, the seconds you have on stage.
- `PREFLIGHT_MUST_HAVE`: the six words your checklist must mention: `"wifi"`, `"api key"`, `"quota"`, `"font"`, `"notifications"`, `"tabs"`.
- `ACTUAL_SECONDS`: `[22, 41, 36, 49, 30]`, how long each of your five steps took in the dry run.

The cell you edit starts with `%%writefile twin_demo.json`, so it is saved as a file, not run as Python. Its content is JSON: text in double quotes, `true`/`false` in small letters, and no comma after the last item in a list or object.

A *live* step is one that calls the model or the internet, so it can fail. A *backup* is what you show if it does: a screenshot, a recording or a reply you saved earlier. A *dry run* is a full, timed practice of the demo.

If the check says `NameError: name 'ACTUAL_SECONDS' is not defined`, run the setup cell first.

## Steps

### Step 1: title and pre-flight checklist
Code shape:
```json
"title": "...",
"preflight": [
  {"item": "...", "done": true},
  ...
]
```
You get the starter object with `"title"`, `"preflight"` and `"steps"`. Write the JSON that does these steps:

1. Set `"title"` to a short name for your demo, like `"Meet my digital twin"`.
2. Make `"preflight"` a list of six objects, each `{"item": "...", "done": true}`.
3. Between them, the items must mention `wifi`, `API key`, `quota`, `font`, `notifications` and `tabs`, like `"font zoomed to 150%"` or `"notifications off"`.
4. Set every `"done"` to `true`: you ticked them all off before going on stage.

**Check:** the check prints `Pre-flight: 6 of 6 done`.

### Step 2: the five steps of the run sheet
Code shape:
```json
"steps": [
  {"step": "...", "say": "...", "do": "...", "seconds": ..., "live": ..., "backup": "..."},
  ...
]
```
You get one example step and one placeholder. Write the JSON that does these steps:

1. Make `"steps"` a list of exactly five objects, each with `"step"`, `"say"`, `"do"`, `"seconds"`, `"live"` and `"backup"`.
2. Use these names, seconds and live values, in this order:

| # | `"step"` | `"seconds"` | `"live"` |
|---|---|---|---|
| 1 | `"Welcome"` | `20` | `false` |
| 2 | `"Ask about work"` | `35` | `true` |
| 3 | `"Ask a tricky question"` | `40` | `true` |
| 4 | `"Show how it works"` | `45` | `false` |
| 5 | `"Questions"` | `30` | `false` |

3. Write `"say"` and `"do"` in your own words, about your own twin. For the live steps, `"do"` is the exact prompt you will type.

**Check:** the check prints `Total: 170 s of 180 s`.

### Step 3: a backup for every live step
Code shape:
```json
"live": true,
"backup": "..."
```
You get steps 2 and 3, which are live. Write the JSON that does these steps:

1. Give step 2 a `"backup"` that is not empty, like `"screenshot of a good answer"`.
2. Give step 3 a `"backup"` too, like `"cached reply saved from the dry run"`.
3. Leave `"backup": ""` on the safe steps, and keep step 1 not live, so the demo starts safe.

**Check:** the check prints `Risk count: 2 live steps, each with a backup`.

### Step 4: run it and read the rehearsal report
Code shape:
```text
Run sheet:
1. Welcome | 20 s | safe
...
Rehearsal, planned vs actual:
...
```
You get the check cell, which runs by itself after your cell and compares your planned seconds with `ACTUAL_SECONDS`. Write nothing new. Do these steps:

1. Run your cell. Fix any problem the check names, like a missing comma or a missing backup.
2. Read the rehearsal lines: they show which steps ran over in the dry run, so you know what to trim.

The output is exactly:

```
Run sheet:
1. Welcome | 20 s | safe
2. Ask about work | 35 s | LIVE
3. Ask a tricky question | 40 s | LIVE
4. Show how it works | 45 s | safe
5. Questions | 30 s | safe
Total: 170 s of 180 s
Risk count: 2 live steps, each with a backup
Pre-flight: 6 of 6 done
Rehearsal, planned vs actual:
1. Welcome | 20 s -> 22 s | over by 2 s
2. Ask about work | 35 s -> 41 s | over by 6 s
3. Ask a tricky question | 40 s -> 36 s | ok
4. Show how it works | 45 s -> 49 s | over by 4 s
5. Questions | 30 s -> 30 s | ok
Rehearsal total: 178 s, 3 steps ran over
All checks passed.
```

**Check:** the last line is `All checks passed.`.
