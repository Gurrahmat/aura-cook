module.exports = {
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/src/setupTests.js'],
  transform: {
    '^.+\\.[jt]sx?$': 'babel-jest'
  },
  moduleNameMapper: {
    '\\.(css|less|scss|sass)$': '<rootDir>/src/__mocks__/styleMock.js',
    '^(\\.{1,2}/)+config/apiConfig(\\.js)?$': '<rootDir>/src/__mocks__/apiConfigMock.js'
  },
  testMatch: ['<rootDir>/src/**/__tests__/**/*.test.{js,jsx}']
};
