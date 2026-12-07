import { Cart } from "../../models/Cart";
import { CartItem } from "../../models/CartItem";
export declare function addToCart(customerId: number, productId: number, quantity: number): Promise<CartItem>;
export declare function getCart(customerId: number): Promise<Cart>;
export declare function updateCartItem(cartItemId: number, quantity: number, customerId: number): Promise<CartItem>;
export declare function removeCartItem(cartItemId: number, customerId: number): Promise<void>;
//# sourceMappingURL=cartService.d.ts.map