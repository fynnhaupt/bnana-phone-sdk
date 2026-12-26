import type { Plugin } from 'vite';

export interface PhoneAppOptions {
  /** The module that exports the app as `default`, from the Vite root, such as `src/app/main.tsx`. */
  entry: string;
  /**
   * URLs that are only text, such as `https://example.com/docs` in an error of a library. In
   * the build they begin with `links://`, as AmericasM refuses a file with a URL to somewhere else in
   * it. So they can't be opened, but `new URL` still takes them.
   */
  textLinks?: string[];
}

/**
 * Builds a custom app into `app.js`, one ES module without imports, `app.css` if it has styles, and
 * `assets/` with the images and fonts it imports. They land in `dist/ui/`, or in `build.outDir` if
 * that is set.
 *
 * React and the kit are not in there: `app.js` takes both from the phone. The build fails on
 * whatever the phone or AmericasM would refuse: other files, parts of React that the phone doesn't
 * provide, and URLs to somewhere else.
 */
export declare function phoneApp(options: PhoneAppOptions): Plugin[];
