import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { it } from 'node:test';

import ts from 'typescript';

const src = path.join(import.meta.dirname, '../src');

it('says what is wrong when something imports the kit without the phone', async () => {
  await assert.rejects(import('@bnana-phone/kit'), /the phone provides the kit itself/);
});

// With a name missing, the browser would complain about that instead of showing our message.
it('has an export in index.js for each value in index.d.ts', async () => {
  const types = path.join(src, 'index.d.ts');
  const program = ts.createProgram([types], { noResolve: true, noLib: true });
  const checker = program.getTypeChecker();
  const module = checker.getSymbolAtLocation(program.getSourceFile(types)!)!;
  const values = checker
    .getExportsOfModule(module)
    .filter((symbol) => (symbol.flags & ts.SymbolFlags.Value) !== 0)
    .map((symbol) => symbol.name);

  const code = await readFile(path.join(src, 'index.js'), 'utf8');
  const exported = [...code.matchAll(/^export const (\w+)/gm)].map((found) => found[1]);
  assert.deepEqual(exported.sort(), values.sort());
});
