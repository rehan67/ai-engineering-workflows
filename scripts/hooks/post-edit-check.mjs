import path from "node:path";
import { fileURLToPath } from "node:url";

async function readStdin() {
  const chunks = [];
  for await (const chunk of process.stdin) {
    chunks.push(Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString("utf8").trim();
}

async function main() {
  try {
    await readStdin();
  } catch {
    // Ignore malformed stdin in post-tool hook
  }

  const isAntigravity = process.argv.includes("--agent=antigravity");
  if (isAntigravity) {
    // Antigravity PostToolUse contract expects an empty JSON object on stdout
    process.stdout.write("{}\n");
  }

  process.exit(0);
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  main();
}
