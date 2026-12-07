"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sequelize = void 0;
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const sequelize_1 = require("sequelize");
const env_1 = require("./env");
const serverRoot = (0, node_path_1.resolve)(__dirname, "../..");
const storage = env_1.env.DB_STORAGE === ":memory:"
    ? env_1.env.DB_STORAGE
    : (0, node_path_1.resolve)(serverRoot, env_1.env.DB_STORAGE);
if (storage !== ":memory:") {
    (0, node_fs_1.mkdirSync)((0, node_path_1.dirname)(storage), { recursive: true });
}
exports.sequelize = new sequelize_1.Sequelize({
    dialect: "sqlite",
    storage,
    logging: false,
    // Reserve the write lock before checkout or cancellation reads mutable rows.
    transactionType: sequelize_1.Transaction.TYPES.IMMEDIATE,
});
//# sourceMappingURL=database.js.map