/**
 * Generate the frontend AST skeleton (React / TypeScript).
 *
 * Walks `frontend/src/**` and extracts public signatures (functions, arrow
 * components, hooks, classes, interfaces, type aliases, enums) with a `Lx-Ly`
 * source line anchor per symbol, using the TypeScript compiler API for an
 * accurate AST. Writes a grep-first index to
 * `.atl/vault/skeletons/frontend_skeleton.md`.
 *
 * Run from the repo root:  node scripts/gen_skeleton_frontend.mjs
 *
 * Adaptado del sistema de StyleHub (bylauta/stylehub).
 *
 * Tanto la raíz de fuentes como la resolución de `typescript` se autodetectan,
 * así el mismo script sirve para un monorepo (`frontend/src`) o para un proyecto
 * en la raíz (`src`, `app`). Si no encuentra fuentes o no encuentra typescript,
 * sale con código 0 sin generar nada: no es un error.
 */

import { createRequire } from 'node:module';
import { existsSync, readdirSync, readFileSync, statSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';

const OUTPUT_FILE = '.atl/vault/skeletons/frontend_skeleton.md';
const EXCLUDE_DIRS = new Set([
  'node_modules',
  'dist',
  'build',
  '.git',
  '.next',
  '.output',
  '.astro',
]);
const EXTS = ['.ts', '.tsx'];

const SRC_ROOT_CANDIDATES = ['frontend/src', 'frontend/app', 'src', 'app', 'client/src', 'web/src'];
const PKG_CANDIDATES = [
  'frontend/package.json',
  'package.json',
  'client/package.json',
  'web/package.json',
];

/** Resuelve `typescript` desde el package.json más cercano que lo tenga instalado. */
function resolveTypeScript() {
  for (const pkg of PKG_CANDIDATES) {
    if (!existsSync(pkg)) continue;
    try {
      return createRequire(join(process.cwd(), pkg))('typescript');
    } catch {
      /* probamos el siguiente */
    }
  }
  return null;
}

/** Primera raíz candidata que exista y tenga al menos un .ts/.tsx. */
function detectSrcRoot() {
  for (const candidate of SRC_ROOT_CANDIDATES) {
    if (!existsSync(candidate)) continue;
    try {
      if (walk(candidate).length > 0) return candidate;
    } catch {
      /* probamos el siguiente */
    }
  }
  return null;
}

const ts = resolveTypeScript();
if (!ts) {
  console.error('typescript not found (run `npm install`) - skipping frontend skeleton.');
  process.exit(0);
}
function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) {
      if (!EXCLUDE_DIRS.has(name)) walk(full, acc);
    } else if (EXTS.some((e) => name.endsWith(e)) && !name.endsWith('.d.ts')) {
      acc.push(full);
    }
  }
  return acc;
}

function truncate(text, n = 120) {
  const flat = text.replace(/\s+/g, ' ').trim();
  return flat.length <= n ? flat : flat.slice(0, n - 3) + '...';
}

