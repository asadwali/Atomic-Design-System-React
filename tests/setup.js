import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, expect, vi } from 'vitest';
import { cleanup } from '@testing-library/react';

// jsdom gaps used by Radix / scroll-into-view code paths.
if (!Element.prototype.scrollIntoView) Element.prototype.scrollIntoView = () => {};
if (!window.ResizeObserver) {
  window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
}
if (!Element.prototype.hasPointerCapture) Element.prototype.hasPointerCapture = () => false;

// Every test must run without React warnings or errors (§6: console capture).
let logged;
beforeEach(() => {
  logged = [];
  vi.spyOn(console, 'error').mockImplementation((...a) => logged.push(a.join(' ')));
  vi.spyOn(console, 'warn').mockImplementation((...a) => logged.push(a.join(' ')));
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  expect(logged, 'console output').toEqual([]);
});
