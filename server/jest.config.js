/** @type {import("jest").Config} **/
module.exports = {
  preset: "ts-jest",
  roots: ["<rootDir>/src"],
  testEnvironment: "node",
  setupFiles: ["<rootDir>/src/tests/testEnvironment.ts"],
  setupFilesAfterEnv: ["<rootDir>/src/tests/setupAfterEnv.ts"],
  maxWorkers: 1,
};
