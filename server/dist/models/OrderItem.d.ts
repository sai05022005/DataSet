import { Model, CreationOptional, InferAttributes, InferCreationAttributes } from "sequelize";
import { Order } from "./Order";
import { Product } from "./Product";
export declare class OrderItem extends Model<InferAttributes<OrderItem>, InferCreationAttributes<OrderItem>> {
    id: CreationOptional<number>;
    orderId: number;
    productId: number;
    supplierId: number;
    productName: string;
    sku: string;
    unitPrice: number;
    quantity: number;
    lineTotal: number;
    createdAt: CreationOptional<Date>;
    updatedAt: CreationOptional<Date>;
    order?: Order;
    product?: Product;
}
//# sourceMappingURL=OrderItem.d.ts.map