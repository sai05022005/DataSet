import { Model, CreationOptional, InferAttributes, InferCreationAttributes } from "sequelize";
export declare class Product extends Model<InferAttributes<Product>, InferCreationAttributes<Product>> {
    id: CreationOptional<number>;
    name: string;
    sku: string;
    description: string;
    priceInPaise: number;
    inventoryCount: number;
    unitType: string;
    unitsPerItem: number;
    imageUrl: CreationOptional<string | null>;
    categoryId: number;
    supplierId: number;
    isActive: CreationOptional<boolean>;
}
//# sourceMappingURL=Product.d.ts.map