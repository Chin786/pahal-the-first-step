/** Jest configuration for PAHAL — tests run in node environment for pure API/store logic */
module.exports = {
  projects: [
    {
      displayName:  'unit+flows',
      preset:       'jest-expo/node',
      testEnvironment: 'node',
      testTimeout:  15000,
      verbose:      true,
      setupFiles: ['<rootDir>/jest.setup.ts'],
      testMatch: [
        '<rootDir>/__tests__/flows/**/*.test.ts',
        '<rootDir>/__tests__/unit/**/*.test.ts',
        '<rootDir>/__tests__/diagnostics/**/*.test.ts',
        '<rootDir>/__tests__/navigation/**/*.test.ts',
      ],
      moduleNameMapper: {
        '^@/(.*)$':          '<rootDir>/src/$1',
        '^@store/(.*)$':     '<rootDir>/src/store/$1',
        '^@api/(.*)$':       '<rootDir>/src/api/$1',
        '^@constants/(.*)$': '<rootDir>/src/constants/$1',
        '^@types/(.*)$':     '<rootDir>/src/types/$1',
        '^@theme/(.*)$':     '<rootDir>/src/theme/$1',
      },
      transformIgnorePatterns: [
        'node_modules/(?!((jest-)?react-native|@react-native(-community)?)|expo(nent)?|@expo(nent)?/.*|zustand)',
      ],
    },
  ],
};
