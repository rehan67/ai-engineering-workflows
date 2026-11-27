import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SKILL_NAME_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function parseFrontmatter(markdown, filePath) {
  const normalized = markdown.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---\n")) {
    throw new Error(`Missing YAML frontmatter in ${filePath}`);
  }
  const end = normalized.indexOf("\n---\n", 4);
  if (end === -1) {
    throw new Error(`Unclosed YAML frontmatter in ${filePath}`);
  }
  const rawBlock = normalized.slice(4, end);
  const fields = {};
  let currentKey = null;

  for (const line of rawBlock.split("\n")) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    if (/^\s+-\s+/.test(line) && currentKey) {
      if (!Array.isArray(fields[currentKey])) fields[currentKey] = [];
      fields[currentKey].push(
        line
          .replace(/^\s+-\s+/, "")
          .trim()
          .replace(/^["']|["']$/g, ""),
      );
      continue;
    }
    const colonIndex = line.indexOf(":");
    if (colonIndex === -1) continue;
    const key = line.slice(0, colonIndex).trim();
    const value = line
      .slice(colonIndex + 1)
      .trim()
      .replace(/^["']|["']$/g, "");
    fields[key] = value;
    currentKey = key;
  }

  return {
    fields,
    body: normalized.slice(end + 5).trim(),
  };
}

function listFilesRecursive(dir) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listFilesRecursive(fullPath));
    } else {
      results.push(fullPath);
    }
  }
  return results.sort();
}

