"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const authenticateAccessToken_1 = require("../../middleware/authenticateAccessToken");
const asyncHandler_1 = require("../../utils/asyncHandler");
const authorizeRoles_1 = require("../../middleware/authorizeRoles");
const cartController_1 = require("./cartController");
const cartController_2 = require("./cartController");
const router = (0, express_1.Router)();
router.post("/items", authenticateAccessToken_1.authenticateAccessToken, (0, authorizeRoles_1.authorizeRoles)("customer"), (0, asyncHandler_1.asyncHandler)(cartController_1.addToCartController));
router.get("/", authenticateAccessToken_1.authenticateAccessToken, (0, authorizeRoles_1.authorizeRoles)("customer"), (0, asyncHandler_1.asyncHandler)(cartController_2.getCartController));
router.patch("/items/:id", authenticateAccessToken_1.authenticateAccessToken, (0, authorizeRoles_1.authorizeRoles)("customer"), (0, asyncHandler_1.asyncHandler)(cartController_2.updateCartItemController));
router.delete("/items/:id", authenticateAccessToken_1.authenticateAccessToken, (0, authorizeRoles_1.authorizeRoles)("customer"), (0, asyncHandler_1.asyncHandler)(cartController_2.removeCartItemController));
exports.default = router;
//# sourceMappingURL=cartRoutes.js.map