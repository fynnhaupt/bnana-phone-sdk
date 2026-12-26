import { esmExternalRequirePlugin } from 'vite';

/** What the phone provides. An app with a React of its own would break, as hooks need the same one. */
const provided = [/^react(\/.*)?$/, /^react-dom(\/.*)?$/, /^@bnana-phone\/kit$/];

const allowedFiles = /^app\.(js|css)(\.map)?$/;

/** @type {typeof import('./vite.js').phoneApp} */
export function phoneApp({ entry }) {
  return [
    // Also makes imports of the `require('react')` in CommonJS packages, which has no meaning in
    // the page of the phone.
    Object.assign(esmExternalRequirePlugin({ external: provided }), {
      apply: /** @type {const} */ ('build')
    }),
    {
      name: 'bnana-phone:app',
      apply: 'build',

      config: (config) => ({
        // Its files would be asked for at the page of the phone, not at the app.
        publicDir: false,
        // In a library build Vite leaves this to the one who uses the library. Here that is a
        // browser, which has no `process`.
        define: {
          'process.env.NODE_ENV': JSON.stringify(process.env.NODE_ENV ?? 'production')
        },
        build: {
          outDir: config.build?.outDir ?? 'dist/ui',
          // A library build keeps the exports, and puts images and fonts into the two files.
          lib: { entry, formats: ['es'], fileName: () => 'app.js', cssFileName: 'app' },
          cssCodeSplit: false,
          rolldownOptions: { output: { codeSplitting: false } }
        }
      }),

      generateBundle(_, bundle) {
        const others = Object.keys(bundle).filter((file) => !allowedFiles.test(file));
        if (others.length > 0) {
          this.error(
            `An app is only app.js and app.css, but the build also gave ${others.join(', ')}. ` +
              'Workers, for example, can not be part of an app.'
          );
        }
      }
    }
  ];
}
