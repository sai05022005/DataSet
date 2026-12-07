"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createProductController = createProductController;
exports.getProductsController = getProductsController;
exports.getProductByIdController = getProductByIdController;
exports.updateProductController = updateProductController;
exports.updateInventoryController = updateInventoryController;
exports.deleteProductController = deleteProductController;
const ApplicationError_1 = require("../../errors/ApplicationError");
const productService_1 = require("./productService");
const productService_2 = require("./productService");
const productService_3 = require("./productService");
const productService_4 = require("./productService");
async function createProductController(req, res) {
    const authenticatedUser = req.authenticatedUser;
    if (!authenticatedUser) {
        throw new ApplicationError_1.ApplicationError("AUTHENTICATION_REQUIRED", "Authentication is required to create a product.", 401);
    }
    const product = await (0, productService_1.createProduct)({
        ...req.body,
        supplierId: authenticatedUser.userId,
    });
    return res.status(201).json(product);
}
async function getProductsController(req, res) {
    const products = await (0, productService_2.getProducts)();
    return res.status(200).json(products);
}
async function getProductByIdController(req, res) {
    const productId = Number(req.params.id);
    const product = await (0, productService_3.getProductById)(productId);
    return res.status(200).json(product);
}
async function updateProductController(req, res) {
    const product = await (0, productService_4.updateProduct)(Number(req.params.id), req.body, req.authenticatedUser);
    return res.status(200).json(product);
}
async function updateInventoryController(req, res) {
    const product = await (0, productService_4.updateInventory)(Number(req.params.id), Number(req.body.inventoryCount), req.authenticatedUser);
    return res.status(200).json(product);
}
async function deleteProductController(req, res) {
    await (0, productService_1.deleteProduct)(Number(req.params.id), req.authenticatedUser);
    return res.status(204).send();
}
//# sourceMappingURL=productController.js.map