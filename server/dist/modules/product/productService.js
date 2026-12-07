"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createProduct = createProduct;
exports.getProducts = getProducts;
exports.getProductById = getProductById;
exports.updateProduct = updateProduct;
exports.updateInventory = updateInventory;
exports.deleteProduct = deleteProduct;
const Product_1 = require("../../models/Product");
const ApplicationError_1 = require("../../errors/ApplicationError");
const Category_1 = require("../../models/Category");
const User_1 = require("../../models/User");
async function createProduct(productData) {
    const existingProduct = await Product_1.Product.findOne({
        where: {
            sku: productData.sku,
        },
    });
    if (existingProduct) {
        throw new ApplicationError_1.ApplicationError("SKU_EXISTS", "SKU already exists.", 409);
    }
    const category = await Category_1.Category.findByPk(productData.categoryId);
    if (!category) {
        throw new ApplicationError_1.ApplicationError("CATEGORY_NOT_FOUND", "Category not found.", 404);
    }
    return Product_1.Product.create(productData);
}
//-----------------------------------------------------------------------------------------
async function getProducts() {
    return Product_1.Product.findAll({
        where: {
            isActive: true,
        },
        include: [
            {
                model: Category_1.Category,
                as: "category",
            },
            {
                model: User_1.User,
                as: "supplier",
                attributes: ["id", "name", "email"],
            },
        ],
    });
}
//-----------------------------------------------------------------------------------------------------
async function getProductById(productId) {
    const product = await Product_1.Product.findByPk(productId, {
        include: [
            {
                model: Category_1.Category,
                as: "category",
            },
            {
                model: User_1.User,
                as: "supplier",
                attributes: ["id", "name", "email"],
            },
        ],
    });
    if (!product) {
        throw new ApplicationError_1.ApplicationError("PRODUCT_NOT_FOUND", "Product not found.", 404);
    }
    return product;
}
//------------------------------------------------------------------------------------------
async function updateProduct(productId, updateData, currentUser) {
    const product = await Product_1.Product.findByPk(productId);
    if (!product) {
        throw new ApplicationError_1.ApplicationError("PRODUCT_NOT_FOUND", "Product not found.", 404);
    }
    if (currentUser.role === "supplier" &&
        product.supplierId !== currentUser.userId) {
        throw new ApplicationError_1.ApplicationError("ACCESS_DENIED", "You cannot update another supplier's product.", 403);
    }
    if (updateData.categoryId) {
        const category = await Category_1.Category.findByPk(updateData.categoryId);
        if (!category) {
            throw new ApplicationError_1.ApplicationError("CATEGORY_NOT_FOUND", "Category not found.", 404);
        }
    }
    await product.update(updateData, {
        fields: [
            "name", "sku", "description", "priceInPaise", "inventoryCount",
            "unitsPerItem", "unitType", "categoryId", "imageUrl", "isActive",
        ],
    });
    return product;
}
//-------------------------------------------------------------------------------------
async function updateInventory(productId, inventoryCount, currentUser) {
    const product = await Product_1.Product.findByPk(productId);
    if (!product) {
        throw new ApplicationError_1.ApplicationError("PRODUCT_NOT_FOUND", "Product not found.", 404);
    }
    if (currentUser.role === "supplier" &&
        product.supplierId !== currentUser.userId) {
        throw new ApplicationError_1.ApplicationError("ACCESS_DENIED", "You cannot update another supplier's inventory.", 403);
    }
    if (inventoryCount < 0) {
        throw new ApplicationError_1.ApplicationError("INVALID_INVENTORY", "Inventory count cannot be negative.", 400);
    }
    product.inventoryCount = inventoryCount;
    await product.save();
    return product;
}
//----------------------------------------------------------------------------------------------
async function deleteProduct(productId, currentUser) {
    const product = await Product_1.Product.findByPk(productId);
    if (!product) {
        throw new ApplicationError_1.ApplicationError("PRODUCT_NOT_FOUND", "Product not found.", 404);
    }
    if (currentUser.role === "supplier" &&
        product.supplierId !== currentUser.userId) {
        throw new ApplicationError_1.ApplicationError("ACCESS_DENIED", "You cannot delete another supplier's product.", 403);
    }
    product.isActive = false;
    await product.save();
    return;
}
//# sourceMappingURL=productService.js.map