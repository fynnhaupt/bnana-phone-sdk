// Stands for a package in CommonJS, as many on npm are.
const React = require('react');

exports.useLegacy = function useLegacy() {
  return React.useMemo(() => 'legacy-' + process.env.NODE_ENV, []);
};
