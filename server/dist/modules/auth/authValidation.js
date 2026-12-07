"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.loginValidation = exports.registerValidation = void 0;
exports.supplierDetailsValidation = supplierDetailsValidation;
const express_validator_1 = require("express-validator");
const userRole_1 = require("../../types/userRole");
function supplierDetailsValidation(registration = false) {
    return [
        ["businessName", 120], ["phone", 30], ["businessAddress", 500], ["productsOffered", 1500],
    ].map(([field, max]) => {
        const chain = (0, express_validator_1.body)(field);
        if (registration)
            chain.if((0, express_validator_1.body)("role").equals(userRole_1.UserRole.SUPPLIER));
        return chain.isString().bail().trim().isLength({ min: 1, max });
    });
}
exports.registerValidation = [
    (0, express_validator_1.body)("name").trim().notEmpty(),
    (0, express_validator_1.body)("email").trim().isEmail(),
    (0, express_validator_1.body)("password").trim().isLength({ min: 6 }),
    (0, express_validator_1.body)("role").optional().isString().bail().isIn(Object.values(userRole_1.UserRole)),
    (0, express_validator_1.body)("setupCode").if((0, express_validator_1.body)("role").equals(userRole_1.UserRole.ADMIN)).isString().bail().isLength({ min: 1, max: 256 }),
    ...supplierDetailsValidation(true),
];
exports.loginValidation = [
    (0, express_validator_1.body)("email").trim().isEmail(),
    (0, express_validator_1.body)("password").trim().notEmpty()
];
//# sourceMappingURL=authValidation.js.map