function processFile(file) {
  const text = readFileSync(file, 'utf8');
  const kind = file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, kind);

  const lineOf = (pos) => sf.getLineAndCharacterOfPosition(pos).line + 1;
  const anchor = (node) => ` L${lineOf(node.getStart(sf))}-${lineOf(node.getEnd())}`;

  const modsOf = (node) => (ts.canHaveModifiers(node) ? (ts.getModifiers(node) ?? []) : []);
  const prefix = (node) => {
    const mods = modsOf(node);
    const exported = mods.some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
    const isDefault = mods.some((m) => m.kind === ts.SyntaxKind.DefaultKeyword);
    if (exported && isDefault) return 'export default ';
    if (exported) return 'export ';
    return '';
  };

  const typeParams = (node) =>
    node.typeParameters?.length
      ? `<${node.typeParameters.map((t) => t.getText(sf)).join(', ')}>`
      : '';
  const params = (node) =>
    (node.parameters ?? []).map((p) => truncate(p.getText(sf), 60)).join(', ');
  const ret = (node) => (node.type ? `: ${truncate(node.type.getText(sf), 60)}` : '');

  const lines = [];

  for (const stmt of sf.statements) {
    if (ts.isFunctionDeclaration(stmt) && stmt.name) {
      lines.push(
        `${prefix(stmt)}function ${stmt.name.text}${typeParams(stmt)}(${params(stmt)})${ret(stmt)}${anchor(stmt)}`,
      );
    } else if (ts.isVariableStatement(stmt)) {
      const exp = prefix(stmt);
      for (const decl of stmt.declarationList.declarations) {
        const name = decl.name.getText(sf);
        const init = decl.initializer;
        if (init && (ts.isArrowFunction(init) || ts.isFunctionExpression(init))) {
          lines.push(
            `${exp}const ${name}${typeParams(init)}(${params(init)})${ret(init)} =>${anchor(decl)}`,
          );
        } else if (exp) {
          const t = decl.type ? `: ${truncate(decl.type.getText(sf), 50)}` : '';
          lines.push(`${exp}const ${name}${t}${anchor(decl)}`);
        }
      }
    } else if (ts.isInterfaceDeclaration(stmt)) {
      lines.push(`${prefix(stmt)}interface ${stmt.name.text}${typeParams(stmt)} {${anchor(stmt)}`);
      for (const member of stmt.members) lines.push(`  ${truncate(member.getText(sf), 100)}`);
      lines.push('}');
    } else if (ts.isTypeAliasDeclaration(stmt)) {
      lines.push(
        `${prefix(stmt)}type ${stmt.name.text}${typeParams(stmt)} = ${truncate(stmt.type.getText(sf), 100)}${anchor(stmt)}`,
      );
    } else if (ts.isEnumDeclaration(stmt)) {
      lines.push(`${prefix(stmt)}enum ${stmt.name.text} {${anchor(stmt)}`);
      for (const member of stmt.members) lines.push(`  ${member.name.getText(sf)},`);
      lines.push('}');
    } else if (ts.isClassDeclaration(stmt) && stmt.name) {
      const heritage = stmt.heritageClauses
        ? ' ' + stmt.heritageClauses.map((h) => h.getText(sf)).join(' ')
        : '';
      lines.push(`${prefix(stmt)}class ${stmt.name.text}${heritage} {${anchor(stmt)}`);
      for (const member of stmt.members) {
        if ((ts.isMethodDeclaration(member) || ts.isMethodSignature(member)) && member.name) {
          lines.push(
            `  ${member.name.getText(sf)}(${params(member)})${ret(member)}${anchor(member)}`,
          );
        } else if (ts.isPropertyDeclaration(member) && member.name) {
          const t = member.type ? `: ${truncate(member.type.getText(sf), 50)}` : '';
          lines.push(`  ${member.name.getText(sf)}${t};`);
        } else if (ts.isConstructorDeclaration(member)) {
          lines.push(`  constructor(${params(member)})${anchor(member)}`);
        }
      }
      lines.push('}');
    }
  }

  if (lines.length === 0) return null;

  const total = sf.getLineAndCharacterOfPosition(sf.getEnd()).line + 1;
  const rel = file.replace(/\\/g, '/');
  return [`## ${rel} (${total} líneas)`, '```typescript', ...lines, '```\n'];
}

function main() {
  const srcRoot = detectSrcRoot();
  if (!srcRoot) {
    console.error(
      `No frontend source root found (looked in: ${SRC_ROOT_CANDIDATES.join(', ')}) - skipping frontend skeleton.`,
    );
    return;
  }

  mkdirSync(dirname(OUTPUT_FILE), { recursive: true });

  const header = [
    `# Frontend Skeleton (TypeScript — root: \`${srcRoot}\`)`,
    '> Auto-generated by `scripts/gen_skeleton_frontend.mjs` — DO NOT EDIT MANUALLY',
    `> Last generated: ${new Date().toISOString().replace(/\.\d+Z$/, 'Z')}`,
    '> ⚠️ AGENTS — GREP-FIRST: never read this file in full (read tools truncate at ' +
      '~2.000 lines and a full read injects 40-75k tokens that stick to the history). ' +
      "Query it with bounded grep: a symbol with -C 10, or a '## path' header with -A 40. " +
      'Every symbol carries its SOURCE line range (Lx-Ly, e.g. L72-98): use it to Read ' +
      'with offset/limit instead of reading the whole file.',
    '',
  ];

  const body = [];
  let processed = 0;
  for (const file of walk(srcRoot)) {
    const out = processFile(file);
    if (out) {
      body.push(...out);
      processed += 1;
    }
  }

  writeFileSync(OUTPUT_FILE, header.concat(body).join('\n'));
  console.log(`Generated ${OUTPUT_FILE} (${processed} files processed)`);
}

main();
