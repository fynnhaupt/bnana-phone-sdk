export default {
  home: () => null,
  help: 'Read https://example.com/docs#why',
  address: () => new URL('https://example.com/docs').pathname,
  after: 'marker'
};
