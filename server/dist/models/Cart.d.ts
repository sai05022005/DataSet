import { Model, CreationOptional, InferAttributes, InferCreationAttributes } from "sequelize";
export declare class Cart extends Model<InferAttributes<Cart>, InferCreationAttributes<Cart>> {
    id: CreationOptional<number>;
    customerId: number;
}
//# sourceMappingURL=Cart.d.ts.map