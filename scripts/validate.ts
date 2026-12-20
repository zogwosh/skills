import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const SKILLS_DIR = path.join(REPO_ROOT, 'skills');

const KEBAB_CASE_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MARKDOWN_LINK_RE = /\[[^\]]*]\(([^)]+)\)/g;

const SECRET_PATTERNS: ReadonlyArray<{ label: string; regex: RegExp }> = [
  { label: 'GitHub token', regex: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}\b/ },
  { label: 'GitHub fine-grained token', regex: /\bgithub_pat_[A-Za-z0-9_]{30,}\b/ },
  { label: 'OpenAI/Anthropic-style API key', regex: /\bsk-(?:proj-|ant-)?[A-Za-z0-9_-]{24,}\b/ },
  { label: 'AWS access key ID', regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { label: 'Private key block', regex: /-----BEGIN (?:RSA |EC |DSA |OPENSSH )?PRIVATE KEY-----/ },
];

type FrontmatterResult = {
  fields: Record<string, string>;
  body: string;
};

function parseFrontmatter(content: string): FrontmatterResult | null {
  const normalized = content.replace(/\r\n/g, '\n');
  if (!normalized.startsWith('---\n')) {
    return null;
  }

  const endIdx = normalized.indexOf('\n---\n', 4);
  const endEof = endIdx === -1 && normalized.endsWith('\n---') ? normalized.length - 4 : -1;
  const closeIdx = endIdx !== -1 ? endIdx : endEof;
  if (closeIdx === -1) {
    return null;
  }

  const rawHeader = normalized.slice(4, closeIdx);
  const body = endIdx !== -1 ? normalized.slice(endIdx + 5) : '';
  const lines = rawHeader.split('\n');
  const fields: Record<string, string> = {};

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line.trim() || line.trimStart().startsWith('#')) {
      continue;
    }

    const match = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
    if (!match) {
      continue;
    }

    const key = match[1];
    let rawValue = match[2].trim();

    if (/^[>|][-+]?$/.test(rawValue)) {
      const blockLines: string[] = [];
      while (i + 1 < lines.length && (/^\s+/.test(lines[i + 1]) || lines[i + 1].trim() === '')) {
        i += 1;
        blockLines.push(lines[i].trim());
      }
      fields[key] = blockLines.join(' ').trim();
      continue;
    }

    if (
      (rawValue.startsWith('"') && rawValue.endsWith('"')) ||
      (rawValue.startsWith("'") && rawValue.endsWith("'"))
    ) {
      rawValue = rawValue.slice(1, -1);
    }

    fields[key] = rawValue.trim();
  }

  return { fields, body };
}

function stripFencedCodeBlocks(markdown: string): string {
  return markdown.replace(/```[\s\S]*?```/g, '');
}

function collectFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectFiles(fullPath));
    } else if (entry.isFile()) {
      results.push(fullPath);
    }
  }
  return results;
}

function validateSkill(skillDir: string, skillName: string, errors: string[]): void {
  const prefix = `skills/${skillName}`;

  if (skillName.length < 2 || skillName.length > 50 || !KEBAB_CASE_RE.test(skillName)) {
    errors.push(`${prefix}: directory name must be lowercase kebab-case (2-50 chars).`);
  }

  const skillFile = path.join(skillDir, 'SKILL.md');
  if (!existsSync(skillFile) || !statSync(skillFile).isFile()) {
    errors.push(`${prefix}: missing required SKILL.md.`);
    return;
  }

  const content = readFileSync(skillFile, 'utf8');
  const parsed = parseFrontmatter(content);
  if (!parsed) {
    errors.push(`${prefix}/SKILL.md: missing or invalid YAML frontmatter (--- ... ---).`);
    return;
  }

  const name = parsed.fields['name'] ?? '';
  const description = parsed.fields['description'] ?? '';

  if (!name) {
    errors.push(`${prefix}/SKILL.md: frontmatter is missing required "name".`);
  } else if (name !== skillName) {
    errors.push(`${prefix}/SKILL.md: frontmatter "name" (${name}) must match directory name (${skillName}).`);
  }

  if (!description) {
    errors.push(`${prefix}/SKILL.md: frontmatter is missing required "description".`);
  }

  const bodyWithoutCode = stripFencedCodeBlocks(parsed.body);
  for (const match of bodyWithoutCode.matchAll(MARKDOWN_LINK_RE)) {
    const rawTarget = match[1].trim().replace(/^<|>$/g, '');
    if (
      !rawTarget ||
      rawTarget.startsWith('#') ||
      rawTarget.startsWith('http://') ||
      rawTarget.startsWith('https://') ||
      rawTarget.startsWith('mailto:')
    ) {
      continue;
    }

    const targetPath = rawTarget.split('#')[0].split('?')[0];
    if (!targetPath) {
      continue;
    }

    if (path.isAbsolute(targetPath) || targetPath.startsWith('~/')) {
      errors.push(`${prefix}/SKILL.md: link "${rawTarget}" must not use an absolute or home-relative path.`);
      continue;
    }

    const resolved = path.resolve(skillDir, targetPath);
    const relativeToSkill = path.relative(skillDir, resolved);
    if (relativeToSkill.startsWith('..') || path.isAbsolute(relativeToSkill)) {
      errors.push(`${prefix}/SKILL.md: link "${rawTarget}" escapes the skill directory.`);
      continue;
    }

    if (!existsSync(resolved)) {
      errors.push(`${prefix}/SKILL.md: broken relative link "${rawTarget}".`);
    }
  }

  for (const file of collectFiles(skillDir)) {
    let text: string;
    try {
      text = readFileSync(file, 'utf8');
    } catch {
      continue;
    }
    if (text.includes('\u0000')) {
      continue;
    }
    const rel = path.relative(REPO_ROOT, file);
    for (const pattern of SECRET_PATTERNS) {
      if (pattern.regex.test(text)) {
        errors.push(`${rel}: matched potential secret (${pattern.label}).`);
      }
    }
  }
}

function findStraySkillFiles(dir: string, errors: string[]): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') {
      continue;
    }
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (fullPath === SKILLS_DIR) {
        continue;
      }
      findStraySkillFiles(fullPath, errors);
    } else if (entry.isFile() && entry.name === 'SKILL.md') {
      const rel = path.relative(REPO_ROOT, fullPath);
      errors.push(`${rel}: unexpected SKILL.md outside skills/ (importers like magpie scan recursively; rename templates to e.g. SKILL.md.tmpl).`);
    }
  }
}

function main(): void {
  if (!existsSync(SKILLS_DIR) || !statSync(SKILLS_DIR).isDirectory()) {
    console.error('Error: skills/ directory does not exist.');
    process.exit(1);
  }

  const errors: string[] = [];
  findStraySkillFiles(REPO_ROOT, errors);
  const entries = readdirSync(SKILLS_DIR, { withFileTypes: true }).filter(
    (entry) => !entry.name.startsWith('.'),
  );

  const skillDirs: string[] = [];
  for (const entry of entries) {
    if (entry.isDirectory()) {
      skillDirs.push(entry.name);
    } else {
      errors.push(`skills/${entry.name}: unexpected file in skills/ (each skill must be a subdirectory).`);
    }
  }

  for (const skillName of skillDirs.sort()) {
    validateSkill(path.join(SKILLS_DIR, skillName), skillName, errors);
  }

  if (errors.length > 0) {
    console.error(`Validation failed with ${errors.length} error(s):`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  if (skillDirs.length === 0) {
    console.log('OK: no skills in skills/ yet.');
  } else {
    console.log(`OK: validated ${skillDirs.length} skill(s).`);
  }
}

main();
