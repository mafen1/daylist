import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

vi.stubGlobal('matchMedia', () => ({ matches: true }));

afterEach(() => {
  cleanup();
  localStorage.clear();
});
