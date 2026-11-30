process.env.NODE_ENV = "test";
module.exports = {
  testEnvironment: "node",
  transform: {
    "^.+\\.js$": [
      "ts-jest",
      {
        diagnostics: false,
        tsconfig: {
          allowJs: true,
          module: "commonjs",
          target: "ES2017",
          types: ["node", "jest", "@testing-library/jest-dom"],
        },
      },
    ],
    "^.+\\.tsx?$": [
      "ts-jest",
      {
        tsconfig: {
          jsx: "react-jsx",
          module: "commonjs",
          types: ["node", "jest", "@testing-library/jest-dom"],
        },
      },
    ],
  },
  transformIgnorePatterns: ["/node_modules/(?!@aman-sagar06077/zappa-analytics/).*/"],
  moduleNameMapper: { "^@/(.*)$": "<rootDir>/src/$1" },
};
