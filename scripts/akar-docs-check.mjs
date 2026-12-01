#!/usr/bin/env node
/**
 * Prints, as Markdown, what an Akar update means for the docs:
 *
 * - API changes: components and their props, events, slots and methods that
 *   were added, removed or retyped in `app/data/akar-meta.json` since a git
 *   ref (default `main`).
 * - Coverage: components with no `:akar-api` on any page, `:akar-api` names
 *   with no metadata, and `:akar-preview` names with no demo folder.
 *
 * Usage: pnpm akar:check [--base <git-ref>]
 * Exits with 1 when coverage finds a gap, so the release workflow runs it
 * with `|| true` and puts the output in the PR description.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const HUB = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const META = 'app/data/akar-meta.json';
const CONTENT = join(HUB, 'content/akar');
const DEMOS = join(HUB, 'app/components/content/akar/demo');

// Components that are in the metadata but are documented on purpose without
// their own `:akar-api` table. Keep a reason next to each entry.
const IGNORED = new Map([
  ['ScrollAreaScrollbarGlimpse', 'Rendered by ScrollAreaScrollbar when ScrollAreaRoot has type="glimpse"; not used directly'],
  ['Viewport', 'Standalone scroll container that hides scrollbars; no Akar part uses it and Reka UI does not document it'],
]);

const args = process.argv.slice(2);
const baseFlag = args.indexOf('--base');
const base = baseFlag === -1
  ? 'main'
  : args[baseFlag + 1];

const current = JSON.parse(readFileSync(join(HUB, META), 'utf8'));
const previous = readAtRef(base);
const lines = [];

// API changes
lines.push(`### Akar API changes (\`${base}\` ${previous?.version ?? '?'} → ${current.version})`, '');
if (!previous) {
  lines.push(`_No \`${META}\` at \`${base}\`._`);
} else {
  const before = previous.components;
  const after = current.components;
  const added = Object.keys(after).filter((name) => !before[name]);
  const removed = Object.keys(before).filter((name) => !after[name]);
  const described = {
    members: 0,
    components: new Set(),
  };
  const changed = Object.keys(after)
    .filter((name) => before[name])
    .map((name) => [
      name,
      componentChanges(name, before[name], after[name], described),
    ])
    .filter(([, changes]) => changes.length);

  if (added.length) {
    lines.push(`**New components:** ${added.map(code).join(', ')}`, '');
  }
  if (removed.length) {
    lines.push(`**Removed components:** ${removed.map(code).join(', ')}`, '');
  }
  if (changed.length) {
    lines.push('**Changed components:**', '');
    for (const [name, changes] of changed) {
      lines.push(`- ${code(name)}: ${changes.join('; ')}`);
    }
    lines.push('');
  }
  if (described.members) {
    lines.push(`_${described.members} members in ${described.components.size} components changed only their description (not listed)._`, '');
  }
  if (!added.length && !removed.length && !changed.length && !described.members) {
    lines.push('No API changes.', '');
  }
}

// Coverage
const apiNames = new Set();
const previewNames = new Set();
for (const file of markdownFiles(CONTENT)) {
  const text = readFileSync(file, 'utf8');
  for (const match of text.matchAll(/:akar-api\{name="([^"]+)"/g)) {
    apiNames.add(match[1]);
  }
  for (const match of text.matchAll(/akar-preview\{name="([^"]+)"/g)) {
    previewNames.add(match[1]);
  }
}

const gaps = [
  [
    'Components with no `:akar-api` on any page',
    Object.keys(current.components).filter((name) => !apiNames.has(name) && !IGNORED.has(name)),
  ],
  [
    '`:akar-api` names with no metadata',
    [...apiNames].filter((name) => !current.components[name]),
  ],
  [
    '`:akar-preview` names with no demo folder',
    [...previewNames].filter((name) => !existsSync(join(DEMOS, name))),
  ],
].filter(([, names]) => names.length);

lines.push('### Akar docs coverage', '');
if (gaps.length) {
  for (const [label, names] of gaps) {
    lines.push(`- ${label}: ${names.map(code).join(', ')}`);
  }
} else {
  lines.push('Every component has an API table and every preview has a demo.');
}

console.log(lines.join('\n'));
process.exit(gaps.length ? 1 : 0);

function readAtRef(ref) {
  try {
    return JSON.parse(execFileSync('git', ['-C', HUB, 'show', `${ref}:${META}`], {
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      stdio: ['ignore', 'pipe', 'ignore'],
    }));
  } catch {
    return undefined;
  }
}

/** Added (+), removed (−) and retyped (~) members. Description-only changes are only counted. */
function componentChanges(component, before, after, described) {
  const changes = [];
  for (const [kind, fields] of [
    [
      'props',
      ['type', 'default', 'required'],
    ],
    [
      'emits',
      ['type'],
    ],
    [
      'slots',
      ['type'],
    ],
    [
      'methods',
      ['type'],
    ],
  ]) {
    const old = new Map(before[kind].map((member) => [member.name, member]));
    const now = new Map(after[kind].map((member) => [member.name, member]));
    const parts = [];
    for (const [name, member] of now) {
      const prior = old.get(name);
      if (!prior) {
        parts.push(`+${code(name)}`);
        continue;
      }
      const diff = fields.filter((field) => JSON.stringify(prior[field]) !== JSON.stringify(member[field]));
      if (diff.length) {
        parts.push(`~${code(name)} (${diff.join(', ')})`);
      } else if (prior.description !== member.description) {
        described.members++;
        described.components.add(component);
      }
    }
    for (const name of old.keys()) {
      if (!now.has(name)) {
        parts.push(`−${code(name)}`);
      }
    }
    if (parts.length) {
      changes.push(`${kind} ${parts.join(' ')}`);
    }
  }
  return changes;
}

function markdownFiles(dir) {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) {
      return markdownFiles(path);
    }
    return path.endsWith('.md')
      ? [path]
      : [];
  });
}

function code(value) {
  return `\`${value}\``;
}
