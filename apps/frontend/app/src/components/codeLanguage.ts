import { css } from "@codemirror/lang-css";
import { html } from "@codemirror/lang-html";
import { javascript } from "@codemirror/lang-javascript";
import { json } from "@codemirror/lang-json";
import { markdown } from "@codemirror/lang-markdown";
import { python } from "@codemirror/lang-python";
import { yaml } from "@codemirror/lang-yaml";
import { StreamLanguage, type StreamParser } from "@codemirror/language";
import { dockerFile } from "@codemirror/legacy-modes/mode/dockerfile";
import { properties } from "@codemirror/legacy-modes/mode/properties";
import { shell } from "@codemirror/legacy-modes/mode/shell";
import type { Extension } from "@codemirror/state";

// Cells run on a Python kernel, so a file in another language is written with IPython's cell magic:
//   %%writefile index.html
//   <!DOCTYPE html> ...
// The first line names the file, and its extension says how to highlight the rest.
export type CodeLanguage = "python" | "html" | "css" | "javascript" | "json" | "yaml" | "markdown" | "dockerfile" | "shell" | "env" | "text";

export const WRITEFILE = /^%%writefile(?:\s+-a)?\s+(\S+)/;

// legacy-modes types its parsers with @codemirror/streamparser, a twin of @codemirror/language's
// StreamParser type; the objects are the same shape at runtime, so only the type needs bridging.
function legacy(parser: unknown): Extension {
  return StreamLanguage.define(parser as StreamParser<unknown>);
}

const BY_EXTENSION: Record<string, CodeLanguage> = {
  html: "html",
  htm: "html",
  css: "css",
  js: "javascript",
  mjs: "javascript",
  ts: "javascript",
  json: "json",
  yaml: "yaml",
  yml: "yaml",
  md: "markdown",
  sh: "shell",
  env: "env",
  txt: "text",
  toml: "env",
  py: "python",
};

export function languageOfFile(filename: string): CodeLanguage {
  const base = filename.split("/").pop() ?? filename;
  if (/^Dockerfile/i.test(base)) return "dockerfile";
  if (/^Procfile$/i.test(base) || /^\.env/.test(base)) return "env";
  const ext = base.includes(".") ? base.split(".").pop()!.toLowerCase() : "";
  return BY_EXTENSION[ext] ?? "text";
}

// The language of a cell: from its %%writefile line if it has one, else Python.
export function detectLanguage(code: string): CodeLanguage {
  const firstLine = code.trimStart().split("\n", 1)[0];
  const match = WRITEFILE.exec(firstLine);
  return match ? languageOfFile(match[1]) : "python";
}

// Fenced code in Markdown (```html) names its language directly.
export function languageFromFence(name: string | undefined): CodeLanguage | undefined {
  if (!name) return undefined;
  const key = name.toLowerCase();
  const aliases: Record<string, CodeLanguage> = {
    python: "python",
    py: "python",
    html: "html",
    css: "css",
    js: "javascript",
    javascript: "javascript",
    json: "json",
    yaml: "yaml",
    yml: "yaml",
    md: "markdown",
    markdown: "markdown",
    dockerfile: "dockerfile",
    docker: "dockerfile",
    bash: "shell",
    sh: "shell",
    shell: "shell",
    env: "env",
    text: "text",
  };
  return aliases[key];
}

export function languageExtension(language: CodeLanguage): Extension {
  switch (language) {
    case "python":
      return python();
    case "html":
      return html();
    case "css":
      return css();
    case "javascript":
      return javascript();
    case "json":
      return json();
    case "yaml":
      return yaml();
    case "markdown":
      return markdown();
    case "dockerfile":
      return legacy(dockerFile);
    case "shell":
      return legacy(shell);
    case "env":
      return legacy(properties);
    default:
      return [];
  }
}
