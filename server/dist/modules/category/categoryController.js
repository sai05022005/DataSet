"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listCategoriesController = listCategoriesController;
exports.createCategoryController = createCategoryController;
const categoryService_1 = require("./categoryService");
async function listCategoriesController(_req, res) {
    return res.status(200).json(await (0, categoryService_1.listCategories)());
}
async function createCategoryController(req, res) {
    const { name, description } = req.body;
    const category = await (0, categoryService_1.createCategory)(name, description);
    return res.status(201).json(category);
}
//# sourceMappingURL=categoryController.js.map