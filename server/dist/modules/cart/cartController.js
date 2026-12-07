"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addToCartController = addToCartController;
exports.getCartController = getCartController;
exports.updateCartItemController = updateCartItemController;
exports.removeCartItemController = removeCartItemController;
const cartService_1 = require("./cartService");
const cartService_2 = require("./cartService");
const cartService_3 = require("./cartService");
async function addToCartController(req, res) {
    const customerId = req.authenticatedUser.userId;
    const { productId, quantity } = req.body;
    const cartItem = await (0, cartService_1.addToCart)(customerId, productId, quantity);
    return res.status(201).json(cartItem);
}
async function getCartController(req, res) {
    const customerId = req.authenticatedUser.userId;
    const cart = await (0, cartService_2.getCart)(customerId);
    return res.status(200).json(cart);
}
async function updateCartItemController(req, res) {
    const customerId = req.authenticatedUser.userId;
    const cartItem = await (0, cartService_3.updateCartItem)(Number(req.params.id), Number(req.body.quantity), customerId);
    return res.status(200).json(cartItem);
}
async function removeCartItemController(req, res) {
    const customerId = req.authenticatedUser.userId;
    await (0, cartService_3.removeCartItem)(Number(req.params.id), customerId);
    return res.status(204).send();
}
//# sourceMappingURL=cartController.js.map