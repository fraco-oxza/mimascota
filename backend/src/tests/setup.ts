import dotenv from 'dotenv';

// Cargar variables de entorno para tests
dotenv.config();

// Configuración global para tests de integración
beforeAll(() => {
  // Configurar timeout global para requests HTTP
  jest.setTimeout(30000);
});

// Configuración para manejar promesas no resueltas
process.on('unhandledRejection', (reason, promise) => {
  console.log('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Configuración para manejar excepciones no capturadas
process.on('uncaughtException', (error) => {
  console.log('Uncaught Exception:', error);
});

// Variables globales para tests
global.console = {
  ...console,
  // Silenciar logs durante tests si es necesario
  log: process.env.NODE_ENV === 'test' ? jest.fn() : console.log,
  debug: process.env.NODE_ENV === 'test' ? jest.fn() : console.debug,
  info: process.env.NODE_ENV === 'test' ? jest.fn() : console.info,
  warn: console.warn,
  error: console.error,
};
