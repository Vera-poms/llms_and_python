import type { CodeHint } from "../codeHints";

export const project26Hints: { match: string; hints: CodeHint[] }[] = [
  {
    match: "    healthCheckPath: ...",
    hints: [
      {
        code: "  - type: ...",
        text:
          "**Step 1: describe the service**\n" +
          "You get the `services:` line and the shape. Write the code that does these steps:\n\n" +
          "**1)** Set `type` to `web`, so the service gets a public web address.\n" +
          "**2)** Set `name` to `ada-twin`.\n" +
          "**3)** Set `runtime` to `docker`, so Render builds your Dockerfile. Leave `plan: free` as it is.\n\n" +
          "**Check:** the four lines under `services:` are `- type: web`, `name: ada-twin`, `runtime: docker` and `plan: free`. The `-` is 2 spaces in, the other lines 4 spaces in.",
      },
      {
        code: "    healthCheckPath: ...",
        text:
          "**Step 2: add the health check**\n" +
          "You get a Dockerfile that starts Streamlit. Streamlit answers `ok` at its own health page. Write the code that does these steps:\n\n" +
          "**1)** Set `healthCheckPath` to `/_stcore/health`. It must start with `/`.\n\n" +
          "**Check:** the line reads `healthCheckPath: /_stcore/health`, 4 spaces in.",
      },
      {
        code: "    envVars:",
        text:
          "**Step 3: settings and the secret**\n" +
          "You get the two `- key:` lines. Write the code that does these steps:\n\n" +
          "**1)** Set the `value` of `MODEL` to `llama-3.1-8b-instant`.\n" +
          "**2)** Replace the `...` under `GROQ_API_KEY` with `sync: false`. Do **not** write a `value:` for it, and never paste a real key (`gsk_...`) into this file.\n\n" +
          "**Check:** each `- key:` line is 6 spaces in, and the line under it is 8 spaces in.",
      },
      {
        code: "%%writefile render.yaml",
        text:
          "**Step 4: run it and read the check**\n" +
          "This line saves the rest of the cell as `render.yaml`. Run the cell. The check runs by itself. The output is exactly:\n" +
          "`Service: web ada-twin (runtime docker, plan free)`\n" +
          "`Start: streamlit run app.py on $PORT at 0.0.0.0`\n" +
          "`Health check: /_stcore/health (Streamlit's own health page)`\n" +
          "`Setting in the file: MODEL=llama-3.1-8b-instant`\n" +
          "`Secret typed into the dashboard: GROQ_API_KEY`\n" +
          "`app.py reads GROQ_API_KEY from os.environ: True`\n" +
          "`Groq keys written in app.py: 0`\n" +
          "`Files Render will use: Dockerfile, requirements.txt, app.py`\n" +
          "`All checks passed.`\n\n" +
          "**Check:** the last line is `All checks passed.`. If the check stops early, its message names the line that is missing or wrong. If it says `Dockerfile is missing`, run the setup cell first.",
      },
    ],
  },
];
