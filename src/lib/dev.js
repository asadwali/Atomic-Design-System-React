/* global process */
// Bundlers replace `process.env.NODE_ENV`; the typeof guard keeps plain ESM
// (no bundler) from throwing.
export const isDev =
  typeof process !== 'undefined' && process.env && process.env.NODE_ENV !== 'production';
