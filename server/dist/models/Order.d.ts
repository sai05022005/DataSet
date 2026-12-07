import { Model, CreationOptional, InferAttributes, InferCreationAttributes } from "sequelize";
export declare class Order extends Model<InferAttributes<Order>, InferCreationAttributes<Order>> {
    id: CreationOptional<number>;
    orderNumber: string;
    customerId: number;
    status: string;
    totalAmount: number;
    createdAt: CreationOptional<Date>;
    updatedAt: CreationOptional<Date>;
}
//# sourceMappingURL=Order.d.ts.map