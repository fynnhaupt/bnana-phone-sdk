import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { after, before, beforeEach, describe, it } from 'node:test';

import { findNewPackages, isOnRegistry } from './npm-registry.ts';

const fast = { retries: 2, retryDelay: 1, timeout: 200 };

describe('isOnRegistry', () => {
  /** The answers to come. The last one stays. */
  let statuses: number[] = [];
  let requests: string[] = [];
  let registry: string;

  const server = createServer((request, response) => {
    requests.push(request.url ?? '');
    const status = statuses.length > 1 ? statuses.shift() : statuses[0];
    // 0 stands for a registry that never answers.
    if (status === 0) return;
    response.writeHead(status ?? 500).end('{}');
  });

  before(async () => {
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    registry = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });

  beforeEach(() => {
    requests = [];
  });

  after(() => {
    server.closeAllConnections();
    server.close();
  });

  it('is true for a package that is there, by its scoped name', async () => {
    statuses = [200];
    assert.equal(await isOnRegistry('@bnana-phone/kit', registry, fast), true);
    assert.deepEqual(requests, ['/@bnana-phone%2fkit']);
  });

  it('is false only for a 404, without asking again', async () => {
    statuses = [404];
    assert.equal(await isOnRegistry('@bnana-phone/kit', registry, fast), false);
    assert.equal(requests.length, 1);
  });

  it('asks again after an error of the registry', async () => {
    statuses = [503, 429, 404];
    assert.equal(await isOnRegistry('a', registry, fast), false);
    assert.equal(requests.length, 3);
  });

  for (const status of [401, 403, 429, 500, 503, 0]) {
    it(`throws when the answer stays ${status === 0 ? 'out' : status}`, async () => {
      statuses = [status];
      await assert.rejects(isOnRegistry('a', registry, fast), /Can't tell whether a is on/);
      assert.equal(requests.length, 3);
    });
  }

  it('throws when nobody listens', async () => {
    await assert.rejects(isOnRegistry('a', 'http://127.0.0.1:1', fast), /Can't tell/);
  });

  it('finds the new ones, and throws if it is unclear for one', async () => {
    statuses = [200, 404];
    assert.equal((await findNewPackages(['a', 'b'], registry, fast)).length, 1);
    statuses = [404, 500];
    await assert.rejects(findNewPackages(['a', 'b'], registry, fast));
  });
});
