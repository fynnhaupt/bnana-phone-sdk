import assert from 'node:assert/strict';
import path from 'node:path';
import { it } from 'node:test';

import * as tstl from 'typescript-to-lua';

const project = path.join(import.meta.dirname, 'tstl');

it('leaves nothing of the package in the Lua of an adapter', () => {
  let lua = '';
  const { diagnostics } = tstl.transpileProject(
    path.join(project, 'tsconfig.json'),
    { noEmit: false },
    (_, text) => {
      lua += text;
    }
  );

  assert.deepEqual(
    diagnostics.map(({ messageText }) => messageText),
    []
  );
  // With `.`, so without an extra first argument.
  assert.match(lua, /exports\["bnana-phone-data"\]\.provide\("config", config\)/);
  assert.doesNotMatch(lua, /@bnana-phone\/contracts/);
});
