"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createProductValidation = void 0;
const express_validator_1 = require("express-validator");
exports.createProductValidation = [
    (0, express_validator_1.body)("name").trim().notEmpty(),
    (0, express_validator_1.body)("sku").trim().notEmpty(),
    (0, express_validator_1.body)("description").trim().notEmpty(),
    (0, express_validator_1.body)("priceInPaise").isInt({ min: 0 }),
    (0, express_validator_1.body)("inventoryCount").isInt({ min: 0 }),
    (0, express_validator_1.body)("unitsPerItem").isInt({ min: 1 }),
    (0, express_validator_1.body)("unitType").trim().notEmpty(),
    (0, express_validator_1.body)("categoryId").isInt(),
];
//# sourceMappingURL=productValidation.js.map