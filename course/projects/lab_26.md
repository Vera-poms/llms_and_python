# Project: Your Twin's Blueprint for Render (Offline)

## Goal
The question: **how does a host know how to run your twin, and which secret it needs?** The answer: you write it down in one small file, `render.yaml`. Render calls this file a *Blueprint*. It reads it from your GitHub project and sets everything up for you.

You will write `render.yaml` so that it:

1. Describes one web service named `ada-twin`, built from your Dockerfile, on the free plan.
2. Points Render at Streamlit's own health page, `/_stcore/health`.
3. Sets `MODEL` in the file, and marks `GROQ_API_KEY` as a secret that you type into Render's dashboard.

A check cell then reads your file back, cross-checks it with the Dockerfile, reads `app.py` to make sure the key comes from the environment, and prints a summary. Nothing is deployed and no API is called.

Takeaway: a deploy is a few plain text files. Settings live in environment variables, secrets never live in a file, and a health check tells the host your app is alive.

## What you start with
The setup cell writes three files into the notebook's folder:
- `app.py`: the Streamlit chat page for Ada's twin from lab 25. `ask_twin` calls Groq when `os.environ.get("GROQ_API_KEY")` gives a key, and gives the pretend reply when it does not. It reads `MODEL` with `os.environ.get` and a default.
- `requirements.txt`: the two packages the app needs, `streamlit` and `requests`.
- `Dockerfile`: the same file as the exercise solution. Its `CMD` is `streamlit run app.py --server.port=${PORT:-8501} --server.address=0.0.0.0`.

Your cell starts with `%%writefile render.yaml`, which saves the rest of the cell as that file. Replace every `...`. Use spaces, never tabs: lines pushed in by more spaces belong to the line above.

*Environment variable* means a named setting the computer gives to a program, like `PORT=10000`. A *secret* is a value that gives power, like an API key. `sync: false` means "no value here, ask me in the dashboard". A *health check* is a page the host visits to see the app is alive. Streamlit has one built in at `/_stcore/health`, which answers `ok`.

If the check says `Dockerfile is missing`, run the setup cell first.

## Deploy checklist (read it, do not run it)
When you deploy for real, the steps after this lab are:

1. Push the project, with `render.yaml` at the top, to GitHub. Make sure `.env` is listed in `.gitignore` and is not pushed.
2. In the Render dashboard, create a new **Blueprint** and connect that GitHub project.
3. Render reads `render.yaml` and asks you for every `sync: false` value. Paste your Groq key there, and only there.
4. Watch the logs while Render builds the image and starts Streamlit. Then open your web address: you see the chat page. Your address plus `/_stcore/health` shows `ok`.

The simplest other host is **Streamlit Community Cloud**: connect your GitHub project, pick `app.py`, and paste `GROQ_API_KEY` into the app's secrets settings. It runs Streamlit apps only, so this lab uses Render and Docker, which work for any app.

## Steps

### Step 1: describe the service
Code shape:
```yaml
services:
  - type: ...
    name: ...
    runtime: ...
```
You get the `services:` line and the shape. Write the code that does these steps:

1. Set `type` to `web`, so the service gets a public web address.
2. Set `name` to `ada-twin`.
3. Set `runtime` to `docker`, so Render builds your Dockerfile. Leave `plan: free` as it is.

**Check:** the four lines under `services:` are `- type: web`, `name: ada-twin`, `runtime: docker` and `plan: free`. The `-` is 2 spaces in, the other lines 4 spaces in.

### Step 2: add the health check
Code shape:
```yaml
    healthCheckPath: ...
```
You get a Dockerfile that starts Streamlit. Streamlit answers `ok` at its own health page. Write the code that does these steps:

1. Set `healthCheckPath` to `/_stcore/health`. It must start with `/`.

**Check:** the line reads `healthCheckPath: /_stcore/health`, 4 spaces in.

### Step 3: settings and the secret
Code shape:
```yaml
    envVars:
      - key: MODEL
        value: ...
      - key: GROQ_API_KEY
        ...
```
You get the two `- key:` lines. Write the code that does these steps:

1. Set the `value` of `MODEL` to `llama-3.1-8b-instant`.
2. Replace the `...` under `GROQ_API_KEY` with `sync: false`. Do **not** write a `value:` for it, and never paste a real key (`gsk_...`) into this file.

**Check:** each `- key:` line is 6 spaces in, and the line under it is 8 spaces in.

### Step 4: run it and read the check
Code shape:
```yaml
%%writefile render.yaml
services:
  ...
```
You get the whole file. Run the cell. The check runs by itself. The output is exactly:

```
Service: web ada-twin (runtime docker, plan free)
Start: streamlit run app.py on $PORT at 0.0.0.0
Health check: /_stcore/health (Streamlit's own health page)
Setting in the file: MODEL=llama-3.1-8b-instant
Secret typed into the dashboard: GROQ_API_KEY
app.py reads GROQ_API_KEY from os.environ: True
Groq keys written in app.py: 0
Files Render will use: Dockerfile, requirements.txt, app.py
All checks passed.
```

**Check:** the last line is `All checks passed.`. If the check stops early, its message names the line that is missing or wrong.
