import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import process from 'node:process';
import meta from '../../app/data/akar-meta.json';

interface AkarMetaEntry {
  source: string;
  description: string;
  props: Array<{ name: string; type: string; required: boolean; default: string | null; description: string }>;
  emits: Array<{ name: string; type: string; description: string }>;
  slots: Array<{ name: string; type: string; description: string }>;
  methods: Array<{ name: string; type: string; description: string }>;
}

const components = (meta as { components: Record<string, AkarMetaEntry> }).components;

const DEMO_DIR = join(process.cwd(), 'app/components/content/akar/demo');

/**
 * Reads a demo's source from the files `:akar-preview` renders, so the raw
 * Markdown always matches the page. Runs at prerender, from the project root.
 */
async function loadDemoSource(name: string) {
  const dir = join(DEMO_DIR, name);
  const files = await readdir(dir).catch(() => [] as Array<string>);
  const vueFile = files.find((file) => /^AkarDemo.*\.vue$/.test(file));
  if (!vueFile) {
    return undefined;
  }
  const css = files.includes('styles.css')
    ? await readFile(join(dir, 'styles.css'), 'utf8')
    : undefined;
  return { vueFile, vue: await readFile(join(dir, vueFile), 'utf8'), css };
}

function attr<T = any>(node: Array<any>, key: string): T | undefined {
  const attrs = node[1] || {};
  if (attrs[key] !== undefined) {
    return attrs[key] as T;
  }
  if (attrs[`:${key}`] !== undefined) {
    try {
      return JSON.parse(attrs[`:${key}`]) as T;
    } catch {
      return attrs[`:${key}`] as T;
    }
  }
  return undefined;
}

function escapeCell(value: string) {
  return String(value ?? '').replace(/\|/g, '\\|').replace(/\n/g, '<br>');
}

function mdTable(headers: Array<string>, rows: Array<Array<string>>) {
  const line = (cells: Array<string>) => `| ${cells.map(escapeCell).join(' | ')} |`;
  return [
    line(headers),
    line(headers.map(() => '---')),
    ...rows.map(line),
  ].join('\n');
}

function payload(type: string) {
  return type.replace(/^\[(.*)\]$/s, '$1');
}

function apiMarkdown(name: string) {
  const entry = components[name];
  if (!entry) {
    return `_No API metadata for \`${name}\`._`;
  }

  const blocks: Array<string> = [];

  if (entry.props.length) {
    blocks.push(`**Props**\n\n${mdTable(
      [
        'Prop',
        'Default',
        'Type',
        'Description',
      ],
      entry.props.map((prop) => [
        `\`${prop.name}${prop.required ? '*' : ''}\``,
        prop.default
          ? `\`${prop.default}\``
          : '',
        prop.type
          ? `\`${prop.type}\``
          : '',
        prop.description || '',
      ]),
    )}`);
  }

  if (entry.emits.length) {
    blocks.push(`**Events**\n\n${mdTable(
      ['Event', 'Payload', 'Description'],
      entry.emits.map((emit) => [
        `\`${emit.name}\``,
        payload(emit.type)
          ? `\`${payload(emit.type)}\``
          : '',
        emit.description || '',
      ]),
    )}`);
  }

  if (entry.slots.length) {
    blocks.push(`**Slots**\n\n${mdTable(
      ['Slot', 'Payload', 'Description'],
      entry.slots.map((slot) => [
        `\`${slot.name}\``,
        slot.type
          ? `\`${slot.type}\``
          : '',
        slot.description || '',
      ]),
    )}`);
  }

  if (entry.methods.length) {
    blocks.push(`**Methods**\n\n${mdTable(
      ['Method', 'Type', 'Description'],
      entry.methods.map((method) => [
        `\`${method.name}\``,
        method.type
          ? `\`${method.type}\``
          : '',
        method.description || '',
      ]),
    )}`);
  }

  if (entry.source) {
    blocks.push(`[${name}.vue source](${entry.source})`);
  }

  return blocks.join('\n\n') || `_No API fields for \`${name}\`._`;
}

function highlightsMarkdown(features: Array<string> = []) {
  return features.map((feature) => `- ${feature}`).join('\n');
}

function dataAttributesMarkdown(data: Array<{ attribute: string; values: string | Array<string> }> = []) {
  return mdTable(
    ['Data attribute', 'Value'],
    data.map((item) => [
      `\`${item.attribute}\``,
      Array.isArray(item.values)
        ? item.values.map((value) => `"${value}"`).join(' \\| ')
        : item.values,
    ]),
  );
}

function keyboardMarkdown(data: Array<{ keys: Array<string>; description: string }> = []) {
  return mdTable(
    ['Key', 'Description'],
    data.map((item) => [
      item.keys.map((key) => `<kbd>${key}</kbd>`).join(' / '),
      item.description,
    ]),
  );
}

function cssVariablesMarkdown(data: Array<{ cssVariable: string; description: string }> = []) {
  return mdTable(
    ['CSS variable', 'Description'],
    data.map((item) => [`\`${item.cssVariable}\``, item.description]),
  );
}

export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook('agent-discovery:document', async (_event, page) => {
    const path = String((page as any).path || (page as any).stem || '');
    if (!path.includes('akar')) {
      return;
    }

    const doc = page as { body: any; title?: string };

    visitAndReplace(doc, 'akar-api', (node) => {
      const name = attr<string>(node, 'name');
      replaceNodeWithMarkdown(node, name
        ? apiMarkdown(name)
        : '_Missing `name` on akar-api._');
    });

    visitAndReplace(doc, 'akar-highlights', (node) => {
      replaceNodeWithMarkdown(node, highlightsMarkdown(attr<Array<string>>(node, 'features') || []));
    });

    visitAndReplace(doc, 'akar-data-attributes', (node) => {
      replaceNodeWithMarkdown(node, dataAttributesMarkdown(attr(node, 'data') || []));
    });

    visitAndReplace(doc, 'akar-keyboard', (node) => {
      replaceNodeWithMarkdown(node, keyboardMarkdown(attr(node, 'data') || []));
    });

    visitAndReplace(doc, 'akar-css-variables', (node) => {
      replaceNodeWithMarkdown(node, cssVariablesMarkdown(attr(node, 'data') || []));
    });

    const previews: Array<Array<any>> = [];
    visitAndReplace(doc, 'akar-preview', (node) => {
      previews.push(node);
    });
    await Promise.all(previews.map(async (node) => {
      const name = attr<string>(node, 'name');
      if (!name) {
        replaceNodeWithMarkdown(node, '_Missing `name` on akar-preview._');
        return;
      }
      const demo = await loadDemoSource(name);
      if (!demo) {
        replaceNodeWithMarkdown(node, `_No demo source for \`${name}\`._`);
        return;
      }
      const blocks = [
        fencedBlock(demo.vue, 'vue', demo.vueFile),
      ];
      if (demo.css) {
        blocks.push(fencedBlock(demo.css, 'css', 'styles.css'));
      }
      replaceNodeWithMarkdown(node, blocks.join('\n\n'));
    }));
  });
});
