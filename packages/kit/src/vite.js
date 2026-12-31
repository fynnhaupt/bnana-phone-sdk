import { provided } from './provided.js';
import { findRefusedUrl } from './urls.js';

const KIT = '@bnana/kit';

/** Stands for `bnana-core` itself. The `\0` keeps other plugins away. */
const CORE = '\0bnana';
const PREFIX = `${CORE}:`;

/** All that belongs to React or the kit, also what core doesn't provide. */
const OURS = /^(?:react|react-dom)(?:\/|$)|^@bnana\/kit$/;

/** With `&inline` a worker would be text in `app.js`, and only fail in the game. */
const WORKER = /[?&](?:shared)?worker(?:[&=]|$)/;

const STYLES_AS_URL = /\.(?:css|less|sass|scss|styl|stylus|pcss|postcss)\?(?:.*&)?url(?:[&=]|$)/;

const ALLOWED_FILES = /^app\.(?:js|css)(?:\.map)?$|^assets\/(?!.*\.m?js(?:\.map)?$)/;

/** The files AmericasM reads before it serves them. */
const CHECKED_FILES = /\.(?:m?js|css|html|svg)$/;

// A name that is missing in React stays `undefined`: packages in CommonJS take all of them at once.
const CORE_CODE = `
const core = globalThis[Symbol.for('bnana')];
if (core === undefined) throw new Error('This app only runs in bnana-core.');
const modules = core.provide(import.meta.url);
export const all = (from) => modules[from];
export function take(from, name) {
  const value = modules[from]?.[name];
  if (value === undefined && from === '${KIT}') {
    throw new Error('This app needs a newer bnana-core: ' + name + ' is missing.');
  }
  return value;
}`;

/**
 * One export for each name, so that a wrong name fails the build and unused ones go.
 *
 * @param {string} from
 */
function getCode(from) {
  const names = (provided[from] ?? []).map(
    (name) => `export const ${name} = /*#__PURE__*/ take('${from}', '${name}');`
  );
  if (from !== KIT) names.push(`export default /*#__PURE__*/ all('${from}');`);
  return [`import { all, take } from '${CORE}';`, ...names].join('\n');
}

/** @type {typeof import('./vite.js').bnanaApp} */
export function bnanaApp({ entry, textLinks = [] }) {
  return [
    {
      name: 'bnana:provided',
      enforce: 'pre',
      apply: 'build',

      resolveId(id) {
        if (id === CORE) return id;
        if (Object.hasOwn(provided, id)) return PREFIX + id;
        if (WORKER.test(id)) this.error(`AmericasM allows no workers, so an app can't use ${id}.`);
        if (STYLES_AS_URL.test(id)) {
          this.error(
            `bnana-core loads the styles of an app itself, so it can't have the URL of ${id}. ` +
              'Import them without `?url`.'
          );
        }
        if (OURS.test(id)) this.error(`bnana-core does not provide ${id}, so an app can't use it.`);
      },

      load(id) {
        if (id === CORE) return CORE_CODE;
        if (id.startsWith(PREFIX)) return getCode(id.slice(PREFIX.length));
      }
    },
    {
      name: 'bnana:app',
      apply: 'build',

      config: (config) => ({
        // Addresses are looked up from `app.js` and `app.css`, not from the page of core.
        base: './',
        // Its files would be asked for at the page of core, not at the app.
        publicDir: false,
        build: {
          outDir: config.build?.outDir ?? 'dist/ui',
          // The device in the hand of the player shows no fonts from `data:`, and it gets what is on
          // the page as text, with all pictures that are part of it.
          assetsInlineLimit: 0,
          cssCodeSplit: false,
          modulePreload: false,
          rolldownOptions: {
            input: entry,
            preserveEntrySignatures: 'strict',
            output: {
              format: 'es',
              codeSplitting: false,
              entryFileNames: 'app.js',
              assetFileNames: ({ names }) =>
                names.some((name) => name.endsWith('.css'))
                  ? 'app.css'
                  : 'assets/[name]-[hash][extname]'
            }
          }
        }
      }),

      generateBundle: {
        // After Vite has written the styles and the addresses of the files.
        order: 'post',
        handler(_, bundle) {
          const others = Object.keys(bundle).filter((file) => !ALLOWED_FILES.test(file));
          if (others.length > 0) {
            this.error(
              `An app is app.js, app.css and the files they show, but the build also gave ` +
                `${others.join(', ')}. AmericasM allows no workers, for example.`
            );
          }

          for (const [name, file] of Object.entries(bundle)) {
            const imports = file.type === 'chunk' ? [...file.imports, ...file.dynamicImports] : [];
            if (imports.length > 0) {
              this.error(
                `The page of bnana-core can't resolve imports, but ${name} still has some: ` +
                  `${imports.join(', ')}. Is there an \`external\` in the config?`
              );
            }

            if (!CHECKED_FILES.test(name)) continue;
            const code = file.type === 'chunk' ? file.code : getText(file.source);
            const content = withHarmlessLinks(code, textLinks);
            if (content !== code) {
              if (file.type === 'chunk') file.code = content;
              else file.source = content;
            }

            const url = findRefusedUrl(content);
            if (url !== undefined) {
              this.error(
                `AmericasM would refuse ${name}, as it contains the URL ${url}. An app can load ` +
                  'nothing from the internet. If it is only text, such as a link in an error of a ' +
                  'library, add it to `textLinks` of bnanaApp.'
              );
            }
          }
        }
      }
    }
  ];
}

/** @param {string | Uint8Array} source */
function getText(source) {
  return typeof source === 'string' ? source : new TextDecoder().decode(source);
}

/**
 * Makes `link://` of `http://`, and `links://` of `https://`. That is still a URL, for code that does
 * more than show it, and it is as long as before, so the source map stays right.
 *
 * @param {string} content
 * @param {string[]} links
 */
function withHarmlessLinks(content, links) {
  return links.reduce(
    (text, link) => text.replaceAll(link, link.replace(/^http(?=s?:\/\/)/i, 'link')),
    content
  );
}
