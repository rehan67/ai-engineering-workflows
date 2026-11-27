import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../..",
);
const preToolScript = path.join(
  repoRoot,
  "scripts",
  "hooks",
  "pre-tool-guard.mjs",
);
const postEditScript = path.join(
  repoRoot,
  "scripts",
  "hooks",
  "post-edit-check.mjs",
);
const verifyAiScript = path.join(repoRoot, "scripts", "verify-ai-config.mjs");

function runHook(scriptPath: string, args: string[], stdinPayload: unknown) {
  return spawnSync(process.execPath, [scriptPath, ...args], {
    cwd: repoRoot,
    input: JSON.stringify(stdinPayload),
    encoding: "utf8",
  });
}

test("AI folder structure, AAIF skills, @imports, and hook manifests pass validator", () => {
  const result = spawnSync(process.execPath, [verifyAiScript], {
    cwd: repoRoot,
    encoding: "utf8",
  });
  assert.equal(result.status, 0, result.stderr || result.stdout);
});

test("PreToolUse hook blocks .env secrets and destructive commands across Antigravity, Claude, Codex, and Cursor", () => {
  // 1. Antigravity protocol: JSON decision on stdout, exit 0
  const agyDenyEnv = runHook(preToolScript, ["--agent=antigravity"], {
    toolCall: { name: "read_file", args: { Path: ".env.local" } },
  });
  assert.equal(agyDenyEnv.status, 0);
  assert.equal(JSON.parse(agyDenyEnv.stdout).decision, "deny");

  const agyAllowTemplate = runHook(preToolScript, ["--agent=antigravity"], {
    toolCall: { name: "read_file", args: { Path: ".env.example" } },
  });
  assert.equal(agyAllowTemplate.status, 0);
  assert.deepEqual(JSON.parse(agyAllowTemplate.stdout), { decision: "allow" });

  // 2. Claude Code & Codex protocol: exit 2 + stderr on block, exit 0 on allow
  const claudeDenyPublish = runHook(preToolScript, ["--agent=claude"], {
    tool_name: "Bash",
    tool_input: { command: "npm publish --access public" },
  });
  assert.equal(claudeDenyPublish.status, 2);
  assert.match(claudeDenyPublish.stderr, /Blocked by pre-tool-guard/);

  const codexDenyBind = runHook(preToolScript, ["--agent=codex"], {
    tool_name: "exec_command",
    tool_input: { cmd: "node dist/src/server.js --host 0.0.0.0" },
  });
  assert.equal(codexDenyBind.status, 2);

  const claudeAllowTests = runHook(preToolScript, ["--agent=claude"], {
    tool_name: "Bash",
    tool_input: { command: "npm test" },
  });
  assert.equal(claudeAllowTests.status, 0);

  // 3. Cursor protocol: JSON permission on stdout, exit 0
  const cursorDenyKey = runHook(preToolScript, ["--agent=cursor"], {
    hook_event_name: "beforeReadFile",
    file_path: "/workspace/certs/server.key",
  });
  assert.equal(cursorDenyKey.status, 0);
  assert.equal(JSON.parse(cursorDenyKey.stdout).permission, "deny");

  // 4. Antigravity PostToolUse contract: returns {} and exits 0
  const postResult = runHook(postEditScript, ["--agent=antigravity"], {
    toolCall: { name: "edit_file", args: { Path: "src/domain/course.ts" } },
  });
  assert.equal(postResult.status, 0);
  assert.deepEqual(JSON.parse(postResult.stdout), {});
});
