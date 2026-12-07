"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = require("../config/database");
const grantAccountRole_1 = require("../modules/auth/grantAccountRole");
const userRole_1 = require("../types/userRole");
async function grantAdmin() {
    try {
        const [email, ...extra] = process.argv.slice(2);
        if (!email || extra.length) {
            throw new Error("Usage: npm run grant-admin -- <registered-email>");
        }
        const account = await (0, grantAccountRole_1.grantAccountRole)(email.trim(), userRole_1.UserRole.ADMIN);
        console.log("Administrator access granted to " + account.email + ".");
    }
    finally {
        await database_1.sequelize.close();
    }
}
grantAdmin().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
});
//# sourceMappingURL=grantAdmin.js.map