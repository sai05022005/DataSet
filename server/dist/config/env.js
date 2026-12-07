"use strict";
// src/config/env.ts
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
function getRequiredEnvironmentVariable(variableName) {
    const value = process.env[variableName];
    if (!value) {
        throw new Error(`Missing required environment variable: ${variableName}`);
    }
    return value;
}
exports.env = {
    PORT: Number(process.env.PORT ?? 3000),
    DB_STORAGE: process.env.NODE_ENV === "test"
        ? ":memory:"
        : process.env.DB_STORAGE || "data/stockroom.sqlite",
    JWT_ACCESS_SECRET: getRequiredEnvironmentVariable("JWT_ACCESS_SECRET"),
    JWT_REFRESH_SECRET: getRequiredEnvironmentVariable("JWT_REFRESH_SECRET"),
    ADMIN_REGISTRATION_CODE: process.env.ADMIN_REGISTRATION_CODE,
};
//# sourceMappingURL=env.js.map