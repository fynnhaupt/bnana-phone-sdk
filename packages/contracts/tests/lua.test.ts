import assert from 'node:assert/strict';
import path from 'node:path';
import { it } from 'node:test';

import * as tstl from 'typescript-to-lua';

function compile(project: string): string {
  let lua = '';
  const { diagnostics } = tstl.transpileProject(
    path.join(import.meta.dirname, project, 'tsconfig.json'),
    { noEmit: false },
    (_, text) => {
      lua += text;
    }
  );

  assert.deepEqual(
    diagnostics.map(({ messageText }) => messageText),
    []
  );
  return lua;
}

it('leaves nothing of the package in the Lua of an adapter', () => {
  const lua = compile('tstl');
  // With `.`, so without an extra first argument.
  assert.match(lua, /exports\["bnana-data"\]\.provide\("config", config\)/);
  assert.doesNotMatch(lua, /@bnana\/contracts/);
});

it('works for a resource that is not the adapter', () => {
  const lua = compile('tstl-public');

  assert.match(lua, /exports\["bnana-data"\]\.routeCall\(callId, target\)/);
  assert.doesNotMatch(lua, /@bnana\/contracts/);
});

it('works for the client script of a device', () => {
  const lua = compile('tstl-device');

  assert.match(lua, /exports\["bnana-core"\]\.registerDevice\(phone\)/);
  assert.match(lua, /exports\["bnana-core"\]\.toggleDevice\(\)/);
  assert.doesNotMatch(lua, /@bnana\/contracts/);
});

it('works for the client script of a custom app', () => {
  const lua = compile('tstl-client');

  assert.match(lua, /exports\["bnana-core"\]\.sendToApp\("posted", /);
  assert.doesNotMatch(lua, /@bnana\/contracts/);
});
