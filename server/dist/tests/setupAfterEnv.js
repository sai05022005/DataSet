"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = require("../config/database");
require("../models/associations");
beforeAll(async () => {
    await database_1.sequelize.sync();
});
afterAll(async () => {
    await database_1.sequelize.close();
});
//# sourceMappingURL=setupAfterEnv.js.map