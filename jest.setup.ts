import '@testing-library/jest-dom';
import { TextEncoder, TextDecoder } from 'util';
import { webcrypto } from 'node:crypto';

Object.assign(global, { TextEncoder, TextDecoder });

// O jsdom entrega só o `getRandomValues`; o secure-store precisa do
// `crypto.subtle`, que o WebCrypto do Node implementa por inteiro.
Object.defineProperty(globalThis, 'crypto', {
  configurable: true,
  value: webcrypto,
});

process.env.VITE_API_URL = 'http://localhost:3000';

// O jsdom não implementa matchMedia, usado pelo ThemeWrapper para detectar os
// breakpoints. Sem listeners: nenhum teste redimensiona a janela.
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }),
});
