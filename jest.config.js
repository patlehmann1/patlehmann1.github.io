const nextJest = require('next/jest')

const createJestConfig = nextJest({
  // Provide the path to your Next.js app to load next.config.js and .env files
  dir: './',
})

// Add any custom config to be passed to Jest
const customJestConfig = {
  setupFilesAfterEnv: ['<rootDir>/setupTests.ts'],
  testEnvironment: 'jsdom',
  testMatch: [
    '**/__tests__/**/*.(ts|tsx|js)',
    '**/*.(test|spec).(ts|tsx|js)',
  ],
  collectCoverageFrom: [
    'src/**/*.{ts,tsx}',
    '!src/**/*.d.ts',
    '!src/**/*.stories.{ts,tsx}',
    '!src/app/**', // Exclude Next.js app directory from coverage
    // Exclude remaining large UI components that don't have tests yet
    '!src/components/sections/**',
    '!src/components/blog/blog-post-content.tsx', // Complex content renderer
  ],
  coverageThreshold: {
    global: {
      branches: 85,
      functions: 90,
      lines: 90,    
      statements: 90,
    },
  },
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
    // d3 publishes ES modules only, so tests load its prebuilt CommonJS bundles
    '^(d3-[a-z-]+)$': '<rootDir>/node_modules/$1/dist/$1.js',
    // Same for react-syntax-highlighter, which also ships a CommonJS copy
    '^react-syntax-highlighter/dist/esm/(.*)$': '<rootDir>/node_modules/react-syntax-highlighter/dist/cjs/$1',
  },
}

// createJestConfig is exported this way to ensure that next/jest can load the Next.js config which is async
module.exports = createJestConfig(customJestConfig)