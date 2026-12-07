"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createCategoryValidation = void 0;
const express_validator_1 = require("express-validator");
exports.createCategoryValidation = [
    (0, express_validator_1.body)("name").trim().notEmpty().withMessage("Category name is required"),
    (0, express_validator_1.body)("description").trim().notEmpty().withMessage("Description is required")
];
//# sourceMappingURL=categoryValidation.js.map