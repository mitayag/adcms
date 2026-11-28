/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/*.spec.ts'],
  setupFiles: ['<rootDir>/src/test/jest.setup.ts'],
  moduleNameMapper: {
    '^@adcms/shared$': '<rootDir>/../../packages/shared/dist/index.js',
    '^@adcms/validation$': '<rootDir>/../../packages/validation/dist/index.js',
    '^@adcms/config$': '<rootDir>/../../packages/config/dist/index.js',
    '^@adcms/config/server$': '<rootDir>/../../packages/config/dist/server.js',
  },
  transform: {
    '^.+\\.ts$': [
      'ts-jest',
      { tsconfig: '<rootDir>/tsconfig.json', diagnostics: { ignoreCodes: [151002] } },
    ],
  },
  clearMocks: true,
};
