import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { findRefusedUrl } from '../src/urls.js';

describe('findRefusedUrl', () => {
  for (const [content, url] of [
    ['throw Error("see https://example.com/docs")', 'https://example.com/docs'],
    ['// HTTP://Example.com', 'HTTP://Example.com'],
    ['new WebSocket(`wss://example.com`)', 'wss://example.com'],
    ['a{b:url(//example.com/a.png)}', '//example.com/a.png'],
    ['<img src = "//example.com/a.png">', '//example.com/a.png'],
    ["fetch('//example.com')", '//example.com'],
    ['"https://americasm-nui.local.example.com/"', 'https://americasm-nui.local.example.com/'],
    ['"http://www.w3.org/2000/svg.example"', 'http://www.w3.org/2000/svg.example'],
    ['"https://react.dev/errors/418"', 'https://react.dev/errors/418']
  ] as const) {
    it(`finds the URL in ${content}`, () => assert.equal(findRefusedUrl(content), url));
  }

  it('finds the first one', () => {
    assert.equal(findRefusedUrl('fetch("//a.com"); "https://b.com"'), '//a.com');
  });

  for (const content of [
    '"https://americasm-nui.local/my-app/dist/ui/app.js"',
    'xmlns="http://www.w3.org/2000/svg"',
    '"https://react.dev/errors/" + code',
    'fetch(`https://${resource}/post`)',
    'const half = 1 // 2, and src is a word',
    'data.src="/a//b"'
  ]) {
    it(`accepts ${content}`, () => assert.equal(findRefusedUrl(content), undefined));
  }
});
