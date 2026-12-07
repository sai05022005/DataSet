"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const database_1 = require("../config/database");
require("../models/associations");
const Category_1 = require("../models/Category");
const Product_1 = require("../models/Product");
const User_1 = require("../models/User");
const userRole_1 = require("../types/userRole");
const demoCatalog_1 = require("./demoCatalog");
const supplierEmail = "supplier@stockroom.example";
async function seedDemoCatalog() {
    try {
        await database_1.sequelize.sync();
        await database_1.sequelize.transaction(async (transaction) => {
            const supplier = await User_1.User.findOne({ where: { email: supplierEmail }, transaction });
            if (!supplier || !supplier.isActive || supplier.role !== userRole_1.UserRole.SUPPLIER) {
                throw new Error(`Register ${supplierEmail} as a supplier and approve its application before seeding.`);
            }
            for (const { name, description, products } of demoCatalog_1.demoCatalog) {
                const [category] = await Category_1.Category.findOrCreate({
                    where: { name },
                    defaults: { name, description },
                    transaction,
                });
                for (const [sku, name, description, priceInPaise, inventoryCount, unitType, unitsPerItem] of products) {
                    await Product_1.Product.findOrCreate({
                        where: { sku },
                        defaults: {
                            sku,
                            name,
                            description,
                            priceInPaise,
                            inventoryCount,
                            unitType,
                            unitsPerItem,
                            categoryId: category.id,
                            supplierId: supplier.id,
                        },
                        transaction,
                    });
                }
            }
        });
        console.log("Demo catalog is ready.");
    }
    finally {
        await database_1.sequelize.close();
    }
}
seedDemoCatalog().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
});
//# sourceMappingURL=seedDemoCatalog.js.map