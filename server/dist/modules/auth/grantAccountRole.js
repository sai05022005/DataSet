"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.grantAccountRole = grantAccountRole;
const database_1 = require("../../config/database");
const ApplicationError_1 = require("../../errors/ApplicationError");
const User_1 = require("../../models/User");
const userRole_1 = require("../../types/userRole");
function grantAccountRole(email, role) {
    return database_1.sequelize.transaction(async (transaction) => {
        const user = await User_1.User.findOne({ where: { email, isActive: true }, transaction });
        if (!user) {
            throw new ApplicationError_1.ApplicationError("ACCOUNT_NOT_FOUND", "No active account uses that email.", 404);
        }
        if (user.role !== userRole_1.UserRole.CUSTOMER && user.role !== role) {
            throw new ApplicationError_1.ApplicationError("ROLE_CONFLICT", "That account already has a different staff role.", 409);
        }
        if (user.role !== role) {
            await user.update({ role }, { transaction });
        }
        return { id: user.id, email: user.email, role };
    });
}
//# sourceMappingURL=grantAccountRole.js.map