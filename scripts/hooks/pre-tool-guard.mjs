import path from "node:path";
import { fileURLToPath } from "node:url";

const SAFE_ENV_TEMPLATES = new Set([
  ".env.example",
  ".env.sample",
  ".env.template",
]);

const SENSITIVE_FILE_PATTERNS = [
  /^\.env(\..+)?$/i,
  /\.(pem|key|p12|pfx)$/i,
  /^id_(rsa|ed25519|ecdsa)(\..+)?$/i,
];

const DESTRUCTIVE_COMMAND_PATTERNS = [
  {
    pattern:
      /(?:^|[;&|]\s*)\s*(?:sudo\s+)?rm\s+-[a-zA-Z]*[rR][a-zA-Z]*\s+(?:\/|\*|\.|~)(?:\s|$)/,
    reason:
      "Recursive destructive rm commands are blocked by repository policy.",
  },
  {
    pattern:
      /(?:^|[;&|]\s*)\s*Remove-Item\b[^\r\n]*-Recurse[^\r\n]*(?:\s\/|\s\\|\s\*|\s\.(?:\s|$))/i,
    reason:
      "Recursive root Remove-Item commands are blocked by repository policy.",
  },
  {
    pattern: /(?:^|[;&|]\s*)\s*git\s+push\b[^\r\n]*(?:--force\b|-f\b)/,
    reason: "Force-pushing git history requires explicit owner execution.",
  },
  {
    pattern: /(?:^|[;&|]\s*)\s*git\s+reset\s+--hard\b/,
    reason:
      "Hard git resets are blocked to protect uncommitted workspace state.",
  },
  {
    pattern: /(?:^|[;&|]\s*)\s*npm\s+publish\b/,
    reason: "Package publishing requires explicit owner direction (AGENTS.md).",
  },
  {
    pattern:
      /(?:^|[;&|]\s*)\s*(?:cat|type|more|less|head|tail|Get-Content)\s+["']?(?:\.\/|\.\\)?\.env(?:\.(?!example\b|sample\b|template\b)[a-zA-Z0-9_-]+)?["']?(?:\s|$|[;&|])/i,
    reason:
      "Reading secret .env files via shell commands is blocked (use .env.example).",
  },
  {
    pattern: /\b0\.0\.0\.0\b/,
    reason:
      "Local servers must bind strictly to 127.0.0.1 (loopback), never 0.0.0.0.",
  },
];

export function isSensitivePath(candidatePath) {
  if (typeof candidatePath !== "string" || !candidatePath.trim()) {
    return null;
  }

  const normalized = candidatePath.trim().replace(/\\/g, "/");
  const base = path.posix.basename(normalized);

  if (SAFE_ENV_TEMPLATES.has(base.toLowerCase())) {
    return null;
  }

  for (const regex of SENSITIVE_FILE_PATTERNS) {
    if (regex.test(base)) {
      return `Access to sensitive credential/key file "${base}" is blocked by PreToolUse policy.`;
    }
  }

  return null;
}

export function evaluateCommand(command) {
  if (typeof command !== "string" || !command.trim()) {
    return null;
  }

  for (const rule of DESTRUCTIVE_COMMAND_PATTERNS) {
    if (rule.pattern.test(command)) {
      return rule.reason;
    }
  }

  return null;
}

export function extractTargets(payload) {
  const filePaths = [];
  const commands = [];

  if (!payload || typeof payload !== "object") {
    return { filePaths, commands };
  }

  // Google Antigravity PreToolUse schema
  if (payload.toolCall && typeof payload.toolCall === "object") {
    const toolName = String(payload.toolCall.name || "");
    const args =
      payload.toolCall.args && typeof payload.toolCall.args === "object"
        ? payload.toolCall.args
        : {};

    if (
      ["read_file", "view_file", "edit_file", "write_file"].includes(toolName)
    ) {
      if (typeof args.Path === "string") filePaths.push(args.Path);
      if (typeof args.TargetFile === "string") filePaths.push(args.TargetFile);
    }

    if (toolName === "run_command" && typeof args.CommandLine === "string") {
      commands.push(args.CommandLine);
    }
  }

  // Claude Code & OpenAI Codex PreToolUse schema
  if (typeof payload.tool_name === "string") {
    const toolName = payload.tool_name;
    const input =
      payload.tool_input && typeof payload.tool_input === "object"
        ? payload.tool_input
        : {};

    if (["Read", "Edit", "MultiEdit", "Write"].includes(toolName)) {
      if (typeof input.file_path === "string") filePaths.push(input.file_path);
      if (typeof input.path === "string") filePaths.push(input.path);
    }

    if (["Bash", "exec_command", "shell"].includes(toolName)) {
      if (typeof input.command === "string") commands.push(input.command);
      if (typeof input.cmd === "string") commands.push(input.cmd);
    }
  }

  // Cursor hooks.json schema (beforeReadFile / beforeShellExecution / preToolUse)
  if (typeof payload.file_path === "string") {
    filePaths.push(payload.file_path);
  }
  if (typeof payload.command === "string") {
    commands.push(payload.command);
  }

  return { filePaths, commands };
}

export function evaluatePayload(payload) {
  const { filePaths, commands } = extractTargets(payload);

  for (const filePath of filePaths) {
    const violation = isSensitivePath(filePath);
    if (violation) {
      return { allowed: false, reason: violation };
    }
  }

  for (const command of commands) {
    const violation = evaluateCommand(command);
    if (violation) {
      return { allowed: false, reason: violation };
    }
  }

  return { allowed: true, reason: "" };
}

function detectAgent(argv, payload) {
  const flag = argv.find((arg) => arg.startsWith("--agent="));
  if (flag) {
    return flag.slice("--agent=".length).toLowerCase();
  }
  if (payload && typeof payload === "object") {
    if ("toolCall" in payload) return "antigravity";
    if ("hook_event_name" in payload) return "cursor";
  }
  return "claude";
}

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString("utf8").trim();
}

async function main() {
  let payload = {};
  try {
    const raw = await readStdin();
    if (raw) {
      payload = JSON.parse(raw);
    }
  } catch {
    payload = {};
  }

  const agent = detectAgent(process.argv.slice(2), payload);
  const verdict = evaluatePayload(payload);

  if (agent === "antigravity") {
    process.stdout.write(
      JSON.stringify(
        verdict.allowed
          ? { decision: "allow" }
          : { decision: "deny", reason: verdict.reason },
      ) + "\n",
    );
    process.exit(0);
  }

  if (agent === "cursor") {
    process.stdout.write(
      JSON.stringify(
        verdict.allowed
          ? { permission: "allow" }
          : {
              permission: "deny",
              userMessage: verdict.reason,
              agentMessage: verdict.reason,
            },
      ) + "\n",
    );
    process.exit(0);
  }

  // Claude Code & OpenAI Codex convention: exit 2 + stderr blocks PreToolUse
  if (!verdict.allowed) {
    process.stderr.write(`Blocked by pre-tool-guard: ${verdict.reason}\n`);
    process.exit(2);
  }

  process.exit(0);
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  main();
}
