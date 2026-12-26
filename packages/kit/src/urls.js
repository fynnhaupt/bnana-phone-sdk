// AmericasM refuses a whole file of a page if there is a URL to somewhere else in it, even in a
// comment or an error text. In the game the app would then not load, without a word about why. So
// the build looks first. The rules are those of AmericasM, and stricter where its versions differ.

const HOST = 'https://americasm-nui.local';

/** Names of XML, which nobody fetches. */
const NAMESPACES = [
  'http://www.w3.org/2000/svg',
  'http://www.w3.org/1999/xlink',
  'http://www.w3.org/1999/xhtml',
  'http://www.w3.org/1998/math/mathml',
  'http://www.w3.org/xml/1998/namespace',
  'http://www.w3.org/2000/xmlns/'
];

const REACT_ERRORS = 'https://react.dev/errors/';

/**
 * @param {string} text In lower case, from the start of a URL.
 */
function isAccepted(text) {
  if (text.startsWith(HOST)) return /^(?:$|[/"'`)>;\s])/.test(text.slice(HOST.length));
  if (text.startsWith(REACT_ERRORS)) return /^["'`]/.test(text.slice(REACT_ERRORS.length));
  // The script puts the host together: `https://${host}` or 'https://' + host.
  if (/^https?:\/\/(?:["'`]|\$\{)/.test(text)) return true;
  return NAMESPACES.some(
    (name) => text.startsWith(name) && /^(?:$|["'`\s>]|%22|%27)/.test(text.slice(name.length))
  );
}

const ABSOLUTE = /(?:https?|wss?):\/\//g;

/** Without a scheme: `src="//…"`, `url(//…)`, `fetch('//…')`, `import('//…')`. */
const WITHOUT_SCHEME = [
  /(?:src|href|action)=["']\/\//,
  /(?<![a-z0-9])(?:src|href|action)\s*=\s*["']?\/\//,
  /url\(["']?\/\//,
  /fetch\(["'`]\/\//,
  /import\(["']\/\//
];

/**
 * The first URL in `content` that AmericasM refuses, or `undefined`.
 *
 * @param {string} content
 */
export function findRefusedUrl(content) {
  const lower = content.toLowerCase();
  const starts = [...lower.matchAll(ABSOLUTE)]
    .map(({ index }) => index)
    .filter((index) => !isAccepted(lower.slice(index, index + 100)));
  for (const pattern of WITHOUT_SCHEME) {
    const found = pattern.exec(lower);
    if (found) starts.push(found.index + found[0].length - 2);
  }
  if (starts.length === 0) return undefined;
  return /^[^\s"'`<>)]*/.exec(content.slice(Math.min(...starts)))?.[0];
}
