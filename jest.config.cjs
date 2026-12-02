const os = require('os')

const MAX_WORKERS = Math.max(1, Math.min(4, os.cpus().length - 1))

/** @type {import('jest').Config} */
module.exports = {
  maxWorkers: MAX_WORKERS,
  workerIdleMemoryLimit: '384MB',
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  moduleNameMapper: {
    // Path aliases do tsconfig
    '^@/contexts/(.*)$': '<rootDir>/src/contexts/$1',
    '^@/components/(.*)$': '<rootDir>/src/components/$1',
    '^@/helpers/(.*)$': '<rootDir>/src/helpers/$1',
    '^@/hooks/(.*)$': '<rootDir>/src/hooks/$1',
    '^@/constants$': '<rootDir>/src/constants',
    '^@/constants/(.*)$': '<rootDir>/src/constants/$1',
    '^@/pages/(.*)$': '<rootDir>/src/pages/$1',
    '^@/providers/(.*)$': '<rootDir>/src/providers/$1',
    '^@/store$': '<rootDir>/src/store',
    '^@/store/(.*)$': '<rootDir>/src/store/$1',
    '^@/types/(.*)$': '<rootDir>/src/types/$1',
    '^@/services/(.*)$': '<rootDir>/src/services/$1',
    '^@/utils$': '<rootDir>/src/utils',
    '^@/utils/(.*)$': '<rootDir>/src/utils/$1',
    '^@/theme$': '<rootDir>/src/theme',
    '^@/theme/(.*)$': '<rootDir>/src/theme/$1',
    '^@/protect-guard$': '<rootDir>/src/protect-guard',
    // O componente de bandeira usa `import.meta.glob` (API do Vite) para
    // resolver os SVGs; o Jest não parseia isso. Ver __mocks__/flagMock.tsx.
    '/world-flag$': '<rootDir>/__mocks__/flagMock.tsx',
    // Mock para arquivos de estilo
    '\\.(css|less|scss|sass)$': 'identity-obj-proxy',
    // Mock para arquivos de imagem e assets
    '\\.(jpg|jpeg|png|gif|webp|svg)$': '<rootDir>/__mocks__/fileMock.cjs',
  },
  transformIgnorePatterns: [
    '/node_modules/(?!(@noble/ciphers|@noble/hashes|react-leaflet|@react-leaflet)/)',
  ],
  transform: {
    '^.+\\.js$': ['babel-jest', { presets: ['@babel/preset-env'] }],
    '^.+\\.(ts|tsx)$': [
      'ts-jest',
      {
        diagnostics: false,
        astTransformers: {
          before: ['./jest-import-meta-transform.cjs'],
        },
        tsconfig: {
          jsx: 'react-jsx',
          isolatedModules: true,
          module: 'ESNext',
          moduleResolution: 'bundler',
          esModuleInterop: true,
          allowSyntheticDefaultImports: true,
          strict: true,
          skipLibCheck: true,
          target: 'ES2022',
          lib: ['ES2022', 'DOM', 'DOM.Iterable'],
          types: ['jest', 'node', '@testing-library/jest-dom'],
          baseUrl: '.',
          paths: {
            '@/contexts/*': ['src/contexts/*'],
            '@/components/*': ['src/components/*'],
            '@/helpers/*': ['src/helpers/*'],
            '@/hooks/*': ['src/hooks/*'],
            '@/constants/*': ['src/constants/*'],
            '@/pages/*': ['src/pages/*'],
            '@/store': ['src/store'],
            '@/store/*': ['src/store/*'],
            '@/types/*': ['src/types/*'],
            '@/services/*': ['src/services/*'],
            '@/utils/*': ['src/utils/*'],
            '@/theme/*': ['src/theme/*'],
            '@/protect-guard': ['src/protect-guard'],
          },
        },
      },
    ],
  },
  testMatch: ['**/__tests__/**/*.[jt]s?(x)', '**/?(*.)+(spec|test).[jt]s?(x)'],
  testPathIgnorePatterns: ['/node_modules/', '/dist/', '/_legacy-app/'],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/main.tsx',
    '!src/vite-env.d.ts',
  ],
  coverageDirectory: 'coverage',
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
};
