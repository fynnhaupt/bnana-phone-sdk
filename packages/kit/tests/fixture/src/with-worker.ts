export default { home: () => new Worker(new URL('./worker.ts', import.meta.url)) };
