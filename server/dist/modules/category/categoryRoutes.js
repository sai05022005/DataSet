"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const categoryController_1 = require("./categoryController");
const authenticateAccessToken_1 = require("../../middleware/authenticateAccessToken");
const authorizeRoles_1 = require("../../middleware/authorizeRoles");
const validateRequest_1 = require("../../middleware/validateRequest");
const categoryValidation_1 = require("./categoryValidation");
const asyncHandler_1 = require("../../utils/asyncHandler");
const router = (0, express_1.Router)();
router.get("/", authenticateAccessToken_1.authenticateAccessToken, (0, authorizeRoles_1.authorizeRoles)("admin", "supplier"), (0, asyncHandler_1.asyncHandler)(categoryController_1.listCategoriesController));
router.post("/", authenticateAccessToken_1.authenticateAccessToken, (0, authorizeRoles_1.authorizeRoles)("admin"), categoryValidation_1.createCategoryValidation, validateRequest_1.validateRequest, (0, asyncHandler_1.asyncHandler)(categoryController_1.createCategoryController));
exports.default = router;
//# sourceMappingURL=categoryRoutes.js.map