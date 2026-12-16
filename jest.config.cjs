process.env.NODE_ENV = "test";
module.exports = {
  testEnvironment: "node",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],
  transform: {
    "^.+\\.[jt]sx?$": [
      "ts-jest",
      {
        tsconfig: {
          allowJs: true,
          jsx: "react-jsx",
          module: "commonjs",
          types: ["node", "jest", "@testing-library/jest-dom"],
        },
      },
    ],
  },
  transformIgnorePatterns: ["/node_modules/(?!@aman-sagar06077/zappa-analytics/|@animate-ui/react/).*/"],
  moduleNameMapper: { "^@/(.*)$": "<rootDir>/src/$1" },
};
