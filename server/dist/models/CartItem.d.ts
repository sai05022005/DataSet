import { Model, CreationOptional, InferAttributes, InferCreationAttributes } from "sequelize";
import { Product } from "./Product";
import { Cart } from "./Cart";
export declare class CartItem extends Model<InferAttributes<CartItem>, InferCreationAttributes<CartItem>> {
    id: CreationOptional<number>;
    cartId: number;
    productId: number;
    quantity: number;
    product?: Product;
    cart?: Cart;
}
//# sourceMappingURL=CartItem.d.ts.map