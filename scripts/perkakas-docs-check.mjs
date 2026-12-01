#!/usr/bin/env node
/**
 * Prints, as Markdown, which Perkakas functions were added, removed or changed
 * in `app/data/perkakas-functions.json` since a git ref (default `main`).
 * The functions page renders from that file, so this lists what to check on
 * the hand-written pages: getting started, the migration tables and the skill.
 *
 * Usage: pnpm perkakas:check [--base <git-ref>]
 */
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const HUB = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DATA = 'app/data/perkakas-functions.json';

const args = process.argv.slice(2);
const baseFlag = args.indexOf('--base');
const base = baseFlag === -1
  ? 'main'
  : args[baseFlag + 1];

const current = JSON.parse(readFileSync(join(HUB, DATA), 'utf8'));
const previous = readAtRef(base);
const lines = [`### Perkakas function changes (\`${base}\` ${previous?.version ?? '?'} → ${current.version})`, ''];

if (!previous) {
  lines.push(`_No \`${DATA}\` at \`${base}\`._`);
} else {
  const before = new Map(previous.functions.map((fn) => [fn.name, fn]));
  const after = new Map(current.functions.map((fn) => [fn.name, fn]));
  const added = [
    ...after.keys(),
  ].filter((name) => !before.has(name));
  const removed = [
    ...before.keys(),
  ].filter((name) => !after.has(name));
  const changed = [
    ...after.keys(),
  ]
    .filter((name) => before.has(name))
    .map((name) => [
      name,
      changedFields(before.get(name), after.get(name)),
    ])
    .filter(([, fields]) => fields.length);

  if (added.length) {
    lines.push(`**New functions:** ${added.map(code).join(', ')}`, '');
  }
  if (removed.length) {
    lines.push(`**Removed functions:** ${removed.map(code).join(', ')}`, '');
  }
  if (changed.length) {
    lines.push('**Changed functions:**', '');
    for (const [name, fields] of changed) {
      lines.push(`- ${code(name)}: ${fields.join(', ')}`);
    }
  }
  if (!added.length && !removed.length && !changed.length) {
    lines.push('No function changes.');
  }
}

console.log(lines.join('\n'));

function readAtRef(ref) {
  try {
    const text = execFileSync('git', ['-C', HUB, 'show', `${ref}:${DATA}`], {
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/** Fields that changed, ignoring source links (they move with every tag). */
function changedFields(before, after) {
  return [
    'category',
    'summary',
    'tags',
    'signatures',
  ]
    .filter((field) => JSON.stringify(stripLinks(before[field])) !== JSON.stringify(stripLinks(after[field])));
}

function stripLinks(value) {
  return JSON.parse(JSON.stringify(value ?? null).replace(/\/blob\/v[^/]+\//g, '/blob/<tag>/'));
}

function code(value) {
  return `\`${value}\``;
}
