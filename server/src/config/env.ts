// src/config/env.ts

import dotenv from "dotenv";

dotenv.config();

function getRequiredEnvironmentVariable(variableName: string): string {
  const value = process.env[variableName];

  if (!value) {
    throw new Error(`Missing required environment variable: ${variableName}`);
  }

  return value;
}

export const env = {
  PORT: Number(process.env.PORT ?? 3000),

  DB_STORAGE: process.env.NODE_ENV === "test"
    ? ":memory:"
    : process.env.DB_STORAGE || "data/stockroom.sqlite",

  JWT_ACCESS_SECRET: getRequiredEnvironmentVariable("JWT_ACCESS_SECRET"),
  JWT_REFRESH_SECRET: getRequiredEnvironmentVariable("JWT_REFRESH_SECRET"),
  ADMIN_REGISTRATION_CODE: process.env.ADMIN_REGISTRATION_CODE,
};
