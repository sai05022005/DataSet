"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SupplierApplication = void 0;
const sequelize_1 = require("sequelize");
const database_1 = require("../config/database");
class SupplierApplication extends sequelize_1.Model {
}
exports.SupplierApplication = SupplierApplication;
SupplierApplication.init({
    id: { type: sequelize_1.DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    applicantId: { type: sequelize_1.DataTypes.INTEGER, allowNull: false },
    businessName: { type: sequelize_1.DataTypes.STRING(120), allowNull: false },
    phone: { type: sequelize_1.DataTypes.STRING(30), allowNull: false },
    businessAddress: { type: sequelize_1.DataTypes.TEXT, allowNull: false },
    productsOffered: { type: sequelize_1.DataTypes.TEXT, allowNull: false },
    status: { type: sequelize_1.DataTypes.ENUM("pending", "approved", "rejected"), allowNull: false, defaultValue: "pending" },
    reason: sequelize_1.DataTypes.TEXT,
    reviewedBy: sequelize_1.DataTypes.INTEGER,
    createdAt: sequelize_1.DataTypes.DATE,
    updatedAt: sequelize_1.DataTypes.DATE,
}, {
    sequelize: database_1.sequelize,
    tableName: "supplier_applications",
    indexes: [{ fields: ["applicantId"] }, { fields: ["status"] }],
});
//# sourceMappingURL=SupplierApplication.js.map