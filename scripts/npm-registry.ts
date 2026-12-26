export interface LookupOptions {
  /** How often to ask again after an answer that says nothing about the package. */
  retries?: number;
  /** Before the first retry. Doubles with each one. */
  retryDelay?: number;
  timeout?: number;
}

/**
 * Whether the registry knows the package, in any version.
 *
 * Only a 404 means "no" and only a 200 "yes". Anything else, such as a network error, a 429 or a
 * 503, throws after some retries: a wrong guess would pick the wrong way to log in.
 */
export async function isOnRegistry(
  name: string,
  registry: string,
  { retries = 3, retryDelay = 1000, timeout = 15_000 }: LookupOptions = {}
): Promise<boolean> {
  const url = new URL(name.replace('/', '%2f'), registry.endsWith('/') ? registry : `${registry}/`);
  let problem: unknown;

  for (let attempt = 0; attempt <= retries; attempt++) {
    if (attempt > 0) {
      await new Promise((resolve) => setTimeout(resolve, retryDelay * 2 ** (attempt - 1)));
    }
    try {
      const response = await fetch(url, {
        headers: { accept: 'application/vnd.npm.install-v1+json' },
        signal: AbortSignal.timeout(timeout)
      });
      await response.body?.cancel();
      if (response.status === 200) return true;
      if (response.status === 404) return false;
      problem = `status ${response.status}`;
    } catch (error) {
      problem = error;
    }
  }

  throw new Error(`Can't tell whether ${name} is on ${url.host}, so nothing is published.`, {
    cause: problem
  });
}

/** Those of `names` that the registry doesn't know. */
export async function findNewPackages(
  names: string[],
  registry: string,
  options?: LookupOptions
): Promise<string[]> {
  const isKnown = await Promise.all(names.map((name) => isOnRegistry(name, registry, options)));
  return names.filter((_, index) => !isKnown[index]);
}