export function verifyAiConfig(rootDir = ROOT) {
  const errors = [];
  const rel = (p) => path.relative(rootDir, p).replace(/\\/g, "/");

  // 1. Root AGENTS.md & CLAUDE.md @imports
  const agentsMdPath = path.join(rootDir, "AGENTS.md");
  const claudeMdPath = path.join(rootDir, "CLAUDE.md");
  if (!fs.existsSync(agentsMdPath)) {
    errors.push("Missing root AGENTS.md");
  }
  if (!fs.existsSync(claudeMdPath)) {
    errors.push("Missing root CLAUDE.md");
  } else {
    const claudeContent = fs.readFileSync(claudeMdPath, "utf8");
    const importLines = claudeContent
      .replace(/\r\n/g, "\n")
      .split("\n")
      .filter((line) => /^@[a-zA-Z0-9._/-]+$/.test(line.trim()));

    if (importLines.length === 0) {
      errors.push("CLAUDE.md must import @AGENTS.md using @path syntax");
    }
    for (const line of importLines) {
      const target = path.join(rootDir, line.trim().slice(1));
      if (!fs.existsSync(target)) {
        errors.push(`CLAUDE.md @import target does not exist: ${line.trim()}`);
      }
    }
  }

  // 2. Verify .agents/rules/ has only scoped rules (no duplicate always_on copy of AGENTS.md)
  const agyRulesDir = path.join(rootDir, ".agents", "rules");
  if (!fs.existsSync(agyRulesDir)) {
    errors.push("Missing .agents/rules directory");
  } else {
    const ruleFiles = fs
      .readdirSync(agyRulesDir)
      .filter((f) => f.endsWith(".md"));
    if (ruleFiles.length === 0) {
      errors.push("Expected scoped rule files inside .agents/rules/");
    }
    for (const file of ruleFiles) {
      const full = path.join(agyRulesDir, file);
      const { fields } = parseFrontmatter(
        fs.readFileSync(full, "utf8"),
        rel(full),
      );
      if (fields.trigger === "always_on") {
        errors.push(
          `${rel(full)} uses trigger: always_on; keep global instructions in root AGENTS.md to avoid duplicate injection`,
        );
      }
      if (fields.trigger === "glob" && !fields.globs) {
        errors.push(`${rel(full)} uses trigger: glob without a globs pattern`);
      }
      if (!fields.description) {
        errors.push(`${rel(full)} is missing a description in frontmatter`);
      }
    }
  }

  // 3. Verify AAIF skills in .agents/skills/ and mirror parity in .claude/skills/
  const canonSkillsRoot = path.join(rootDir, ".agents", "skills");
  const claudeSkillsRoot = path.join(rootDir, ".claude", "skills");
  if (!fs.existsSync(canonSkillsRoot)) {
    errors.push("Missing .agents/skills directory");
  } else if (!fs.existsSync(claudeSkillsRoot)) {
    errors.push("Missing .claude/skills directory");
  } else {
    const skillDirs = fs
      .readdirSync(canonSkillsRoot, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();

    const claudeSkillDirs = fs
      .readdirSync(claudeSkillsRoot, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();

    if (JSON.stringify(skillDirs) !== JSON.stringify(claudeSkillDirs)) {
      errors.push(
        `Skill directories mismatch between .agents/skills (${skillDirs.join(", ")}) and .claude/skills (${claudeSkillDirs.join(", ")})`,
      );
    }

    for (const skillName of skillDirs) {
      const skillDir = path.join(canonSkillsRoot, skillName);
      const skillMd = path.join(skillDir, "SKILL.md");
      if (!fs.existsSync(skillMd)) {
        errors.push(`Missing SKILL.md in .agents/skills/${skillName}`);
        continue;
      }

      const { fields, body } = parseFrontmatter(
        fs.readFileSync(skillMd, "utf8"),
        rel(skillMd),
      );
      if (fields.name !== skillName) {
        errors.push(
          `${rel(skillMd)} frontmatter name "${fields.name}" must match directory "${skillName}"`,
        );
      }
      if (!SKILL_NAME_REGEX.test(skillName) || skillName.length > 64) {
        errors.push(
          `${rel(skillMd)} skill name violates agentskills.io format`,
        );
      }
      if (
        typeof fields.description !== "string" ||
        fields.description.length === 0 ||
        fields.description.length > 1024
      ) {
        errors.push(
          `${rel(skillMd)} must have a non-empty description <= 1024 chars`,
        );
      }
      if (!body.includes("# ")) {
        errors.push(`${rel(skillMd)} body should contain structured headings`);
      }

      // Check exact file tree parity with .claude/skills/<skillName>
      const mirrorDir = path.join(claudeSkillsRoot, skillName);
      if (fs.existsSync(mirrorDir)) {
        const canonFiles = listFilesRecursive(skillDir).map((f) =>
          path.relative(skillDir, f).replace(/\\/g, "/"),
        );
        const mirrorFiles = listFilesRecursive(mirrorDir).map((f) =>
          path.relative(mirrorDir, f).replace(/\\/g, "/"),
        );

        if (JSON.stringify(canonFiles) !== JSON.stringify(mirrorFiles)) {
          errors.push(
            `Files inside .agents/skills/${skillName} and .claude/skills/${skillName} differ`,
          );
        } else {
          for (const subRel of canonFiles) {
            const a = fs
              .readFileSync(path.join(skillDir, subRel), "utf8")
              .replace(/\r\n/g, "\n");
            const b = fs
              .readFileSync(path.join(mirrorDir, subRel), "utf8")
              .replace(/\r\n/g, "\n");
            if (a !== b) {
              errors.push(
                `Skill drift detected between .agents/skills/${skillName}/${subRel} and .claude/skills/${skillName}/${subRel}`,
              );
            }
          }
        }
      }
    }
  }

  // 4. Verify scoped rules in .claude/rules/, .cursor/rules/, .github/instructions/
  const scopedRuleChecks = [
    {
      dir: path.join(rootDir, ".claude", "rules"),
      ext: ".md",
      requiredKey: "paths",
    },
    {
      dir: path.join(rootDir, ".cursor", "rules"),
      ext: ".mdc",
      requiredKey: "globs",
    },
    {
      dir: path.join(rootDir, ".github", "instructions"),
      ext: ".instructions.md",
      requiredKey: "applyTo",
    },
  ];

  for (const check of scopedRuleChecks) {
    if (!fs.existsSync(check.dir)) {
      errors.push(`Missing directory ${rel(check.dir)}`);
      continue;
    }
    const files = fs
      .readdirSync(check.dir)
      .filter((f) => f.endsWith(check.ext));
    if (files.length === 0) {
      errors.push(`No ${check.ext} files found in ${rel(check.dir)}`);
    }
    for (const file of files) {
      const full = path.join(check.dir, file);
      const { fields } = parseFrontmatter(
        fs.readFileSync(full, "utf8"),
        rel(full),
      );
      if (!fields[check.requiredKey]) {
        errors.push(
          `${rel(full)} missing required frontmatter key "${check.requiredKey}"`,
        );
      }
    }
  }

  // 5. Verify isolated reviewer subagents exist
  const reviewerAgents = [
    ".claude/agents/code-reviewer.md",
    ".cursor/agents/code-reviewer.md",
    ".github/agents/code-reviewer.agent.md",
  ];
  for (const agentRel of reviewerAgents) {
    const full = path.join(rootDir, agentRel);
    if (!fs.existsSync(full)) {
      errors.push(`Missing reviewer subagent ${agentRel}`);
    } else {
      const { fields } = parseFrontmatter(
        fs.readFileSync(full, "utf8"),
        agentRel,
      );
      if (!fields.description) {
        errors.push(`${agentRel} missing description in frontmatter`);
      }
    }
  }

  // 6. Verify JSON hook/settings manifests parse cleanly & hook scripts exist
  const jsonManifests = [
    ".agents/hooks.json",
    ".claude/settings.json",
    ".codex/hooks.json",
    ".cursor/hooks.json",
  ];
  for (const manifestRel of jsonManifests) {
    const full = path.join(rootDir, manifestRel);
    if (!fs.existsSync(full)) {
      errors.push(`Missing JSON manifest ${manifestRel}`);
      continue;
    }
    try {
      JSON.parse(fs.readFileSync(full, "utf8"));
    } catch (err) {
      errors.push(`Invalid JSON in ${manifestRel}: ${err.message}`);
    }
  }

  for (const hookScript of [
    "scripts/hooks/pre-tool-guard.mjs",
    "scripts/hooks/post-edit-check.mjs",
  ]) {
    if (!fs.existsSync(path.join(rootDir, hookScript))) {
      errors.push(`Missing hook script ${hookScript}`);
    }
  }

  return errors;
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const errors = verifyAiConfig();
  if (errors.length > 0) {
    for (const err of errors) {
      console.error(`✖ ${err}`);
    }
    process.exit(1);
  }
  console.log(
    "✔ AI engineering configuration verified (AGENTS.md, CLAUDE.md, AAIF skills, scoped rules, subagents, and hooks).",
  );
}
