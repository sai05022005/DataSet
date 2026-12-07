"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addToCart = addToCart;
exports.getCart = getCart;
exports.updateCartItem = updateCartItem;
exports.removeCartItem = removeCartItem;
const Cart_1 = require("../../models/Cart");
const CartItem_1 = require("../../models/CartItem");
const Product_1 = require("../../models/Product");
const ApplicationError_1 = require("../../errors/ApplicationError");
async function addToCart(customerId, productId, quantity) {
    if (quantity < 1 || quantity > 100) {
        throw new ApplicationError_1.ApplicationError("INVALID_QUANTITY", "Quantity must be between 1 and 100.", 400);
    }
    const product = await Product_1.Product.findByPk(productId);
    if (!product) {
        throw new ApplicationError_1.ApplicationError("PRODUCT_NOT_FOUND", "Product not found.", 404);
    }
    if (!product.isActive) {
        throw new ApplicationError_1.ApplicationError("PRODUCT_INACTIVE", "Product is not available.", 400);
    }
    if (quantity > product.inventoryCount) {
        throw new ApplicationError_1.ApplicationError("INSUFFICIENT_INVENTORY", `Only ${product.inventoryCount} items available.`, 409);
    }
    let cart = await Cart_1.Cart.findOne({
        where: {
            customerId,
        },
    });
    if (!cart) {
        cart = await Cart_1.Cart.create({
            customerId,
        });
    }
    const existingItem = await CartItem_1.CartItem.findOne({
        where: {
            cartId: cart.id,
            productId,
        },
    });
    if (existingItem) {
        const updatedQuantity = existingItem.quantity + quantity;
        if (updatedQuantity > 100) {
            throw new ApplicationError_1.ApplicationError("INVALID_QUANTITY", "Maximum quantity per item is 100.", 400);
        }
        if (updatedQuantity > product.inventoryCount) {
            throw new ApplicationError_1.ApplicationError("INSUFFICIENT_INVENTORY", `Only ${product.inventoryCount} items available.`, 409);
        }
        existingItem.quantity = updatedQuantity;
        await existingItem.save();
        return existingItem;
    }
    const cartItem = await CartItem_1.CartItem.create({
        cartId: cart.id,
        productId,
        quantity,
    });
    return cartItem;
}
//----------------------------------------------------------------------------------------------------------
async function getCart(customerId) {
    const cart = await Cart_1.Cart.findOne({
        where: {
            customerId,
        },
        include: [
            {
                model: CartItem_1.CartItem,
                as: "items",
                include: [
                    {
                        model: Product_1.Product,
                        as: "product",
                    },
                ],
            },
        ],
    });
    if (!cart) {
        throw new ApplicationError_1.ApplicationError("CART_NOT_FOUND", "Cart is empty.", 404);
    }
    return cart;
}
//-----------------------------------------------------------------------------------------------------------
async function updateCartItem(cartItemId, quantity, customerId) {
    if (quantity < 1 || quantity > 100) {
        throw new ApplicationError_1.ApplicationError("INVALID_QUANTITY", "Quantity must be between 1 and 100.", 400);
    }
    const cartItem = await CartItem_1.CartItem.findByPk(cartItemId, {
        include: [
            {
                model: Cart_1.Cart,
                as: "cart",
            },
            {
                model: Product_1.Product,
                as: "product",
            },
        ],
    });
    if (!cartItem) {
        throw new ApplicationError_1.ApplicationError("CART_ITEM_NOT_FOUND", "Cart item not found.", 404);
    }
    const product = cartItem.product;
    const cart = cartItem.cart;
    if (cart.customerId !== customerId) {
        throw new ApplicationError_1.ApplicationError("ACCESS_DENIED", "You cannot modify another customer's cart.", 403);
    }
    if (quantity > product.inventoryCount) {
        throw new ApplicationError_1.ApplicationError("INSUFFICIENT_INVENTORY", `Only ${product.inventoryCount} items available.`, 409);
    }
    cartItem.quantity = quantity;
    await cartItem.save();
    return cartItem;
}
//-----------------------------------------------------------------------------------------------------------
async function removeCartItem(cartItemId, customerId) {
    const cartItem = await CartItem_1.CartItem.findByPk(cartItemId, {
        include: [
            {
                model: Cart_1.Cart,
                as: "cart",
            },
        ],
    });
    if (!cartItem) {
        throw new ApplicationError_1.ApplicationError("CART_ITEM_NOT_FOUND", "Cart item not found.", 404);
    }
    const cart = cartItem.cart;
    if (cart.customerId !== customerId) {
        throw new ApplicationError_1.ApplicationError("ACCESS_DENIED", "You cannot delete another customer's cart item.", 403);
    }
    await cartItem.destroy();
}
//# sourceMappingURL=cartService.js.map