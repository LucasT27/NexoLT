import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// jsdom has no canvas backend: getContext logs "Not implemented" and returns
// null. Answer null quietly instead, like a browser without WebGL, so the
// hero's capability check stays on the 2D diagram in every test.
// Files that opt into the node environment have no DOM to patch.
if (typeof HTMLCanvasElement !== 'undefined') {
  HTMLCanvasElement.prototype.getContext = function getContext() {
    return null;
  } as typeof HTMLCanvasElement.prototype.getContext;
}

afterEach(() => {
  cleanup();
});
