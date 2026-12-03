import type { CodeHint } from "../codeHints";

// Hover hints for the Lab 26 exercise cell (a Dockerfile written with %%writefile). `match` picks the cell (a piece of its starter code).
export const lab26Hints: { match: string; hints: CodeHint[] }[] = [
  {
    match: "FROM ...\nWORKDIR /app\nCOPY ... .\nRUN ...",
    hints: [
      {
        code: "%%writefile Dockerfile",
        text:
          "Saves the rest of the cell as a file named `Dockerfile`. A check then reads it back line by line.\n" +
          "**Your turn:** replace each `...` so the file reads like this (keep the other lines):\n" +
          "`FROM python:3.12-slim`\n`WORKDIR /app`\n`COPY requirements.txt .`\n`RUN pip install --no-cache-dir -r requirements.txt`\n`COPY . .`\n`EXPOSE 8501`\n" +
          "`CMD streamlit run app.py --server.port=${PORT:-8501} --server.address=0.0.0.0`\n" +
          "**1)** `FROM`: a Python image, like `python:3.12-slim`.\n" +
          "**2)** First `COPY`: only `requirements.txt`, into `.` (the folder `/app`).\n" +
          "**3)** `RUN`: `pip install --no-cache-dir -r requirements.txt`.\n" +
          "**4)** `CMD`: `streamlit run app.py` with `--server.port=${PORT:-8501}` and `--server.address=0.0.0.0`. Write it plainly after `CMD`, so a shell fills in `$PORT`.\n" +
          "**Check:** the check prints six lines and ends with `All checks passed.`. Never put `GROQ_API_KEY` or a `gsk_` key in this file.",
      },
      {
        code: "FROM ...",
        text: "The image to start from. You give a Python image with its version, like `python:3.12-slim` (`slim` is a small version).",
      },
      {
        code: "WORKDIR /app",
        text: "Already written for you. Makes the folder `/app` inside the box and works there from now on.",
      },
      {
        code: "COPY ... .",
        text: "Copies **only** `requirements.txt` in first, like `COPY requirements.txt .`. The code comes later, so a code change does not redo the install.",
      },
      {
        code: "RUN ...",
        text: "Runs a command while the image is built. Install the packages (`streamlit` and `requests`): `RUN pip install --no-cache-dir -r requirements.txt`.",
      },
      {
        code: "COPY . .",
        text: "Already written for you. Copies the rest of the project, `app.py` too, into `/app`. It must come after the install.",
      },
      {
        code: "EXPOSE 8501",
        text: "Already written for you. A note that the app listens on 8501, Streamlit's usual port, when `PORT` is not set.",
      },
      {
        code: "CMD ...",
        text:
          "The command that runs when the box starts: `streamlit run app.py`. Two settings make it reachable on a host. `--server.port=${PORT:-8501}` uses the port the host gives in `PORT`, or 8501 if it is not set. `--server.address=0.0.0.0` lets visitors from outside the box in. Written plainly after `CMD`, a shell runs it and fills in `$PORT`. In the `[\"...\", \"...\"]` form it would not, unless you start with `\"sh\", \"-c\"`.",
      },
    ],
  },
];
