"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const app_1 = __importDefault(require("./app"));
const database_1 = require("./config/database");
const env_1 = require("./config/env");
async function startServer() {
    try {
        await database_1.sequelize.authenticate();
        await database_1.sequelize.sync();
        console.log("Database Connected");
        app_1.default.listen(env_1.env.PORT, () => {
            console.log(`server running on port ${env_1.env.PORT}`);
        });
    }
    catch (error) {
        console.error(error);
        await database_1.sequelize.close();
        process.exitCode = 1;
    }
}
startServer();
//# sourceMappingURL=server.js.map