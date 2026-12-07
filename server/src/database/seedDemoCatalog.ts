import { sequelize } from "../config/database";
import "../models/associations";
import { Category } from "../models/Category";
import { Product } from "../models/Product";
import { User } from "../models/User";
import { UserRole } from "../types/userRole";
import { demoCatalog } from "./demoCatalog";

const supplierEmail = "supplier@stockroom.example";

async function seedDemoCatalog() {
  try {
    await sequelize.sync();
    await sequelize.transaction(async (transaction) => {
      const supplier = await User.findOne({ where: { email: supplierEmail }, transaction });
      if (!supplier || !supplier.isActive || supplier.role !== UserRole.SUPPLIER) {
        throw new Error(`Register ${supplierEmail} as a supplier and approve its application before seeding.`);
      }

      for (const { name, description, products } of demoCatalog) {
        const [category] = await Category.findOrCreate({
          where: { name },
          defaults: { name, description },
          transaction,
        });

        for (const [sku, name, description, priceInPaise, inventoryCount, unitType, unitsPerItem] of products) {
          await Product.findOrCreate({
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
  } finally {
    await sequelize.close();
  }
}

seedDemoCatalog().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
