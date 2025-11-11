import "@testing-library/jest-dom";

// Polyfill para TextEncoder/TextDecoder (requerido por React Router)
global.TextEncoder = require("util").TextEncoder;
global.TextDecoder = require("util").TextDecoder;

// Mock de localStorage para las pruebas
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
  length: 0,
  key: jest.fn(),
};

global.localStorage = localStorageMock as any;

// Mock de console.warn para capturar warnings de seguridad
const originalWarn = console.warn;
global.console.warn = jest.fn((...args) => {
  // Permitir que los warnings se muestren pero también sean capturables
  originalWarn.apply(console, args);
});

// Mock de console.log para pruebas de logging
const originalLog = console.log;
global.console.log = jest.fn((...args) => {
  originalLog.apply(console, args);
});

// Reset mocks antes de cada prueba
beforeEach(() => {
  localStorageMock.getItem.mockClear();
  localStorageMock.setItem.mockClear();
  localStorageMock.removeItem.mockClear();
  localStorageMock.clear.mockClear();
  (console.warn as jest.Mock).mockClear();
  (console.log as jest.Mock).mockClear();
});
