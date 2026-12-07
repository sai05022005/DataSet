"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listCategories = listCategories;
exports.createCategory = createCategory;
const Category_1 = require("../../models/Category");
const ApplicationError_1 = require("../../errors/ApplicationError");
function listCategories() {
    return Category_1.Category.findAll({
        attributes: ["id", "name"],
        where: { isActive: true },
        order: [["name", "ASC"]],
    });
}
async function createCategory(name, description) {
    const existingCategory = await Category_1.Category.findOne({
        where: { name }
    });
    if (existingCategory) {
        throw new ApplicationError_1.ApplicationError("CATEGORY_EXISTS", "Category already exists. ", 409);
    }
    return Category_1.Category.create({
        name,
        description
    });
}
//# sourceMappingURL=categoryService.js.map