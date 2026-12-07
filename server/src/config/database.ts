import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { Sequelize, Transaction } from "sequelize";
import { env } from "./env";

const serverRoot = resolve(__dirname, "../..");
const storage = env.DB_STORAGE === ":memory:"
  ? env.DB_STORAGE
  : resolve(serverRoot, env.DB_STORAGE);

if (storage !== ":memory:") {
  mkdirSync(dirname(storage), { recursive: true });
}

export const sequelize = new Sequelize({
  dialect: "sqlite",
  storage,
  logging: false,
  // Reserve the write lock before checkout or cancellation reads mutable rows.
  transactionType: Transaction.TYPES.IMMEDIATE,
});
