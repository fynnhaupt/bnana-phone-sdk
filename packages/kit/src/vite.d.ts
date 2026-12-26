import type { Plugin } from 'vite';

export interface PhoneAppOptions {
  /** The module that exports the app as `default`, from the Vite root, such as `src/app/main.tsx`. */
  entry: string;
}

/**
 * Builds a custom app into `app.js`, one ES module, and `app.css` if it has styles. They land in
 * `dist/ui/`, or in `build.outDir` if that is set.
 *
 * React and the kit stay imports, as the phone provides them.
 */
export declare function phoneApp(options: PhoneAppOptions): Plugin[];
